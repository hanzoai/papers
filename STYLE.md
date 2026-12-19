# Hanzo Research Paper Style Guide

Editorial, structural, and statistical standards for all papers in `hanzoai/papers`.
Write so a reader who has never heard of Hanzo would find the results clear and useful with product names removed.

## Voice and Wording

Use calm, concrete engineering prose. Acknowledge trade-offs. State what was measured, on what hardware, under what conditions, and where conclusions stop.

| Avoid | Use |
| --- | --- |
| Cobbled OSS stacks | Reference deployment |
| SOTA transport | Transport performance |
| Nine core receipts | Experimental results |
| Honest caveats | Limitations |
| Honest engineering finding | Observed bottleneck |
| Zero-strawman controls | Experimental controls |
| Sweeps gRPC 8/8 | Higher throughput in all eight configurations |
| Slashing heap pressure | Reducing heap allocations |
| Verified empirical evaluation | Evaluation |
| Pure-PQ ZAP wins | ZAP achieved higher throughput |
| 100% native | Specify the implementation |
| 6.50× lower memory | 84.6% less memory |
| 81.2× lower latency | Latency fell from 8,585 ms to 106 ms |

### Rules

- No bold text (`\textbf{...}`) inside body paragraphs, abstracts, captions, or list bodies.
- No superlatives without a defined comparison set.
- No release notes, version changelogs, or capture dates in abstracts.
- No marketing adjectives or promotional affiliations (e.g., accelerator badges) in title blocks.
- No declarations of honesty or rigor ("honest", "rigorous", "transparently", "zero-strawman", "verified empirical").
- Report memory, allocation, and latency reductions as percentages or before/after values rather than "`N×` lower/less/fewer".
- Distinguish measured working set, configured requests, configured limits, and documented upstream recommendations; never divide one category by another without labeling both.
- Avoid blanket claims ("100% internal X") unless every path is verified; include a deployment matrix (`implemented`, `deployed`, `benchmarked`, `planned`) pinned to exact versions.
- When two systems differ on multiple factors at once, describe the result as a comparison of two concrete deployments; causal attribution requires one-factor-at-a-time experiments.
- Label benchmark harnesses explicitly wherever they appear (title text, methods, captions, tables) when a harness replaces a production binary.

## Structure

- Open with an explicit research question (RQ).
- State at most three primary contributions per paper.
- For security papers, present the threat model (principals, authority, trust boundaries, assumptions, non-goals) before describing the implementation. Deployment checks are not a security proof.
- Every figure must answer a stated research question.
- Every conclusion must trace to a specific experiment in the paper.
- Negative results and regressions receive the same technical analysis as positive results.
- Keep main text focused on the argument and findings. Move image digests, commit hashes, build flags, configs, raw matrices, hardware inventories, and revision history to appendices, the repository, or the Hanzo Science ledger.

## Statistics Minimums

Every empirical table or claim must document:

1. **Trial count** — number of independent timed trials per cell (report `n` explicitly). Flag short-pilot cells (`n < 5`) as preliminary.
2. **Trial duration and warmup** — discarded warmup duration and measurement window per trial.
3. **Trial order** — randomize configuration order across systems to avoid thermal, compaction, or background-load bias; when runs are sequential, state that as a limitation.
4. **Confidence interval method** — name the method (e.g., Student-t 95% CI with `df = n - 1`, or bootstrap) and use matching windows and denominators when computing ratios between systems.
5. **Variance reporting** — report standard deviation or CI half-width alongside every mean, and use tail histograms (e.g., HdrHistogram) for latency distributions.
6. **Overlapping CIs and wide variance** — do not claim a consistent win or speedup when 95% CIs overlap or when CI half-widths approach or exceed the mean. Flag those cells directly in tables and state the variance limitation in prose.

## Cover, Title Page, and arXiv Export

Every paper must compile cleanly both as a branded `papers.hanzo.ai` PDF and as a standalone arXiv submission via a top-level `\newif\ifarxiv` toggle:

```latex
\newif\ifarxiv
\arxivfalse % Set \arxivtrue for standalone arXiv upload (omits Hanzo cover)
```

- **Standalone arXiv compatibility:** Use `\ifarxiv\usepackage{geometry}\else\usepackage{../shared/hanzocover}\fi` in the preamble and wrap `\hanzocoverpage` inside `\ifarxiv\else ... \fi` so flipping `\arxivtrue` compiles with zero external `../shared/` dependencies and no `geometry` option clash.
- **Page 1 (Optional Hanzo Cover, `\arxivfalse` only):** Keep the cover ultra-minimal — monogram, title, short subtitle (`\hanzosubtitle{...}`), author (`\hanzocoverauthor{...}`), `Hanzo AI Research`, date, and a subtle rule. Zero abstract text, zero bullet lists, and zero metrics tables on the cover page.
- **Page 2 (Body Page 1 — Proper arXiv Academic Title Layout):** Reset page numbering (`\setcounter{page}{1}`) after the cover and suppress running headers on the first body page (`\thispagestyle{plain}`). Present a clean centered title, subtitle, author, affiliation, email (`z@hanzo.ai`), and date, followed by a concise ~175–195 word human-written abstract (single prose block or two short paragraphs; no bullet walls, no callout-box bloat, no release notes) flowing directly into `1 Introduction` on the same page.

## Charts and Color Palette

- **Hanzo primary series:** Use **solid black (`#000000`)** for all primary Hanzo bars, lines, and focal diagram highlights.
- **Baselines and comparison systems:** Use muted neutral greys and slate/blue-grey tones (`#CBD5E1`, `#94A3B8`, `#64748B`, `#475569`) so Hanzo series stand out sharply on screen and in greyscale print.
- **Zero orange bars:** Do not use orange fills in charts, table row highlights, or callout borders. Use clean neutral light grey (`#F1F5F9` / `#F8FAFC`) for row shading and callout backgrounds; reserve muted red (`#B91C1C`) only for explicit security boundaries or error/failure markers when needed.

## Pre-Publication Checks

- Compile both `\arxivfalse` (site PDF) and `\arxivtrue` (standalone arXiv mode) with zero errors and check for undefined references or citations.
- Render changed pages (at minimum pages 1–3 and every updated figure page) with `pdftoppm` and visually inspect for overflow, clipped labels, missing footnotes, and palette compliance.
- Scan `pdftotext` output and the git diff for internal hostnames, RFC1918/private IPs, upstream provider/model names that should not appear, and secrets.
- Verify every number in prose, tables, captions, and plots against the archived raw JSON output.
