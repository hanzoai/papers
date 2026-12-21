import type { PaperConfig } from './papers'

export const wave4ePapers: PaperConfig[] = [
  {
    id: 'zenlm-gspo',
    title: 'ZenLM: Group Sequence Policy Optimization and Open-Weight Architecture',
    subtitle: 'Sequence-Level Policy Gradients, Ring All-Reduce Training, 256K Long-Context Integration, and Post-Quantum Artifact Security',
    abstract:
      'Token-level reinforcement learning algorithms such as Group Relative Policy Optimization (GRPO) exhibit elevated gradient variance and routing instability when applied to sparse Mixture-of-Experts (MoE) language models and long-horizon reasoning trajectories. We present ZenLM, an Apache-2.0 open-weight language model family spanning dense 4B-7B checkpoints (Zen-1-Instruct, Zen-1-Thinking, Zen-1-Coder) and sparse MoE checkpoints (Zen-Next 30B-A3B, 80B-A3B, and 235B-A22B) trained with Group Sequence Policy Optimization (GSPO). Evaluating a single clipped sequence-level importance ratio against group-normalized trajectory advantages reduces optimization steps from 100K to 60K (40% fewer steps) relative to token-level GRPO, while 4-bit QLoRA and Unsloth kernels reduce peak training VRAM by 70% and halve fine-tuning wall time from 72 h to 36 h alongside native 256K RoPE context scaling, q4_1 KV caches, ring all-reduce aggregation, and NIST post-quantum artifact protection (ML-KEM-768, ML-DSA-87, AES-256-GCM). On GSM8K, MMLU, and HumanEval, GSPO fine-tuning adds 1.7 to 3.3 percentage points over Qwen3-2507 base checkpoints across 4B and 30B-A3B tiers.',
    pillar: 'foundation-models',
    hips: [],
    series: 'Zen Family',
    pages: 14,
    pdfUrl: '/pdfs/zenlm-gspo.pdf',
    latexUrl: 'https://github.com/hanzoai/papers/blob/main/zen/zenlm-gspo/zenlm-gspo.tex',
    githubUrl: 'https://github.com/zenlm/papers',
    date: '2025-10-05',
    authors: ['Zach Kelling', 'Hanzo AI Research', 'Zoo Labs Foundation'],
    tags: ['ZenLM', 'GSPO', 'Mixture of Experts', 'Ring All-Reduce', '256K Context', 'Post-Quantum', 'Open Weights'],
    relatedLinks: [
      { label: 'Zen LM Papers Repository', url: 'https://github.com/zenlm/papers' },
      { label: 'Zen LM Hugging Face Collection', url: 'https://huggingface.co/zenlm' },
      { label: 'Zen 6 Ternary QAT Paper', url: '/zen6-ternary-qat/' },
    ],
  },
]
