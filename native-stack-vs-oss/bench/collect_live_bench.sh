#!/usr/bin/env bash
# Reproducible read-only live benchmark collector for:
# "Vertically Integrated Pure-PQ Cloud Infrastructure vs. Composed Open-Source Stacks"
# Strictly read-only: zero mutations to cluster workloads or remote state.
# Strictly scrubbed: zero internal hostnames, zero RFC1918 IPs, zero secrets/tokens.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_JSON="${1:-${SCRIPT_DIR}/results-2026-12-31.json}"
CLI_TRIALS="${CLI_TRIALS:-50}"
GCLOUD_TRIALS="${GCLOUD_TRIALS:-20}"
HTTP_TRIALS="${HTTP_TRIALS:-20}"

python3 - "$OUT_JSON" "$CLI_TRIALS" "$GCLOUD_TRIALS" "$HTTP_TRIALS" <<'PYEOF'
import json
import math
import os
import platform
import random
import re
import shutil
import statistics
import subprocess
import sys
import time
from collections import defaultdict
from datetime import datetime, timezone

out_path = sys.argv[1]
cli_trials = int(sys.argv[2])
gcloud_trials = int(sys.argv[3])
http_trials = int(sys.argv[4])

# Student-t 95% two-tailed critical values for common df
T_CRIT_95 = {
    4: 2.776, 9: 2.262, 14: 2.145, 19: 2.093, 29: 2.045,
    49: 2.010, 99: 1.984, 199: 1.972, 499: 1.965,
}

def t_crit(df: int) -> float:
    if df <= 1:
        return 12.706
    keys = sorted(T_CRIT_95.keys())
    for k in keys:
        if df <= k:
            return T_CRIT_95[k]
    return 1.960

def percentile(sorted_vals, p: float) -> float:
    if not sorted_vals:
        return 0.0
    if len(sorted_vals) == 1:
        return float(sorted_vals[0])
    k = (len(sorted_vals) - 1) * (p / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return float(sorted_vals[int(k)])
    return float(sorted_vals[f] + (k - f) * (sorted_vals[c] - sorted_vals[f]))

def summarize_ms(samples_ms):
    n = len(samples_ms)
    if n == 0:
        return {"n": 0}
    s = sorted(samples_ms)
    mean = statistics.mean(s)
    sd = statistics.stdev(s) if n > 1 else 0.0
    ci95 = t_crit(n - 1) * (sd / math.sqrt(n)) if n > 1 else 0.0
    return {
        "n": n,
        "min_ms": round(s[0], 3),
        "p50_ms": round(percentile(s, 50), 3),
        "p90_ms": round(percentile(s, 90), 3),
        "p95_ms": round(percentile(s, 95), 3),
        "p99_ms": round(percentile(s, 99), 3),
        "max_ms": round(s[-1], 3),
        "mean_ms": round(mean, 3),
        "stdev_ms": round(sd, 3),
        "ci95_half_ms": round(ci95, 3),
    }

def run_cmd(cmd, timeout=30):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=timeout)

print("[1/5] Collecting workstation & binary metadata...", flush=True)
cpu_brand = run_cmd(["sysctl", "-n", "machdep.cpu.brand_string"]).stdout.strip()
ncpu = int(run_cmd(["sysctl", "-n", "hw.ncpu"]).stdout.strip())
mem_bytes = int(run_cmd(["sysctl", "-n", "hw.memsize"]).stdout.strip())
os_ver = run_cmd(["sw_vers", "-productVersion"]).stdout.strip()
hanzo_bin = shutil.which("hanzo")
hanzo_size = os.path.getsize(hanzo_bin) if hanzo_bin else 0
hanzo_ver = run_cmd(["hanzo", "--version"]).stdout.strip() if hanzo_bin else ""

