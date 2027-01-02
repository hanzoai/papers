#!/usr/bin/env bun
/**
 * bench/collect.ts — Parse Factory CI logs containing `site-stream-metrics:`
 * records and emit an updated LaTeX `results.tex` fragment with median, p95,
 * Wilson 95% confidence intervals, exact commit SHAs, and speedup ratios.
 *
 * Zero external dependencies (Bun / Node standard library only).
 *
 * Usage:
 *   bun run bench/collect.ts --out results.tex <log-file-or-dir>...
 *   bun run bench/collect.ts --out results.tex --json summary.json logs/
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

type ConfigId = 'A' | 'B' | 'C' | 'D' | 'E';

interface MetricRecord {
  target: string;
  config: ConfigId;
  commitSha: string;
  ciSha?: string;
  runnerNode?: string;
  runnerArch?: string;
  cacheState?: string;
  wallS: number;
  buildS?: number;
  uploadS?: number;
  completeS?: number;
  peakRssMib?: number;
  peakTmpfsMib?: number;
  hostDiskWriteMib?: number;
  totalFiles?: number;
  uploadedFiles?: number;
  skippedFiles?: number;
  uploadBytes?: number;
  throughputFilesS?: number;
  provenOk?: boolean;
  readbackOk?: boolean;
  passed: boolean;
}

interface CellSummary {
  target: string;
  config: ConfigId;
  n: number;
  passedCount: number;
  provenCount: number;
  readbackCount: number;
  wallMedian: number | null;
  wallP95: number | null;
  rssMedian: number | null;
  tmpfsMedian: number | null;
  diskMedian: number | null;
  throughputMedian: number | null;
  passRateCi: [number, number] | null;
  commitShas: string[];
  speedupVsA: number | null;
}

const TARGETS = [
  { id: 'hanzo.ai', repo: 'hanzo-inc/site', multiLocale: true },
  { id: 'hanzo.app', repo: 'hanzo-inc/app', multiLocale: false },
  { id: 'hanzo.bot', repo: 'hanzoai/bot (hanzobot/site)', multiLocale: false },
  { id: 'hanzo.team', repo: 'hanzo-inc/team', multiLocale: false },
  { id: 'hanzo.blog', repo: 'hanzoai/blog', multiLocale: false },
] as const;

const CONFIGS: readonly ConfigId[] = ['A', 'B', 'C', 'D', 'E'];
const MIN_PREREGISTERED_N = 5;
const PREFIX = 'site-stream-metrics:';

const TARGET_ALIASES: Record<string, string> = {
  'hanzo.ai': 'hanzo.ai',
  'hanzo-inc/site': 'hanzo.ai',
  'hanzoai-site': 'hanzo.ai',
  'site': 'hanzo.ai',
  'hanzo.app': 'hanzo.app',
  'hanzo-inc/app': 'hanzo.app',
  'hanzo-app': 'hanzo.app',
  'app': 'hanzo.app',
  'hanzo.bot': 'hanzo.bot',
  'hanzoai/bot': 'hanzo.bot',
  'hanzobot/site': 'hanzo.bot',
  'hanzo-bot': 'hanzo.bot',
  'bot': 'hanzo.bot',
  'hanzo.team': 'hanzo.team',
  'hanzo-inc/team': 'hanzo.team',
  'hanzo-team': 'hanzo.team',
  'team': 'hanzo.team',
  'hanzo.blog': 'hanzo.blog',
  'hanzoai/blog': 'hanzo.blog',
  'hanzo-blog': 'hanzo.blog',
  'blog': 'hanzo.blog',
};

function normalizeTarget(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const key = raw.trim().toLowerCase();
  return TARGET_ALIASES[key] ?? null;
}

function normalizeConfig(raw: unknown): ConfigId | null {
  if (typeof raw !== 'string') return null;
  const upper = raw.trim().toUpperCase().replace(/^CONFIG[_-]?/, '');
  if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D' || upper === 'E') {
    return upper;
  }
  return null;
}

function toNum(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v.trim());
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

function toBool(v: unknown): boolean | undefined {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'pass' || s === 'ok' || s === 'yes') return true;
    if (s === 'false' || s === '0' || s === 'fail' || s === 'error' || s === 'no') return false;
  }
  return undefined;
}

function parseKvPayload(payload: string): Record<string, string> {
  const out: Record<string, string> = {};
  const tokenRe = /([A-Za-z0-9_.-]+)=("([^"]*)"|'([^']*)'|(\S+))/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(payload)) !== null) {
    const key = match[1];
    const value = match[3] ?? match[4] ?? match[5] ?? '';
    out[key] = value;
  }
  return out;
}

function parseMetricsLine(line: string): MetricRecord | null {
  const idx = line.indexOf(PREFIX);
  if (idx === -1) return null;
  const payload = line.slice(idx + PREFIX.length).trim();
  if (!payload) return null;

  let raw: Record<string, unknown>;
  if (payload.startsWith('{')) {
    try {
      raw = JSON.parse(payload) as Record<string, unknown>;
    } catch {
      return null;
    }
  } else {
    raw = parseKvPayload(payload);
  }

  const target = normalizeTarget(raw.target ?? raw.site ?? raw.slug ?? raw.repo);
  const config = normalizeConfig(raw.config ?? raw.arm ?? raw.mode);
  if (!target || !config) return null;

  let wallS = toNum(raw.wall_s ?? raw.total_s ?? raw.elapsed_s);
  if (wallS === undefined) {
    const wallMs = toNum(raw.wall_ms ?? raw.total_ms ?? raw.elapsed_ms);
    if (wallMs !== undefined) wallS = wallMs / 1000;
  }
  if (wallS === undefined) return null;

  const commitSha = String(raw.commit_sha ?? raw.commit ?? raw.sha ?? 'unknown').slice(0, 12);
  const passed = toBool(raw.passed ?? raw.ok ?? raw.status) ?? true;

  const buildS = toNum(raw.build_s) ?? (toNum(raw.build_ms) !== undefined ? (toNum(raw.build_ms)! / 1000) : undefined);
  const uploadS = toNum(raw.upload_s) ?? (toNum(raw.upload_ms) !== undefined ? (toNum(raw.upload_ms)! / 1000) : undefined);
  const completeS = toNum(raw.complete_s) ?? (toNum(raw.complete_ms) !== undefined ? (toNum(raw.complete_ms)! / 1000) : undefined);

  const uploadedFiles = toNum(raw.uploaded_files ?? raw.uploaded);
  let throughputFilesS = toNum(raw.throughput_files_s ?? raw.files_per_s ?? raw.throughput_fps);
  if (throughputFilesS === undefined && uploadedFiles !== undefined && uploadS !== undefined && uploadS > 0) {
    throughputFilesS = uploadedFiles / uploadS;
  }

  return {
    target,
    config,
    commitSha,
    ciSha: raw.ci_sha ? String(raw.ci_sha).slice(0, 12) : undefined,
    runnerNode: raw.runner_node ? String(raw.runner_node) : undefined,
    runnerArch: raw.runner_arch ? String(raw.runner_arch) : undefined,
    cacheState: raw.cache_state ? String(raw.cache_state) : undefined,
    wallS,
    buildS,
    uploadS,
    completeS,
    peakRssMib: toNum(raw.peak_rss_mib ?? raw.rss_mib),
    peakTmpfsMib: toNum(raw.peak_tmpfs_mib ?? raw.tmpfs_mib),
    hostDiskWriteMib: toNum(raw.host_disk_write_mib ?? raw.disk_write_mib ?? raw.host_disk_mb),
    totalFiles: toNum(raw.total_files ?? raw.files),
    uploadedFiles,
    skippedFiles: toNum(raw.skipped_files ?? raw.skipped),
    uploadBytes: toNum(raw.upload_bytes ?? raw.bytes),
    throughputFilesS,
    provenOk: toBool(raw.proven_ok ?? raw.proven),
    readbackOk: toBool(raw.readback_ok ?? raw.readback),
    passed,
  };
}

function collectInputFiles(paths: string[]): string[] {
  const files: string[] = [];
  const walk = (p: string) => {
    const st = statSync(p);
    if (st.isDirectory()) {
      for (const name of readdirSync(p).sort()) {
        walk(join(p, name));
      }
      return;
    }
    const ext = extname(p).toLowerCase();
    if (ext === '' || ext === '.log' || ext === '.txt' || ext === '.jsonl' || ext === '.json') {
      files.push(p);
    }
  };
  for (const p of paths) walk(resolve(p));
  return files;
}

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 1) return sorted[0];
  const rank = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  const frac = rank - lo;
  return sorted[lo] + frac * (sorted[hi] - sorted[lo]);
}

function wilson95CI(successes: number, n: number): [number, number] | null {
  if (n <= 0) return null;
  const z = 1.959963984540054;
  const z2 = z * z;
  const phat = successes / n;
  const denom = 1 + z2 / n;
  const center = (phat + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((phat * (1 - phat) + z2 / (4 * n)) / n)) / denom;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

function summarize(records: MetricRecord[]): Map<string, CellSummary> {
  const buckets = new Map<string, MetricRecord[]>();
  for (const r of records) {
    const k = `${r.target}|${r.config}`;
    const list = buckets.get(k) ?? [];
    list.push(r);
    buckets.set(k, list);
  }

  const summaries = new Map<string, CellSummary>();
  for (const t of TARGETS) {
    for (const c of CONFIGS) {
      const k = `${t.id}|${c}`;
      const rows = buckets.get(k) ?? [];
      const passing = rows.filter((r) => r.passed);
      const walls = passing.map((r) => r.wallS);
      const rss = passing.map((r) => r.peakRssMib).filter((v): v is number => v !== undefined);
      const tmpfs = passing.map((r) => r.peakTmpfsMib).filter((v): v is number => v !== undefined);
      const disk = passing.map((r) => r.hostDiskWriteMib).filter((v): v is number => v !== undefined);
      const fps = passing.map((r) => r.throughputFilesS).filter((v): v is number => v !== undefined);
      const shas = [...new Set(rows.map((r) => r.commitSha).filter((s) => s !== 'unknown'))].sort();

      summaries.set(k, {
        target: t.id,
        config: c,
        n: rows.length,
        passedCount: passing.length,
        provenCount: rows.filter((r) => r.provenOk === true).length,
        readbackCount: rows.filter((r) => r.readbackOk === true).length,
        wallMedian: percentile(walls, 50),
        wallP95: percentile(walls, 95),
        rssMedian: percentile(rss, 50),
        tmpfsMedian: percentile(tmpfs, 50),
        diskMedian: percentile(disk, 50),
        throughputMedian: percentile(fps, 50),
        passRateCi: wilson95CI(passing.length, rows.length),
        commitShas: shas,
        speedupVsA: null,
      });
    }

    const baseA = summaries.get(`${t.id}|A`);
    if (baseA && baseA.wallMedian !== null && baseA.wallMedian > 0) {
      for (const c of CONFIGS) {
        const cell = summaries.get(`${t.id}|${c}`)!;
        if (cell.wallMedian !== null && cell.wallMedian > 0) {
          cell.speedupVsA = baseA.wallMedian / cell.wallMedian;
        }
      }
    }
  }
  return summaries;
}

function fmtPair(med: number | null, p95: number | null, n: number): string {
  if (med === null || p95 === null) return '\\textit{pending CI run}';
  const prov = n < MIN_PREREGISTERED_N ? '$^{\\dagger}$' : '';
  return `${med.toFixed(1)} / ${p95.toFixed(1)}${prov}`;
}

function fmtSpeedup(s: number | null, config: ConfigId): string {
  if (config === 'A' && s !== null) return '$1.00\\times$';
  if (s === null) return '\\textit{pending CI run}';
  return `$${s.toFixed(2)}\\times$`;
}

function fmtPassCi(cell: CellSummary): string {
  if (cell.n === 0 || !cell.passRateCi) return '\\textit{pending CI run}';
  const [lo, hi] = cell.passRateCi;
  return `${cell.passedCount}/${cell.n} [${(lo * 100).toFixed(0)}, ${(hi * 100).toFixed(0)}]\\%`;
}

function renderResultsTex(summaries: Map<string, CellSummary>): string {
  const rows: string[] = [];
  for (let ti = 0; ti < TARGETS.length; ti++) {
    const t = TARGETS[ti];
    for (let ci = 0; ci < CONFIGS.length; ci++) {
      const cfg = CONFIGS[ci];
      const cell = summaries.get(`${t.id}|${cfg}`)!;
      const targetCol = ci === 0 ? `\\texttt{${t.id}}` : '';
      const naShard = cfg === 'D' && !t.multiLocale;
      if (naShard && cell.n === 0) {
        rows.push(
          `${targetCol} & ${cfg} & \\multicolumn{6}{c}{\\textit{n/a (single-locale target)}} \\\\`,
        );
        continue;
      }
      const wallCol = fmtPair(cell.wallMedian, cell.wallP95, cell.n);
      const rssCol = cell.rssMedian === null ? '\\textit{pending CI run}' : `${cell.rssMedian.toFixed(0)}`;
      const tmpfsCol = cell.tmpfsMedian === null ? '\\textit{pending CI run}' : `${cell.tmpfsMedian.toFixed(0)}`;
      const diskCol = cell.diskMedian === null ? '\\textit{pending CI run}' : `${cell.diskMedian.toFixed(1)}`;
      const fpsCol = cell.throughputMedian === null ? '\\textit{pending CI run}' : `${cell.throughputMedian.toFixed(1)}`;
      const spdCol = fmtSpeedup(cell.speedupVsA, cfg);
      rows.push(
        `${targetCol} & ${cfg} & ${wallCol} & ${rssCol} & ${tmpfsCol} & ${diskCol} & ${fpsCol} & ${spdCol} \\\\`,
      );
    }
    if (ti < TARGETS.length - 1) rows.push('\\midrule');
  }

  const passRows: string[] = [];
  for (const t of TARGETS) {
    const cols = CONFIGS.map((c) => {
      if (c === 'D' && !t.multiLocale && summaries.get(`${t.id}|${c}`)!.n === 0) {
        return '\\textit{n/a}';
      }
      return fmtPassCi(summaries.get(`${t.id}|${c}`)!);
    });
    const shas = [...new Set(CONFIGS.flatMap((c) => summaries.get(`${t.id}|${c}`)!.commitShas))];
    const shaCol = shas.length > 0 ? `\\texttt{${shas.slice(0, 2).join(', ')}}` : '\\textit{pending CI run}';
    passRows.push(`\\texttt{${t.id}} & ${cols.join(' & ')} & ${shaCol} \\\\`);
  }

  return `% Auto-generated by bench/collect.ts from Factory CI site-stream-metrics: logs.
% Do not add \\documentclass here; included via \\input{results.tex} from main.tex.

\\begin{table*}[t]
\\centering
\\footnotesize
\\begin{tabular}{@{}l l r l@{}}
\\toprule
\\textbf{Subsystem / Measurement} & \\textbf{Metric} & \\textbf{Verified Value} & \\textbf{Source / Provenance} \\\\
\\midrule
\\texttt{hanzo-inc/site} (\\texttt{hanzo.ai}) & Prerendered routes (\\texttt{en} + \\texttt{ar}) & 1,403 routes & \\texttt{scripts/build.ts} \\\\
\\texttt{hanzo-inc/site} (\\texttt{hanzo.ai}) & Generated Open Graph PNGs & 1,404 PNGs & \\texttt{scripts/build.ts} \\\\
\\texttt{hanzo-inc/site} (\\texttt{hanzo.ai}) & Shallow Git checkout size & 254\\,MiB & Live runner checkout \\\\
\\texttt{hanzo-inc/site} (\\texttt{hanzo.ai}) & Published export footprint & 128\\,MiB / 8,403 files & \\texttt{hanzoai/ci/bin/site} \\\\
\\midrule
\\texttt{hanzoai/ci/bin/site} & Single HTTP/2 upload rate & $\\approx$130\\,files/s & \\texttt{hanzo-inc/app} runs 41020446909, 41020831248 \\\\
\\texttt{hanzoai/ci/bin/site} & Multi-lane parallel upload rate & $\\approx$240\\,files/s & \\texttt{hanzo-inc/app} run 41019020306 \\\\
\\texttt{hanzoai/cloud} edge & Completion manifest body cap & 16\\,MiB (16,777,216\\,B) & \\texttt{internal/edge/edge.go:38} \\\\
Live edge probe & \\texttt{api.hanzo.ai/v1/health} warm RTT & 43.8\\,ms & Live keepalive probe \\\\
Live edge probe & \\texttt{hanzo.ai/benchmarks} cold HTTPS & 107\\,ms (66\\,ms TTFB) & Live HTTPS probe \\\\
\\midrule
\\texttt{hanzoai/s3} (\\texttt{v1.0.4}) & Direct object read (reused conn.) & 2.26\\,ms (265.9\\,MiB/s @ 16\\,MiB) & \\cite{hanzo_s3_vfs} \\\\
\\texttt{hanzoai/s3} (\\texttt{v1.0.4}) & Direct filer HTTP create vs.\\ FUSE & 8.36\\,ms vs.\\ $\\approx$37\\,ms ($4.4\\times$) & \\cite{hanzo_s3_vfs} \\\\
\\texttt{hanzoai/s3} (\\texttt{v1.0.4}) & Metadata-heavy Git over FUSE & $27\\times$--$278\\times$ slower & \\cite{hanzo_s3_vfs} \\\\
\\midrule
Cluster hardware & \\texttt{dgx} / \\texttt{evo} / \\texttt{van} & \\texttt{arm64} / 32\\,vCPU NVMe / 56T 62.7\\,GiB & Live cluster inventory (\\texttt{van}: \\texttt{disk=pressure}) \\\\
\\bottomrule
\\end{tabular}
\\caption{Verified baseline measurements from the Hanzo codebase, live edge probes, and production cluster inventory. No unmeasured benchmark numbers are reported here.}
\\label{tab:verified-baselines}
\\end{table*}

\\begin{table*}[t]
\\centering
\\footnotesize
\\begin{tabular}{@{}l l l l@{}}
\\toprule
\\textbf{Optimization} & \\textbf{Before (Naive \\texttt{ramfs})} & \\textbf{After (\\texttt{53d99db} + \\texttt{SiteSink})} & \\textbf{Mechanism} \\\\
\\midrule
HTML twin emission & $2\\times$ HTML bytes on \\texttt{tmpfs} & $1\\times$ HTML bytes ($2\\times$ dedup) & \\texttt{linkSync} hardlinks (\\texttt{<r>.html} $\\leftrightarrow$ \\texttt{<r>/index.html}) \\\\
\\texttt{public/} staging & Full recursive copy to \\texttt{out/} & $0$\\,B extra \\texttt{tmpfs} data & \\texttt{linkOrCopyDir} hardlink tree \\\\
Ephemeral build caches & Full \\texttt{.cache/\\{render,og\\}} on \\texttt{tmpfs} & $0$\\,B in CI & \\texttt{NO\\_CACHE} skips gzip/PNG cache writes in CI \\\\
OG PNG worker pool & Up to 16 workers (raw host CPUs) & 2--4 workers & Bounded by \\texttt{cgroup} \\texttt{memory.max} / 1.5\\,GiB \\\\
Multi-locale heap & $O(N_{\\text{locales}})$ routes resident & $O(1)$ locale heap & Release \\texttt{en} routes, stream locales, remove \\texttt{.ssr-build} \\\\
Build output residency & $O(|\\text{out}|)$ on \\texttt{tmpfs} & $O(1)$ bounded in-flight buffer & \\texttt{SiteSink} + \\texttt{bin/site-stream} direct S3 POST \\\\
\\bottomrule
\\end{tabular}
\\caption{Analytical memory and \\texttt{tmpfs} footprint reductions verified directly in \\texttt{hanzo-inc/site} (commit \\texttt{53d99db} and \\texttt{SiteSink}) and \\texttt{hanzoai/ci} (\\texttt{bin/site-stream}).}
\\label{tab:analytical-savings}
\\end{table*}

\\begin{table*}[t]
\\centering
\\scriptsize
\\begin{tabular}{@{}l c c c c c c c@{}}
\\toprule
\\textbf{Target} & \\textbf{Cfg} & \\textbf{Wall Med / p95 (s)} & \\textbf{Peak RSS (MiB)} & \\textbf{Peak tmpfs (MiB)} & \\textbf{Host Disk (MiB)} & \\textbf{Upload (files/s)} & \\textbf{Speedup vs.\\ A} \\\\
\\midrule
${rows.join('\n')}
\\bottomrule
\\end{tabular}
\\caption{Pre-registered five-target comparative benchmark matrix across Configurations~A--E ($n \\ge 5$ runs per cell on pinned commit SHAs). Unexecuted cells are marked \\textit{pending CI run} and auto-populated by \\texttt{bench/collect.ts} from Factory CI \\texttt{site-stream-metrics:} telemetry. Provisional cells with $1 \\le n < 5$ carry a $\\dagger$ marker.}
\\label{tab:five-site-matrix}
\\end{table*}

\\begin{table*}[t]
\\centering
\\scriptsize
\\begin{tabular}{@{}l c c c c c l@{}}
\\toprule
\\textbf{Target} & \\textbf{Cfg A Pass (95\\% CI)} & \\textbf{Cfg B Pass (95\\% CI)} & \\textbf{Cfg C Pass (95\\% CI)} & \\textbf{Cfg D Pass (95\\% CI)} & \\textbf{Cfg E Pass (95\\% CI)} & \\textbf{Pinned Commit SHA} \\\\
\\midrule
${passRows.join('\n')}
\\bottomrule
\\end{tabular}
\\caption{Reliability and provenance ledger across all five canonical targets: build-and-publish pass counts with Wilson 95\\% confidence intervals~\\cite{wilson1927} and exact target commit SHAs recorded by \\texttt{bench/collect.ts}.}
\\label{tab:reliability-ledger}
\\end{table*}
`;
}

function main() {
  const args = process.argv.slice(2);
  let outPath = 'results.tex';
  let jsonOutPath: string | null = null;
  const inputs: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--out' && i + 1 < args.length) {
      outPath = args[++i];
    } else if (arg === '--json' && i + 1 < args.length) {
      jsonOutPath = args[++i];
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: bun run bench/collect.ts [--out results.tex] [--json summary.json] <log-file-or-dir>...');
      process.exit(0);
    } else {
      inputs.push(arg);
    }
  }

  const records: MetricRecord[] = [];
  if (inputs.length > 0) {
    const files = collectInputFiles(inputs);
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const line of text.split(/\r?\n/)) {
        const parsed = parseMetricsLine(line);
        if (parsed) records.push(parsed);
      }
    }
  }

  const summaries = summarize(records);
  const tex = renderResultsTex(summaries);
  writeFileSync(resolve(outPath), tex, 'utf8');

  if (jsonOutPath) {
    const payload = {
      generatedAt: new Date().toISOString(),
      totalRecords: records.length,
      minPreregisteredN: MIN_PREREGISTERED_N,
      cells: [...summaries.values()],
    };
    writeFileSync(resolve(jsonOutPath), JSON.stringify(payload, null, 2) + '\n', 'utf8');
  }

  console.log(`collect.ts: parsed ${records.length} site-stream-metrics records -> ${outPath}`);
}

main();
