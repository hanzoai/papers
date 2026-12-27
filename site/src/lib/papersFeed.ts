/**
 * Backend-driven papers feed client for papers.hanzo.ai.
 *
 * Fetches the live CMS papers feed from Hanzo Cloud
 * (`https://api.hanzo.ai/v1/content/feed/papers`) and falls back cleanly to
 * the static `papers-catalog.json` manifest bundled with this repository when
 * offline, during static export builds, or if the upstream feed is unavailable.
 */

export type PaperTrack =
  | 'weight_only'
  | 'adaptive_zen8'
  | 'architecture'
  | 'systems'
  | 'safety'

export interface CatalogPaperEntry {
  slug: string
  title: string
  authors: string[]
  abstract_excerpt: string
  arxiv_category: string
  review_tex: string | null
  arxiv_tex: string | null
  review_pdf: string | null
  bibtex_path: string | null
  zoo_models: string[]
  hip_refs: string[]
  track: PaperTrack
  audit_passed: boolean
  arxiv_ready: boolean
}

export interface PapersCatalogManifest {
  schema_version: string
  generated_at: string
  organization: string
  total_papers: number
  audit_passed_count: number
  arxiv_ready_count: number
  papers: CatalogPaperEntry[]
}

export interface PapersFeedResult {
  source: 'api' | 'catalog-fallback'
  endpoint: string
  papers: CatalogPaperEntry[]
  total: number
  fetchedAt: string
}

export const DEFAULT_PAPERS_FEED_URL =
  process.env.NEXT_PUBLIC_HANZO_PAPERS_FEED_URL ||
  'https://api.hanzo.ai/v1/content/feed/papers'

export const FALLBACK_CATALOG_URL = '/papers-catalog.json'

function normalizeFeedPayload(raw: unknown): CatalogPaperEntry[] | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const list = Array.isArray(obj.papers)
    ? obj.papers
    : Array.isArray(obj.items)
      ? obj.items
      : Array.isArray(obj.data)
        ? obj.data
        : null
  if (!list) return null
  return list.filter(
    (item): item is CatalogPaperEntry =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as Record<string, unknown>).slug === 'string' &&
      typeof (item as Record<string, unknown>).title === 'string',
  )
}

/**
 * Fetch published papers from `https://api.hanzo.ai/v1/content/feed/papers`,
 * transparently falling back to the local `papers-catalog.json` manifest.
 */
export async function fetchPapersFeed(options?: {
  feedUrl?: string
  fallbackUrl?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}): Promise<PapersFeedResult> {
  const feedUrl = options?.feedUrl ?? DEFAULT_PAPERS_FEED_URL
  const fallbackUrl = options?.fallbackUrl ?? FALLBACK_CATALOG_URL
  const timeoutMs = options?.timeoutMs ?? 4000
  const doFetch = options?.fetchImpl ?? fetch

  // 1. Attempt live Hanzo Cloud CMS feed.
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await doFetch(feedUrl, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        next: { revalidate: 300 },
      } as RequestInit)
      if (res.ok) {
        const parsed = normalizeFeedPayload(await res.json())
        if (parsed && parsed.length > 0) {
          return {
            source: 'api',
            endpoint: feedUrl,
            papers: parsed,
            total: parsed.length,
            fetchedAt: new Date().toISOString(),
          }
        }
      }
    } finally {
      clearTimeout(timer)
    }
  } catch {
    // Fall through to bundled papers-catalog.json fallback.
  }

  // 2. Fallback to bundled papers-catalog.json (works in browser & static export).
  try {
    const res = await doFetch(fallbackUrl, {
      headers: { Accept: 'application/json' },
    })
    if (res.ok) {
      const parsed = normalizeFeedPayload(await res.json())
      if (parsed) {
        return {
          source: 'catalog-fallback',
          endpoint: fallbackUrl,
          papers: parsed,
          total: parsed.length,
          fetchedAt: new Date().toISOString(),
        }
      }
    }
  } catch {
    // Server-side Node fallback if relative URL cannot be fetched directly.
  }

  if (typeof window === 'undefined') {
    const fs = await import('node:fs')
    const path = await import('node:path')
    const candidates = [
      path.resolve(process.cwd(), 'public', 'papers-catalog.json'),
      path.resolve(process.cwd(), '..', 'papers-catalog.json'),
      path.resolve(process.cwd(), 'papers-catalog.json'),
    ]
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        const parsed = normalizeFeedPayload(JSON.parse(fs.readFileSync(candidate, 'utf8')))
        if (parsed) {
          return {
            source: 'catalog-fallback',
            endpoint: candidate,
            papers: parsed,
            total: parsed.length,
            fetchedAt: new Date().toISOString(),
          }
        }
      }
    }
  }

  return {
    source: 'catalog-fallback',
    endpoint: fallbackUrl,
    papers: [],
    total: 0,
    fetchedAt: new Date().toISOString(),
  }
}