workstation = {
    "cpu": cpu_brand,
    "cores": ncpu,
    "memory_gib": round(mem_bytes / (1024**3), 2),
    "os": f"macOS {os_ver}",
    "arch": platform.machine(),
    "binaries": {
        "hanzo_cli": {
            "version": hanzo_ver,
            "size_bytes": hanzo_size,
            "size_mib": round(hanzo_size / (1024**2), 2),
        }
    },
}

print("[2/5] Running randomized CLI startup benchmarks...", flush=True)
cli_specs = [
    ("hanzo_version", ["hanzo", "--version"], cli_trials, "hanzo 8.6.11 (static Rust binary)"),
    ("hanzo_help_subcmd", ["hanzo", "cloud", "iam", "groups", "--help"], cli_trials, "hanzo nested subcommand help"),
    ("python3_stdlib_floor", ["python3", "-c", "import json,urllib.request,ssl"], cli_trials, "Python 3.9 stdlib HTTP/JSON import floor"),
    ("node_empty_floor", ["node", "-e", "process.exit(0)"], cli_trials, "Node.js v26 empty process exit floor"),
]
if shutil.which("gh"):
    cli_specs.append(("gh_version", ["gh", "--version"], cli_trials, "GitHub CLI (Go binary) --version"))
if shutil.which("aws"):
    cli_specs.append(("aws_version", ["aws", "--version"], cli_trials, "AWS CLI v1 (Python/botocore) --version"))
if shutil.which("gcloud"):
    cli_specs.append(("gcloud_version", ["gcloud", "--version"], gcloud_trials, "Google Cloud SDK (Python) --version"))

# Warmup: 3 discarded invocations per command
for name, cmd, _, _ in cli_specs:
    for _ in range(3):
        run_cmd(cmd, timeout=30)

# Build randomized execution schedule across all commands to prevent order/thermal drift
schedule = []
for name, cmd, n_trials, _ in cli_specs:
    for _ in range(n_trials):
        schedule.append((name, cmd))
rng = random.Random(20261231)
rng.shuffle(schedule)

cli_samples = defaultdict(list)
cli_errors = defaultdict(int)
for name, cmd in schedule:
    t0 = time.perf_counter_ns()
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)
    dt_ms = (time.perf_counter_ns() - t0) / 1e6
    if res.returncode == 0:
        cli_samples[name].append(dt_ms)
    else:
        cli_errors[name] += 1

cli_results = {}
for name, cmd, n_trials, desc in cli_specs:
    stats = summarize_ms(cli_samples[name])
    stats["command"] = " ".join(cmd)
    stats["description"] = desc
    stats["warmup_runs"] = 3
    stats["errors"] = cli_errors[name]
    cli_results[name] = stats
    print(f"  {name:22s}: p50={stats['p50_ms']:7.2f} ms  mean={stats['mean_ms']:7.2f} +/- {stats['ci95_half_ms']:5.2f} ms  (n={stats['n']})", flush=True)

print("[3/5] Running live public HTTPS endpoint latency benchmarks...", flush=True)
endpoints = [
    ("api_hanzo_health", "https://api.hanzo.ai/v1/health"),
    ("api_lux_chains", "https://api.lux.network/v1/chains"),
    ("api_hanzo_chains", "https://api.hanzo.network/v1/chains"),
    ("api_zoo_health", "https://api.zoo.network/v1/health"),
    ("docs_hanzo", "https://docs.hanzo.ai/"),
    ("hanzo_sh_latest", "https://hanzo.sh/releases/hanzoai/cli/latest.txt"),
    ("zt_api_root", "https://zt-api.hanzo.ai/"),
]

# Probe TLS protocol & HTTP version once per endpoint
ep_meta = {}
for key, url in endpoints:
    r = run_cmd(["curl", "-sS", "-v", "-o", "/dev/null", "-m", "15", url], timeout=20)
    tls_m = re.search(r"SSL connection using (TLSv[\d.]+)", r.stderr)
    http_m = re.search(r"< HTTP/([\d.]+)\s+(\d+)", r.stderr)
    ep_meta[key] = {
        "url": url,
        "tls_protocol": tls_m.group(1) if tls_m else "unknown",
        "http_protocol": f"HTTP/{http_m.group(1)}" if http_m else "unknown",
    }
    # 2 warmup runs
    for _ in range(2):
        run_cmd(["curl", "-sS", "-o", "/dev/null", "-m", "15", url], timeout=20)

