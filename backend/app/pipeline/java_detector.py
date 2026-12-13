from __future__ import annotations

import re
from typing import Optional

import tree_sitter
import tree_sitter_java

from app.pipeline.detector_types import RawMatch

JAVA_LANGUAGE = tree_sitter.Language(tree_sitter_java.language())

JAVA_REGEX_RULES: list[tuple[re.Pattern[str], str, Optional[str], Optional[str]]] = [
    (re.compile(r'KeyPairGenerator\.getInstance\(\s*"RSA"|Signature\.getInstance\(\s*"[^"]*RSA"|Cipher\.getInstance\(\s*"RSA'), "RSA", None, None),
    (re.compile(r'KeyAgreement\.getInstance\(\s*"ECDH"'), "ECDH", "key exchange", None),
    (re.compile(r'KeyPairGenerator\.getInstance\(\s*"EC"|Signature\.getInstance\(\s*"[^"]*ECDSA"|new\s+ECGenParameterSpec'), "ECC/ECDSA", "signature", None),
    (re.compile(r'KeyPairGenerator\.getInstance\(\s*"(?:DH|DiffieHellman)"|KeyAgreement\.getInstance\(\s*"(?:DH|DiffieHellman)"'), "DH", "key exchange", None),
    (re.compile(r'KeyPairGenerator\.getInstance\(\s*"DSA"|Signature\.getInstance\(\s*"[^"]*DSA"'), "DSA", "signature", None),
    (re.compile(r'Cipher\.getInstance\(\s*"(?:DESede|3DES|DES)'), "DES/3DES", "symmetric encryption", None),
    (re.compile(r'MessageDigest\.getInstance\(\s*"(?:SHA-1|SHA1|MD5)"'), "SHA-1", "hashing", None),
]


def _node_text(node: tree_sitter.Node, source_bytes: bytes) -> str:
    return source_bytes[node.start_byte : node.end_byte].decode("utf-8", errors="replace")


def _strip_quotes(text: str) -> str:
    text = text.strip()
    if len(text) >= 2 and text[0] == '"' and text[-1] == '"':
        return text[1:-1]
    return text


def _collect_constants(root: tree_sitter.Node, source_bytes: bytes) -> tuple[dict[str, str], dict[str, int]]:
    str_consts: dict[str, str] = {}
    int_consts: dict[str, int] = {}

    stack = [root]
    while stack:
        node = stack.pop()
        if node.type == "variable_declarator":
            name_node = node.child_by_field_name("name")
            value_node = node.child_by_field_name("value")
            if name_node and value_node:
                var_name = _node_text(name_node, source_bytes)
                if value_node.type == "string_literal":
                    str_consts[var_name] = _strip_quotes(_node_text(value_node, source_bytes))
                elif value_node.type == "decimal_integer_literal":
                    try:
                        int_consts[var_name] = int(_node_text(value_node, source_bytes).rstrip("Ll"))
                    except ValueError:
                        pass
        stack.extend(reversed(node.children))
    return str_consts, int_consts


def _extract_args(arg_list_node: Optional[tree_sitter.Node], source_bytes: bytes) -> list[tree_sitter.Node]:
    if not arg_list_node:
        return []
    return [c for c in arg_list_node.named_children]


def _resolve_str(node: tree_sitter.Node, source_bytes: bytes, str_consts: dict[str, str]) -> Optional[str]:
    if node.type == "string_literal":
        return _strip_quotes(_node_text(node, source_bytes))
    if node.type == "identifier":
        return str_consts.get(_node_text(node, source_bytes))
    return None


def _resolve_int(node: tree_sitter.Node, source_bytes: bytes, int_consts: dict[str, int]) -> Optional[int]:
    if node.type == "decimal_integer_literal":
        try:
            return int(_node_text(node, source_bytes).rstrip("Ll"))
        except ValueError:
            return None
    if node.type == "identifier":
        return int_consts.get(_node_text(node, source_bytes))
    return None


def _classify_jca_algorithm(
    api_class: str,
    alg_literal: str,
    key_size: Optional[int] = None,
) -> Optional[tuple[str, str, Optional[str]]]:
    alg = alg_literal.upper()
    base = alg.split("/")[0]

    if "RSA" in alg:
        if api_class == "Signature" or "WITHRSA" in alg or api_class == "JcaContentSignerBuilder":
            return ("RSA", "signature", None)
        return ("RSA", "key exchange", None)

    if base == "ECDH" or (api_class == "KeyAgreement" and "ECDH" in alg):
        return ("ECDH", "key exchange", None)

    if base in ("EC", "ECDSA") or "WITHECDSA" in alg or api_class == "ECGenParameterSpec":
        role = "signature" if (api_class in ("Signature", "JcaContentSignerBuilder") or "ECDSA" in alg) else "signature"
        return ("ECC/ECDSA", role, alg_literal if api_class == "ECGenParameterSpec" else None)

    if base in ("DH", "DIFFIEHELLMAN") or "DIFFIEHELLMAN" in alg:
        return ("DH", "key exchange", None)

    if base == "DSA" or "WITHDSA" in alg:
        return ("DSA", "signature", None)

    if base in ("DESEDE", "3DES", "TRIPLE_DES"):
        return ("DES/3DES", "symmetric encryption", "DESede/3DES")

    if base == "DES":
        return ("DES/3DES", "symmetric encryption", "DES")

    if base in ("RC4", "ARCFOUR"):
        return ("RC4", "symmetric encryption", "RC4")

    if base == "BLOWFISH":
        return ("BLOWFISH", "symmetric encryption", "Blowfish")

    if base in ("SHA-1", "SHA1", "HMACSHA1"):
        return ("SHA-1", "hashing", "SHA-1")

    if base in ("MD5", "HMACMD5"):
        return ("MD5", "hashing", "MD5")

    return None


