# Hanzo AI & Zen LM — Complete Model & White Paper Catalog

Canonical index of every model family across **Hanzo AI** (Hanzo Industries Inc, Techstars '17) and **Zoo Labs Foundation** (501(c)(3) / Zen LM), mapping each generation to its visibility boundary, white paper source, compiled PDF, and public model card or SDK surface.

> **Epistemic Status Legend** (used consistently across every white paper):
> - **`[measured]`** — Logged empirical receipt from a completed, reproducible run.
> - **`[in the code]`** — Implemented architecture, weights, ABI boundary, or wire schema.
> - **`[reported]`** — Historical prior-generation white paper or cited upstream specification.
> - **`[proposed]`** — Pre-release qualification gate or cross-system integration not yet measured end-to-end.

---

## Master Model Catalog

| Model / Family | Generation & Status | Visibility & Licensing | White Paper (LaTeX / PDF) | Public Site PDF | Model Cards / Hub / SDK |
|---|---|---|---|---|---|
| **Zen 7** (`zen7-35b-a3b`, `zen7-coder`, `zen7-mini`, `zen7-nano`, `zen7-cyber`, `zen7-enterprise`) | **Gen 7 (Current Flagship, Dec 2026)** · `[measured]` / `[in the code]` / `[proposed]` | **Open Weights** (Apache-2.0, Hanzo AI & Zoo Labs Foundation) · Enterprise/Cyber Private Alpha | [zen/zen7_whitepaper.tex](zen/zen7_whitepaper.tex) · [PDF](zen/zen7_whitepaper.pdf) | [zen7.pdf](site/public/pdfs/zen7.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) · [hanzo.ai/zen7](https://hanzo.ai/zen7) |
| **Zen 6** (`zen6-nano-{2b,4b,9b}`, `zen6` 27B, `zen6-cyber`) | **Gen 6 (Nov 2026)** · `[measured]` / `[in the code]` | **Open Weights** (Apache-2.0, 21 public HF repos, Hanzo AI & Zoo Labs Foundation) · Cyber Enclave | [zen/zen6_whitepaper.tex](zen/zen6_whitepaper.tex) · [PDF](zen/zen6_whitepaper.pdf) · [QAT Paper](zen6-ternary-qat/zen6-ternary-qat.tex) | [zen6.pdf](site/public/pdfs/zen6.pdf) · [zen6-ternary-qat.pdf](site/public/pdfs/zen6-ternary-qat.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) · [huggingface.co/hanzoai](https://huggingface.co/hanzoai) |
| **Zen 5** (`zen5`, `zen5.8`, `zen5.8-coder`) | **Gen 5 (Mid 2026)** · `[in the code]` / `[reported]` | **Open-Weight Lineage** (Hanzo AI & Zoo Labs Foundation) | [zen/zen5_whitepaper.tex](zen/zen5_whitepaper.tex) · [PDF](zen/zen5_whitepaper.pdf) | [zen5.pdf](site/public/pdfs/zen5.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Zen 4** (`zen4`, `mini`, `pro`, `max`, `ultra`, `thinking`, `coder*`) | **Gen 4 (Jan 2026)** · `[reported]` | **Open Weights** (Hanzo AI & Zoo Labs Foundation) | [zen/zen4_whitepaper.tex](zen/zen4_whitepaper.tex) · [PDF](zen/zen4_whitepaper.pdf) (+ 8 tier papers) | [zen-family-overview.pdf](site/public/pdfs/zen-family-overview.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Zen 3** (`zen3-nano`, `omni`, `vl`, `guard`, `embedding`) | **Gen 3 (Late 2025)** · `[reported]` | **Open Weights** (Hanzo AI & Zoo Labs Foundation) | [zen/zen3-nano_whitepaper.tex](zen/zen3-nano_whitepaper.tex) · [omni](zen/zen3-omni_whitepaper.tex) · [vl](zen/zen3-vl_whitepaper.tex) · [guard](zen/zen3-guard_whitepaper.tex) · [embedding](zen/zen3-embedding_whitepaper.tex) | [zen-family-overview.pdf](site/public/pdfs/zen-family-overview.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Zen 2** (`zen-pro`, `max`, `guard`, `director`, `video`, `foley`, `musician`, `3d`, `world`) | **Gen 2 (2025)** · `[reported]` | **Open Weights** (Hanzo AI & Zoo Labs Foundation) | [zen/zen-pro_whitepaper.tex](zen/zen-pro_whitepaper.tex) · [max](zen/zen-max_whitepaper.tex) · [guard](zen/zen-guard_whitepaper.tex) · [director](zen/zen-director.tex) | [zen-family-overview.pdf](site/public/pdfs/zen-family-overview.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Zen 1** (`zen-nano`, `eco`, `omni`, `coder`, `next`, `artist`, `designer`, `scribe`) | **Gen 1 (2024–2025)** · `[reported]` | **Open Weights** (Hanzo AI & Zoo Labs Foundation) | [zen/ZEN_WHITEPAPER_2025.tex](zen/ZEN_WHITEPAPER_2025.tex) · [PDF](zen/ZEN_WHITEPAPER_2025.pdf) | [zen-family-overview.pdf](site/public/pdfs/zen-family-overview.pdf) | [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Zen Family Overview (Gen 1–7)** | **Unified Lineage (Dec 2026)** · `[measured]` / `[in the code]` / `[reported]` | **Open Weights Overview** (Hanzo AI & Zoo Labs Foundation) | [zen/zen_family_overview.tex](zen/zen_family_overview.tex) · [PDF](zen/zen_family_overview.pdf) | [zen-family-overview.pdf](site/public/pdfs/zen-family-overview.pdf) | [zenlm.ai](https://zenlm.ai) · [huggingface.co/zenlm](https://huggingface.co/zenlm) |
| **Enso 1** (`enso`, `enso-flash`, `enso-ultra`) | **Gen 1 (Current, 2026)** · `[measured]` / `[in the code]` | **Proprietary Router Engine** + Open `/v1` API (Hanzo AI) | [enso/main.tex](enso/main.tex) · [PDF](enso/main.pdf) | [enso.pdf](site/public/pdfs/enso.pdf) | [hanzo.ai/enso](https://hanzo.ai/enso) · [api.hanzo.ai](https://api.hanzo.ai) |
| **Kai 2** (`kai-2`, embedded C ABI + `/v1/decisions`) | **Gen 2 (Current, Dec 2026)** · `[measured]` / `[in the code]` | **Proprietary Weights & Engine** + **Open OSS SDK** (`hanzoai/kai`) | [kai2/kai2.tex](kai2/kai2.tex) · [PDF](kai2/kai2.pdf) | [kai2.pdf](site/public/pdfs/kai2.pdf) | [github.com/hanzoai/kai](https://github.com/hanzoai/kai) · [hanzo.ai/kai](https://hanzo.ai/kai) |
| **Kai 1** (`kai-1`, Nio deterministic policy) | **Gen 1 (Oct 2026)** · `[measured]` / `[in the code]` | **Proprietary Weights & Engine** + **Open OSS SDK** (`hanzoai/kai`) | [kai/kai.tex](kai/kai.tex) · [PDF](kai/kai.pdf) · [Decision Model](kai-decision-model/kai-decision-model.tex) | [kai.pdf](site/public/pdfs/kai.pdf) · [kai-decision-model.pdf](site/public/pdfs/kai-decision-model.pdf) | [github.com/hanzoai/kai](https://github.com/hanzoai/kai) · [hanzo.ai/kai](https://hanzo.ai/kai) |
| **Jin 2** (Predictive latent state & bounded one-step dynamics, `hanzo.jin.*.v1`) | **Gen 2 (Current, Dec 2026)** · `[measured]` / `[in the code]` | **Proprietary Engine** + Verified Native Rust Ranker (Hanzo AI) | [jin/jin.tex](jin/jin.tex) · [PDF](jin/jin.pdf) | [hanzo-jin.pdf](site/public/pdfs/hanzo-jin.pdf) · [jin2.pdf](site/public/pdfs/jin2.pdf) | [papers.hanzo.ai/hanzo-jin](https://papers.hanzo.ai/hanzo-jin) |
| **Jin 1** (Historical I-JEPA / Saccade-JEPA conceptual lineage) | **Gen 1 (Archived, 2023–2025)** · `[reported]` *(unbuilt draft, superseded by Jin 2)* | **Archival Research Draft** (Hanzo AI) | [hanzo-jin/hanzo-jin.tex](hanzo-jin/hanzo-jin.tex) · [PDF](hanzo-jin/hanzo-jin.pdf) | *(superseded by Jin 2)* | Retained for historical integrity only |
| **Sekai 1** (Sparse local belief graphs, predictive latent dynamics & simulation-only active inference) | **Gen 1 (Active Research, 2026)** · `[in the code]` core / `[proposed]` Jin 2 $\leftrightarrow$ Sekai 1 integration | **Proprietary Research Engine** (Hanzo AI) | Composition specified in [jin/jin.tex](jin/jin.tex) & [zen/zen_family_overview.tex](zen/zen_family_overview.tex) | [hanzo-jin.pdf](site/public/pdfs/hanzo-jin.pdf) | [hanzo.ai/satori](https://hanzo.ai/satori) |

---

## Unified Five-Pillar Hanzo Architecture

```text
  Enso 1   ── Learned per-request routing & training-free fan-out synthesis
  Zen 1–7  ── Open-weight generation (edge ternary Nano → 35B-A3B recurrent-depth MoDE)
  Kai 1–2  ── Typed decisions (choice/score/noul), abstention & deterministic Nio authority
  Jin 2    ── Predictive latent world-model state & bounded one-step allowlisted dynamics
  Sekai 1  ── Sparse local belief graphs & simulation-only active inference [proposed atop Jin 2]
```

### Key Verified 2026 Receipts (`[measured]`)

- **Jin 2** (`jin/jin.pdf`): Trained on `1,754` real tool transitions across `156` provenance-grouped sessions (`17.0s` CPU, `38,496` params, `BAAI/bge-small-en-v1.5` @ `5c38ec7c`); `dyn/pers = 0.2457`, `dyn/zero = 0.4302`, `dyn/shuf = 0.3590`, `min eff rank = 3.92`, Py↔Rust 9/9 max diff `7.15e-7`/`8.34e-7`; standalone native Rust `jin rank` **14/20 (70.0%) Top-1 / 18/20 (90.0%) Top-2** on unseen 4-way transitions; lifts live Zen 7 from **17/20 (85.0%) → 19/20 (95.0%, +10.0 pp, 0 regressions)**.
- **Zen 7** (`zen/zen7_whitepaper.pdf`): Paired 48-task Blackwell 1× vs 3× recurrent-depth eval **30/48 (62.50%) @ 21.17 tok/s → 35/48 (72.92%) @ 10.19 tok/s (+10.42 pp, 0 regressions, McNemar p=0.0625)**; Apple M4 Max Metal `hanzo-engine` (`zenlm/zen7-35b-a3b-mlx-4bit`) **87.04 tok/s** decode (`c=1`) / **94.56 tok/s** (`c=8`).
- **Zen 6** (`zen/zen6_whitepaper.pdf`, `zen6-ternary-qat/zen6-ternary-qat.tex`): 21 Apache-2.0 Hugging Face repositories across 2B/4B/9B/27B; STE-QAT hybrid Muon+AdamW CE convergence with `0.394%–1.022%` trit flips; live GB10 CUDA 20-turn developer-agent session in **38.19 s** (`2.79 ms` grounded edit ITL, `49.2%` draft acceptance, `1.96×` faster than unguarded MTP).
- **Kai 1 & Kai 2** (`kai/kai.pdf`, `kai2/kai2.pdf`): Kai 1 averages **0.857** on the frozen 12-suite harness (`0.093` ECE, `99.94%` typed grounding on 14,832 sealed scenes); Kai 2 returns **20/20** valid typed payloads on `/v1/decisions` in live Jin 2 integration (`18/20 = 90.0%`, `1` conservative `__jin_abstain__`).
- **Enso 1** (`enso/main.pdf`): On `enso-bench` GPQA Diamond, `enso` scores **92.9%** at **$11.1/1k tasks** (matching/beating single arms at ~1/5 premium arm cost); `20/20` `hanzo.jin.enso_advice.v1` envelopes validated with fail-closed `scope_mismatch`.
