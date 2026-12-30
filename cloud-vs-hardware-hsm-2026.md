# Beyond Single-Vendor Trust: Cloud HSMs vs. Hardware HSMs in the Post-Quantum Era (2026)

**Sovereign Multi-Cloud + Local Threshold Custody (M-of-N), Native FIPS 203/204 Silicon Realities, and Sub-Millisecond Pure-PQ Network PKI**

*Hanzo AI Research — Hanzo AI, Inc. · San Francisco, CA (`https://hanzo.ai`) — December 2026*  
*Cross-Ecosystem Standards: Lux `LP-7410`, `LP-7420`, `LP-7430`, `LP-7325` · Hanzo `HIP-1509`, `HIP-1510`, `HIP-0120`, `HIP-0409`, `HIP-0413` · Zoo `ZIP-0014`, `ZIP-0822`, `ZIP-0823`*

---

## Executive Summary

December 2026 marks a structural turning point in cryptographic infrastructure. Three forces have converged simultaneously:

1. **FIPS 140-2 sunsetted in September 2026**, making **FIPS 140-3 Level 3/4** the baseline compliance bar for institutional key management and custody.
2. **NIST Post-Quantum Cryptography (PQC) standards — FIPS 203 (`ML-KEM`), FIPS 204 (`ML-DSA`), and FIPS 205 (`SLH-DSA`) — moved from draft to production**, exposing a wide gap between software readiness and physical HSM silicon readiness.
3. **Single-vendor trust is dead.** Putting a root key inside a single hyperscaler KMS exposes an organization to cloud outages, account lockouts, and single-jurisdiction subpoenas; putting it inside a single on-premises hardware box exposes it to physical theft, site fire, and six-figure CapEx/maintenance lock-in.

This paper evaluates the real 2026 landscape across **Cloud HSMs**, **on-premises PCIe Hardware HSMs**, **affordable USB/embedded HSMs & TPM 2.0**, and **Confidential Computing enclaves**. We analyze **actual native `ML-KEM-1024` / `ML-DSA-65` silicon availability**, **real-world signing latency & throughput physics**, and **production red-team failure modes**, and present the **Hanzo Sovereign 3-of-6 / 4-of-6 Multi-Cloud + Local Fast Threshold Architecture** — formally standardized across Lux (`LP-7410`, `LP-7420`, `LP-7430`), Hanzo (`HIP-1509`, `HIP-1510`), and Zoo (`ZIP-0822`, `ZIP-0823`) — an architecture that achieves:

- **Zero single-cloud (and zero two-cloud) compromise** across AWS, Google Cloud, and Microsoft Azure.
- **Sub-millisecond hot-path signing (`0.08–5 ms`, `10,000–50,000+ ops/s`)** with **zero WAN calls on the hot path**.
- **100% offline reboot survival** during a complete internet outage, paired with **100% cloud disaster recovery** in a total on-premises site loss.
- **Native 3-Tier Pure-PQ Internal Network PKI (`ML-DSA-65` + `ML-KEM-1024`)** today — without waiting for hyperscaler Private CA PQC timelines in 2027.

---

## 1. The 2026 HSM Landscape: Cloud vs. PCIe vs. Edge Hardware

Organizations evaluating HSMs in 2026 face four fundamentally distinct hardware tiers. Marketing claims frequently blur the line between *software-emulated cloud KMS*, *multi-tenant cloud HSMs*, *dedicated single-tenant HSMs*, and *local tamper-resistant silicon*.

### 1.1 Cloud KMS & Cloud HSM Services (OpEx Model)

