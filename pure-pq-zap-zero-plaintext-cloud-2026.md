# Pure-PQ ZAP: Eliminating Plaintext HTTP, gRPC, and ttrpc Across a Production AI Cloud (2026)

**100% Pure-PQ Binary ZAP (`ML-KEM-1024` + `ML-DSA-65`) Across Cloud, MPC, SQL, KV, Datastore, S3, Git, and Edge — With Zero-Downtime Canary Partition Rollouts, Rootless MicroVM Isolation, and Red-Team Security Invariants**

*Hanzo AI Research — Hanzo AI, Inc. · San Francisco, CA (`https://hanzo.ai`) — December 2026*  
*Cross-Ecosystem Standards: Hanzo `HIP-0120`, `HIP-0409`, `HIP-0413`, `HIP-1509`, `HIP-1510` · Lux `LP-7410`, `LP-7420`, `LP-7430` · Zoo `ZIP-0822`, `ZIP-0823`*

---

## Executive Summary

Modern cloud-native architectures quietly tolerate an enormous internal attack surface: plaintext east-west HTTP between microservices, unencrypted database wire protocols behind cluster firewalls, gRPC/HTTP/2 control planes with large C/Go transitive dependency graphs, legacy `ttrpc` container shims, and 5-year cluster-wide wildcard TLS certificates stored in Kubernetes etcd. Under both **zero-trust lateral-movement threat models** and **harvest-now, decrypt-later (HNDL) quantum adversaries**, trusting the internal cluster network perimeter is untenable.

This paper documents how **Hanzo AI** eliminated **every plaintext internal HTTP listener, every first-party gRPC service, and every `ttrpc` sandbox shim** across an entire production AI cloud — cutting over **Cloud, MPC, SQL, KV, Datastore, S3, Git (Hanzo Factory), Observability, and Edge** to a single unified binary transport: **Pure-PQ Binary ZAP (`zap-stream/1`)** secured end-to-end by **NIST FIPS 203 (`ML-KEM-1024`)** key exchange and **NIST FIPS 204 (`ML-DSA-65`)** mutual authentication.

Key architectural outcomes:

1. **Zero Plaintext Internal Ports:** With `CLOUD_ZAP_ONLY=true` and `HANZO_ZAP_REQUIRE_PQ=true`, no production pod binds an unencrypted east-west port. Every internal hop — including PostgreSQL (`hanzoai/sql`), KV (`hanzoai/kv`), ClickHouse Datastore (`hanzoai/datastore`), S3 (`hanzoai/s3`), Git (`hanzoai/git`), MPC custody (`luxfi/mpc`), and OTLP telemetry (`hanzoai/o11y`) — runs Pure-PQ mTLS 1.3 binary ZAP (`ML-KEM-1024` + `ML-DSA-65`).
2. **One Wire, Zero gRPC, Zero `ttrpc`:** First-party `google.golang.org/grpc` imports across Cloud, Gateway, Visor, and AI are **zero** (`HIP-0120`), and rootless KVM microVMs (`hanzo-vm` / `hanzo-container`) communicate directly over Pure-PQ ZAP / UDS without `ttrpc` or privileged containerd daemons.
3. **Three-Tier Pure-PQ Internal PKI & Zero-Wildcard SPIFFE mTLS (`HIP-1510` / `LP-7430`):** Static cluster-wide wildcard certs (`*.zt`) are replaced by 24-hour per-workload `ML-DSA-65` SPIFFE leaf certificates (`spiffe://hanzo.internal/ns/<ns>/sa/<sa>`) issued in `<1 ms` from an in-RAM, HSM-wrapped Tier-1 Intermediate CA rooted in a Cloud KMS/HSM Tier-0 `ML-DSA-65` Root CA with zero copies in etcd.
4. **Zero-Downtime Canary Partition Rollouts:** Stateful databases, 3-node MPC threshold clusters, and live ingress cut over cleanly via dual-CA trust bundles, partitioned StatefulSet upgrades, and lock-free atomic TLS hot reload (`HotReloadSource`) without a single dropped customer request or flag-day CA outage.

---

## 1. The Threat Model: Why East-West Plaintext, gRPC, and Wildcard Certs Fail

Traditional cloud stacks treat the Kubernetes VPC or CNI overlay as a soft-center trust zone. In production adversarial reviews, that assumption fails across five vectors:

