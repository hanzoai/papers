#!/usr/bin/env node
/**
 * Deterministically emits machine-readable catalog artifacts into site/public/
 * from site/src/config/papers.ts (and its merged wave fragments):
 *   - public/papers.json
 *   - public/sitemap.xml
 *   - public/llms.txt
 *
 * Works on Node 20+ by transpiling TypeScript config modules via the local
 * `typescript` devDependency — no extra runtime dependencies required.
 */

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_ROOT = path.resolve(__dirname, '..')
const CONFIG_DIR = path.join(SITE_ROOT, 'src', 'config')
const PUBLIC_DIR = path.join(SITE_ROOT, 'public')
const SITE_ORIGIN = 'https://papers.hanzo.ai'

const FORBIDDEN_PATTERNS = [
  /\/satori\b/i,
  /#ff6b35/i,
]

function loadTsModule(filePath, cache = new Map()) {
  const abs = path.resolve(filePath)
  if (cache.has(abs)) return cache.get(abs).exports

  const source = fs.readFileSync(abs, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    fileName: abs,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  })

  const mod = { exports: {} }
  cache.set(abs, mod)

  const localRequire = (specifier) => {
    if (!specifier.startsWith('.')) {
      throw new Error(`Unexpected non-relative import "${specifier}" in ${abs}`)
    }
    const base = path.resolve(path.dirname(abs), specifier)
    const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')]
    for (const candidate of candidates) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return loadTsModule(candidate, cache)
      }
    }
    throw new Error(`Cannot resolve "${specifier}" from ${abs}`)
  }

  const fn = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) {\n${outputText}\n})`,
    { filename: abs },
  )
  fn(mod.exports, localRequire, mod, abs, path.dirname(abs))
  return mod.exports
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toAbsoluteUrl(urlOrPath) {
  if (!urlOrPath) return undefined
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath
  return `${SITE_ORIGIN}${urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`}`
}

