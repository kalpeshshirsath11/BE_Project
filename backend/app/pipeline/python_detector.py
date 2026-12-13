from __future__ import annotations

import ast
import re
from typing import Optional

from app.pipeline.detector_types import RawMatch


# Regex rules for heuristic fallback (comments, dynamic calls, non-AST references)
PYTHON_REGEX_RULES: list[tuple[re.Pattern[str], str, Optional[str], Optional[str]]] = [
    (re.compile(r"\brsa\.generate_private_key\b|\bRSA\.generate\b|\brsa\.newkeys\b"), "RSA", "key exchange", None),
    (re.compile(r"\bec\.ECDH\b|\bset_ecdh_curve\b"), "ECDH", "key exchange", None),
    (re.compile(r"\bec\.ECDSA\b|\bec\.generate_private_key\b|\bSigningKey\.generate\b"), "ECC/ECDSA", "signature", None),
    (re.compile(r"\bdh\.generate_parameters\b"), "DH", "key exchange", None),
    (re.compile(r"\bdsa\.generate_parameters\b|\bDSA\.generate\b"), "DSA", "signature", None),
    (re.compile(r"\bDES3\.new\b|\bTripleDES\b"), "DES/3DES", "symmetric encryption", "3DES"),
    (re.compile(r"\bDES\.new\b"), "DES/3DES", "symmetric encryption", "DES"),
    (re.compile(r"\bARC4\.new\b"), "RC4", "symmetric encryption", "RC4"),
    (re.compile(r"\bBlowfish\.new\b"), "BLOWFISH", "symmetric encryption", "Blowfish"),
    (re.compile(r"\bhashlib\.sha1\b|\bhashes\.SHA1\b"), "SHA-1", "hashing", "SHA-1"),
    (re.compile(r"\bhashlib\.md5\b|\bhashes\.MD5\b"), "MD5", "hashing", "MD5"),
]


def _attr_chain(node: ast.AST) -> list[str]:
    parts: list[str] = []
    cur = node
    while isinstance(cur, ast.Attribute):
        parts.append(cur.attr)
        cur = cur.value
    if isinstance(cur, ast.Name):
        parts.append(cur.id)
    return list(reversed(parts))


def _const_int(node: Optional[ast.AST]) -> Optional[int]:
    if isinstance(node, ast.Constant) and isinstance(node.value, int) and not isinstance(node.value, bool):
        return node.value
    return None


def _const_str(node: Optional[ast.AST]) -> Optional[str]:
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    return None


def _keyword_arg(call: ast.Call, name: str) -> Optional[ast.AST]:
    for kw in call.keywords:
        if kw.arg == name:
            return kw.value
    return None