# Randomized schedule across endpoints (fresh TLS connection per trial via curl)
ep_schedule = []
for key, url in endpoints:
    for _ in range(http_trials):
        ep_schedule.append((key, url))
rng.shuffle(ep_schedule)

ep_samples = defaultdict(list)
ep_ttfb = defaultdict(list)
ep_connect = defaultdict(list)
ep_codes = defaultdict(lambda: defaultdict(int))

for key, url in ep_schedule:
    r = run_cmd([
        "curl", "-sS", "-o", "/dev/null", "-m", "15",
        "-w", "%{http_code} %{time_total} %{time_starttransfer} %{time_appconnect}",
        url,
    ], timeout=20)
    parts = r.stdout.strip().split()
    if r.returncode == 0 and len(parts) == 4:
        code = int(parts[0])
        ep_codes[key][str(code)] += 1
        ep_samples[key].append(float(parts[1]) * 1000.0)
        ep_ttfb[key].append(float(parts[2]) * 1000.0)
        ep_connect[key].append(float(parts[3]) * 1000.0)
    else:
        ep_codes[key]["err"] += 1

endpoint_results = {}
for key, url in endpoints:
    s_tot = summarize_ms(ep_samples[key])
    s_ttfb = summarize_ms(ep_ttfb[key])
    s_tls = summarize_ms(ep_connect[key])
    endpoint_results[key] = {
        **ep_meta[key],
        "warmup_runs": 2,
        "connection_mode": "fresh_tls_per_trial",
        "http_statuses": dict(ep_codes[key]),
        "total_latency": s_tot,
        "ttfb_p50_ms": s_ttfb.get("p50_ms", 0.0),
        "tls_handshake_p50_ms": s_tls.get("p50_ms", 0.0),
    }
    print(f"  {key:20s}: p50={s_tot['p50_ms']:6.1f} ms  p95={s_tot['p95_ms']:6.1f} ms  status={dict(ep_codes[key])}  {ep_meta[key]['tls_protocol']}", flush=True)

print("[4/5] Collecting scrubbed K3s node metrics, pod counts, and declared specs...", flush=True)
nodes_raw = json.loads(run_cmd(["kubectl", "get", "nodes", "-o", "json"]).stdout)
top_nodes_lines = run_cmd(["kubectl", "top", "nodes", "--no-headers"]).stdout.strip().splitlines()
top_map = {}
for line in top_nodes_lines:
    cols = line.split()
    if len(cols) >= 5:
        top_map[cols[0]] = {
            "cpu_millicores": int(cols[1].rstrip("m")),
            "cpu_pct": int(cols[2].rstrip("%")),
            "memory_mib": int(cols[3].rstrip("Mi")),
            "memory_pct": int(cols[4].rstrip("%")),
        }

# Deterministic anonymized ordering by architecture then capacity (never exposing hostnames)
node_items = sorted(
    nodes_raw["items"],
    key=lambda x: (x["status"]["nodeInfo"]["architecture"], int(x["status"]["capacity"]["cpu"])),
)
labels = ["Node A", "Node B", "Node C", "Node D", "Node E"]
cluster_nodes = []
total_k3s_mem_mib = 0
total_k3s_cpu_m = 0
total_cap_vcpu = 0
total_cap_mem_gib = 0.0
for idx, item in enumerate(node_items):
    raw_name = item["metadata"]["name"]
    cap_mem_kib = int(item["status"]["capacity"]["memory"].rstrip("Ki"))
    cap_mem_gib = round(cap_mem_kib / (1024 * 1024), 2)
    cap_vcpu = int(item["status"]["capacity"]["cpu"])
    tm = top_map.get(raw_name, {})
    total_k3s_mem_mib += tm.get("memory_mib", 0)
    total_k3s_cpu_m += tm.get("cpu_millicores", 0)
    total_cap_vcpu += cap_vcpu
    total_cap_mem_gib += cap_mem_gib
    cluster_nodes.append({
        "node_id": labels[idx],
        "architecture": item["status"]["nodeInfo"]["architecture"],
        "k3s_version": item["status"]["nodeInfo"]["kubeletVersion"],
        "capacity_vcpu": cap_vcpu,
        "capacity_mem_gib": cap_mem_gib,
        "live_cpu_millicores": tm.get("cpu_millicores", 0),
        "live_cpu_pct": tm.get("cpu_pct", 0),
        "live_memory_mib": tm.get("memory_mib", 0),
        "live_memory_pct": tm.get("memory_pct", 0),
    })

