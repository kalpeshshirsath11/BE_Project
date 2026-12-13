from __future__ import annotations

from app.pipeline.aggregator import aggregate_findings
from app.pipeline.java_detector import analyze_java_file
from app.pipeline.python_detector import analyze_python_file


def test_python_ast_and_regex_detection() -> None:
    code = """
from cryptography.hazmat.primitives.asymmetric import rsa, ec, dh
import hashlib

def create_keys():
    k = rsa.generate_private_key(public_exponent=65537, key_size=1024)
    # TODO: rsa.generate_private_key(key_size=2048)
    ec_key = ec.generate_private_key(ec.SECP256R1())
    shared = ec_key.exchange(ec.ECDH(), ec_key.public_key())
    h = hashlib.sha1(b"data").hexdigest()
    return k, shared, h
""".lstrip()

    matches = analyze_python_file("services/crypto.py", code)
    findings = aggregate_findings(matches, {"services/crypto.py": code.splitlines()})

    algos = {(f.algorithm, f.detectedBy, f.severity) for f in findings}
    assert ("RSA-1024", "regex+ast", "critical") in algos
    assert ("ECC/ECDSA", "regex+ast", "high") in algos
    assert ("ECDH", "regex+ast", "high") in algos
    assert ("SHA-1/MD5", "regex+ast", "low") in algos
    # Commented-out pattern should be flagged as regex-only heuristic (low severity)
    assert ("RSA", "regex", "low") in algos


def test_java_tree_sitter_and_regex_detection() -> None:
    java_code = """
import java.security.*;
import javax.crypto.*;
import java.security.spec.ECGenParameterSpec;

public class CryptoSample {
    public void run() throws Exception {
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA");
        kpg.initialize(1024);
        Signature sig = Signature.getInstance("SHA256withRSA");
        KeyAgreement ka = KeyAgreement.getInstance("ECDH");
        Cipher c = Cipher.getInstance("DESede/CBC/PKCS5Padding");
        MessageDigest md = MessageDigest.getInstance("MD5");
        ECGenParameterSpec spec = new ECGenParameterSpec("secp384r1");
        // Cipher.getInstance("DES/ECB/NoPadding");
    }
}
""".lstrip()

    matches = analyze_java_file("src/CryptoSample.java", java_code)
    findings = aggregate_findings(matches, {"src/CryptoSample.java": java_code.splitlines()})

    by_algo = {(f.algorithm, f.role, f.severity, f.detectedBy) for f in findings}
    assert ("RSA-1024", "key exchange", "critical", "regex+ast") in by_algo
    assert ("RSA", "signature", "high", "regex+ast") in by_algo
    assert ("ECDH", "key exchange", "high", "regex+ast") in by_algo
    assert ("DES/3DES", "symmetric encryption", "medium", "regex+ast") in by_algo
    assert ("SHA-1/MD5", "hashing", "low", "regex+ast") in by_algo
    assert ("ECC/ECDSA", "signature", "high", "regex+ast") in by_algo
    # Comment line regex fallback
    assert ("DES/3DES", "symmetric encryption", "low", "regex") in by_algo