| Platform | Underlying Boundary | Native `ML-DSA-65` (FIPS 204) | Native `ML-KEM-1024` (FIPS 203) | Protection Level for PQC (Dec 2026) | Typical Cost |
|---|---|---|---|---|---|
| **AWS KMS** | AWS FIPS 140-3 L3 HSM fleet | **GA** (`ML_DSA_65` / `ML_DSA_SHAKE_256`) | **GA** (KMS / hybrid TLS) | **Physical FIPS 140-3 L3 HSM fleet** | ~$1/key/mo + $0.03/10k ops |
| **AWS CloudHSM (`hsm2m.medium`)** | Single-tenant FIPS 140-3 L3 HSM | **GA** (native FIPS mode) | **GA** | **Dedicated FIPS 140-3 L3 HSM** | ~$1.50/hr (~$1,100/mo per HSM) |
| **Google Cloud KMS / Cloud HSM** | Marvell LiquidSecurity (FIPS 140-3 L3) + Software PQC | **GA** (`PQ_SIGN_ML_DSA_65`, `87`) | **GA** (`ML-KEM` in Cloud KMS) | **Software** for PQC today; **FIPS 140-3 L3 HSM** for AES-256 KEKs & ECDSA | ~$1/key/mo + $0.03/10k ops |
| **Google Cloud CAS (`privateca`)** | Cloud HSM (ECDSA/RSA) | Roadmap **2027** | Roadmap **2027** | Classical HSM X.509 today; pure PQC X.509 in 2027 | ~$400/mo (Enterprise) / ~$100/mo (DevOps) |
| **Azure Key Vault / Managed HSM** | FIPS 140-3 L3 Managed HSM / SymCrypt | Rolling out | Hybrid TLS rolling out | Lags AWS & GCP on native HSM PQC | $1/key (KV) / ~$3.20/hr (~$2,300/mo Managed HSM) |
| **Securosys CloudHSM (SaaS)** | Swiss Primus HSM (FIPS 140-3 L3 / CC EAL4+) | **GA** (native hardware) | **GA** (native hardware) | **Physical HSM silicon** | ~$300–$800/mo per partition |

