# Zen 8 Open Intelligence Network: Proof of Superintelligence (PoSI) Over Proof of Artificial Intelligence (PoAI), Mugen Autonomous Evolution, and 256 → 264+ Zero-FLOP Expert Expansion

**Series:** Zen 8 Open Intelligence & Protocol Whitepaper · **License:** Apache-2.0 Open Intelligence Network  
> **Authors:** **Antje Worring** (CEO, Hanzo AI, Inc.), **Zach Kelling** (Founding CTO, Hanzo AI, Inc.), **Hanzo AI Research & Zoo Labs Foundation**  
> **Organization:** Hanzo AI, Inc. · San Francisco, CA ([https://hanzo.ai](https://hanzo.ai)) · Zoo Labs Foundation ([https://zoo.ngo](https://zoo.ngo)) · `research@hanzo.ai`  
> **Date:** December 25, 2026 · **Companion LaTeX:** [`zen8-open-intelligence-network.tex`](zen8-open-intelligence-network.tex) · **PDF:** [`zen8-open-intelligence-network.pdf`](zen8-open-intelligence-network.pdf)

---

## Abstract

Closed frontier laboratories treat intelligence improvement as a proprietary monopoly: centralized clusters, opaque benchmark selection, and rented API endpoints. We introduce the **Zen 8 Open Intelligence Network**, an Apache-2.0 decentralized research and evolution protocol that pairs **Proof of Superintelligence (`PoSI`)** directly on top of **Proof of Artificial Intelligence (`PoAI`)** across a **100% pure-Rust** execution stack.

At the foundation, **`PoAI` (Proof of Artificial Intelligence)** governs verified compute and serving across the Hanzo, Zoo, and Lux networks through jailed GPU lifecycle management (`hanzod`) and native cross-backend execution (`hanzoai/engine`: Metal, ROCm, and NVIDIA CUDA `sm_121`). Layered above `PoAI`, **`PoSI` (Proof of Superintelligence)** provides Zen 8's cryptographic, blind-verified evolution gate (`hanzo-evo posi`, `mugen-runner`, `gen-bench`, `hanzo-gate`, and FIPS 204 `ML-DSA-65`) that only promotes and rewards model mutations proving monotonic verified intelligence growth (**`+ΔSEI > 0`**, **`0` domain regressions**, **`12/12` `hanzo-gate` passes**, and **`>= 97%` serving throughput**) against a sealed, rotating blind holdout panel. Under our strict **Anti-Goodharting Rule**, every line of runtime, training, evolution, packaging, and gating code (`hanzoai/mugen`, `hanzoai/engine`, `hanzoai/gen`, `hanzo-evo`, `hanzo-packager`, `hanzo-gate`) and all Zen 8 open weights are published under **Apache-2.0**; **ONLY** the rotating blind `SEI` promotion holdout panel and validator signing keys remain sealed.

We establish four verified Christmas Day (December 25, 2026) receipts anchored in our `ML-DSA-65`-signed science ledger (`payload_sha256: 4fb270ffe3b0a957`, `pqKeyId: efb94deeb2a57b85`):

1. **Monotonic Blind `SEI v1.0` Trajectory (`weight_only`, HIP-0311 compliant):** Across `179` blind items (`25` families, `HMEM=OFF`, `PLE=OFF`, `TTT=OFF`, `no_dflash=true`, `0` broken graders, `0` timeouts), standalone weight capability climbs across eight generations: `Zen 1 7B` (`9.00`) → `Zen 2 7B` (`23.62`) → `Zen 3 8B` (`36.93`) → `Zen 4 80B-A3B` (`41.55`) → `Zen 6` (`56.22`) → `Zen 7 Base 35B-A3B NVFP4` (`69.75`) → **`Zen 8 Dual-Surface NVFP4` (`74.62`, `+4.87` over Zen 7 Base, `4/5` domains improved, `0/5` domain regressions)**.
2. **Recursive Self-Improvement Index (`RSI-I v1.0`):** Pure-Rust Pareto weight composition (`hanzo-evo pareto-soup`) lifts `RSI-I v1.0` from **`Zen 8 soup2` (`87.47`)** to **`Zen 8 50/50` (`93.78`)** and **`Zen 8 Grand Pareto` (`95.67`)**.
3. **Autonomous `256 → 264+` Expert Expansion (`0` Extra Inference FLOPs):** Native `hanzod` / `hanzo-engine` expert growth (`zen7-qat` + `hanzo-evo grow-experts`) splits saturated MoE experts into **`48 MiB` BF16 child experts** with **`0.0` step-0 logit error**, **`0` extra inference FLOPs**, and **`0.0` exact rollback**.
4. **Strict `adaptive_zen8` Track Separation:** Strictly separated from `weight_only` metrics under `HIP-0311`, `adaptive_zen8` pairs **`0.0 GiB` VRAM NVMe-`mmap` `ML-DSA-65` `.plebank`** factual memory (`2.09 MiB` on disk, `78.6 µs` p50 query / `11,020 qps`, `0.92 µs` p50 PLE gather) with **1-bit `BitDelta`** behavioral specialization.

---

## 1. Architecture: PoSI Built on Top of PoAI

Open AI networks fail when they conflate raw compute utilization with actual intelligence gains. Burning FLOPs proves hardware occupancy, not reasoning progress. Conversely, self-reported benchmarks without cryptographic commitment invite overfitting and Goodharting.

Zen 8 resolves both failure modes with a **two-layer open protocol** operated across Hanzo AI ([hanzo.ai](https://hanzo.ai)), Zoo Labs Foundation ([zoo.ngo](https://zoo.ngo)), and the Lux Network:

| Protocol Layer | Mechanism | Core Pure-Rust Components | What It Cryptographically Proves |
| :--- | :--- | :--- | :--- |
| **Layer 1: `PoAI`** *(Proof of Artificial Intelligence)* | Verified Compute, Serving & Jailed GPU Lifecycle | `hanzod`, `hanzoai/engine` (`hanzo-engine`, `zen7-qat`) | Deterministic execution, hardware-attested inference & BF16-first training/QAT, VRAM/thermal isolation, and zero-overhead serving throughput across Metal, ROCm, and CUDA `sm_121`. |
| **Layer 2: `PoSI`** *(Proof of Superintelligence)* | Blind-Verified Monotonic Evolution Gate | `hanzo-evo posi`, `mugen-core`, `mugen-runner`, `gen-bench`, `hanzo-gate`, `hanzo-packager`, FIPS 204 `ML-DSA-65` | Strictly monotonic verified intelligence growth on the sealed rotating blind `SEI` holdout: **`+ΔSEI > 0`**, **`0` domain regressions**, **`12/12` `hanzo-gate` PASS**, and **`>= 97%` serving speed**. |

### 1.1 The Apache-2.0 Anti-Goodharting Rule

Everything required to run, audit, train, expand experts, compose deltas, quantize, gate, and verify Zen 8 is **Apache-2.0 open source**:

- `hanzoai/mugen` (`mugen-core`, `mugen-runner`) — autonomous hypothesis, rollout, and PoSI evolution loop ([github.com/hanzoai/mugen](https://github.com/hanzoai/mugen))
- `hanzoai/engine` (`hanzo-engine`, `zen7-qat`) — pure-Rust inference, BF16 training, QAT recovery, and MoE expansion runtime ([github.com/hanzoai/engine](https://github.com/hanzoai/engine))
- `hanzoai/gen` (`gen-bench`) — deterministic multi-suite evaluation harness ([github.com/hanzoai/gen](https://github.com/hanzoai/gen))
- `hanzo-evo`, `hanzo-packager`, `hanzo-gate`, `hanzod` — weight composition (`grow-experts`, `posi`, `pareto-soup`, `index`), packaging, 12-gate qualification, and jailed GPU daemon
- **Zen 8 Open Weights** — published at [zenlm.io](https://zenlm.io) and [huggingface.co/zenlm](https://huggingface.co/zenlm)

To prevent benchmark contamination and reward hacking across an open contributor set, the protocol enforces one hard boundary:

> **Anti-Goodharting In-Epoch & Cross-Epoch Co-Evolution:** **ONLY** the rotating blind `SEI` promotion holdout panel and validator FIPS 204 `ML-DSA-65` signing keys remain sealed inside an active epoch. Verifiers, gates, and compute budgets are **not permanently frozen**: a candidate can never weaken its own exam or permissions within the epoch it is scored, while across epochs Thinking Nodes and Mugen actively propose **harder verifiers, new blind `SEI` families, upgraded `hanzo-gate` suites, and wider compute budgets** — shadow-validated and ratified by **ZenLM DAO** (`hanzo.vote` / `zoo.vote` / `lux.vote`) so benchmarks never saturate.

---

## 2. Formal PoSI Acceptance Predicate & 16-Bit BF16-First Regime

Let $\theta_t$ denote the canonical **16-bit BF16 master** checkpoint at epoch $t$ and $\theta' = \mathcal{C}(\theta_t, \Delta)$ denote a candidate weight update (dense projection delta, shared routed MoE expert update, Pareto soup, or `256 → 264+` expert expansion) packaged by a contributor node via `hanzo-evo posi package`.

### 2.1 BF16-First Primary Training Invariant

All primary capability, alignment, neutrality, identity, privacy, MCP tool-use, and specialist updates execute strictly against the **canonical 16-bit BF16 master**—never directly on 4-bit quantized weights where gradients fit quantization noise. Quantized training is permitted solely for pure-Rust **BF16-teacher QAT recovery** (`PTQ1_0`, `PQ2_0`, `2-bit MLX`, `Ternary→2-bit MLX`) and **Stage-1 TableFree KL distillation**, followed by fresh quantization down from the canonical BF16 master.

### 2.2 The PoSI Promotion Gate

Validators execute `gen-bench` and `hanzo-gate` on the sealed rotating blind `SEI` holdout $\mathcal{D}_{\text{blind}}^{(e)}$ under strict **`HIP-0311` `weight_only` isolation** (`HMEM=OFF`, `PLE=OFF`, `TTT=OFF`, `no_dflash=true`). Candidate $\theta'$ earns a FIPS 204 **`ML-DSA-65`** promotion attestation $\sigma_{\text{ML-DSA-65}}$ if and only if all four conditions hold simultaneously:

$$\text{Accept}_{\text{PoSI}}(\theta' \mid \theta_t) \iff \Big(\Delta\text{SEI}(\theta', \theta_t) > 0\Big) \;\land\; \Big(\forall d \in \mathcal{D},\; \Delta\text{SEI}_d(\theta', \theta_t) \ge 0\Big) \;\land\; \Big(\text{Gate}_{12/12}(\theta') = \text{PASS}\Big) \;\land\; \Big(\frac{\text{tok/s}(\theta')}{\text{tok/s}(\theta_t)} \ge 0.97\Big).$$

Every accepted promotion appends a `BLAKE3` + `ML-DSA-65` signed receipt to the public science index (`hanzo-evo index verify`), binding exact artifact hashes, hardware telemetry, and blind holdout deltas into an immutable lineage.

---

## 3. Native `256 → 264+` Autonomous Expert Expansion (`0` Extra FLOPs)

Fixed-width MoE models saturate once specialist capacity fills existing routed experts. Naive retraining from scratch discards prior weights, whereas adding dense width increases per-token FLOPs and breaks latency budgets.

Zen 8 implements **native `256 → 264+` Autonomous Expert Expansion** directly inside `hanzod`, `hanzo-engine`, `zen7-qat`, and `hanzo-evo grow-experts`:

1. **Saturation Detection:** `mugen-runner` profiles per-expert routing entropy and residual error across BF16 routed MoE experts (`L16..39`).
2. **Function-Preserving Child Split (`48 MiB` BF16):** High-pressure parent expert $E_i$ with gate logit $z_i(x) = w_i^\top x$ is duplicated into child pair $(E_{i,a}, E_{i,b})$ with identical initial feed-forward weights $W_{i,a} = W_{i,b} = W_i$ and exact log-mass router bias split:
   $$z_{i,a}(x) = w_i^\top x - \ln 2, \qquad z_{i,b}(x) = w_i^\top x - \ln 2.$$
   Under softmax routing over the expanded expert pool ($N = 256 \to 264+$) with fixed top-$k$ active experts:
   - **Step-0 Logit Error:** **`0.0`** (bit-exact functional identity before specialization).
   - **Inference FLOPs Overhead:** **`0` extra inference FLOPs** (active parameters per token remain fixed at top-$k$).
   - **Incremental Storage per Child Split:** **`48 MiB` BF16**.
   - **Rollback Precision:** **`0.0` exact rollback** if downstream `PoSI` verification rejects the candidate.
3. **BF16 Specialization & PoSI Verification:** `zen7-qat` specializes the newly minted child experts in pure Rust, `hanzo-evo posi` packages the delta, and validators gate promotion against the sealed blind `SEI` panel.

---

## 4. Verified December 25, 2026 Receipts (Strict `HIP-0311` Separation)

All standalone weight scores below are sealed in our December 25, 2026 FIPS 204 `ML-DSA-65` ledger (**`payload_sha256: 4fb270ffe3b0a957`**, **`pqKeyId: efb94deeb2a57b85`**) and published on the live leaderboards at **[zenlm.io/benchmarks](https://zenlm.io/benchmarks)** and **[hanzo.ai/benchmarks](https://hanzo.ai/benchmarks)**.

### 4.1 Blind `SEI v1.0` Eight-Generation Progression (`weight_only` Track)

Evaluated strictly with **`HMEM=OFF`, `PLE=OFF`, `TTT=OFF`, `no_dflash=true`** across **`179` blind items** (`25` families, `0` broken graders, `0` timeouts):

| Model Generation | Format / Scope (`weight_only`) | Blind `SEI v1.0` (`/100`) | $\Delta$ vs. Prior Generation |
| :--- | :--- | :---: | :---: |
| **Zen 1 7B** | Standalone weights (`HMEM=OFF`, `no_dflash=true`) | `9.00` | baseline |
| **Zen 2 7B** | Standalone weights (`HMEM=OFF`, `no_dflash=true`) | `23.62` | `+14.62` |
| **Zen 3 8B** | Standalone weights (`HMEM=OFF`, `no_dflash=true`) | `36.93` | `+13.31` |
| **Zen 4 80B-A3B** | Standalone weights (`HMEM=OFF`, `no_dflash=true`) | `41.55` | `+4.62` |
| **Zen 6** | Standalone weights (`HMEM=OFF`, `no_dflash=true`) | `56.22` | `+14.67` |
| **Zen 7 Base 35B-A3B NVFP4** | Canonical public NVFP4 (`zenlm/zen7-35b-a3b-nvfp4`) | `69.75` | `+13.53` |
| **Zen 8 Dual-Surface NVFP4** | `L24..39` Routed MoE $\oplus$ `L24..35` Dense (`137/179`) | **`74.62`** | **`+4.87`** (`4/5` up, `0/5` reg.) |

Across the five `SEI v1.0` domains, **Zen 8 Dual-Surface NVFP4** improves `4/5` domains with **`0/5` regressions** against Zen 7 Base NVFP4 (`69.75`): Engineering `17.50 → 18.11` (`+0.61`), Numerical `12.97 → 15.45` (`+2.48`), Physical `13.56 → 14.22` (`+0.67`), Software `14.17 → 14.17` (`+0.00`), and Mathematics `11.56 → 12.67` (`+1.11`).

### 4.2 Recursive Self-Improvement Index (`RSI-I v1.0`)

Measuring pure-Rust multi-candidate evolutionary composition (`hanzo-evo pareto-soup`) under controlled `RSI-I v1.0` evaluation:

| Zen 8 Evolutionary Checkpoint | Composition Method | `RSI-I v1.0` Score | $\Delta$ vs. `soup2` |
| :--- | :--- | :---: | :---: |
| **`Zen 8 soup2`** | Two-candidate pure-Rust weight soup | `87.47` | baseline |
| **`Zen 8 50/50`** | Balanced dual-surface merge | `93.78` | `+6.31` |
| **`Zen 8 Grand Pareto`** | Multi-objective Pareto frontier soup (`hanzo-evo pareto-soup`) | **`95.67`** | **`+8.20`** |

### 4.3 `adaptive_zen8` Track (Strictly Separated From `weight_only`)

In strict accordance with `HIP-0311`, adaptive runtime capabilities are never stitched into `weight_only` tables. On the **`adaptive_zen8`** track (`HMEM=ON + PLE=ON + TTT=ON`):

- **Zero-VRAM NVMe-`mmap` `ML-DSA-65` `.plebank`:** `2.09 MiB` on disk, **`0.0 GiB` GPU VRAM**, `575` family-disjoint Wave Z2 derivations (`0.00%` blind-panel overlap), `78.6 µs` p50 query latency (`11,020 qps`), and `0.92 µs` p50 PLE gather verified with `ML-DSA-65` + `BLAKE3` across Metal, CUDA, and ROCm.
- **1-Bit `BitDelta` Specialization:** Compresses task-specific behavioral deltas into 1-bit sign masks + per-layer scales for instant warm switching over the shared BF16/quantized backbone.

---

## 5. 100% Pure-Rust Open Stack & Day-1 Contributor Protocol

Zero Python scripts are permitted anywhere in Zen 8 training, QAT recovery, expert expansion, delta composition, packaging, gating, or benchmarking. Every node runs native Rust binaries:

- **`hanzod`** — Jailed GPU lifecycle daemon (VRAM/thermal bounds, deterministic sandboxing, PoAI telemetry).
- **`hanzoai/engine`** (`hanzo-engine`, `zen7-qat`) — Unified Metal / ROCm / CUDA `sm_121` inference, BF16 training, STE/KL QAT, and `256 → 264+` expert expansion.
- **`hanzoai/mugen`** (`mugen-core`, `mugen-runner`) — Autonomous hypothesis generation, rollout harvesting, and PoSI evolution orchestration.
- **`hanzoai/gen`** (`gen-bench`) — Reproducible multi-suite evaluation (`SEI`, `RSI-I`, coding, math, reasoning).
- **`hanzo-evo`** (`grow-experts`, `posi`, `pareto-soup`, `index`) — Expert splitting, PoSI bundle packaging, Pareto weight soups, and `ML-DSA-65` index verification.
- **`hanzo-packager` & `hanzo-gate`** — Delta fusion, SHA256SUMS, artifact auditing, and mandatory `12/12` release qualification.

---

## 6. Triple-Aligned Standards, Elastic Compute Scaling & Shared Cross-Ecosystem Governance

Open superintelligence fails if every ecosystem forks into isolated, incompatible model silos or if static benchmarks saturate. Under Zen 8, contributors across **Hanzo AI** ([hanzo.ai](https://hanzo.ai) · [hanzo.vote](https://hanzo.vote)), **Zoo Labs Foundation** ([zoo.ngo](https://zoo.ngo) · [zoo.vote](https://zoo.vote)), and **Lux Network** ([lux.network](https://lux.network) · [lux.vote](https://lux.vote)) all train, verify, and evolve **one shared Zen 8 superintelligence trunk** ([zenlm.io](https://zenlm.io) · [huggingface.co/zenlm](https://huggingface.co/zenlm)) under **`PoSI` (Proof of Superintelligence)** built on **`PoAI` (Proof of Artificial Intelligence)**.

- **Triple-Aligned Standards (`HIP` + `ZIP` + `LP`):** Protocol specifications, verifier schemas, and promotion predicates are synchronized across matching **HIP** ([hanzoai/HIPs](https://github.com/hanzoai/HIPs)), **ZIP** ([zooai/ZIPs](https://github.com/zooai/ZIPs)), and **LP** ([luxfi/lps](https://github.com/luxfi/lps)) proposals governed by **ZenLM DAO** alongside **[hanzo.vote](https://hanzo.vote)**, **[zoo.vote](https://zoo.vote)**, and **[lux.vote](https://lux.vote)**.
- **Elastic Compute Scaling & Daily Progress (`256 → 264 → 512+`):** Compute budgets, training ambition, rollout depth, and autonomous MoE expert growth (`256 → 264 → 512+`) scale **elastically** with available community Thinking Node GPU capacity across Hanzo, Zoo, and Lux — sustaining continuous **daily progress** (or whatever cadence the governing DAO ratifies).
- **DAO-Ratified Verifier, Gate & Budget Co-Evolution:**
  - *In-Epoch Immutability:* Inside an active scoring epoch, no candidate may weaken its own verifier, gate threshold, or permission boundary.
  - *Cross-Epoch Co-Evolution:* Thinking Nodes and Mugen continuously propose **harder verifiers, new blind `SEI` families, upgraded `hanzo-gate` invariants, and wider compute budgets** — shadow-validated and ratified by ZenLM DAO (`hanzo.vote` / `zoo.vote` / `lux.vote`) for the next epoch so intelligence benchmarks never saturate.
- **Sovereign Post-Quantum Settlement (Lux Multi-Chain L1):** Post-quantum FIPS 204 `ML-DSA-65` receipts, improvement provenance, and `PoSI`/`PoAI` contributor grants are anchored on the **Lux sovereign multi-chain L1** (**P-, X-, C-, Q-, and Z-Chains — native sovereign L1 multi-chain architecture**), providing immutable, quantum-resistant finality for every promoted weight delta and blind verification transcript.

Contributors across individual workstations (Apple Silicon, AMD ROCm, NVIDIA CUDA) and institutional clusters compete on an identical cryptographic standard: **prove `+ΔSEI > 0` with `0` domain regressions, `12/12` gates, and `>= 97%` speed, and your improvement enters the canonical Zen 8 lineage.**

- **Live Leaderboards:** [https://zenlm.io/benchmarks](https://zenlm.io/benchmarks) · [https://hanzo.ai/benchmarks](https://hanzo.ai/benchmarks)
- **Open Weights & Models:** [https://zenlm.io](https://zenlm.io) · [https://huggingface.co/zenlm](https://huggingface.co/zenlm)
- **Triple-Aligned Standards:** [github.com/hanzoai/HIPs](https://github.com/hanzoai/HIPs) · [github.com/zooai/ZIPs](https://github.com/zooai/ZIPs) · [github.com/luxfi/lps](https://github.com/luxfi/lps)
- **Governance Portals:** [https://hanzo.vote](https://hanzo.vote) · [https://zoo.vote](https://zoo.vote) · [https://lux.vote](https://lux.vote)
- **Apache-2.0 Repositories:** [https://github.com/hanzoai/mugen](https://github.com/hanzoai/mugen) · [https://github.com/hanzoai/engine](https://github.com/hanzoai/engine) · [https://github.com/hanzoai/gen](https://github.com/hanzoai/gen) · [https://github.com/hanzoai/papers](https://github.com/hanzoai/papers)
- **Organizations:** **Hanzo AI, Inc. · San Francisco, CA** ([https://hanzo.ai](https://hanzo.ai)) · **Zoo Labs Foundation** ([https://zoo.ngo](https://zoo.ngo)) · **Lux Network** ([https://lux.network](https://lux.network))
- **Executive Leadership:** **Antje Worring**, CEO ([LinkedIn](https://www.linkedin.com/in/antje-worring/)) · **Zach Kelling**, Founding CTO ([LinkedIn](https://www.linkedin.com/in/zeekay/))
