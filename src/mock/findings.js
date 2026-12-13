/**
 * Realistic mock findings conforming to the data contract:
 * {
 *   id, file, line, language, algorithm, role,
 *   severity: "critical" | "high" | "medium" | "low",
 *   detectedBy: "regex" | "regex+ast",
 *   snippet: { startLine, lines: [] },
 *   explanation,
 *   recommendation: { target, note }
 * }
 */

export const mockFindingsScan1 = [
  {
    id: "find-01",
    file: "services/payment/crypto_signer.py",
    line: 42,
    language: "python",
    algorithm: "RSA-1024",
    role: "signature",
    severity: "critical",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 38,
      lines: [
        "from cryptography.hazmat.primitives.asymmetric import rsa",
        "from cryptography.hazmat.backends import default_backend",
        "",
        "def generate_legacy_signing_key():",
        "    private_key = rsa.generate_private_key(public_exponent=65537, key_size=1024, backend=default_backend())",
        "    return private_key",
        "",
        "def export_public_bytes(key):"
      ]
    },
    explanation: "Legacy RSA key generation with 1024-bit modulus. Vulnerable to Shor's algorithm on Cryptographically Relevant Quantum Computers (CRQCs) and already substandard under classical NIST SP 800-131A guidelines.",
    recommendation: {
      target: "ML-DSA",
      note: "Migrate digital signature verification to FIPS 204 (ML-DSA-65 or ML-DSA-87). For transitional backward compatibility, consider a hybrid classical-PQC dual-signing container."
    }
  },
  {
    id: "find-02",
    file: "src/main/java/com/pict/gateway/TokenService.java",
    line: 118,
    language: "java",
    algorithm: "RSA-2048",
    role: "key exchange",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 114,
      lines: [
        "    public KeyPair generateSessionKeyPair() throws NoSuchAlgorithmException {",
        "        // Initialize standard RSA generator for token envelope encryption",
        "        KeyPairGenerator kpg = KeyPairGenerator.getInstance(\"RSA\");",
        "        kpg.initialize(2048);",
        "        return kpg.generateKeyPair();",
        "    }"
      ]
    },
    explanation: "Standard 2048-bit RSA key pair generation. While compliant with current classical standards, discrete integer factorization is solvable in polynomial time via Shor's algorithm on a sufficiently sized quantum machine.",
    recommendation: {
      target: "ML-KEM",
      note: "Adopt NIST FIPS 203 (ML-KEM-768 or ML-KEM-1024) for session key encapsulation. Verify that Bouncy Castle 1.78+ or OpenJDK PQC security providers are enabled in your classpath."
    }
  },
  {
    id: "find-03",
    file: "src/main/java/com/pict/gateway/SignatureValidator.java",
    line: 64,
    language: "java",
    algorithm: "RSA",
    role: "signature",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 60,
      lines: [
        "    public boolean verifyWebhookSignature(byte[] payload, byte[] signatureBytes, PublicKey key) {",
        "        try {",
        "            Signature signer = Signature.getInstance(\"SHA256withRSA\");",
        "            signer.initVerify(key);",
        "            signer.update(payload);",
        "            return signer.verify(signatureBytes);"
      ]
    },
    explanation: "Digital signature verification using SHA256withRSA. The underlying RSA public key mechanism can be forged if the private exponent is reconstructed via Shor's quantum algorithm.",
    recommendation: {
      target: "ML-DSA",
      note: "Replace with NIST FIPS 204 (ML-DSA). If stateless verification is strictly mandated for firmware or audit certificates, evaluate SLH-DSA (FIPS 205)."
    }
  },
  {
    id: "find-04",
    file: "services/payment/handshake.py",
    line: 89,
    language: "python",
    algorithm: "ECDH",
    role: "key exchange",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 85,
      lines: [
        "from cryptography.hazmat.primitives.asymmetric import ec",
        "",
        "def establish_ephemeral_agreement(peer_public_key):",
        "    ephemeral_key = ec.generate_private_key(ec.SECP256R1())",
        "    shared_key = ephemeral_key.exchange(ec.ECDH(), peer_public_key)",
        "    return shared_key"
      ]
    },
    explanation: "Elliptic Curve Diffie-Hellman (ECDH) key agreement over curve SECP256R1. Vulnerable to 'Harvest-Now, Decrypt-Later' (HNDL) attacks where encrypted network sessions are captured today and decrypted once a CRQC is operational.",
    recommendation: {
      target: "ML-KEM",
      note: "Transition key exchange to ML-KEM-768 (FIPS 203) or an X25519+ML-KEM-768 hybrid KEM to preserve classical defense while adopting quantum resistance."
    }
  },
  {
    id: "find-05",
    file: "src/main/java/com/pict/gateway/KeyExchange.java",
    line: 210,
    language: "java",
    algorithm: "ECDH",
    role: "key exchange",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 206,
      lines: [
        "    public byte[] computeSharedSecret(PrivateKey myPrivate, PublicKey peerPublic) throws Exception {",
        "        KeyAgreement ka = KeyAgreement.getInstance(\"ECDH\");",
        "        ka.init(myPrivate);",
        "        ka.doPhase(peerPublic, true);",
        "        return ka.generateSecret();",
        "    }"
      ]
    },
    explanation: "Java Cryptography Architecture (JCA) KeyAgreement using standard ECDH. The discrete logarithm problem on elliptic curves is vulnerable to Shor's algorithm.",
    recommendation: {
      target: "ML-KEM",
      note: "Adopt NIST FIPS 203 ML-KEM. Ensure that underlying transport protocols (such as TLS 1.3) negotiate Kyber/ML-KEM cipher groups."
    }
  },
  {
    id: "find-06",
    file: "services/payment/diffie_hellman.py",
    line: 34,
    language: "python",
    algorithm: "Diffie-Hellman",
    role: "key exchange",
    severity: "critical",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 30,
      lines: [
        "from cryptography.hazmat.primitives.asymmetric import dh",
        "",
        "def create_dh_parameters():",
        "    parameters = dh.generate_parameters(generator=2, key_size=1024)",
        "    return parameters.generate_private_key()",
        ""
      ]
    },
    explanation: "Classical finite-field Diffie-Hellman with sub-standard 1024-bit modulus. Finite field discrete logarithms are vulnerable to both classical index calculus and quantum polynomial-time Shor solver.",
    recommendation: {
      target: "ML-KEM",
      note: "Replace classical Diffie-Hellman key exchange directly with ML-KEM-768 encapsulation."
    }
  },
  {
    id: "find-07",
    file: "src/main/java/com/pict/gateway/DHCipher.java",
    line: 52,
    language: "java",
    algorithm: "Diffie-Hellman",
    role: "key exchange",
    severity: "critical",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 48,
      lines: [
        "    public KeyPair generateDhPair() throws NoSuchAlgorithmException {",
        "        KeyPairGenerator kpg = KeyPairGenerator.getInstance(\"DH\");",
        "        kpg.initialize(1024);",
        "        return kpg.generateKeyPair();",
        "    }"
      ]
    },
    explanation: "Finite-field Diffie-Hellman generator initialized with 1024-bit parameters. Weak under classical security criteria and fully breakable under quantum cryptanalysis.",
    recommendation: {
      target: "ML-KEM",
      note: "Deprecate DH group negotiation in favor of ML-KEM (FIPS 203)."
    }
  },
  {
    id: "find-08",
    file: "services/payment/legacy_vault.py",
    line: 18,
    language: "python",
    algorithm: "DES/3DES",
    role: "symmetric encryption",
    severity: "medium",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 14,
      lines: [
        "from Crypto.Cipher import DES3",
        "",
        "def encrypt_card_pin(key_bytes, pin_payload):",
        "    cipher = DES3.new(key_bytes, DES3.MODE_CBC)",
        "    return cipher.encrypt(pin_payload)",
        ""
      ]
    },
    explanation: "Triple-DES (3DES / DESede) symmetric block cipher. In addition to classical Sweet32 birthday attack risks, Grover's algorithm halves effective symmetric bit strength to 56–84 bits.",
    recommendation: {
      target: "AES-256-GCM",
      note: "Migrate storage encryption to AES-256-GCM. AES with 256-bit keys retains an effective 128-bit quantum security margin under Grover's algorithm."
    }
  },
  {
    id: "find-09",
    file: "src/main/java/com/pict/gateway/LegacyStorage.java",
    line: 77,
    language: "java",
    algorithm: "DES/3DES",
    role: "symmetric encryption",
    severity: "medium",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 73,
      lines: [
        "    public byte[] decryptCustomerRecord(byte[] cipherText, Key secretKey, IvParameterSpec iv) throws Exception {",
        "        Cipher cipher = Cipher.getInstance(\"DESede/CBC/PKCS5Padding\");",
        "        cipher.init(Cipher.DECRYPT_MODE, secretKey, iv);",
        "        return cipher.doFinal(cipherText);",
        "    }"
      ]
    },
    explanation: "Triple DES algorithm (DESede) invocation in CBC mode. NIST has formally retired Triple DES for new applications, and Grover's algorithm further degrades key search complexity.",
    recommendation: {
      target: "AES-256-GCM",
      note: "Switch to authenticated AES-256-GCM encryption."
    }
  },
  {
    id: "find-10",
    file: "services/payment/integrity.py",
    line: 53,
    language: "python",
    algorithm: "SHA-1/MD5",
    role: "hashing",
    severity: "low",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 49,
      lines: [
        "import hashlib",
        "",
        "def compute_transaction_checksum(record_string):",
        "    digest = hashlib.sha1(record_string.encode('utf-8')).hexdigest()",
        "    return digest",
        ""
      ]
    },
    explanation: "Cryptographic hash function SHA-1 utilized for transaction checksums. SHA-1 has demonstrated classical collision weaknesses and weak quantum collision bounds under Brassard-Høyer-Tapp (BHT) algorithm.",
    recommendation: {
      target: "SHA-256/SHA-3",
      note: "Replace SHA-1 with SHA-256, SHA-384, or SHA3-256. NIST recommends minimum SHA-256 for collision resistance."
    }
  },
  {
    id: "find-11",
    file: "src/main/java/com/pict/gateway/MessageDigestHelper.java",
    line: 39,
    language: "java",
    algorithm: "SHA-1/MD5",
    role: "hashing",
    severity: "low",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 35,
      lines: [
        "    public static byte[] hashAuditEntry(byte[] rawAudit) throws NoSuchAlgorithmException {",
        "        MessageDigest md = MessageDigest.getInstance(\"SHA-1\");",
        "        return md.digest(rawAudit);",
        "    }"
      ]
    },
    explanation: "SHA-1 message digest instance. Susceptible to collision vulnerabilities; collision search is accelerated by quantum algorithms.",
    recommendation: {
      target: "SHA-256/SHA-3",
      note: "Update to SHA-256 or SHA-512 digest algorithms."
    }
  },
  {
    id: "find-12",
    file: "services/payment/sandbox_config.py",
    line: 31,
    language: "python",
    algorithm: "RSA",
    role: "key exchange",
    severity: "low",
    detectedBy: "regex",
    snippet: {
      startLine: 27,
      lines: [
        "DEBUG_ENABLE_SANDBOX = True",
        "MOCK_AUTH_HEADER = 'Bearer test-sandbox-token'",
        "# TODO: evaluate rsa.generate_private_key for sandbox credentials once testbed is ready",
        "SANDBOX_API_TIMEOUT = 30",
        "DEFAULT_REGION = 'ap-south-1'"
      ]
    },
    explanation: "Regex pattern match detected inside a developer comment. AST structural traversal did not detect any executable call or function invocation node. Flagged as an informational notice for manual triage.",
    recommendation: {
      target: "ML-KEM",
      note: "No executable code alteration required if verified as a comment. Confirm that no dynamic reflection loads this pattern."
    }
  },
  {
    id: "find-13",
    file: "services/payment/ecdsa_signer.py",
    line: 62,
    language: "python",
    algorithm: "ECC/ECDSA",
    role: "signature",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 58,
      lines: [
        "from cryptography.hazmat.primitives.asymmetric import ec",
        "from cryptography.hazmat.primitives import hashes",
        "",
        "def sign_jwt_claims(private_key, claims_bytes):",
        "    signature = private_key.sign(claims_bytes, ec.ECDSA(hashes.SHA256()))",
        "    return signature"
      ]
    },
    explanation: "ECDSA digital signature using SHA-256. While SHA-256 remains resilient, the elliptic curve discrete logarithm problem is breakable by Shor's algorithm.",
    recommendation: {
      target: "ML-DSA",
      note: "Plan transition to NIST FIPS 204 (ML-DSA). In web token environments, watch for emerging RFC drafts specifying PQC JSON Web Signatures (JWS)."
    }
  },
  {
    id: "find-14",
    file: "src/main/java/com/pict/gateway/CertificateManager.java",
    line: 145,
    language: "java",
    algorithm: "RSA-2048",
    role: "signature",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 141,
      lines: [
        "    public X509Certificate selfSignRootCert(KeyPair pair) throws Exception {",
        "        X500Name issuer = new X500Name(\"CN=PICT Root CA, O=PICT Gateway\");",
        "        ContentSigner signer = new JcaContentSignerBuilder(\"SHA256withRSA\").build(pair.getPrivate());",
        "        // Build standard v3 certificate",
        "        X509v3CertificateBuilder builder = new JcaX509v3CertificateBuilder(issuer, BigInteger.ONE, new Date(), new Date(System.currentTimeMillis() + 864000000L), issuer, pair.getPublic());",
        "        return new JcaX509CertificateConverter().getCertificate(builder.build(signer));",
        "    }"
      ]
    },
    explanation: "X.509 Root CA certificate signing using SHA256withRSA. Certificates with long validity horizons (e.g., Root and Intermediate CAs) are particularly vulnerable to future quantum cryptanalysis.",
    recommendation: {
      target: "ML-DSA",
      note: "Adopt dual-certificate or hybrid PKI standards (e.g. IETF draft-ietf-lamps-cert-binding-for-multi-auth) incorporating ML-DSA or SLH-DSA."
    }
  },
  {
    id: "find-15",
    file: "services/payment/keystore.py",
    line: 104,
    language: "python",
    algorithm: "RSA",
    role: "key exchange",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 100,
      lines: [
        "from Crypto.PublicKey import RSA",
        "",
        "def generate_store_key():",
        "    key = RSA.generate(2048)",
        "    return key.export_key('PEM')"
      ]
    },
    explanation: "PyCryptodome RSA.generate call with 2048-bit modulus. Shor's algorithm weakens RSA security regardless of key length.",
    recommendation: {
      target: "ML-KEM",
      note: "Migrate key exchange and storage envelope encryption to ML-KEM-768."
    }
  },
  {
    id: "find-16",
    file: "src/main/java/com/pict/gateway/DigestCache.java",
    line: 28,
    language: "java",
    algorithm: "SHA-1/MD5",
    role: "hashing",
    severity: "low",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 24,
      lines: [
        "    public String computeQuickETag(byte[] resource) throws NoSuchAlgorithmException {",
        "        MessageDigest md5 = MessageDigest.getInstance(\"MD5\");",
        "        byte[] hash = md5.digest(resource);",
        "        return Hex.encodeHexString(hash);",
        "    }"
      ]
    },
    explanation: "MD5 hash used for caching ETag identifiers. While not directly leveraged for signatures here, MD5 is severely broken classically and should be expunged from secure pipelines.",
    recommendation: {
      target: "SHA-256/SHA-3",
      note: "Replace MD5 with SHA-256 or truncated SHA-256 for cache collision resistance."
    }
  },
  {
    id: "find-17",
    file: "services/payment/tls_adapter.py",
    line: 73,
    language: "python",
    algorithm: "ECC/ECDSA",
    role: "signature",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 69,
      lines: [
        "import ssl",
        "",
        "def configure_ssl_context():",
        "    ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)",
        "    ctx.set_ecdh_curve('prime256v1')",
        "    return ctx"
      ]
    },
    explanation: "Explicit configuration of prime256v1 (SECP256R1) curve for TLS ECDH key exchange. Vulnerable to quantum discrete log attacks.",
    recommendation: {
      target: "ML-KEM",
      note: "Configure OpenSSL 3.2+ or modern web servers with hybrid X25519MLKEM768 curves."
    }
  },
  {
    id: "find-18",
    file: "src/main/java/com/pict/gateway/AuthCipher.java",
    line: 91,
    language: "java",
    algorithm: "DES/3DES",
    role: "symmetric encryption",
    severity: "medium",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 87,
      lines: [
        "    public Cipher getLegacyBlockCipher() throws Exception {",
        "        // Fallback for legacy merchant terminal connectivity",
        "        return Cipher.getInstance(\"DES/CBC/NoPadding\");",
        "    }"
      ]
    },
    explanation: "Single DES algorithm invocation with 56-bit effective key. Insecure classically and trivial to break via Grover's algorithm with quadratic speedup.",
    recommendation: {
      target: "AES-256-GCM",
      note: "Immediately deprecate single DES and upgrade merchant terminal protocol to AES-256."
    }
  },
  {
    id: "find-19",
    file: "services/payment/dsa_signer.py",
    line: 47,
    language: "python",
    algorithm: "DSA",
    role: "signature",
    severity: "critical",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 43,
      lines: [
        "from cryptography.hazmat.primitives.asymmetric import dsa",
        "",
        "def create_dsa_signer():",
        "    params = dsa.generate_parameters(key_size=1024)",
        "    return params.generate_private_key()",
        ""
      ]
    },
    explanation: "Legacy Digital Signature Algorithm (DSA) with 1024-bit L parameter. Broken by quantum discrete log and deprecated across all current standards.",
    recommendation: {
      target: "ML-DSA",
      note: "Migrate signature generation to NIST FIPS 204 (ML-DSA-65)."
    }
  },
  {
    id: "find-20",
    file: "src/main/java/com/pict/gateway/PaymentKeyPairGen.java",
    line: 160,
    language: "java",
    algorithm: "ECC/ECDSA",
    role: "signature",
    severity: "high",
    detectedBy: "regex+ast",
    snippet: {
      startLine: 156,
      lines: [
        "    public KeyPair generateEcSigningPair() throws Exception {",
        "        KeyPairGenerator kpg = KeyPairGenerator.getInstance(\"EC\");",
        "        kpg.initialize(new ECGenParameterSpec(\"secp384r1\"));",
        "        return kpg.generateKeyPair();",
        "    }"
      ]
    },
    explanation: "Elliptic curve key pair generation on curve secp384r1 for digital signatures. Shor's algorithm solves elliptic curve discrete logarithms in polynomial time.",
    recommendation: {
      target: "ML-DSA",
      note: "Transition to ML-DSA-87 (Category 5 quantum security) for equivalent high-security assurances."
    }
  },
  {
    id: "find-21",
    file: "src/main/java/com/pict/gateway/LegacyPasswordHasher.java",
    line: 58,
    language: "java",
    algorithm: "SHA-1/MD5",
    role: "hashing",
    severity: "low",
    detectedBy: "regex",
    snippet: {
      startLine: 54,
      lines: [
        "    public String hashUserSaltedPassword(String password, String salt) throws Exception {",
        "        // Legacy v1 customer accounts",
        "        MessageDigest md = MessageDigest.getInstance(\"SHA-1\");",
        "        md.update(salt.getBytes(StandardCharsets.UTF_8));",
        "        return Base64.getEncoder().encodeToString(md.digest(password.getBytes(StandardCharsets.UTF_8)));",
        "    }"
      ]
    },
    explanation: "Salted SHA-1 hashing used for password verification in legacy accounts. Obsolete hash construct subject to collision and GPU cracking; should be migrated regardless of quantum concerns.",
    recommendation: {
      target: "SHA-256/SHA-3",
      note: "Migrate to Argon2id or PBKDF2 with SHA-256/SHA-512 for password derivation."
    }
  }
];