class _PythonCryptoVisitor(ast.NodeVisitor):
    def __init__(self, rel_path: str) -> None:
        self.rel_path = rel_path
        self.aliases: dict[str, str] = {}
        self.matches: list[RawMatch] = []
        self._seen_lines: set[tuple[int, str]] = set()

    def _add(
        self,
        line: int,
        family: str,
        *,
        role_hint: Optional[str] = None,
        key_size: Optional[int] = None,
        variant: Optional[str] = None,
    ) -> None:
        key = (line, family)
        if key in self._seen_lines:
            return
        self._seen_lines.add(key)
        self.matches.append(
            RawMatch(
                file=self.rel_path,
                line=line,
                language="python",
                family=family,
                detected_by="regex+ast",
                role_hint=role_hint,
                key_size=key_size,
                variant=variant,
            )
        )

    def _resolve_chain(self, node: ast.AST) -> str:
        parts = _attr_chain(node)
        if not parts:
            return ""
        head = self.aliases.get(parts[0], parts[0])
        return ".".join([head, *parts[1:]])

    def visit_Import(self, node: ast.Import) -> None:
        for alias in node.names:
            asname = alias.asname or alias.name.split(".")[0]
            if alias.asname:
                self.aliases[asname] = alias.name
            else:
                self.aliases[asname] = alias.name.split(".")[0]
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom) -> None:
        module = node.module or ""
        for alias in node.names:
            asname = alias.asname or alias.name
            full = f"{module}.{alias.name}" if module else alias.name
            self.aliases[asname] = full
        self.generic_visit(node)

    def visit_Call(self, node: ast.Call) -> None:
        fq = self._resolve_chain(node.func)
        fq_lower = fq.lower()
        line = getattr(node, "lineno", 1)

        # cryptography: rsa.generate_private_key(...)
        if fq.endswith("rsa.generate_private_key") or fq == "rsa.newkeys":
            ks_node = _keyword_arg(node, "key_size") or (
                node.args[1] if len(node.args) >= 2 else (node.args[0] if node.args else None)
            )
            self._add(line, "RSA", role_hint="signature", key_size=_const_int(ks_node))

        # PyCryptodome: Crypto.PublicKey.RSA.generate(...)
        elif fq.endswith(".RSA.generate") or fq == "RSA.generate":
            ks_node = _keyword_arg(node, "bits") or (node.args[0] if node.args else None)
            self._add(line, "RSA", role_hint="key exchange", key_size=_const_int(ks_node))

        # cryptography: padding.PKCS1v15 / OAEP or Crypto.Cipher.PKCS1_*
        elif "pkcs1_oaep.new" in fq_lower or "pkcs1_v1_5.new" in fq_lower:
            role = "signature" if "v1_5" in fq_lower else "key exchange"
            self._add(line, "RSA", role_hint=role)

        # cryptography: ec.ECDH() / .exchange(ec.ECDH(), ...)
        elif fq.endswith(".ECDH") or fq.endswith(".exchange"):
            has_ecdh_arg = any("ecdh" in self._resolve_chain(a).lower() for a in node.args)
            if fq.endswith(".ECDH") or has_ecdh_arg:
                self._add(line, "ECDH", role_hint="key exchange")

        # ssl.SSLContext.set_ecdh_curve(...)
        elif fq.endswith(".set_ecdh_curve") or fq == "set_ecdh_curve":
            curve = _const_str(node.args[0]) if node.args else None
            self._add(line, "ECDH", role_hint="key exchange", variant=curve)

        # cryptography: ec.generate_private_key(ec.SECP256R1()) / ec.ECDSA(...)
        elif fq.endswith("ec.generate_private_key") or fq.endswith(".ECDSA") or fq.endswith("SigningKey.generate"):
            variant = None
            if node.args:
                arg_fq = self._resolve_chain(node.args[0])
                if arg_fq:
                    variant = arg_fq.split(".")[-1]
            self._add(line, "ECC/ECDSA", role_hint="signature", variant=variant)

        # cryptography: dh.generate_parameters(...)
        elif fq.endswith("dh.generate_parameters"):
            ks_node = _keyword_arg(node, "key_size") or (node.args[1] if len(node.args) >= 2 else None)
            self._add(line, "DH", role_hint="key exchange", key_size=_const_int(ks_node))

        # cryptography / PyCryptodome: dsa.generate_parameters(...) / DSA.generate(...)
        elif fq.endswith("dsa.generate_parameters") or fq.endswith(".DSA.generate") or fq == "DSA.generate":
            ks_node = _keyword_arg(node, "key_size") or _keyword_arg(node, "bits") or (
                node.args[0] if node.args else None
            )
            self._add(line, "DSA", role_hint="signature", key_size=_const_int(ks_node))

        # PyCryptodome: DES3.new / DES.new / ARC4.new / Blowfish.new
        elif fq.endswith(".DES3.new") or fq == "DES3.new" or fq.endswith(".TripleDES"):
            self._add(line, "DES/3DES", role_hint="symmetric encryption", variant="3DES")
        elif fq.endswith(".DES.new") or fq == "DES.new":
            self._add(line, "DES/3DES", role_hint="symmetric encryption", variant="DES")
        elif fq.endswith(".ARC4.new") or fq == "ARC4.new":
            self._add(line, "RC4", role_hint="symmetric encryption", variant="RC4")
        elif fq.endswith(".Blowfish.new") or fq == "Blowfish.new":
            self._add(line, "BLOWFISH", role_hint="symmetric encryption", variant="Blowfish")

        # cryptography Cipher(algorithms.TripleDES(...))
        elif fq.endswith(".TripleDES"):
            self._add(line, "DES/3DES", role_hint="symmetric encryption", variant="3DES")

        # hashlib.sha1 / hashlib.md5 / hashlib.new("sha1"|"md5") / hashes.SHA1 / MD5
        elif fq.endswith("hashlib.sha1") or fq.endswith("hashes.SHA1") or fq.endswith(".SHA1.new"):
            self._add(line, "SHA-1", role_hint="hashing", variant="SHA-1")
        elif fq.endswith("hashlib.md5") or fq.endswith("hashes.MD5") or fq.endswith(".MD5.new"):
            self._add(line, "MD5", role_hint="hashing", variant="MD5")
        elif fq.endswith("hashlib.new"):
            algo_name = _const_str(node.args[0]) if node.args else None
            if algo_name and algo_name.lower() in ("sha1", "sha-1"):
                self._add(line, "SHA-1", role_hint="hashing", variant="SHA-1")
            elif algo_name and algo_name.lower() == "md5":
                self._add(line, "MD5", role_hint="hashing", variant="MD5")

        # PyJWT: jwt.encode(..., algorithm="RS256"|"ES256"|"PS256")
        elif fq.endswith("jwt.encode") or fq.endswith("jwt.decode"):
            alg_node = _keyword_arg(node, "algorithm")
            alg = (_const_str(alg_node) or "").upper()
            if alg.startswith(("RS", "PS")):
                self._add(line, "RSA", role_hint="signature", variant=alg)
            elif alg.startswith("ES"):
                self._add(line, "ECC/ECDSA", role_hint="signature", variant=alg)

        self.generic_visit(node)


def analyze_python_file(rel_path: str, source_text: str) -> list[RawMatch]:
    """Run AST analysis followed by regex heuristic scan on a Python source file."""
    ast_matches: list[RawMatch] = []
    try:
        tree = ast.parse(source_text, filename=rel_path)
        visitor = _PythonCryptoVisitor(rel_path)
        visitor.visit(tree)
        ast_matches = visitor.matches
    except SyntaxError:
        ast_matches = []

    ast_lines = {m.line for m in ast_matches}
    regex_matches: list[RawMatch] = []

    for line_no, raw_line in enumerate(source_text.splitlines(), start=1):
        if line_no in ast_lines:
            continue
        for pattern, family, role_hint, variant in PYTHON_REGEX_RULES:
            if pattern.search(raw_line):
                regex_matches.append(
                    RawMatch(
                        file=rel_path,
                        line=line_no,
                        language="python",
                        family=family,
                        detected_by="regex",
                        role_hint=role_hint,
                        variant=variant,
                    )
                )
                break

    return ast_matches + regex_matches