1. **Lateral Movement via Shared Wildcard Certs:** A single 5-year wildcard certificate (`*.zt` or multi-SAN leaf) mounted across pods lets any compromised ingress, explorer, or CI workload authenticate as `cloud`, `sql`, `kv`, or `mpc-node`.
2. **Protocol & Parser Sprawl (HTTP + gRPC + RESP + PGWire + ClickHouse HTTP + ttrpc):** Supporting six distinct framing layers multiplies memory overhead, duplicates auth middleware, pulls deep transitive CVE trees (`google.golang.org/grpc`, HTTP/2 HPACK state machines, containerd `ttrpc` shims), and leaves inconsistent TLS enforcement across services.
3. **Hybrid / Classical Downgrade Attacks:** Allowing TLS stacks to negotiate classical `X25519` or hybrid fallbacks silently when peer configuration drifts lets an active attacker or misconfigured sidecar downgrade sensitive custody and KMS unseal links out of post-quantum security.
4. **Privileged Container Escape & Shared Host Root:** Containers running as `UID 0` inside persistent Docker/containerd daemons turn a single application vulnerability into node-wide secret and volume exfiltration.
5. **Control-Plane / Etcd Compromise:** Storing plaintext KMS master keys, static cloud JSON credentials, or raw Root CA private keys in Kubernetes `Secret` objects makes etcd a single point of total catastrophic compromise.

---

## 2. Unified Transport Architecture: Pure-PQ Binary ZAP (`zap-stream/1`)

Per **`HIP-0120`** (ZAP-Native Transport & gRPC Elimination), Hanzo enforces a single internal transport rule:

> **Same process → direct call. Same machine → ZAP over Unix Domain Socket (UDS). Different machine → Pure-PQ Binary ZAP (`zap-stream/1`) over mTLS 1.3 (`ML-KEM-1024` + `ML-DSA-65`). Never gRPC, never `ttrpc`, never plaintext east-west HTTP.**

```mermaid
flowchart LR
    EXT["External Clients\nHTTPS / WSS / WebTransport"]
    EDGE["Hanzo Ingress / Edge\n(External TLS Termination)"]

    subgraph Internal["Zero-Plaintext Internal Fabric — Pure-PQ mTLS 1.3 zap-stream/1 (ML-KEM-1024 + ML-DSA-65)"]
        CLOUD["Hanzo Cloud + KMS + IAM\n:9653 (CLOUD_ZAP_ONLY=true)"]
        MPC["3-Node MPC Cluster\n:9653 (mpcrek) · :9801 (Safe ZAP)\n:9802 (ZAP-HTTP Dashboard)"]
        SQL["Hanzo SQL (PG 19.0.4)\n:9651 (Binary ZAP / zap_fdw)\n:9655 (Quasar HA ZAP)"]
        KV["Hanzo KV\n:9653 (Binary ZAP-only)"]
        DS["Hanzo Datastore\n:9996 (Native Binary ZapServer)"]
        S3["Hanzo S3\nPure-PQ Binary ZAP"]
        GIT["Hanzo Git / Factory\nPure-PQ Binary ZAP"]
        O11Y["Hanzo O11y\n:4319 (OTLP-over-ZAP)"]
        VM["Rootless hanzo-vm MicroVMs\nPure-PQ ZAP / UDS (Zero ttrpc)"]
    end

    EXT --> EDGE
    EDGE -->|"zap-stream/1 :9653"| CLOUD
    EDGE -->|"NetworkPolicy: ONLY :9802"| MPC
    EDGE -->|"Pure-PQ ZAP"| GIT
    CLOUD -->|"SPIFFE mTLS :9653 (mpcrek)"| MPC
    CLOUD -->|"Pure-PQ ZAP :9651"| SQL
    CLOUD -->|"Pure-PQ ZAP :9653"| KV
    CLOUD -->|"Pure-PQ ZAP :9996"| DS
    CLOUD -->|"Pure-PQ ZAP"| S3
    CLOUD -->|"OTLP-over-ZAP :4319"| O11Y
    CLOUD -->|"Pure-PQ ZAP / UDS"| VM
    GIT -->|"Pure-PQ ZAP"| SQL
    GIT -->|"Pure-PQ ZAP"| KV
    GIT -->|"Pure-PQ ZAP"| S3
```