function main() {
  const { PILLARS, siteConfig } = loadTsModule(path.join(CONFIG_DIR, 'papers.ts'))
  const papers = siteConfig.papers

  if (!Array.isArray(papers) || papers.length === 0) {
    throw new Error('siteConfig.papers is empty')
  }

  const pillarIds = new Set(PILLARS.map((p) => p.id))
  const seenIds = new Set()
  const missingPdfs = []
  const invalidPdfs = []

  for (const paper of papers) {
    if (seenIds.has(paper.id)) {
      throw new Error(`Duplicate paper id: ${paper.id}`)
    }
    seenIds.add(paper.id)

    if (!pillarIds.has(paper.pillar)) {
      throw new Error(`Unknown pillar "${paper.pillar}" on paper "${paper.id}"`)
    }

    const relPdf = paper.pdfUrl.replace(/^\/+/, '')
    const absPdf = path.join(PUBLIC_DIR, relPdf)
    if (!fs.existsSync(absPdf)) {
      missingPdfs.push(`${paper.id}: ${paper.pdfUrl}`)
      continue
    }
    const header = Buffer.alloc(5)
    const fd = fs.openSync(absPdf, 'r')
    try {
      fs.readSync(fd, header, 0, 5, 0)
    } finally {
      fs.closeSync(fd)
    }
    if (header.toString('ascii') !== '%PDF-') {
      invalidPdfs.push(`${paper.id}: ${paper.pdfUrl} (missing %PDF- header)`)
    }
  }

  if (missingPdfs.length > 0) {
    throw new Error(`Missing PDFs in public/:\n  ${missingPdfs.join('\n  ')}`)
  }
  if (invalidPdfs.length > 0) {
    throw new Error(`Invalid PDFs in public/:\n  ${invalidPdfs.join('\n  ')}`)
  }

  // Deterministic updatedAt derived from latest paper date
  const latestDate = papers
    .map((p) => p.date)
    .filter(Boolean)
    .sort()
    .at(-1) || '2026-12-21'
  const updatedAt = `${latestDate}T00:00:00Z`

  const pillarCounts = new Map(PILLARS.map((p) => [p.id, 0]))
  for (const paper of papers) {
    pillarCounts.set(paper.pillar, (pillarCounts.get(paper.pillar) ?? 0) + 1)
  }

  const pillarsOut = PILLARS.map((p) => ({
    id: p.id,
    label: p.label,
    shortLabel: p.shortLabel,
    description: p.description,
    count: pillarCounts.get(p.id) ?? 0,
  }))

  const papersOut = papers.map((p) => {
    const entry = {
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      abstract: p.abstract,
      pillar: p.pillar,
      series: p.series ?? null,
      hips: Array.isArray(p.hips) ? p.hips : [],
      pages: typeof p.pages === 'number' ? p.pages : null,
      date: p.date,
      authors: Array.isArray(p.authors) ? p.authors : ['Hanzo AI Research'],
      tags: Array.isArray(p.tags) ? p.tags : [],
      url: `${SITE_ORIGIN}/${p.id}/`,
      pdfUrl: toAbsoluteUrl(p.pdfUrl),
      latexUrl: p.latexUrl ?? null,
      githubUrl: p.githubUrl ?? null,
      featured: Boolean(p.featured),
    }
    return entry
  })

  const papersJson = JSON.stringify(
    {
      schemaVersion: '1.0',
      site: SITE_ORIGIN,
      total: papersOut.length,
      updatedAt,
      pillars: pillarsOut,
      papers: papersOut,
    },
    null,
    2,
  ) + '\n'

  // sitemap.xml
  const sitemapEntries = [
    { loc: `${SITE_ORIGIN}/`, lastmod: latestDate, priority: '1.0' },
    { loc: `${SITE_ORIGIN}/papers.json`, lastmod: latestDate, priority: '0.9' },
    { loc: `${SITE_ORIGIN}/llms.txt`, lastmod: latestDate, priority: '0.9' },
    ...papersOut.map((p) => ({
      loc: p.url,
      lastmod: p.date || latestDate,
      priority: p.featured ? '0.9' : '0.8',
    })),
  ]

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      (u) =>
        `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>\n    <lastmod>${xmlEscape(u.lastmod)}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`,
    ),
    '</urlset>',
    '',
  ].join('\n')

  // llms.txt grouped by the 8 Research Pillars
  const llmsLines = [
    '# Hanzo AI Research Papers',
    '',
    `> ${siteConfig.description}`,
    '',
    `- Site: ${SITE_ORIGIN}/`,
    `- Canonical JSON index: ${SITE_ORIGIN}/papers.json`,
    `- Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    `- Total papers: ${papersOut.length}`,
    `- Research pillars: ${pillarsOut.length}`,
    `- Updated: ${latestDate}`,
    '',
  ]

  for (const pillar of pillarsOut) {
    const group = papersOut
      .filter((p) => p.pillar === pillar.id)
      .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
    llmsLines.push(`## ${pillar.label} (${group.length})`)
    llmsLines.push('')
    llmsLines.push(`${pillar.description}`)
    llmsLines.push('')
    for (const p of group) {
      const hipsSuffix = p.hips.length > 0 ? ` [${p.hips.join(', ')}]` : ''
      const fullTitle = p.subtitle ? `${p.title}: ${p.subtitle}` : p.title
      llmsLines.push(`- [${fullTitle}](${p.url}) — PDF: ${p.pdfUrl} (${p.date}${hipsSuffix})`)
    }
    llmsLines.push('')
  }

  const llmsTxt = llmsLines.join('\n')

  for (const [name, content] of [
    ['papers.json', papersJson],
    ['sitemap.xml', sitemapXml],
    ['llms.txt', llmsTxt],
  ]) {
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(content)) {
        throw new Error(`Forbidden pattern ${pattern} matched in generated ${name}`)
      }
    }
    fs.writeFileSync(path.join(PUBLIC_DIR, name), content, 'utf8')
  }

  console.log(
    `[generate-index] Wrote papers.json, sitemap.xml, llms.txt (${papersOut.length} papers across ${pillarsOut.length} pillars, ${papersOut.filter((p) => p.featured).length} featured, 100% PDFs verified)`,
  )
}

main()
