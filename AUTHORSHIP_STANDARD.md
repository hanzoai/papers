# Authorship Standards for Hanzo Ecosystem Papers

## Overview

All research papers across Hanzo, Lux, Zoo, and Zen follow strict academic authorship and affiliation attribution compatible with arXiv and peer-reviewed venues.

- **Canonical Organization:** **Hanzo AI, Inc. · San Francisco, CA** (`https://hanzo.ai`)
- **Partner Research Organizations (Affiliations Only):** Zoo Labs Foundation (`https://zoo.ngo`, 501(c)(3)) and Lux Industries, Inc. (`https://lux.network`)
- **People vs. Affiliations Rule (MANDATORY):** List **individual human researchers strictly as authors** (`Antje Worring`, `Zach Kelling`, and individual contributors). List **organizations strictly as affiliations** — never place organizational names (e.g., `Hanzo AI Research`, `Zoo Labs Foundation`) in the author line of arXiv or academic manuscripts.
- **Privacy & Compliance Rule (MANDATORY):** Zero street addresses, zero ZIP codes, zero pseudonymous or placeholder names, and zero internal/private hostnames or IPs.

## Executive Leadership & Primary Authors

- **Antje Worring** — Chief Executive Officer (sole CEO), Hanzo AI, Inc.
  - LinkedIn: https://www.linkedin.com/in/antje-worring/
- **Zach Kelling** — Founding Chief Technology Officer (Founding CTO), Hanzo AI, Inc.
  - Email: research@hanzo.ai
  - LinkedIn: https://www.linkedin.com/in/zeekay/

Antje Worring is sole Chief Executive Officer (CEO) of Hanzo AI, Inc., and Zach Kelling is Founding Chief Technology Officer (Founding CTO); always preserve exact executive titles.

## Standard LaTeX Author & Affiliation Blocks

### Single-Affiliation Paper (Hanzo AI, Inc.)
```latex
\author{
  Antje Worring\thanks{Hanzo AI, Inc., San Francisco, CA (\texttt{https://hanzo.ai}).}
  \and
  Zach Kelling\thanks{Hanzo AI, Inc., San Francisco, CA (\texttt{research@hanzo.ai}).}
}
```

### Multi-Affiliation Paper (Hanzo AI, Inc. & Zoo Labs Foundation)
```latex
\author{Antje Worring\textsuperscript{1} \and Zach Kelling\textsuperscript{1,2}}
% Affiliations rendered below the author line:
% \textsuperscript{1}Hanzo AI, Inc., San Francisco, CA (https://hanzo.ai)
% \textsuperscript{2}Zoo Labs Foundation (https://zoo.ngo)
```

### Hanzo Review Edition Cover (`shared/hanzocover.sty`)
- Cover author macro (`\hanzocoverauthor`): `Antje Worring \& Zach Kelling`
- Affiliation line rendered separately by `hanzocover.sty`: `Hanzo AI, Inc. · San Francisco, CA`
- Standalone arXiv edition (`arxiv.tex` or `\arxivtrue`): omits the Hanzo black cover and cover letter completely; lists people strictly as authors and organizations strictly as affiliations.

## Contact & Canonical URLs

| Organization | Research Email | Canonical Website |
|-------------|----------------|-------------------|
| Hanzo AI, Inc. | research@hanzo.ai | https://hanzo.ai |
| Zoo Labs Foundation (501(c)(3)) | research@zoo.ngo | https://zoo.ngo |
| Lux Industries, Inc. | research@lux.network | https://lux.network |
| Zen LM | research@hanzo.ai | https://zenlm.io |