### 2.1 Zero-Copy Message Semantics vs. Mutable Protobuf/gRPC

ZAP separates every message into three non-overlapping lifetimes:

- **`Input`**: built once, write-only;
- **`[]byte`**: the framed binary wire buffer; and
- **`View`**: read-many, zero-copy accessors directly over the backing frame.

Eliminating mutable in-place protobuf structs removes redundant allocation and copy passes on every RPC hop while keeping wire schemas shared across Go, Rust, C++, and TypeScript. External compatibility protocols (`/v1/graphql`, `/v1/mcp`, `/v1/sse`, third-party REST) are strictly edge adapters owned by the Cloud host (`HIP-1501`) and never leak plaintext framing onto internal service links.

### 2.2 Fail-Closed Pure-PQ Handshake Profile

Every internal `zap-stream/1` listener and dialer enforces:

- **TLS 1.3 only** (`MinVersion = MaxVersion = TLS 1.3`);
- **Key Exchange:** Pure **`ML-KEM-1024`** (FIPS 203; OpenSSL 3.5+ `MLKEM1024` for C/C++ services, Go 1.27+ native `crypto/mlkem` for Go services; hybrid `X25519MLKEM768` dropped on strict internal links such as `hanzoai/sql`, and minimum `ML-KEM-768+` enforced fail-closed on MPC interop profiles);
- **Peer Authentication:** Pure **`ML-DSA-65`** (FIPS 204, OID `2.16.840.1.101.3.4.3.18`) mutual X.509 certificate chains validated by `pqpki.VerifyChain` (rejecting any chain containing classical RSA/ECDSA signatures with `ErrNotPurePQChain`);
- **SPIFFE Identity Verification:** Peer URI SANs (`spiffe://hanzo.internal/ns/<ns>/sa/<sa>`) checked against per-endpoint authorization allowlists.

---

## 3. Full-Stack Service Cutover Matrix

Every stateful and stateless layer of the Hanzo Cloud estate was upgraded to native Pure-PQ binary ZAP rather than wrapping legacy protocols in heavyweight sidecar proxies:

| Service | Repository | Pure-PQ Port(s) | Native Implementation & Hardening Details |
|---|---|---|---|
| **Cloud Core & KMS** | `hanzoai/cloud` | `:9653` (network) + UDS (local) | `CLOUD_ZAP_ONLY=true` disables legacy plaintext listeners; co-resident plugins use UDS (`cloud/rpc.go`); KMS uses Cloud HSM auto-unseal (`CLOUD_KMS_GCP_HSM_KEY` + `CLOUD_KMS_MASTER_KEY_CIPHERTEXT`), fail-closed grant policy enforcement, and non-exportable `POST /v1/kms/sign` attestation-bound signing (`HIP-0409`) |
| **MPC Custody** | `luxfi/mpc` | `:9653`, `:9801`, `:9802` | Strictly segregated 3-port design: `:9653` KMS unseal (`mpcrek`), `:9801` Safe/Vault/Wallet internal binary ZAP + Quasar HA coordinator election (`HANZO_ZAP_REQUIRE_PQ=true`), `:9802` Pure-PQ ZAP-HTTP (`zap-stream/1`) for Dashboard UI & HTTP API. Hardened `NetworkPolicy` restricts edge **exclusively to `:9802`** and blocks `:9653`/`:9801`. Backed by 8 zero-CGo HSM providers (`gcp`, `aws` + `ML_DSA_65`, `azure`, `vault`, `zymbit`, `tpm2`, `yubihsm`, `pkcs11`) with per-node 5-part AAD (`HIP-0413`, `HIP-1509`) |
| **SQL** | `hanzoai/sql` | `:9651`, `:9655` | PostgreSQL 19.0.4 C fork built on OpenSSL 3.5+ enforcing **strict Pure-PQ `MLKEM1024`-only** (hybrid `X25519MLKEM768` dropped); native binary SQL ZAP opcodes & `zap_fdw` Pure-PQ mTLS 1.3 (`:9651`); Quasar HA plane (`:9655`); bounded `shared_buffers = 256MB` |
| **KV** | `hanzoai/kv` | `:9653` | Native Pure-PQ mTLS 1.3 pure-binary ZAP & ZAP-only mode; `zap_module` enforces constant-time ACL `AUTH` and `READONLY` / `NOREPLICAS` write fences so stale primaries cannot accept writes |
| **Datastore** | `hanzoai/datastore` | `:9996` | Native Pure-PQ binary ZAP `ZapServer` defaulting to binary Native format, preserving exact `DB::Exception` error codes, auto-generating `query_id` on `execQuery`/`streamQuery`/`insertBatch`, enforcing mTLS CN session re-auth, and padding Quasar `MultiResponse` sub-responses on transport errors |
| **S3 Object Storage** | `hanzoai/s3` | Pure-PQ ZAP | Binary ZAP object data/control plane; zero plaintext internal HTTP S3 listener |
| **Git / Factory** | `hanzoai/git` | Pure-PQ ZAP | 100% Pure-PQ binary ZAP across SQL, KV, S3, and ingress upstreams; per-job deadlines replace periodic queue/task polling sweeps |
| **Observability** | `hanzoai/o11y` | `:4319` | OTLP-over-ZAP (`zaptrace` protowire-encoded `ResourceSpans` over `zap-proto/http` to `zapreceiver` `:4319`), retiring OTLP-gRPC (`:4317`) and OTLP-HTTP (`:4318`) internally while keeping zero first-party gRPC imports |
| **Edge / Ingress** | `hanzoai/ingress` / `hanzoai/edge` | External `:443` → Internal `zap-stream/1` | Terminates external HTTP/2, HTTP/3, WSS, and WebTransport; strips spoofable client headers; dials every internal origin exclusively over Pure-PQ mTLS 1.3 `zap-stream/1` |

