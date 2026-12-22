<p align="center"><img src=".github/hero.svg" alt="papers" width="880"></p>

# Hanzo AI Research Papers

[![Open in Hanzo](https://hanzo.app/badges/open-in-hanzo.svg)](https://hanzo.app/dev/open?repo=github.com/hanzoai/papers&ref=main&action=open) [![Edit with Hanzo](https://hanzo.app/badges/edit-with-hanzo.svg)](https://hanzo.app/dev/open?repo=github.com/hanzoai/papers&ref=main&action=edit) [![Deploy with Hanzo](https://hanzo.app/badges/deploy-with-hanzo.svg)](https://hanzo.app/dev/open?repo=github.com/hanzoai/papers&ref=main&action=deploy)

Technical papers covering Hanzo AI compute infrastructure, agent frameworks, ML inference, platform services, and defense applications. Includes the Zen model family co-developed with Zoo Labs Foundation.

## About

Hanzo AI is an American-owned, Techstars-backed ('17) applied AI lab, founded 2014,
building the **Zen** frontier model family alongside a vertically integrated,
post-quantum AI and cryptography stack. The work spans frontier models, an agentic
runtime, edge inference, and production post-quantum cryptography — engineered to run
sovereign and disconnected in defense, regulated, and air-gapped environments rather
than on centralized cloud. The platform these papers document is generally
available at [hanzo.ai](https://hanzo.ai).

## 2026 Highlights

Each paper stands alone — one paper per model — indexed in **[INDEX.md](INDEX.md)**, with open-weight Zen model cards hosted directly on **[huggingface.co/zenlm](https://huggingface.co/zenlm)**:

- **Model White Papers (December 2026).** Per-model technical papers with strict four-tier epistemic tagging (`[measured]`, `[in the code]`, `[reported]`, `[proposed]`):
  - **Jin 2** (`jin/jin.pdf`) — Predictive latent world-model state & bounded one-step dynamics (`1,754` real trajectories, `dyn/pers = 0.2457`, standalone `jin rank` `70.0%` Top-1 / `90.0%` Top-2, lifting live Zen 7 from `85.0%` to `95.0%` with `0` regressions; supersedes the archived Jin 1 draft).
  - **Kai 2** (`kai2/kai2.pdf`) — Second-generation typed decision intelligence (`POST /v1/decisions`: `choice`, `score`, `noul`) with abstention (`__jin_abstain__`), embedded native C ABI runtime, IAM-only auth, and live Jin 2 integration (`20/20` valid typed responses at `90.0%`).
  - **Kai 1** (`kai/kai.pdf`) — Typed decision model over evidence paired with deterministic Nio authority (`0.857` 12-suite mean).
  - **Enso 2** (`enso/main.pdf`) — Proprietary adaptive routing (`enso-auto`, `enso-flash`, `enso-pro`, `enso-max`) and training-free fan-out synthesis (`enso-ultra`), matching/beating premium frontier arms on GPQA Diamond (`92.9%` at `$11.1/1k tasks`, `68.4%` avg cost savings across 50K requests), documenting Enso 1 (proprietary dLLM lineage) and Enso 3 (research target, unreleased).
  - **Zen 8** (`zen8-neural-moe/zen8-neural-moe_whitepaper.pdf`) — Research Preview Alpha on Zen 7 (`Qwen 4`) backbone + Hanzo native continual-learning & recursive architecture (`hanzoai/zen8`, Dec 2026, Apache-2.0).
  - **Zen 7** (`zen/zen7_whitepaper.pdf`) — Active 2026 Flagship strictly on `Qwen 4` (`Qwen4-35B-A3B`, PLE, 1M ctx, 19-tool MCP, 14 Apache-2.0 HF repos `zen7-35b-a3b-*` Dec 7–18, 2026).
  - **Zen 6** (`zen/zen6_whitepaper.pdf`, `zen6-ternary-qat/zen6-ternary-qat.pdf`, `defense/zen6-cyber.pdf`) — Active 2026 Agency generation (`Qwen 3.6 → 3.8`, `Qwen3.6-35B-A3B` → `Qwen3.8-27B` + 1.58-bit Hadamard Ternary QAT, Sep–Nov 2026, 21 Apache-2.0 HF repos).
  - **Zen 1–5** (`zen/zen{1..5}_whitepaper.pdf`) — Retired / Archival 100% Pure Apache-2.0 lineage (`Qwen 2` → `Qwen 2.5` → `Qwen 3` → `Qwen 3-Next` → `Qwen 3.5`; First Zen LM releases Sep 2025 – May 2026; archival Dec 2026 updates with truthful dual timestamps).
  - **Sekai 1** — Sparse local belief graphs and simulation-only active inference (`[in the code]` core; `[proposed]` Jin 2 ↔ Sekai 1 multi-step composition).
- **Defense & Reindustrialization suite (16 papers + one-pager).** Positioned for the
  American industrial base — sovereign AI, robotics, post-quantum, and low-latency
  on-chain coordination for factories, vehicles, drones, ships, and contested-edge
  systems. **Strategy & case studies:** sovereign-vs-closed AI (`hanzo-vs-claude`), the
  ~90% cloud-cost migration on real numbers (`hanzo-cloud-economics`), agentic
  engineering at regulated scale (`hanzo-agentic-prowess`), FHE-native confidential
  computing (`hanzo-fhe-native`), automated security auditing (`hanzo-security`), and
  audit-ready compliance (`hanzo-compliance`). **Capability depth:** autonomous agentic
  AI (`hanzo-agentic-ai`), DDIL/tactical assured networking (`hanzo-assured-networking`),
  FHE-mediated cross-domain MLS (`hanzo-cross-domain`), edge AI/ML (`hanzo-edge-ai-ml`),
  counter-exploitation (`hanzo-countermeasures`), full-spectrum cyber
  (`hanzo-full-spectrum-cyber`), quantum sensing/QKD (`hanzo-quantum-sensing-qkd`),
  verification & validation (`hanzo-test-evaluation`), and the ZAP protocol
  (`hanzo-zap-protocol`). Start with the one-pager (`defense/hanzo-overview.pdf`); the
  full suite is published at **[papers.hanzo.ai](https://papers.hanzo.ai)**.
- **Engine / AI infrastructure (6 papers, measured on-device).** A native Rust
  train-and-serve engine benchmarked on real silicon: ROCm decode parity with llama.cpp
  at 97% of the memory-bandwidth wall (`hanzo-rocm-inference`), measured AMD/NVIDIA/Apple
  edge inference (`hanzo-cross-backend-inference`), native training inside the inference
  stack (`hanzo-native-training`), continuously-learning private AI
  (`hanzo-continuous-learning-privacy`), serving economics (`hanzo-platform-infra-desktop`),
  and the unifying thesis (`hanzo-native-stack-thesis`). Unusually honest — they name their
  own stubs and reverted kernels and claim no win over NVIDIA.
- **Unified sovereign-tenant cloud (measured).** The whole multi-tenant cloud as one Go
  binary — 56 in-process subsystems over shared-nothing storage, each tenant its own
  post-quantum-encrypted SQLite file. Measured on the production open path: ≈0.25 MB RAM
  per actively-served tenant, near-zero idle — memory scales with concurrency, not
  registrations, so one billion registered tenants at 1% peak concurrency fits ≈20
  commodity 128 GB nodes (`hanzo-unified-tenant-cloud`; architecture companion
  `cloud-unified-binary`).
- **Production post-quantum cryptography.** All three NIST PQC standards — FIPS 203
  (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) — integrated into a live consensus system with
  hybrid classical/post-quantum security (`hanzo-full-spectrum-cyber`).
- **Formal verification.** 50 machine-checked Lean 4 proofs, 18 cryptographic security
  reductions (incl. ML-DSA EU-CMA, ML-KEM IND-CCA2), and NIST Known-Answer-Test
  validation across FIPS 203/204/205 (`hanzo-formal-verification`).
- **ZAP (Zero-copy Application Protocol).** 2.2 ns parse latency, 11.5M transactions/s,
  91% memory and 96% energy reduction vs JSON-RPC; native post-quantum transport
  (ML-KEM-768 + ML-DSA-65) and W3C DID identity (`hanzo-zap-protocol`).
- **Agentic runtime.** 83 specialized agents and 15 orchestrators executing 200–300
  sequential tool calls, fully offline on embedded ARM with quantized Zen models
  (`hanzo-agentic-ai`, `hanzo-edge-ai-ml`).
- **Zen frontier models.** An 18-model family (0.8B–1T+ parameters), co-developed with
  Zoo Labs Foundation, with owned weights and full provenance.

## Structure

Each paper lives in its own subdirectory:
```
papers/
├── shared/             # cover styles, lstlang.tex, paperkit
│   ├── hanzocover.sty
│   └── lstlang.tex
├── <paper-slug>/
│   ├── <paper-slug>.tex          # main file (\input's sections)
│   ├── <paper-slug>.pdf          # compiled output
│   └── sections/                 # modular sections
│       ├── 01-intro.tex
│       ├── 02-architecture.tex
│       ├── 03-protocol.tex
│       ├── ...
│       └── 99-bibliography.tex
└── INDEX.md                      # auto-generated catalogue
```

## Building

```bash
cd <paper-slug>
TEXINPUTS=".:..:" latexmk -pdf <paper-slug>.tex
```

Or build all — every paper, and a nonzero status naming any that did not
compile:
```bash
make -k all
```

## Index

See [INDEX.md](INDEX.md) for full catalogue of papers.

## Conventions

1. **One paper, one directory**. No top-level .tex files.
2. **Modular sections**. Main .tex \input's `sections/NN-name.tex` files for easy editing.
3. **Shared cover**. All papers use `\usepackage{shared/hanzocover}` and `\hanzocoverpage`.
4. **Shared lstlang**. All papers use `\input{shared/lstlang}` after `\usepackage{listings}`.
5. **No AI slop**. Technical, dense, citation-supported. Follow [STYLE.md](STYLE.md).
6. **One paper per concept**. Updates over time via versioning, not duplication.