**Key Cloud Insight:** **AWS KMS** currently offers the lowest-cost (~$1/key/month) *true physical FIPS 140-3 Level 3 HSM-backed `ML-DSA-65`*, while **Google Cloud KMS** offers ~$1/key/month `PQ_SIGN_ML_DSA_65` plus ~$1/key/month FIPS 140-3 L3 **Cloud HSM AES-256 KEKs** (unlike AWS CloudHSM's ~$1,100/mo dedicated-cluster floor). Combining per-key AWS KMS + Google Cloud HSM + Azure Key Vault delivers multi-cloud FIPS 140-3 L3 custody for **under $20/month**.

### 1.2 On-Premises PCIe & Network HSM Appliances (CapEx Model)

True FIPS 140-3 PCIe HSM cards are **not commodity hardware** — none exist in the sub-$1,000 bracket, and vendors distribute exclusively through enterprise VAR quotes with 15–20% annual maintenance fees.

| Hardware Product | Form Factor | FIPS / Certification | Native `ML-DSA-65` & `ML-KEM-1024` | Standard API | Street / Quote Range |
|---|---|---|---|---|---|
| **Utimaco CryptoServer CSe 10 / u.trust** | PCIe / Network | **FIPS 140-3 Level 3/4** (active physical tamper mesh) | **YES** (*Quantum Protect* firmware) | PKCS#11, KMIP | **~$6,500–$9,500** (entry CSe 10 PCIe) |
| **Thales Luna 7 / Luna 8 (A700 / S700)** | PCIe / Network | **FIPS 140-3 Level 3** (Luna K7/T7) | **YES** (native FW 7.9.0+) | PKCS#11 v3.2 (`CKM_ML_DSA`, `CKM_ML_KEM`) | **~$8,000–$13,000+** (entry PCIe) |
| **Entrust nShield 5 Solo XC / Connect** | PCIe / Network | **FIPS 140-3 Level 3** | **YES** (FW 13.7+ ML-DSA, 13.8+ ML-KEM) | PKCS#11 + PQ Option Pack | **~$10,000–$15,000+** |
| **Securosys Primus X / E-Series** | Network Appliance | **FIPS 140-3 Level 3** / CC EAL4+ | **YES** (native hardware) | PKCS#11, REST, JCA | **~$10,000+** |
| **Used Marvell LiquidSecurity / Nitrox III** | PCIe (surplus) | FIPS 140-2 L3 *(sunset Sept 2026)* | **NO** (EOL firmware) | Proprietary old-kernel SDK | ~$300–$900 *(avoid for prod)* |
| **Intel QAT (8970 / QAT20)** | PCIe | **NOT an HSM** (accelerator only) | Accelerator only | OpenSSL / QATlib | ~$200–$600 *(no tamper key protection)* |

### 1.3 Affordable Local Hardware Modules (USB, Edge, & Motherboard)

Compact modern AI/compute workstations (e.g., NVIDIA DGX Spark Blackwell, AMD Strix Halo, 1U edge servers) rarely have spare full-height PCIe x8 slots, making USB/embedded HSMs and TPM 2.0 far more practical for local hardware anchoring:

| Module | Form Factor | Price | Native PQC (`ML-DSA`/`ML-KEM`)? | Quantum-Safe Envelope Unseal (`AES-256`)? | Best Role |
|---|---|---|---|---|---|
| **YubiHSM 2 / YubiHSM 2 FIPS** | Tiny USB-A nano dongle | **$650–$900** | No (ECC/Ed25519/RSA/AES-256) | **YES (CNSA 2.0 quantum-safe AES-256 wrap)** | Best local hardware HSM per dollar for bare-metal nodes |
| **Zymbit HSM6 / SCM** | USB / M.2 / GPIO security module | **$100–$300** | No (ECC/AES-256) | **YES (physical tamper mesh + AES-256)** | Rugged edge/appliance nodes |
| **Nitrokey HSM 2** | USB-A SmartCard-HSM | **$100–$150** | No (CC EAL5+ ECC/RSA/AES) | **YES (open-source PKCS#11 + M-of-N DKG backup)** | Low-cost open-source PKCS#11 HSM |
| **Host TPM 2.0** | Built-in motherboard / SPI / M.2 | **$0** (or ~$25 header) | No (ECC/RSA/AES-256) | **YES (PCR-bound `TPM2_Unseal` AES-256)** | Free offline auto-unseal bound to Measured Boot |

> **Crucial Cryptographic Fact:** While affordable USB/TPM modules do not execute lattice-based `ML-DSA-65` or `ML-KEM-1024` inside their microcontroller silicon today, **AES-256 is already quantum-resistant** (Grover's algorithm reduces 256-bit symmetric keys to 128-bit post-quantum security, meeting NSA CNSA 2.0). Wrapping `ML-DSA-65` / `ML-KEM-1024` private keys and MPC share databases under a **hardware-protected AES-256 KEK** inside a YubiHSM 2, Zymbit, or TPM 2.0 is **100% quantum-safe at rest** while executing full-speed `ML-DSA-65` / `ML-KEM-1024` in RAM.

---

## 2. Performance Physics: Why Cloud & USB HSMs Must Never Touch the Hot Path

Security architectures fail in production when engineers naively route per-request signing (TLS handshakes, JWT issuance, API auth, high-frequency custody) through a WAN Cloud HSM or a low-speed USB dongle.

### 2.1 Reference Signing Performance Characteristics (2026)

| Signing Engine | Per-Op Latency | Sustained Throughput | Bottleneck | Architectural Placement |
|---|---|---|---|---|
| **Native CPU SIMD (`ML-DSA-65` AVX-512 / ARM64 NEON, Go 1.27 / Rust)** | **0.08–0.15 ms** | **10,000–50,000+ signs/s** | CPU cycles | **Hot path:** ZAP mTLS, IAM JWTs, 24h workload cert issuance |
| **Confidential Computing Enclave (AMD SEV-SNP / NVIDIA Blackwell CC)** | **0.10–0.25 ms** | **50,000+ signs/s** | Encrypted RAM bandwidth | **High-speed hardware-isolated PQC** with hardware attestation |
| **Presigned Local Threshold MPC (2-of-3 LAN Pure-PQ ZAP)** | **2–5 ms** (online) | **500–2,000+ signs/s** | 1 LAN RTT (presigns async) | **Hot custody & bridge signing** (Pulsar `ML-DSA-65`, FROST, CGGMP21) |
| **On-Premises PCIe HSM (Thales Luna 7 / Utimaco CSe 100)** | **0.3–1.5 ms** | **2,000–15,000 signs/s** | PCIe DMA + HSM ASIC | Regulated on-prem per-tx hardware boundary |
| **USB HSM (YubiHSM 2 / Nitrokey / Zymbit)** | **6–20 ms** | **50–150 signs/s** | USB HID/serial + MCU | **Boot KEK unseal & cold/policy co-signing ONLY** |
| **Cloud HSM / KMS (GCP Cloud HSM / AWS KMS `ML_DSA_65`)** | **30–80 ms** | **500–3,000 ops/s** (quota) | WAN RTT + TLS + REST | **Tier-0 Root CA (1 call/30–90d), boot KEK unseal, release & high-value signing** |

### 2.2 The Envelope & Short-Lived Delegation Rule

To combine **FIPS 140-3 Level 3 hardware assurance** with **sub-millisecond latency** (normatively specified in `LP-7420`, `HIP-1509`, and `ZIP-0822`):

1. **Cold Path (30–80 ms, rare):** HSMs perform *only* root-of-trust operations — unwrapping KEKs at pod boot, signing a 30–90 day Intermediate CA certificate, signing release artifacts (`POST /v1/kms/sign`), or co-signing high-value treasury thresholds.
2. **Hot Path (0.08–5 ms, local RAM + LAN Pure-PQ ZAP):** Short-lived rotated signing keys (24h leaf certs, 7–30d IAM keys, presigned MPC tuples) live strictly in RAM (zeroized on shutdown, never written plaintext to disk or etcd) and sign at native SIMD speed.

---

## 3. Sovereign Architecture: 3-of-6 / 4-of-6 Multi-Cloud + Local Fast Quorum

Rather than choosing between **Cloud HSM** (risking single-cloud outage/lockout/subpoena) or **On-Premises Hardware HSM** (risking site fire/theft/high CapEx), we split root trust via **GF(256) Shamir Secret Sharing + Threshold MPC (`Pulsar ML-DSA-65` / `FROST` / `CGGMP21`)** across **three independent hyperscalers AND three local physical hardware modules**:

```mermaid
flowchart TD
    subgraph HotPath["Hot Path (<0.2ms - 5ms, Zero WAN Calls)"]
        CLOUD["Hanzo Cloud KMS + IAM + Tier-1 PQ CA\n(In-RAM Unsealed KEKs & 24h Leaf Issuer)"]
        MPC["2-of-3 Threshold MPC Cluster\nmpc-node-0 · mpc-node-1 · mpc-node-2\nPure-PQ ZAP (ML-KEM-1024 + ML-DSA-65)"]
        CLOUD -->|"Pure-PQ ZAP :9653 (mpcrek)"| MPC
    end

    subgraph Quorum["Sovereign M-of-N HSM Trust Quorum (6 Independent Shares)"]
        subgraph Clouds["3 Hyperscaler HSM Shares (WIF OIDC — Zero Static Keys)"]
            GCP["Share #1: Google Cloud HSM\nFIPS 140-3 L3 + PQ_SIGN_ML_DSA_65"]
            AWS["Share #2: AWS KMS\nFIPS 140-3 L3 Native ML_DSA_65"]
            AZ["Share #3: Azure Managed HSM / KV\nFIPS 140-3 L3"]
        end
        subgraph Local["3 Local Fast Hardware Shares (Sub-ms, Offline-Capable)"]
            L1["Share #4: Host 0\nYubiHSM 2 FIPS / TPM 2.0"]
            L2["Share #5: Host 1\nYubiHSM 2 FIPS / TPM 2.0"]
            L3["Share #6: Host 2\nYubiHSM 2 FIPS / Zymbit / TPM 2.0"]
        end
    end

    MPC -->|"Parallel Race (3-of-6 Auto-Unseal)"| Clouds
    MPC -->|"Parallel Race (3-of-6 Fast Local Path)"| Local
    CLOUD -->|"4-of-6 Ceremony (Tier-0 Root CA / Cold DR)"| Clouds
    CLOUD -->|"4-of-6 Ceremony (Tier-0 Root CA / Cold DR)"| Local
```

### 3.1 Mathematical Guarantees of the 3-of-6 & 4-of-6 Splits

| Threat / Failure Scenario | `3-of-6` (Auto-Unseal & Hot KMS/MPC) | `4-of-6` (Tier-0 Root CA & Cold Treasury) |
|---|---|---|
| **Any 1 cloud compromised or subpoenaed** | **SAFE** (`1 < 3`: information-theoretically 0 bits leaked) | **SAFE** (`1 < 4`) |
| **Any 2 clouds collude (e.g., AWS + GCP)** | **SAFE** (`2 < 3`: 0 bits leaked) | **SAFE** (`2 < 4`) |
| **All 3 clouds collude simultaneously** | Vulnerable (`3 >= 3`) | **SAFE** (`3 < 4`: still needs ≥1 physical local HSM!) |
| **All 3 physical lab servers stolen** | Vulnerable (`3 >= 3`) | **SAFE** (`3 < 4`: still needs ≥1 cloud HSM!) |
| **Complete internet / WAN outage on reboot** | **100% ONLINE** (3 local HSMs unseal in ~5–15 ms!) | Cold ceremony waits for WAN; live 30–90d Tier-1 CA unaffected |
| **Total site fire / all 3 physical servers destroyed** | **100% RECOVERABLE** (AWS + GCP + Azure reconstruct everything) | Recoverable with 3 clouds + offline air-gapped Shamir backup |
| **Normal boot latency** | **~5–15 ms** (parallel race resolves on 3 local shares first!) | N/A (runs once every 30–90 days) |

### 3.2 Per-Node Heterogeneous MPC Backing (`LP-7410` / `HIP-0413`)

Even inside the 3-node MPC cluster itself (`mpc-node-0/1/2`), each pod binds its ZapDB share store to **distinct per-node HSM keys with canonical 5-part AAD**:

```text
hanzo:<env>:<namespace>:<workload>:<purpose>
e.g. hanzo:prod:hanzo-mpc:mpc-node-0:zapdb
```

- Stolen disk images or Kubernetes snapshots from `mpc-node-0` are cryptographically useless on `mpc-node-1` or `mpc-node-2` (AAD mismatch fails closed inside the HSM, or via the 40-byte `LUXAAD01` SHA-256 header on Azure `A256KW`).
- All cloud HSM authentication uses **Workload Identity Federation (WIF)** — short-lived projected OIDC/Kubernetes JWTs exchanged at `sts.googleapis.com`, AWS STS `AssumeRoleWithWebIdentity`, or Azure Entra Federated Identity — eliminating static long-lived cloud JSON/API keys entirely.

---

## 4. Three-Tier Pure-PQ Internal Network PKI (`ML-DSA-65` + `ML-KEM-1024`)

Because Google Cloud CAS (`privateca`) does not ship native pure `ML-DSA` X.509 certificate issuance until 2027, production networks need a **native Pure-PQ CA architecture today** (`LP-7430`, `HIP-1510`, `ZIP-0823`) rather than leaving legacy RSA/ECDSA CAs or raw `ML-DSA-65` root private keys inside Kubernetes etcd.

```mermaid
flowchart LR
    T0["Tier 0: Root CA (10y)\nCN=Hanzo Root Pure-PQ ML-DSA-65 CA\nKey ONLY in AWS KMS ML_DSA_65 / GCP Cloud KMS\n(Zero copy in cluster; MaxPathLen=1)"]
    T1["Tier 1: Cluster Intermediate CA (30-90d)\nCN=Hanzo Cluster Pure-PQ Intermediate CA\nML-DSA-65 Private Key HSM-Wrapped (3-of-6)\nUnwrapped in RAM only (MaxPathLen=0)"]
    T2A["Tier 2 Leaf (24h)\nspiffe://hanzo.internal/ns/hanzo/sa/cloud\nSAN: cloud.zt, cloud.hanzo.svc.cluster.local"]
    T2B["Tier 2 Leaf (24h)\nspiffe://hanzo.internal/ns/hanzo-mpc/sa/mpc-node\nSAN: mpc.zt, mpc-api-svc.hanzo-mpc.svc.cluster.local"]
    T2C["Tier 2 Leaf (24h)\nspiffe://hanzo.internal/ns/hanzo/sa/sql\nSAN: sql.zt, sql.hanzo.svc.cluster.local"]

    T0 -->|"Signs once every 30-90d\n(Cloud KMS Go crypto.Signer)"| T1
    T1 -->|"Local RAM (<1ms, zero WAN)\nAuto-rotated every 16h"| T2A
    T1 -->|"Local RAM (<1ms, zero WAN)\nAuto-rotated every 16h"| T2B
    T1 -->|"Local RAM (<1ms, zero WAN)\nAuto-rotated every 16h"| T2C
```

### Why 3-Tier Beats Static Cluster Wildcard Certs

1. **Zero Root CA in etcd:** A full Kubernetes control-plane compromise cannot steal the Tier-0 Root CA key because it never exists outside Cloud KMS/HSM.
2. **Eliminates shared wildcard blast radius:** Replacing a single 5-year shared 50-SAN leaf cert (`*.zt`) with **per-workload 24h SPIFFE/SAN `ML-DSA-65` certs** ensures that compromising an edge, explorer, or CI pod cannot impersonate `sql`, `kv`, `cloud`, or `mpc-node` (`ErrWildcardSANForbidden`, `ErrCrossServiceSANForbidden`).
3. **Zero WAN dependency on mTLS or renewals:** Tier-1 Intermediate CA lives unwrapped in RAM for 30–90 days (`SealedIntermediate` AAD `hanzo-pqpki-intermediate-v1`) and issues 24h leaf certs locally in `<1 ms`, hot-reloaded atomically via lock-free `HotReloadSource` (`GetCertificate` / `GetClientCertificate`) with zero pod restarts.
4. **Safe staged cutover for legacy CAs:** Legacy RSA overlay CAs (e.g., ZT control plane) transition via **4-phase dual-CA trust bundles** first, upgrading routers/identities to Pure-PQ `ML-DSA-65` before retiring RSA — preventing ingress blackouts.

---

## 5. Production Red-Team Pitfalls & Mandatory Engineering Controls

Real-world adversarial reviews of Cloud HSM + Pure-PQ PKI implementations consistently surface seven catastrophic pitfalls. Every production deployment MUST enforce these controls:

1. **OAuth / STS URL Exfiltration (SSRF):** Never pass `token_url`, `token_uri`, or `service_account_impersonation_url` from a credentials JSON directly to an HTTP client. Enforce `https://` + strict official host allowlists (`sts.googleapis.com`, `iamcredentials.googleapis.com`, `oauth2.googleapis.com`, `sts.<region>.amazonaws.com`, `login.microsoftonline.com`, `*.vault.azure.net`, `*.managedhsm.azure.net`) and **disable HTTP redirects** (`http.ErrUseLastResponse`) so bearer tokens can never leak via 302.
2. **Mandatory End-to-End Integrity (CRC32C + AAD + ProtectionLevel):** Every Cloud KMS encrypt/decrypt/sign call must verify both request acknowledgment (`verifiedCiphertextCrc32c` / `verifiedDataCrc32c`) and response integrity (`plaintextCrc32c` / `signatureCrc32c`) with `required = true`, enforce canonical 5-segment AAD, and assert `protectionLevel == "HSM"` for hardware keys (permitting `SOFTWARE` explicitly and exclusively for Cloud KMS PQC keys where silicon support is still rolling out).
3. **Safe Key-Derivation Migration (Zero Data-Brick Upgrades):** Never silently switch a live encrypted database (e.g., MPC ZapDB shares) from legacy key derivation to HKDF-SHA256 without a tested legacy-open / migration path — and never return all-zero keys on empty input.
4. **Fail-Closed Boot & Retry Without Permanent-503 Latch:** Misconfigured production HSM or missing KMS policy files must **fail closed** (never silently fall back to `env` plaintext, ephemeral in-memory `LocalSigner`, or `measure` allow-all mode). Conversely, transient boot-time HSM/MPC unreachability must use bounded retry loops rather than a one-shot `sync.Once` latch that leaves a pod permanently degraded.
5. **NetworkPolicy & Per-Caller Identity on Unseal Ports:** Ingress/edge proxies must **never** have network reachability to MPC KMS-unseal (`:9653`) or MPC internal API (`:9801`) ports — restrict edge strictly to its dedicated ZAP-HTTP gateway port (`:9802`), and enforce mTLS SPIFFE allowlists + fail-closed post-quantum handshakes (`ML-KEM-1024` / `ML-KEM-768+`, zero classical downgrade).
6. **Eliminate Workload `system:masters` & Stale Secret Backups:** Never mount `system:masters` kubeconfigs into internet-facing workloads, and purge stale plaintext secret backups from etcd immediately.
7. **Heap & Buffer Hygiene:** Zeroize raw KEKs, unwrapped passwords, PINs, and imported private keys immediately after use and on shutdown; avoid immutable Go `string` types for private key wire payloads.

---

## 6. Total Cost of Ownership (TCO) Blueprints (2026)

| Tier | Hardware + Cloud Stack | Year-1 CapEx | Ongoing OpEx | Best For |
|---|---|---|---|---|
| **Tier A: Sovereign Startup / Lab (Recommended)** | **3-of-6**: GCP Cloud HSM + AWS KMS (`ML_DSA_65`) + Azure KV + **3× TPM 2.0** (or **3× YubiHSM 2 FIPS**) | **$0** (TPM) or **~$2,400** (3× YubiHSM 2 FIPS) | **~$15–$30 / mo** | Production SaaS, AI clouds, exchanges, L1/L2 validators, self-service KMS |
| **Tier B: Institutional On-Prem Rack** | **3-of-5 / 4-of-6**: **2× Utimaco CSe 10** or **Thales Luna 7 PCIe (FW 7.9+)** + AWS KMS + GCP Cloud HSM + Azure Managed HSM | **~$15,000–$26,000** | ~$2,500–$4,000/yr maint + ~$30/mo cloud | Regulated custodians, banks, FedRAMP/FIPS 140-3 L3/L4 direct hardware signing |
| **Tier C: Dedicated CloudHSM-Only** | 2× AWS CloudHSM (`hsm2m.medium`) + 1× Azure Managed HSM | $0 | **~$50,000+ / yr** | Cloud-only enterprises prohibited from operating physical hardware *(still carries WAN latency + cloud lock-in)* |

---

## 7. Cross-Ecosystem Standards Alignment

The architecture in this paper is codified uniformly across the Lux, Hanzo, and Zoo improvement proposal suites so validator networks, AI cloud workloads, and decentralized science infrastructure share one interoperable cryptographic foundation:

| Layer | Lux LPs (`luxfi/lps`) | Hanzo HIPs (`hanzoai/hips`) | Zoo ZIPs (`zooai/ZIPs`) |
|---|---|---|---|
| **PQ HSM & Cloud KMS Abstraction** | **`LP-7410`** & `LP-7325` | **`HIP-1509`** & `HIP-0409` / `HIP-0413` | `ZIP-0014` (2026 addendum) & **`ZIP-0822`** |
| **M-of-N Multi-Cloud + Local Quorum** | **`LP-7420`** & `LP-7323` / `LP-4700` | **`HIP-1509`** | **`ZIP-0822`** |
| **3-Tier Pure-PQ Internal PKI & SPIFFE mTLS** | **`LP-7430`** | **`HIP-1510`** & `HIP-0120` | **`ZIP-0823`** |
| **Zero-Plaintext Pure-PQ Binary ZAP Transport** | `LP-7110` / `LP-7130` | **`HIP-0120`** (2026-12 invariants) | `ZIP-0816` / `ZIP-0818` |

---

## 8. Conclusion

In 2026, **"Cloud HSM vs. Hardware HSM"** is a false dichotomy. Cloud HSMs offer unmatched ~$1/key/month FIPS 140-3 Level 3 economics and immediate GA `ML-DSA-65` availability (notably AWS KMS and Google Cloud KMS), while local hardware HSMs (YubiHSM 2 FIPS, Zymbit, TPM 2.0, and Utimaco/Thales PCIe) provide sub-millisecond offline survivability and physical sovereignty.

By composing **3 independent hyperscaler HSMs (AWS + GCP + Azure via zero-secret WIF)** with **3 local hardware HSMs** under a **3-of-6 / 4-of-6 threshold quorum**, delegating hot-path `ML-DSA-65` / `ML-KEM-1024` operations to **short-lived 24h in-RAM credentials over Pure-PQ ZAP**, and eliminating every single-vendor root of trust, teams achieve **institutional FIPS 140-3 Level 3 + Post-Quantum security at <$30/month OpEx and <0.2 ms hot-path latency.**

---

*Companion Paper: [Pure-PQ ZAP: Eliminating Plaintext HTTP, gRPC, and ttrpc Across a Production AI Cloud (2026)](./pure-pq-zap-zero-plaintext-cloud-2026.md)*  
*Reference Implementation: `luxfi/mpc` (`pkg/hsm`: pure-Go zero-CGo `gcp`, `aws` + `ML_DSA_65`, `azure`, `vault`, `zymbit`, `tpm2`, `yubihsm`, `pkcs11`) and `hanzoai/cloud` (`apps/kms` + `internal/pqpki` 3-Tier Pure-PQ CA).*