---

## 4. Three-Tier Pure-PQ Internal PKI & Sovereign HSM Custody

Eliminating plaintext east-west ports is only as strong as the identity and root-of-trust layer minting certificates and wrapping keys. Our companion standards **`HIP-1509` / `LP-7410` / `LP-7420`** and **`HIP-1510` / `LP-7430`** bind the Pure-PQ ZAP fabric to hardware-backed custody without adding WAN latency to any hot path:

1. **Tier-0 Root CA (10y, Cloud KMS / HSM Only):** `CN=Hanzo Root Pure-PQ ML-DSA-65 CA` lives exclusively inside AWS KMS (`ML_DSA_65`, physical FIPS 140-3 L3 HSM fleet) / Google Cloud KMS (`PQ_SIGN_ML_DSA_65`), exposed via a WIF-authenticated Go `crypto.Signer` (`GCPRootSigner` / `AWSWIFProvider`). Zero copies exist in Kubernetes etcd or cluster RAM.
2. **Tier-1 Cluster Intermediate CA (30–90d, HSM-Wrapped in RAM):** Sealed at rest (`SealedIntermediate`) under AES-256-GCM using a 32-byte HSM KEK (or 3-of-6 Sovereign Multi-Cloud + Local HSM quorum) with AAD `hanzo-pqpki-intermediate-v1 || serial_hex || not_after`. Unwrapped strictly in RAM; zeroized immediately on `Close()`.
3. **Tier-2 Workload Leaf Certificates (24h TTL, Zero Wildcards):** Issued locally in `<1 ms` with zero WAN calls, bearing one SPIFFE URI (`spiffe://hanzo.internal/ns/<ns>/sa/<sa>`) and strict single-service DNS SANs (`ErrWildcardSANForbidden`, `ErrCrossServiceSANForbidden`), automatically rotated at 16h via lock-free atomic `HotReloadSource` with zero pod restarts.

---

## 5. Zero-Downtime Canary Partition Rollouts & Dual-CA Cutover

Cutting over live stateful clusters (PostgreSQL HA, KV replicas, 3-node MPC threshold signers, and production ingress) without downtime requires strict ordering. Flag-day protocol or CA swaps inevitably cause split-brain or ingress blackouts. Hanzo uses a deterministic **4-Phase Dual-CA & Canary Partition Playbook**:

### 5.1 Four-Phase Dual-CA Overlay Migration (`HIP-1510` §5)