def analyze_java_file(rel_path: str, source_text: str) -> list[RawMatch]:
    """Run Tree-sitter Java AST traversal followed by regex heuristic scan."""
    source_bytes = source_text.encode("utf-8", errors="replace")
    parser = tree_sitter.Parser(JAVA_LANGUAGE)
    tree = parser.parse(source_bytes)
    root = tree.root_node

    str_consts, int_consts = _collect_constants(root, source_bytes)

    # First pass: collect kpg.initialize(keySize) keyed by variable identifier in file
    init_sizes: dict[str, int] = {}
    stack = [root]
    while stack:
        node = stack.pop()
        if node.type == "method_invocation":
            obj_node = node.child_by_field_name("object")
            name_node = node.child_by_field_name("name")
            args = _extract_args(node.child_by_field_name("arguments"), source_bytes)
            if obj_node and name_node and _node_text(name_node, source_bytes) == "initialize" and args:
                ks = _resolve_int(args[0], source_bytes, int_consts)
                if ks:
                    init_sizes[_node_text(obj_node, source_bytes)] = ks
        stack.extend(reversed(node.children))

    ast_matches: list[RawMatch] = []
    seen_lines: set[tuple[int, str]] = set()

    def add_match(
        line: int,
        family: str,
        role_hint: Optional[str] = None,
        key_size: Optional[int] = None,
        variant: Optional[str] = None,
    ) -> None:
        key = (line, family)
        if key in seen_lines:
            return
        seen_lines.add(key)
        ast_matches.append(
            RawMatch(
                file=rel_path,
                line=line,
                language="java",
                family=family,
                detected_by="regex+ast",
                role_hint=role_hint,
                key_size=key_size,
                variant=variant,
            )
        )

    stack = [root]
    while stack:
        node = stack.pop()

        if node.type == "method_invocation":
            obj_node = node.child_by_field_name("object")
            name_node = node.child_by_field_name("name")
            args = _extract_args(node.child_by_field_name("arguments"), source_bytes)
            if obj_node and name_node:
                obj_name = _node_text(obj_node, source_bytes).split(".")[-1]
                method_name = _node_text(name_node, source_bytes)
                line = node.start_point[0] + 1

                if method_name == "getInstance" and obj_name in (
                    "KeyPairGenerator",
                    "Signature",
                    "KeyAgreement",
                    "Cipher",
                    "MessageDigest",
                    "Mac",
                    "KeyGenerator",
                    "SecretKeyFactory",
                ) and args:
                    alg_str = _resolve_str(args[0], source_bytes, str_consts)
                    if alg_str:
                        # Check if assigned to a variable with a matching .initialize(size)
                        assigned_var = None
                        parent = node.parent
                        if parent and parent.type == "variable_declarator":
                            vname = parent.child_by_field_name("name")
                            if vname:
                                assigned_var = _node_text(vname, source_bytes)
                        elif parent and parent.type == "assignment_expression":
                            left = parent.child_by_field_name("left")
                            if left:
                                assigned_var = _node_text(left, source_bytes)

                        ks = init_sizes.get(assigned_var) if assigned_var else None
                        classified = _classify_jca_algorithm(obj_name, alg_str, key_size=ks)
                        if classified:
                            family, role_hint, variant = classified
                            add_match(line, family, role_hint=role_hint, key_size=ks, variant=variant)

        elif node.type == "object_creation_expression":
            type_node = node.child_by_field_name("type")
            args = _extract_args(node.child_by_field_name("arguments"), source_bytes)
            if type_node and args:
                type_name = _node_text(type_node, source_bytes).split(".")[-1]
                line = node.start_point[0] + 1
                if type_name == "ECGenParameterSpec":
                    curve = _resolve_str(args[0], source_bytes, str_consts)
                    if curve:
                        add_match(line, "ECC/ECDSA", role_hint="signature", variant=curve)
                elif type_name == "JcaContentSignerBuilder":
                    alg_str = _resolve_str(args[0], source_bytes, str_consts)
                    if alg_str:
                        classified = _classify_jca_algorithm(type_name, alg_str)
                        if classified:
                            family, role_hint, variant = classified
                            add_match(line, family, role_hint=role_hint, variant=variant)

        stack.extend(reversed(node.children))

    ast_lines = {m.line for m in ast_matches}
    regex_matches: list[RawMatch] = []
    for line_no, raw_line in enumerate(source_text.splitlines(), start=1):
        if line_no in ast_lines:
            continue
        for pattern, family, role_hint, variant in JAVA_REGEX_RULES:
            if pattern.search(raw_line):
                regex_matches.append(
                    RawMatch(
                        file=rel_path,
                        line=line_no,
                        language="java",
                        family=family,
                        detected_by="regex",
                        role_hint=role_hint,
                        variant=variant,
                    )
                )
                break

    return ast_matches + regex_matches
