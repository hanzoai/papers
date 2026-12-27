# Zen 8 Adaptive Intelligence

When should an edited model read a reference?

Zach Kelling and Antje Worring

Hanzo AI, Inc. and Zoo Labs Foundation

26 December 2026

## Which answers changed?

In this archive, adding passages improved three lesson answers and harmed one lesson answer and three retention answers. A rule that selected 15 of 48 prompts for augmentation passed all 48 automatic checks. Withholding passages throughout gave 45 passes. Adding them throughout gave 44.

The direct rule used 5,946 input tokens against 9,620 with constant augmentation and 4,210 with none. A stricter rule used 14 calls and passed the same pattern checks. This is a retrospective selection among existing outputs from an edited Zen 7 Coder configuration.

## What counts as review?

Previous AI-assisted reviews matched 18 complete responses selected by the direct rule. All 18 had no added text. No earlier review covered any of the 15 selected augmented responses. A pattern match cannot establish the correctness of an entire answer.

The package contains aggregate counts only. The independent SEI row in the same archive belongs to a separate published comparison and is never combined with the retrieval data.

## Paper and evidence

- [Paper (PDF)](zen8-adaptive-intelligence.pdf)
- [LaTeX](zen8-adaptive-intelligence.tex)
- [Standalone preprint (PDF)](https://papers.hanzo.ai/preprints/zen8-adaptive-intelligence.pdf)
- [Aggregate tables and Rust calculation](https://papers.hanzo.ai/evidence/zen8-retrieval.zip)
- [Separate analysis of SEI v1.0](https://papers.hanzo.ai/zen7-technical-report/)