1. **Phase 1 — Dual-CA Trust Bundle Rollout:** Publish both the legacy CA and the Tier-0 `Hanzo Root Pure-PQ ML-DSA-65 CA` into every workload and ZT router trust bundle. Verify 100% healthy mTLS handshakes under dual trust.
2. **Phase 2 — Canary Pure-PQ Enrollment:** Enroll canary routers and a single replica/partition of each service onto 24h Tier-2 `ML-DSA-65` SPIFFE leaf certificates (`HotReloadSource`), using the controlled temporary transition SAN (`hanzo-pq-zap.internal`) only where legacy SNI overrides are being retired. Verify at least one full automatic 16h rotation cycle cleanly.
3. **Phase 3 — Partitioned Fleet Cutover (`StatefulSet` `partition` Rollout):**
   - For StatefulSets (`sql`, `kv`, `datastore`, `mpc`), step `spec.updateStrategy.rollingUpdate.partition` from `N-1` down to `0` one ordinal at a time.
   - Verify each updated ordinal rejoins Quasar HA quorum (`sql` `:9655`, `mpc` `:9801`, `kv` `READONLY`/`NOREPLICAS` write fence cleared) over Pure-PQ ZAP before advancing the partition counter.
   - Flip `CLOUD_ZAP_ONLY=true` and `HANZO_ZAP_REQUIRE_PQ=true` once all consumers dial Pure-PQ ZAP ports, closing legacy plaintext ports atomically.
4. **Phase 4 — Legacy CA & Wildcard Retirement:** Remove legacy RSA/ECDSA CAs from trust bundles, remove the temporary transition SAN, purge stale wildcard secrets from etcd, and verify a full rolling restart under Pure-PQ-only verification (`ErrNotPurePQChain`).

---

## 6. Rootless MicroVM & Container Micro-Isolation (Zero `ttrpc`)

Eliminating network plaintext is paired with eliminating privileged container runtime shims and nested kernel/page-cache bloat:

1. **Elimination of `ttrpc` and Privileged Daemon Shims:** Traditional container runtimes route lifecycle and exec control traffic over unauthenticated or root-owned `ttrpc` sockets managed by privileged containerd daemons. Hanzo's native sandbox runtime (`hanzoai/vm` / `hanzo-container`, `HIP-1146` R9 qualification) replaces `ttrpc` shims with direct **Pure-PQ ZAP / UDS** control channels (`0600`, `peer_cred` UID verification).
2. **Least-Privilege Rootless `userns` Workloads in KVM MicroVMs:** Untrusted CI runners, agent code sandboxes, and unverified third-party plugins execute inside ephemeral rootless KVM microVMs (`hanzo-vm`) running unprivileged `userns` workloads (`0 MiB` idle overhead when terminated), isolating untrusted execution behind a hardware-virtualized boundary.
3. **Immutable `FROM scratch` Static Binaries for Trusted Core Services:** First-party Go and Rust services compile statically (zero CGo across all 8 HSM backends and ZAP core), ship as `FROM scratch` images running as `UID 65532:65532` with `readOnlyRootFilesystem: true`, `runAsNonRoot: true`, and `capabilities.drop: [ALL]`, eliminating shells, package managers, and dynamic libc post-exploitation gadgets from production pods.
4. **Memory Hygiene & Zero Duplication:** Explicit memory ceilings (`GOMEMLIMIT`, `GOGC=25`, PostgreSQL `shared_buffers = 256MB`, ClickHouse capped inside `640Mi`), `virtio-balloon` free-page reporting (`MADV_DONTNEED`), and `virtiofs` direct I/O (`cache=never`) prevent double host/guest caching while keeping core RSS tightly bounded.

---

## 7. Red-Team Security Invariants & Automated Conformance Gates

Every release across the Hanzo Cloud estate is gated by enforceable, falsifiable invariants rather than aspirational checklists:

| Invariant | Enforcement / Verification Gate | Failure Mode Prevented |
|---|---|---|
| **Zero First-Party gRPC** | `grep -rl '"google.golang.org/grpc' --include='*.go' . \| grep -v /vendor/` MUST return empty (`HIP-0120` §5) | Transport sprawl, parallel HTTP/2 auth bypass, transitive gRPC CVEs |
| **Zero Plaintext Internal Listeners** | `CLOUD_ZAP_ONLY=true` + `HANZO_ZAP_REQUIRE_PQ=true` + cluster port audit confirming zero open internal HTTP/RESP/PG/ClickHouse plaintext listeners | East-west sniffing, unauthenticated lateral RPC |
| **Pure-PQ Chain & Cipher Enforcement** | `pqpki.VerifyChain` (`ErrNotPurePQChain`) + strict TLS 1.3 `ML-KEM-1024` (or `ML-KEM-768+` where explicitly permitted) | Harvest-now decrypt-later interception, classical downgrade attacks |
| **Zero Wildcards & Zero Cross-Service SANs** | `ErrWildcardSANForbidden`, `ErrCrossServiceSANForbidden`, mandatory SPIFFE URI SAN validation | Lateral impersonation across namespaces/services |
| **MPC Edge NetworkPolicy Segregation** | Default-deny `NetworkPolicy`: edge allowed **ONLY** to TCP `:9802`, blocked from `:9653` (KMS unseal) and `:9801` (Safe ZAP) | Compromised edge proxy invoking root KEK unseal or custody signing |
| **HSM WIF SSRF & Integrity Lockout** | HTTPS-only + strict provider host allowlist + `http.ErrUseLastResponse` (zero redirects) + mandatory CRC32C / `LUXAAD01` AAD + `protectionLevel == "HSM"` | OIDC token exfiltration via redirect/SSRF, cross-pod disk snapshot replay |
| **Fail-Closed Boot Without 503 Latch** | Hard startup error on invalid HSM/grant policy config (zero silent fallback to `env`/`LocalSigner`/`measure`), plus bounded retry loops for transient boot unreachability | Silent plaintext degradation OR permanently wedged pods after transient HSM blip |
| **Non-Exportable Attestation-Bound Signing** | Private key reads fail with `403 Forbidden`; signing exclusively via `POST /v1/kms/sign` with grant + repo/commit/digest attestation | Exfiltration of release or authority signing keys |
| **Zero `system:masters` & Memory Zeroization** | Zero `system:masters` kubeconfigs in workloads; mutable `[]byte` buffers zeroized on `Close()` for all KEKs, PINs, and Tier-1 keys | Cluster-admin escalation from workload pod; heap dump key extraction |

---

## 8. Cross-Ecosystem Standards Alignment

| Domain | Hanzo HIPs | Lux LPs | Zoo ZIPs |
|---|---|---|---|
| **Zero-Plaintext Pure-PQ Binary ZAP** | **`HIP-0120`**, `HIP-1501` | `LP-7110`, `LP-7130` | `ZIP-0816`, `ZIP-0818` |
| **KMS & MPC CRD Production Invariants** | **`HIP-0409`**, **`HIP-0413`** | `LP-7325`, `LP-7323` | `ZIP-0014` |
| **Sovereign Multi-Cloud + Local PQ HSM** | **`HIP-1509`** | **`LP-7410`**, **`LP-7420`** | **`ZIP-0822`** |
| **3-Tier Pure-PQ Internal PKI & SPIFFE mTLS** | **`HIP-1510`** | **`LP-7430`** | **`ZIP-0823`** |

---

## 9. Conclusion

Eliminating plaintext HTTP, gRPC, and `ttrpc` across a live production AI cloud is neither theoretical nor prohibitively expensive. By unifying every stateful and stateless service — Cloud, KMS, MPC, SQL, KV, Datastore, S3, Git, O11y, Edge, and Rootless MicroVMs — onto **one zero-copy binary transport (Pure-PQ `zap-stream/1` with `ML-KEM-1024` + `ML-DSA-65`)**, anchoring identity in a **Three-Tier Pure-PQ SPIFFE PKI** (`HIP-1510` / `LP-7430`) and **Sovereign 3-of-6 / 4-of-6 Multi-Cloud + Local HSM Quorum** (`HIP-1509` / `LP-7410` / `LP-7420`), and rolling out via **dual-CA bundles and partitioned StatefulSets**, Hanzo delivers a zero-plaintext, post-quantum-native cloud with sub-millisecond hot-path performance and verifiable red-team security invariants.

---

*Companion Paper: [Beyond Single-Vendor Trust: Cloud HSMs vs. Hardware HSMs in the Post-Quantum Era (2026)](./cloud-vs-hardware-hsm-2026.md)*  
*Reference Repositories: `hanzoai/cloud`, `luxfi/mpc`, `hanzoai/sql`, `hanzoai/kv`, `hanzoai/datastore`, `hanzoai/s3`, `hanzoai/git`, `hanzoai/o11y`, `hanzoai/ingress`, `hanzoai/vm`.*
