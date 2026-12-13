from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, Optional


@dataclass(frozen=True)
class CryptoClassification:
    algorithm: str
    role: str
    severity: Literal["critical", "high", "medium", "low"]
    explanation: str
    target: str
    note: str


def classify_finding(
    family: str,
    *,
    role_hint: Optional[str] = None,
    key_size: Optional[int] = None,
    variant: Optional[str] = None,
    detected_by: Literal["regex", "regex+ast"] = "regex+ast",
) -> CryptoClassification:
    """
    Map a detected cryptographic primitive to standardized algorithm label,
    role, quantum risk severity, cryptanalysis rationale, and NIST PQC target.
    """
    fam = family.upper()

    if fam == "RSA":
        algo = f"RSA-{key_size}" if key_size else "RSA"
        role = role_hint or "key exchange"
        is_sig = "signature" in role.lower()
        target = "ML-DSA" if is_sig else "ML-KEM"

        if key_size is not None and key_size < 2048:
            severity: Literal["critical", "high", "medium", "low"] = "critical"
            explanation = (
                f"Legacy RSA key usage with {key_size}-bit modulus. Vulnerable to Shor's algorithm "
                "on Cryptographically Relevant Quantum Computers (CRQCs) and already substandard "
                "under classical NIST SP 800-131A guidelines."
            )
        else:
            severity = "high"
            size_note = f"{key_size}-bit " if key_size else ""
            explanation = (
                f"Classical {size_note}RSA public-key primitive. Integer factorization is solvable "
                "in polynomial time via Shor's algorithm on a CRQC, exposing keys and signatures "
                "to Harvest-Now, Decrypt-Later (HNDL) threats."
            )

        note = (
            "Migrate digital signatures to NIST FIPS 204 (ML-DSA-65 or ML-DSA-87); evaluate "
            "FIPS 205 (SLH-DSA) for stateless long-lived artifacts."
            if is_sig
            else "Adopt NIST FIPS 203 (ML-KEM-768 or ML-KEM-1024) for key encapsulation, "
            "or deploy a hybrid classical-PQC KEM during transition."
        )

    elif fam == "ECDH":
        algo = "ECDH"
        role = "key exchange"
        severity = "high"
        target = "ML-KEM"
        curve_note = f" over curve {variant}" if variant else ""
        explanation = (
            f"Elliptic Curve Diffie-Hellman (ECDH) key agreement{curve_note}. Elliptic curve "
            "discrete logarithms are solvable via Shor's algorithm, leaving captured sessions "
            "exposed to Harvest-Now, Decrypt-Later (HNDL) attacks."
        )
        note = (
            "Transition key exchange to NIST FIPS 203 (ML-KEM-768) or an X25519+ML-KEM-768 "
            "hybrid KEM."
        )

    elif fam in ("ECC", "ECDSA", "ECC/ECDSA"):
        algo = "ECC/ECDSA"
        role = role_hint or "signature"
        severity = "high"
        target = "ML-DSA" if "signature" in role else "ML-KEM"
        curve_note = f" ({variant})" if variant else ""
        explanation = (
            f"Elliptic Curve Cryptography{curve_note} relies on the elliptic curve discrete "
            "logarithm problem, which Shor's algorithm solves in polynomial time on a CRQC."
        )
        note = (
            "Plan migration to NIST FIPS 204 (ML-DSA-65 or ML-DSA-87) for digital signatures."
            if target == "ML-DSA"
            else "Transition elliptic curve key establishment to NIST FIPS 203 (ML-KEM-768)."
        )

    elif fam in ("DH", "DIFFIE-HELLMAN"):
        algo = "Diffie-Hellman"
        role = "key exchange"
        if key_size is not None and key_size < 2048:
            severity = "critical"
            explanation = (
                f"Classical finite-field Diffie-Hellman with weak {key_size}-bit modulus. "
                "Vulnerable to both classical index calculus and quantum polynomial-time Shor solvers."
            )
        else:
            severity = "high"
            explanation = (
                "Classical finite-field Diffie-Hellman key agreement. Finite-field discrete "
                "logarithms are broken in polynomial time by Shor's algorithm."
            )
        target = "ML-KEM"
        note = "Replace finite-field Diffie-Hellman key exchange with NIST FIPS 203 (ML-KEM-768)."

    elif fam == "DSA":
        algo = "DSA"
        role = "signature"
        severity = "critical" if (key_size is None or key_size < 2048) else "high"
        explanation = (
            "Legacy Digital Signature Algorithm (DSA). Deprecated under modern classical "
            "baselines and breakable via Shor's quantum discrete logarithm algorithm."
        )
        target = "ML-DSA"
        note = "Migrate signature generation and verification to NIST FIPS 204 (ML-DSA-65)."

    elif fam in ("DES", "3DES", "DES/3DES", "DESEDE"):
        algo = "DES/3DES"
        role = "symmetric encryption"
        severity = "medium"
        label = variant or "DES/3DES"
        explanation = (
            f"Legacy symmetric block cipher ({label}). Vulnerable to classical Sweet32/small-key "
            "attacks, while Grover's algorithm halves effective symmetric security strength."
        )
        target = "AES-256-GCM"
        note = (
            "Migrate symmetric encryption to authenticated AES-256-GCM, which preserves a "
            "128-bit effective security margin under Grover's algorithm."
        )

    elif fam in ("RC4", "BLOWFISH"):
        algo = variant or fam
        role = "symmetric encryption"
        severity = "medium"
        explanation = (
            f"Weak or retired symmetric cipher ({algo}). Exhibits classical key/bias flaws and "
            "insufficient post-quantum security margin under Grover's search speedup."
        )
        target = "AES-256-GCM"
        note = "Replace legacy cipher usage with authenticated AES-256-GCM or ChaCha20-Poly1305."

    elif fam in ("SHA-1", "SHA1", "MD5", "SHA-1/MD5"):
        algo = "SHA-1/MD5"
        role = "hashing"
        severity = "low"
        digest_name = variant or "SHA-1/MD5"
        explanation = (
            f"Legacy cryptographic hash function ({digest_name}). Exhibits classical collision "
            "weaknesses and weakened collision bounds under quantum BHT search."
        )
        target = "SHA-256/SHA-3"
        note = (
            "Replace MD5/SHA-1 with SHA-256, SHA-384, or SHA3-256 (or Argon2id/PBKDF2-SHA256 "
            "if used for password derivation)."
        )

    else:
        algo = variant or fam
        role = role_hint or "symmetric encryption"
        severity = "low"
        explanation = (
            f"Cryptographic primitive pattern ({algo}) identified for post-quantum readiness review."
        )
        target = "AES-256-GCM"
        note = "Review primitive parameters against NIST FIPS 203/204/205 and SP 800-131A guidance."

    if detected_by == "regex":
        severity = "low"
        explanation = (
            "Regex heuristic match without a verified executable AST call node (for example inside "
            "a comment, string literal, or dynamic wrapper). " + explanation
        )

    return CryptoClassification(
        algorithm=algo,
        role=role,
        severity=severity,
        explanation=explanation,
        target=target,
        note=note,
    )