pods_raw = json.loads(run_cmd(["kubectl", "get", "pods", "-A", "-o", "json"]).stdout)
ns_counts = defaultdict(lambda: {"total": 0, "running": 0, "ready": 0})
workloads = defaultdict(lambda: {
    "replicas": 0, "ready_replicas": 0, "containers_per_pod": 0,
    "req_mem": "", "lim_mem": "", "req_cpu": "", "image_tag": ""
})

def parse_mem_mib(val: str) -> float:
    if not val or val == "0":
        return 0.0
    if val.endswith("Gi"):
        return float(val[:-2]) * 1024.0
    if val.endswith("Mi"):
        return float(val[:-2])
    if val.endswith("Ki"):
        return float(val[:-2]) / 1024.0
    if val.endswith("G"):
        return float(val[:-1]) * 1000.0 / 1.048576
    if val.endswith("M"):
        return float(val[:-1]) / 1.048576
    return 0.0

for p in pods_raw["items"]:
    ns = p["metadata"]["namespace"]
    phase = p["status"].get("phase", "")
    ns_counts[ns]["total"] += 1
    if phase == "Running":
        ns_counts[ns]["running"] += 1
    c_statuses = p["status"].get("containerStatuses", [])
    all_ready = bool(c_statuses) and all(cs.get("ready") for cs in c_statuses)
    if all_ready:
        ns_counts[ns]["ready"] += 1
    if ns in ("hanzo", "lux-mainnet", "hanzo-mpc") and phase == "Running":
        name = p["metadata"]["name"]
        wname = re.sub(r"-[a-z0-9]{9,10}-[a-z0-9]{5}$", "", name)
        wname = re.sub(r"-[a-z0-9]{5}$", "", wname)
        wname = re.sub(r"-[0-9]+$", "", wname)
        key = f"{ns}/{wname}"
        containers = p["spec"].get("containers", [])
        w = workloads[key]
        w["namespace"] = ns
        w["workload"] = wname
        w["replicas"] += 1
        if all_ready:
            w["ready_replicas"] += 1
        w["containers_per_pod"] = len(containers)
        req_m = [c.get("resources", {}).get("requests", {}).get("memory", "0") for c in containers]
        lim_m = [c.get("resources", {}).get("limits", {}).get("memory", "0") for c in containers]
        req_c = [c.get("resources", {}).get("requests", {}).get("cpu", "0") for c in containers]
        w["req_mem"] = "+".join(req_m)
        w["lim_mem"] = "+".join(lim_m)
        w["req_cpu"] = "+".join(req_c)
        w["req_mem_total_mib"] = round(sum(parse_mem_mib(x) for x in req_m) * w["replicas"], 1)
        w["lim_mem_total_mib"] = round(sum(parse_mem_mib(x) for x in lim_m) * w["replicas"], 1)
        img = containers[0].get("image", "").split("@")[0]
        w["image_tag"] = img.split("/")[-1] if "/" in img else img

total_req_mem_mib = round(sum(w["req_mem_total_mib"] for w in workloads.values()), 1)

