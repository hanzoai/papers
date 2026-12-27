# Zen 7 Technical Report

What release metadata and paired benchmark results can establish

Zach Kelling and Antje Worring

Hanzo AI, Inc. and Zoo Labs Foundation

26 December 2026

## Release identity

| Representation | Revision prefix | Declared tensor files | Referenced shards |
|---|---|---:|---:|
| BF16 | `089e990b5f26` | 34 | 33 |
| MLX 4-bit | `1268f6411ecc` | 8 | 7 |
| NVFP4 | `24daae06ad1e` | 8 | 7 |

Each release names one auxiliary loop file. The three checksum lists declare 49 distinct tensor digests across 50 paths. The BF16 and MLX configurations report `v20261207`. NVFP4 reports `v20261214-nullspace-v2e`. Only the metadata files were read. No tensor bytes or running processes were inspected.

## Paired comparison

The earlier report labels the 179-item comparison as weight-only. It gives 121 joint passes, 32 joint failures by subtraction, 16 gains and 10 losses. The reported composite rose from 69.7475 to 74.6162. The exact two-sided paired test of the binary outcomes gives p = 0.327. These counts cannot establish uncertainty for the weighted score or identify the exact weights used in the historical runs.

## Paper and evidence

- [Paper (PDF)](zen7-technical-report.pdf)
- [LaTeX](zen7-technical-report.tex)
- [Standalone preprint (PDF)](https://papers.hanzo.ai/preprints/zen7-technical-report.pdf)
- [Release index checker](https://papers.hanzo.ai/evidence/zen7-index.zip)
- [Paired calculation and aggregates](https://papers.hanzo.ai/evidence/zen8-retrieval.zip)
- [Local architecture](https://papers.hanzo.ai/zen7/)
- [Serving case study](https://papers.hanzo.ai/zen7-case-study/)
