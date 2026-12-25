export interface PaperConfig {
  id: string
  title: string
  subtitle: string
  abstract: string
  pdfUrl: string
  latexUrl?: string
  githubUrl: string
  date: string
  authors: string[]
  tags: string[]
  relatedLinks?: {
    label: string
    url: string
  }[]
}

export interface SiteConfig {
  name: string
  fullName: string
  description: string
  website: string
  github: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  logo: string
  papers: PaperConfig[]
}

export const siteConfig: SiteConfig = {
  name: 'Hanzo AI',
  fullName: 'Hanzo AI Inc (Techstars \'17)',
  description: 'Owned, self-hostable AI and post-quantum cryptography — sovereign infrastructure for regulated industries, critical infrastructure, and government. Technical papers, measured case studies, and formal proofs.',
  website: 'https://hanzo.ai',
  github: 'https://github.com/hanzoai',
  primaryColor: '#FF6B35',
  secondaryColor: '#004E89',
  accentColor: '#00D9FF',
  logo: '/logos/hanzo-logo.svg',
  papers: [
    // --- Zen 1 -> Zen 8 Chronological Technical Report Series (December 2026) ---
    {
      id: 'zen8-adaptive-intelligence',
      title: 'Zen 8: Architecture-Native Titans TTT-MLP Upcycling',
      subtitle: 'Query-Conditioned Gating and Kai-Gated QSA Eviction Absorption Across Metal, ROCm, and CUDA (Research Preview)',
      abstract: 'Zero-LoRA Titans TTT-MLP upcycling built directly atop frozen Zen 7 (35B-A3B) slow weights with bit-exact 0.0 Step-0 identity, 6.00e-8 3-way Metal/ROCm/CUDA sm_121 parity, 18,839.3 tok/s forward throughput on NVIDIA GB10, 560/560 (100%) Kai cross-half epistemic distractor rejection, blind SEI v1.0 74.62 Dual-Surface NVFP4 weight-only internal research (public_release: false) and strictly separated 70.45 adaptive track (passes=1 + HMEM + 0.0 GiB VRAM NVMe-mmap ML-DSA-65 .plebank).',
      pdfUrl: '/pdfs/zen8-adaptive-intelligence.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen8-adaptive-intelligence/zen8-adaptive-intelligence.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-12-24',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 8', 'Titans TTT-MLP', 'Kai Gate', 'HPLE', 'Research Preview'],
      relatedLinks: [
        { label: 'Zen LM Papers Portal', url: 'https://papers.zenlm.io' },
        { label: 'Zoo Papers Portal', url: 'https://papers.zoo.ngo' },
      ],
    },
    {
      id: 'zen7-technical-report',
      title: 'Zen 7.0: Hybrid Sparse MoE Technical Report',
      subtitle: 'Trust-Region Specialist Surgery, Unified-Memory Rust Execution, and 12-Gate Release Qualification',
      abstract: 'Open-weight 35B-A3B 3:1 Gated DeltaNet + Query-Sparse Attention + 256-expert MoE + 16-head Layer-2 PLE + 55-tensor loop sidecar. Restricts specialist surgery strictly to 57 dense modules in L24..35 (0 routed experts modified, 0 GiB duplicate expert RAM across 3x35B SKUs, 143.3 ms warm SKU switch, 17.7 s M4 Max boot). Achieves 90.0% standalone AIME 2025 (27/30), 84.3% GPQA Diamond (8-bit), and on the hanzo-gen system track 73.67% strict IFBench, 83.0% audited AA-LCR, and 77.8% unseen LiveCodeBench v6.',
      pdfUrl: '/pdfs/zen7-technical-report.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen7-technical-report/zen7-technical-report.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-12-24',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 7', '35B-A3B', 'MoE', 'Rust Engine', 'Apache 2.0'],
      relatedLinks: [
        { label: 'Zen 7 Flagship Collection (zenlm)', url: 'https://huggingface.co/collections/zenlm/zen-7-memory-and-neural-editing-active-flagship-6b1de04f6d47a5d13bd198da' },
        { label: 'Hanzo AI Zen 7 Collection', url: 'https://huggingface.co/collections/hanzoai/zen-7-hanzo-ai-6b2d8af3d9826b02a578c054' },
      ],
    },
    {
      id: 'zen6-hybrid-gdn-ternary',
      title: 'Zen 6: Hybrid 3:1 Gated DeltaNet & STE Ternary QAT',
      subtitle: 'Hierarchical Latent Sparse Attention to 10M Context, DFlash2 Drafting, and BF16-Teacher QAT',
      abstract: 'Standardizes 3:1 Gated DeltaNet + Full Attention across Zen 6 27B (Qwen3.8, Blind SEI v1.0 56.22, 262K native, 91.6% RULER-1M, 10M D-LSA, downloadable BF16 / NVFP4 / MLX / GGUF & Hadamard-ternary 5.95 GB PTQ1_0 / 7.21 GB PQ2_0 84.78 14-test avg at 170.04 tok/s GB10 w/ DFlash2; 125B-A6B in validation) and Zen 6 Nano (0.8B/2B Opt-in, 4B Default on, 9B Switchable — distinct shard hashes vs Zen 5 Nano 9B; Nano 9B Q4_0 95% HumanEval, 100% GSM8K, 85% MMLU). Proves BF16-teacher STE/KL QAT necessity (8/8 BF16 -> 1/7 zero-shot PTQ1_0 without QAT).',
      pdfUrl: '/pdfs/zen6-hybrid-gdn-ternary.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen6-hybrid-gdn-ternary/zen6-hybrid-gdn-ternary.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-11-20',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 6', 'Gated DeltaNet', '10M Context', 'Ternary QAT', 'DFlash2'],
      relatedLinks: [
        { label: 'Hanzo AI Zen 6 Collection', url: 'https://huggingface.co/collections/hanzoai/zen-6-hanzo-ai-6b2d8af4036a54bfc0981b4d' },
        { label: 'Hanzo AI Zen 6 Nano Collection', url: 'https://huggingface.co/collections/hanzoai/zen-6-nano-hanzo-ai-6b2d8af52270276e376244e1' },
      ],
    },
    {
      id: 'zen5-agentic-coding',
      title: 'Zen 5: Ultra-Sparse Agentic Coding & MoE++',
      subtitle: 'Zero-Compute Routing, Asymmetric Single-Node Quantization, and BF16-First Training',
      abstract: 'Consolidates around ultra-sparse MoE routing (Zen 5 35B-A3B Qwen3.6 weights pending — docs only; Zen 5 Nano 9B Qwen3.5 Switchable live SEI 25.51; plus 80B-A3B Coder and 230B-A10B Mini) with MoE++ zero-compute experts, ReMoE ReLU routing (~3.1T pool), and 81 GB IQ2_XXS-imatrix single-node compression. Zen 5 Mini 230B-A10B lifts SWE-bench Verified by +9.0 pp to 80.2% and reaches 76.3% BrowseComp.',
      pdfUrl: '/pdfs/zen5-agentic-coding.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen5-agentic-coding/zen5-agentic-coding.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-05-15',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 5', 'MoE++', 'Agentic Coding', 'SWE-bench'],
    },
    {
      id: 'zen4-frontier-reasoning',
      title: 'Zen 4: Frontier Reasoning & HHA to 1M Context',
      subtitle: 'Hierarchical Hybrid Attention, RLVR Thinking, and Sparse Trillion-Parameter Scaling',
      abstract: 'Core Zen 4 80B-A3B (Qwen3-Next Instruct, Standard thinking mode — no thinking switch, Blind SEI v1.0 41.55) paired with Hierarchical Hybrid Attention (-76% 128K KV cache 34 -> 8.1 GB, +48% throughput, 1M context, 87.3% RULER-128K, 91.7% NIAH-1M) and sparse trillion-parameter scaling.',
      pdfUrl: '/pdfs/zen4-frontier-reasoning.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen4-frontier-reasoning/zen4-frontier-reasoning.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-02-22',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 4', 'HHA', '1M Context', 'RLVR', '1T MoE'],
    },
    {
      id: 'zen3-multimodal-omni',
      title: 'Zen 3: Unified Multimodal Omni & 128K Scaling',
      subtitle: 'Streaming Omni 7B, Speech (ASR/TTS), High-Resolution Vision, and 7680-d DSO Embeddings',
      abstract: 'Core Zen 3 8B (Qwen3, Switchable thinking mode, Blind SEI v1.0 25.62) alongside permanent generation-free multimodal specialists (Zen Image, Zen Image Fast, Zen Image SSD, Zen ASR, Zen ASR 0.6B, Zen Aligner, Zen TTS 1.7B, Zen TTS 0.6B, Zen Custom Voice, Zen Guard; Zen Omni public checkpoint unverified), 6B vision encoder (94.8% DocVQA, 72.1% MMMU), and 7680-d DSO embeddings (74.3 MTEB-56).',
      pdfUrl: '/pdfs/zen3-multimodal-omni.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen3-multimodal-omni/zen3-multimodal-omni.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-01-15',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 3', 'Multimodal', 'Omni', 'Vision', 'ASR/TTS'],
    },
    {
      id: 'zen2-specialization',
      title: 'Zen 2: Compact Specialization & MoDE v2 Distillation',
      subtitle: 'Apache-2.0 Open-Weight Spine, Multimodal Guardrails, and Early Alignment Findings',
      abstract: 'Establishes the Apache-2.0 open-weight spine and specialized multi-capability suite: MoDE v2 edge distillation lifting Zen2-Nano 0.6B HumanEval by +11.5 pp (22.6% -> 34.1%), Zen2-VL 72B (92.1% DocVQA, 67.8% MMMU), Zen2-Embedding 7B (70.1 MTEB-56), and Zen2-Guard 8B (98.4% ToxiGen, 91.7% WildGuard).',
      pdfUrl: '/pdfs/zen2-specialization.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen2-specialization/zen2-specialization.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2025-11-15',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 2', 'Apache 2.0', 'MoDE v2', 'Distillation', 'Guard'],
    },
    {
      id: 'zen1-foundation',
      title: 'Zen 1: Open-Weight Dense & Sparse MoDE Foundation Models',
      subtitle: 'Six Scaling Tiers from 0.6B Edge to 480B-A48B Sparse MoDE',
      abstract: 'Inaugural generation of the Zen open-weight family standardizing pre-norm RMSNorm, SwiGLU, Full GQA, and extended-base RoPE up to 200K context across 0.6B–480B-A48B. Zen-Base 7.2B reaches 71.2% HumanEval / 78.9% GSM8K / 72.3% MMLU (156 tok/s INT4); Zen-Next 80B-A3B reaches 84.6% HumanEval at 3B active; Zen-Max 480B reaches 92.7% MMLU and 78.2% GPQA Diamond.',
      pdfUrl: '/pdfs/zen1-foundation.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen1-foundation/zen1-foundation.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2025-09-18',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation'],
      tags: ['Zen 1', 'Foundation', 'GQA', 'MoDE', 'Open Weights'],
    },
    {
      id: 'zen7',
      title: 'Zen 7 (35B-A3B)',
      subtitle: 'Hybrid Sparse MoE, Null-Space Orthogonalized Alignment, 1–9× Runtime Recurrence, and Zero-Collision OSS PLE Memory',
      abstract: 'Canonical release v20261215-nullspace-v2f-r3 of Zen 7 (35B total / ~3B active parameters, Apache 2.0 across 14 Hugging Face repositories). Achieves 89.5% (1,086/1,214) on the Intelligence Parity Suite (+4.7 pts vs Qwen4-Unbound BF16), 0/803 (0.00%) content/reasoning/propaganda bleed on Propaganda_Eval, 0/8 false refusals on authorized pentest/CTF tasks for Zen 7 Cyber via hanzoai/align L8..39, zero-collision 863-repo OSS PLE memory, 1–9× per-request runtime recurrence, and 3-in-1 shared NVFP4 serving on NVIDIA Blackwell DGX Spark (up to 75.16 t/s agg @ c=8 in 28.33 GiB GPU VRAM), AMD ROCm Strix Halo (46.04–48.91 t/s), and Apple M4 Max Metal.',
      pdfUrl: '/zen/zen7_whitepaper.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen/zen7_whitepaper.tex',
      githubUrl: 'https://github.com/hanzoai/zen7',
      date: '2026-12-15',
      authors: ['Antje Worring (CEO)', 'Zach Kelling (Founding CTO)', 'Hanzo AI, Inc.', 'Zoo Labs Foundation Inc.'],
      tags: ['Zen 7', 'MoE', 'Null-Space Alignment', 'NVFP4', 'Apache 2.0'],
      relatedLinks: [
        { label: 'Hugging Face (14 canonical repos)', url: 'https://huggingface.co/zenlm' },
        { label: 'Hanzo Engine v1.7.110', url: 'https://github.com/hanzoai/engine' },
        { label: 'Zen 7 Docs', url: 'https://docs.hanzo.ai/docs/models/zen' },
      ],
    },
    {
      id: 'hanzo-ai-chain',
      title: 'Hanzo AI Chain (AIVM)',
      subtitle: 'Useful-Work Mining, the Native AI Coin, and Post-Quantum Omnichain Settlement',
      abstract: 'The canonical Proof-of-AI architecture: a real workload is admitted before mining, any conforming CPU or GPU executes its deterministic integer profile, and A-Chain alone validates the canonical transcript, consumes the global work nullifier, and authorizes AI. Z-Chain compresses finalized receipts through P3Q while Lux Quasar supplies post-quantum finality; destination chains consume receipts and never become mining authorities.',
      pdfUrl: '/pdfs/hanzo-ai-chain.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-ai-chain/hanzo-ai-chain.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-08-18',
      authors: ['Hanzo AI Research'],
      tags: ['Proof of AI', 'A-Chain', 'P3Q', 'AI Mining'],
      relatedLinks: [
        { label: 'Lux AIVM settlement paper', url: 'https://papers.lux.network' },
        { label: 'Hanzo Network', url: 'https://hanzo.network' },
      ],
    },
    // --- Sovereign AI, Security & Infrastructure ---
    {
      id: 'hanzo-cloud-economics',
      title: 'Cloud Economics of a Sovereign OSS Stack',
      subtitle: 'A Regulated Capital-Markets Migration Case Study',
      abstract: 'Cut cloud spend ~90% — from ~$35K/mo to ~$3.5K/mo (~$380,000/yr) — migrating a regulated capital-markets platform off a sprawling public-cloud footprint (200+ microservices, 185 projects on GCP) onto a consolidated, self-hostable open-source stack on owned hardware. Decomposes where the savings come from (no metered model markup, no hyperscaler margin, efficient transport, consolidation) and shows the same mechanism applies to any organization carrying a metered-API plus hyperscaler-sprawl cost structure.',
      pdfUrl: '/pdfs/hanzo-cloud-economics.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/defense/hanzo-cloud-economics.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Sovereign AI', 'Cloud Economics', 'Sovereign Stack', 'OSS'],
    },

    // --- Engine / AI Infrastructure (measured, on-device) ---
    {
      id: 'hanzo-native-stack-thesis',
      title: 'One Native Stack for Private, Continuously-Learning AI',
      subtitle: 'Inference at the Bandwidth Wall, On-Device QLoRA, One Engine',
      abstract: 'A synthesis paper: train and serve collapse into a single Rust engine with one tensor type, one quantization core, and one device backend — eliminating the format-break tax of training in PyTorch, exporting to GGUF/ONNX, and serving on a third engine. Formalizes a unified bandwidth-budget theorem and QLoRA bit-exactness, with every claim sourced to a measured ROCm campaign on consumer hardware. Scrupulously scoped: claims no speed win over NVIDIA and no zero-leakage guarantee.',
      pdfUrl: '/pdfs/hanzo-native-stack-thesis.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-native-stack-thesis.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Inference', 'On-Device', 'Privacy'],
    },
    {
      id: 'hanzo-rocm-inference',
      title: 'Native ROCm Inference on a Consumer RDNA3.5 APU',
      subtitle: 'Reaching llama.cpp Decode Parity via a Unified 1-bit-to-Full Quant Core',
      abstract: 'A measurement-driven engineering campaign that took native-ROCm LLM inference on a consumer AMD Ryzen AI Max+ 395 "Strix Halo" (Radeon 8060S, gfx1151) from the slowest of five backends to decode parity (0.98×) and 0.86× prefill versus llama.cpp on the same GPU. A lane-strided decode kernel reaches 245.8 GB/s — 97% of the memory-bandwidth wall. Documents negative results in detail and derives the physical ~25 tok/s ceiling that bounds both engines.',
      pdfUrl: '/pdfs/hanzo-rocm-inference.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-rocm-inference.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'ROCm', 'Inference', 'Benchmarks'],
    },
    {
      id: 'hanzo-cross-backend-inference',
      title: 'Edge LLM Inference Across Commodity Accelerators',
      subtitle: 'Measured AMD, NVIDIA, and Apple Performance',
      abstract: 'Measured single-GPU inference for one 8B dense transformer at Q8_0 across three commodity edge accelerators — AMD "Strix Halo", NVIDIA GB10 "Grace Blackwell", and Apple M4 Max — comparing the Hanzo engine to llama.cpp on identical model and metric. Two findings: decode parity on all three backends, and the fastest box flips by workload (NVIDIA wins prefill, Apple wins decode ~2.5×). Includes a full reproducibility appendix with exact hardware, commands, and git SHA.',
      pdfUrl: '/pdfs/hanzo-cross-backend-inference.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-cross-backend-inference.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Inference', 'Edge', 'Benchmarks'],
    },
    {
      id: 'hanzo-native-training',
      title: 'Native Training in the Hanzo Engine',
      subtitle: 'One Engine, One Quant Format, One Backend',
      abstract: 'The architecture for training language models natively inside the Hanzo Rust inference stack, eliminating the conversion boundary between a Python training stack and a separate serving engine. Shows the QLoRA primitive already exists in the engine\'s reverse-mode autograd, and formalizes QLoRA parameter/memory accounting plus additive LoRA-soup composition. Unusually candid: an entire section names the stack\'s own non-functional stubs to replace.',
      pdfUrl: '/pdfs/hanzo-native-training.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-native-training.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Training', 'QLoRA', 'On-Device'],
    },
    {
      id: 'hanzo-continuous-learning-privacy',
      title: 'Continuously-Learning Private AI',
      subtitle: 'Self-Improvement and Privacy in the Hanzo Native Stack',
      abstract: 'A private continuously-learning model as three loops: an inference loop that serves and captures its own interactions, a curation loop that filters/redacts/de-duplicates into safe training data, and a training loop that folds it back into cheap swappable adapters. Formalizes a privacy invariant (no PII token enters the training set under a sound gate) and bounded-forgetting (frozen base → zero base drift), and is honest about model-collapse and delta-leakage failure modes and which components are still research.',
      pdfUrl: '/pdfs/hanzo-continuous-learning-privacy.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-continuous-learning-privacy.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Privacy', 'Continual Learning', 'On-Device'],
    },
    {
      id: 'hanzo-platform-infra-desktop',
      title: 'Economical Serving and the hanzo.ai Platform',
      subtitle: 'A Bandwidth-Optimal Unified Train-and-Serve Runtime',
      abstract: 'The serving economics, platform architecture, and on-device thesis that follow from a native Rust train-and-inference engine whose decode kernel runs at the memory-bandwidth wall. Derives a cost law (tokens/$/s ∝ B / (q·N_active)) showing quantization — not bigger accelerators — is the primary cost lever, and proves paged-attention tenant concurrency and a structural egress bound (raw data never crosses the wire). Honestly marks train/personalize/federate as stub/roadmap.',
      pdfUrl: '/pdfs/hanzo-platform-infra-desktop.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-platform-infra-desktop.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-06-15',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Economics', 'Platform', 'On-Device'],
    },

    {
      id: 'hanzo-unified-tenant-cloud',
      title: 'The Unified Sovereign-Tenant Cloud',
      subtitle: 'Linear Shared-Nothing Scaling via Per-Tenant SQLite and In-Process Composition',
      abstract: 'The measured memory-and-scaling case for running an entire multi-tenant cloud as one Go binary — 56 in-process subsystems over shared-nothing storage, where every tenant is its own post-quantum-encrypted SQLite file and writes shard embarrassingly with no global lock. Measured through the production open path: an actively-served tenant costs ≈0.25 MB of RAM and an idle tenant essentially zero, so memory scales with concurrency, not registrations — one billion registered tenants at 1% peak concurrency fits ≈20 commodity 128 GB nodes. Measures the shared-Postgres microservice-mesh alternative at 11–32× the memory footprint, and is explicit about writer-pinning failover, hot-tenant skew, and cross-tenant query limits.',
      pdfUrl: '/pdfs/hanzo-unified-tenant-cloud.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-unified-tenant-cloud.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-07-08',
      authors: ['Hanzo AI Research'],
      tags: ['Cloud', 'Multi-Tenancy', 'SQLite', 'Benchmarks'],
    },

    // --- One Source, Every Backend (kernel-DSL campaign) ---
    {
      id: 'refutation-driven-perf',
      title: 'Refutation-Driven Performance Engineering',
      subtitle: 'An Empirical Study of a Multi-Week GPU Kernel Campaign',
      abstract: 'An N=1 observational study of a multi-week campaign to close the llama.cpp inference gap on three accelerators (AMD gfx1151 RDNA3.5, NVIDIA GB10 Blackwell, Apple M4 Max) inside a one-source GPU kernel DSL. The primary artifact is not a kernel but a refutation log: twenty-five numbered hypotheses, most plausible, each killed by a cheap decisive experiment. Reports a Vulkan-prefill win ladder (212→1734 tok/s, 8.2× of the gap closed in one ~36-hour cadence), a CUDA decode gap closed to parity by a single model-eligibility entry with zero kernel work, and an instrument fix that collapsed prefill benchmark noise from ±42% to ±0.8% (52×). Formalizes three recurring algorithms — a multi-fidelity Gate Ladder, a decisive-experiment selection rule, and refutation-log-as-prior — and a measurement doctrine of same-run, sustained-only ratios. Honest about standing: two wins, one parity, three open gaps.',
      pdfUrl: '/pdfs/refutation-driven-perf.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/refutation-driven-perf.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-07-18',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'GPU Kernels', 'Benchmarks', 'Methodology'],
      relatedLinks: [
        { label: 'Companion: Evolutionary Schedule Search', url: 'https://papers.hanzo.ai/evolutionary-schedule-search' },
      ],
    },
    {
      id: 'evolutionary-schedule-search',
      title: 'Evolutionary Schedule Search in a One-Source Kernel DSL',
      subtitle: 'And the Continual-Improvement Loop It Anchors',
      abstract: 'A one-source kernel DSL exposes each operation\'s schedule — tile dimensions, buffering depth, vector width, per-shape selection — as compile-time knobs, so schedule search becomes a discrete search over monomorphized, bit-exact kernels. Building on an existing per-(device, op, shape) winner cache, this paper extracts the constants such a search must respect from the campaign\'s ~15 hand-evaluated configurations (free static rejection, a ±0.4% per-op fitness signal, strongly non-additive lever interaction, and hard device non-transfer), specifies a multi-fidelity evolutionary schedule search (~300 configurations/night against ~15 by hand), and embeds it in a continual-improvement loop where a calibrated judge flock — weighted by measured ground truth rather than preference — selects training signal under a Goodhart tripwire, framed as the small-N precursor of a mean-field game. The search is specified, not yet run; that boundary is marked throughout.',
      pdfUrl: '/pdfs/evolutionary-schedule-search.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/evolutionary-schedule-search.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-07-18',
      authors: ['Hanzo AI Research'],
      tags: ['Engine', 'Autotuning', 'Evolutionary Search', 'Kernels'],
      relatedLinks: [
        { label: 'Companion: Refutation-Driven Performance Engineering', url: 'https://papers.hanzo.ai/refutation-driven-perf' },
      ],
    },
    {
      id: 'hanzo-router',
      title: 'Hanzo Router',
      subtitle: 'Memory-Aware, Local-First LLM Routing with a Learned SLO-Constrained Policy',
      abstract: 'A production request stream is dominated by its easiest queries — short chats, classification, formatting, boilerplate — yet frontier pricing charges the hardest-query rate on every token. Describes the router hanzo-node uses to place each request across a swappable pool of local and cloud models, decomplecting mechanism from brain: the mechanism is pure logic over value inputs (a model registry, a memory snapshot, the set of already-loaded models, a per-request SLO) that prefers reusing a resident model at zero marginal cost, then loading a local model that fits available memory, then the cheapest usable cloud model; the brain is a swappable policy behind a one-method seam — a rule-based cold-start policy, a learned bilinear utility with per-user online LinUCB adaptation, or a small trainable routing encoder. Gives the SLO-constrained objective the learned policy optimizes (quality − λ·cost − μ·latency under hard feasibility ceilings), the memory-aware fit check that makes local-first placement deterministic and unit-testable, and a usage-plane signal that biases routing away from providers near their rate limits. Claims no measured benchmark saving: instead an itemized cost model that goes beyond API token prices — serving simple traffic locally for the price of electricity rather than a rented GPU — whose arithmetic yields roughly a 90% reduction in total AI spend for a mixed workload.',
      pdfUrl: '/pdfs/hanzo-router.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-router/main.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2026-07-07',
      authors: ['Hanzo AI Research'],
      tags: ['Router', 'Routing', 'Economics', 'On-Device', 'SLO'],
    },

    {
      id: 'network-whitepaper',
      title: 'Hanzo Network Whitepaper',
      subtitle: 'L1 Blockchain for Decentralized AI Compute',
      abstract: 'Comprehensive whitepaper describing Hanzo Network\'s Layer-1 blockchain infrastructure, integrating HMM for compute pricing and supporting PoAI consensus for quality verification.',
      pdfUrl: 'https://github.com/hanzoai/papers/raw/main/pdfs/hanzo-network-whitepaper.pdf',
      latexUrl: 'https://github.com/hanzoai/papers/blob/main/hanzo-network-whitepaper.tex',
      githubUrl: 'https://github.com/hanzoai/papers',
      date: '2024-10-20',
      authors: ['Hanzo AI Team'],
      tags: ['Blockchain', 'Infrastructure', 'Network', 'Architecture'],
    },

  ],
}
