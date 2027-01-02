import { notFound } from 'next/navigation'
import { Download, ArrowLeft, ExternalLink, Code2 } from 'lucide-react'
import { formatBibtex, getPillarMeta, siteConfig } from '@/config/papers'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CopyBibtexButton } from '@/components/CopyBibtexButton'
import { HipBadge } from '@/components/HipBadge'

// Product links are editorial context, not additional scientific claims.
const applications: Record<string, [string, string, string]> = {
  "a-witness-is-all-you-need": [
    "Explore Witnessed Intelligence and Hanzo Proofs",
    "Inspect the 114-theorem Lean 4.14.0 Satori corpus, typed knowledge objects, and M0-M5 RSI Bench specification.",
    "/research"
  ],
  "hanzo-jin": [
    "Explore predictive latent state",
    "Review how Jin 2 bounded one-step dynamics compose with Zen 7, Kai 2, and Enso 2.",
    "/jin"
  ],
  "kai2": [
    "Deploy typed decisions with abstention",
    "Explore Kai 2 for calibrated choice/score/noul decisions, embedded C ABI, and Nio policy gates.",
    "/kai"
  ],
  "kai": [
    "Give your agents a decision model",
    "Explore Kai 1 results and deterministic Nio authorization.",
    "/kai"
  ],
  "enso": [
    "Route requests across frontier and local arms",
    "Explore Enso 2 learned routing and Enso Ultra training-free synthesis.",
    "/enso"
  ],
  "zen7": [
    "Run Zen 7 locally on your hardware",
    "Explore Zen 7 35B-A3B open weights, recurrent depth, and Hanzo Engine deployment.",
    "/zen7"
  ],
  "zen6": [
    "Run Zen 6 on edge hardware or enclaves",
    "Explore Zen 6 ternary Nano open weights and cyber-defense architectures.",
    "/zen"
  ],
  "zen5": [
    "Explore Zen 5 models",
    "Browse Zen 5 open-weight releases on Hugging Face.",
    "/zen"
  ],
  "hanzo-adaptive-hotpath": [
    "Evaluate inference performance",
    "Compare measured latency and throughput before choosing an inference runtime.",
    "/benchmarks"
  ],
  "zen6-ternary-qat": [
    "Run Zen on your hardware",
    "Explore open-weight releases and their deployment options.",
    "/zen"
  ],
  "kai-decision-model": [
    "Give your agents a decision model",
    "Explore Kai for bounded decisions and policy-aware agent workflows.",
    "/kai"
  ],
  "hanzo-context-memory": [
    "Build agents with persistent context",
    "Explore Hanzo Dev and the tools for building agents that maintain context.",
    "/dev"
  ],
  "hanzo-ai-chain": [
    "Explore decentralized AI compute",
    "Learn about the network architecture and current participation options.",
    "/network"
  ],
  "hanzo-cloud-economics": [
    "Plan a sovereign deployment",
    "Discuss your infrastructure, data residency and migration requirements.",
    "/enterprise"
  ],
  "hanzo-native-stack-thesis": [
    "Explore private AI",
    "Choose models and deployment options for your own hardware.",
    "/zen"
  ],
  "hanzo-rocm-inference": [
    "Evaluate local inference",
    "Explore models and hardware deployment options.",
    "/zen"
  ],
  "hanzo-cross-backend-inference": [
    "Compare inference options",
    "Review measured performance across hardware and runtimes.",
    "/benchmarks"
  ],
  "hanzo-native-training": [
    "Plan private model training",
    "Explore training and deployment options with Hanzo.",
    "/enterprise"
  ],
  "hanzo-continuous-learning-privacy": [
    "Keep intelligence under your control",
    "Explore private deployment options for your organization.",
    "/enterprise"
  ],
  "hanzo-platform-infra-desktop": [
    "Run AI on your own device",
    "Explore desktop and local model options.",
    "/download"
  ],
  "hanzo-unified-tenant-cloud": [
    "Deploy AI with tenant isolation",
    "Discuss private and sovereign deployment requirements.",
    "/enterprise"
  ],
  "refutation-driven-perf": [
    "Evaluate real performance",
    "Review benchmark workloads, baselines and limitations.",
    "/benchmarks"
  ],
  "evolutionary-schedule-search": [
    "Explore inference performance",
    "Compare the measured workloads and methodology.",
    "/benchmarks"
  ],
  "hanzo-router": [
    "Choose models by workload",
    "Explore Enso routing for quality, latency and cost.",
    "/enso"
  ],
  "hanzo-dormant-agents": [
    "Plan your agent workforce",
    "Explore tools for building and operating agent workflows.",
    "/dev"
  ],
  "hanzo-multi-hop-retrieval": [
    "Build better retrieval workflows",
    "Explore agent development tools; this paper reports a negative result, not a product guarantee.",
    "/dev"
  ],
  "locomo-subject-scope": [
    "Evaluate memory retrieval",
    "Explore agent development tools and benchmark evidence.",
    "/dev"
  ],
  "network-whitepaper": [
    "Explore the network",
    "Learn about decentralized compute and current network participation options.",
    "/network"
  ],
  "hip-node-identity-wallet": [
    "Run a sovereign Hanzo node",
    "Review hardware-rooted node identity, custody tiers, and L1 registration.",
    "/network"
  ],
  "hip-compute-settlement": [
    "Settle verified compute on-chain",
    "Explore the Hanzo Network compute ledger, bond structure, and reward settlement.",
    "/network"
  ],
  "hip-confidential-tier": [
    "Deploy confidential inference",
    "Review TEE attestation, evidence verification, and sovereign compute posture.",
    "/enterprise"
  ],
  "hip-measured-boot": [
    "Inspect microVM measured boot",
    "Explore deterministic SHA-384 boot logs and hardware report bindings in hanzo-vm.",
    "/enterprise"
  ],
  "hanzo-temporal-assertion-graph": [
    "Build bitemporal agent memory",
    "Explore Hanzo Cloud /v1/graph for valid-time and transaction-time assertions.",
    "/dev"
  ],
  "hanzo-sparse-basis-routing": [
    "Design scalable retrieval over column stores",
    "Review Hanzo Datastore sparse-basis indexing and part-level routing.",
    "/research"
  ],
  "attestation": [
    "Evaluate attested operator compute",
    "Review what SEV-SNP, TDX, and confidential GPU attestations prove and do not prove.",
    "/enterprise"
  ],
  "hanzo-datastore": [
    "Deploy lean columnar analytics",
    "Explore Hanzo Datastore with PGO/BOLT optimization and ZAP promise pipelining.",
    "/cloud"
  ],
  "quasar-unified-ha": [
    "Unify post-quantum cluster consensus",
    "Explore Quasar HA and pure post-quantum ZAP coordination across all cloud planes.",
    "/cloud"
  ],
  "hanzo-sovereign-quasar-cloud": [
    "Run Sovereign Quasar Cloud",
    "Explore single-substrate Quasar consensus, KVM microVMs, and tri-network nodes.",
    "/cloud"
  ],
  "hanzo-consensus-plugin-platform": [
    "Author consensus-backed cloud plugins",
    "Review how hanzoai/cloud separates Quasar placement decisions from log-shipped data.",
    "/cloud"
  ],
  "hanzo-proof-of-ai": [
    "Verify compute with Proof of AI",
    "Explore Freivalds integer execution proofs and the Hamiltonian Market Maker.",
    "/network"
  ],
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function generateStaticParams() {
  return siteConfig.papers.map((paper) => ({ slug: paper.id }))
}

export default async function PaperPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const paper = siteConfig.papers.find((p) => p.id === slug)

  if (!paper) {
    notFound()
  }

  const pillar = getPillarMeta(paper.pillar)
  const bibtex = formatBibtex(paper)
  const seriesPeers = paper.series
    ? siteConfig.papers.filter((p) => p.series === paper.series && p.id !== paper.id)
    : []

  const [action, explanation, destination] = applications[paper.id] ?? [
    'Explore Hanzo',
    'Discover the products and research behind Hanzo.',
    '/research',
  ]
  const productUrl = new URL(destination, 'https://hanzo.ai')
  productUrl.search = new URLSearchParams({
    utm_source: 'papers.hanzo.ai',
    utm_medium: 'research',
    utm_campaign: paper.id,
    utm_content: 'application',
  }).toString()

  // External pdfUrl (http) stays as-is; site-hosted ('/pdfs/...') gets basePath.
  const pdfHref = paper.pdfUrl.startsWith('http')
    ? paper.pdfUrl
    : `${basePath}${paper.pdfUrl}`

  return (
    <div className="min-h-svh flex flex-col">
      <Header config={siteConfig} />

      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-6 pt-12 pb-20">
          <a
            href={`${basePath}/`}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            All papers
          </a>

          <article>
            <header className="mb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground">
                <time>
                  {new Date(paper.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    timeZone: 'UTC',
                  })}
                </time>
                <span>·</span>
                <span>{pillar.label}</span>
                {paper.pages && (
                  <>
                    <span>·</span>
                    <span>{paper.pages} pages</span>
                  </>
                )}
                {paper.series && (
                  <>
                    <span>·</span>
                    <span>Series: {paper.series}</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-2 mb-2">
                {paper.title}
              </h1>
              <p className="text-lg text-muted-foreground">{paper.subtitle}</p>
              <p className="text-sm text-muted-foreground/80 mt-3">
                {paper.authors.join(' · ')}
              </p>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {paper.hips.map((hip) => (
                  <HipBadge key={hip} hip={hip} />
                ))}
                {paper.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-[11px] font-mono bg-accent text-muted-foreground rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </header>

            <section className="mb-8">
              <h2 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">
                Abstract
              </h2>
              <p className="text-base text-foreground/90 leading-relaxed">
                {paper.abstract}
              </p>
            </section>

            <div className="flex flex-wrap items-center gap-2 mb-8">
              <a
                href={pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-foreground text-background rounded-md hover:bg-foreground/90 transition-colors"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
              {paper.latexUrl && (
                <a
                  href={paper.latexUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-border rounded-md text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors"
                >
                  <Code2 className="h-4 w-4" />
                  LaTeX (.tex)
                </a>
              )}
              <a
                href={paper.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-border rounded-md text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors"
              >
                Repository
              </a>
              <CopyBibtexButton bibtex={bibtex} />
            </div>

            {/* BibTeX Citation Block */}
            <section className="mb-8 rounded-lg border border-border/70 bg-card p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Cite this paper (BibTeX)
                </h2>
                <CopyBibtexButton bibtex={bibtex} compact />
              </div>
              <pre className="text-xs font-mono text-muted-foreground overflow-x-auto leading-relaxed whitespace-pre">
                {bibtex}
              </pre>
            </section>

            {paper.relatedLinks && paper.relatedLinks.length > 0 && (
              <div className="mb-8 flex flex-col gap-1.5">
                <h2 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1">
                  Related Artifacts
                </h2>
                {paper.relatedLinks.map((link, i) => (
                  <a
                    key={i}
                    href={link.url}
                    target={link.url.startsWith('http') ? '_blank' : undefined}
                    rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            {seriesPeers.length > 0 && (
              <section className="mb-8 rounded-lg border border-border/70 bg-card p-4">
                <h2 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">
                  More in {paper.series}
                </h2>
                <ul className="space-y-1.5">
                  {seriesPeers.map((peer) => (
                    <li key={peer.id}>
                      <a
                        href={`${basePath}/${peer.id}/`}
                        className="text-sm text-foreground hover:underline underline-offset-4"
                      >
                        {peer.title}
                      </a>
                      <span className="ml-2 text-xs font-mono text-muted-foreground">
                        ({peer.date.slice(0, 7)})
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <aside className="mb-8 rounded-lg border border-border p-5" aria-label="Apply this research">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wide">From research to application</p>
              <h2 className="mt-2 text-xl font-semibold">{action}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{explanation}</p>
              <div className="mt-4 flex flex-wrap gap-3 items-center">
                <a href={productUrl.toString()} className="inline-flex items-center rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium">{action} →</a>
                <a href="https://hanzo.ai/benchmarks" className="text-sm underline underline-offset-4">See evidence and methodology</a>
              </div>
            </aside>

            <div className="rounded-lg border border-border/60 overflow-hidden bg-card">
              <object
                data={`${pdfHref}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                type="application/pdf"
                className="w-full h-[80vh]"
                aria-label={`${paper.title} PDF preview`}
              >
                <div className="p-8 text-center text-sm text-muted-foreground">
                  Preview unavailable in this browser.{' '}
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground"
                  >
                    Download the PDF
                  </a>
                  .
                </div>
              </object>
            </div>
          </article>
        </div>
      </main>

      <Footer config={siteConfig} />
    </div>
  )
}