print("[5/5] Parsing server-side cloud request latencies (strictly scrubbed)...", flush=True)
cloud_log_source = None
log_text = ""
for pod in ("cloud-0", "cloud-1", "cloud-2"):
    r = run_cmd(["kubectl", "-n", "hanzo", "logs", pod, "--tail=500"], timeout=20)
    if r.returncode == 0 and len(r.stdout.strip()) > 0:
        cloud_log_source = pod
        log_text = r.stdout
        break

all_durs = []
route_durs = defaultdict(list)
status_counts = defaultdict(int)
for line in log_text.splitlines():
    line = line.strip()
    if not line.startswith("{"):
        continue
    try:
        obj = json.loads(line)
    except Exception:
        continue
    if obj.get("module") == "zip" and "duration_ms" in obj:
        d = float(obj["duration_ms"])
        path = str(obj.get("path", "")).split("?")[0]
        # Normalize dynamic IDs/UUIDs/hex segments in paths to avoid any tenant/ID leakage
        path = re.sub(r"/[0-9a-fA-F]{8}-[0-9a-fA-F-]{27}", "/:uuid", path)
        path = re.sub(r"/[0-9a-fA-F]{16,}", "/:id", path)
        path = re.sub(r"/[0-9]+(?=/|$)", "/:num", path)
        status = str(obj.get("status", "unknown"))
        all_durs.append(d)
        route_durs[path].append(d)
        status_counts[status] += 1

per_route = {}
for path, vals in sorted(route_durs.items(), key=lambda kv: -len(kv[1]))[:15]:
    per_route[path] = summarize_ms(vals)

cloud_server_latency = {
    "source_pod_role": "cloud-replica",
    "tail_lines_inspected": 500,
    "parsed_zip_requests": len(all_durs),
    "status_counts": dict(status_counts),
    "overall": summarize_ms(all_durs),
    "top_routes": per_route,
}
print(f"  cloud server logs: parsed={len(all_durs)} reqs, p50={cloud_server_latency['overall'].get('p50_ms')} ms, p95={cloud_server_latency['overall'].get('p95_ms')} ms", flush=True)

report = {
    "captured_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "capture_date": "2026-12-31",
    "methodology": {
        "mode": "read_only_live_production_and_workstation",
        "ci_method": "Student-t 95% two-tailed confidence interval (df = n - 1)",
        "cli_order": "randomized_interleaved_after_3_warmups",
        "endpoint_order": "randomized_interleaved_after_2_warmups_fresh_tls",
        "scrubbing": "Node names anonymized to Node A/B/C; zero RFC1918 IPs, traces, or credentials stored.",
    },
    "workstation": workstation,
    "cli_startup_benchmarks": cli_results,
    "public_https_endpoints": endpoint_results,
    "k3s_cluster": {
        "node_count": len(cluster_nodes),
        "nodes": cluster_nodes,
        "totals": {
            "capacity_vcpu": total_cap_vcpu,
            "capacity_mem_gib": round(total_cap_mem_gib, 2),
            "live_cpu_millicores": total_k3s_cpu_m,
            "live_memory_mib": total_k3s_mem_mib,
            "live_memory_gib": round(total_k3s_mem_mib / 1024.0, 2),
            "declared_app_req_mem_mib": total_req_mem_mib,
            "declared_app_req_mem_gib": round(total_req_mem_mib / 1024.0, 2),
        },
        "pod_counts_by_namespace": dict(sorted(ns_counts.items())),
        "total_running_pods": sum(v["running"] for v in ns_counts.values()),
        "total_all_pods": sum(v["total"] for v in ns_counts.values()),
        "workloads": dict(sorted(workloads.items())),
    },
    "cloud_server_latency": cloud_server_latency,
}

os.makedirs(os.path.dirname(out_path), exist_ok=True)
with open(out_path, "w") as f:
    json.dump(report, f, indent=2)
    f.write("\n")

print(f"\nSaved scrubbed benchmark results to {out_path}")
PYEOF
