#!/bin/sh
# Publish-cycle audit + papers-catalog.json generator/validator (pure Go + jq; zero Python).
set -eu

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODE="${1:-verify}"

case "$MODE" in
  generate)
    (cd "$REPO_ROOT/scripts/catalog" && go run . --repo "$REPO_ROOT" --out "$REPO_ROOT/papers-catalog.json" --site-out "$REPO_ROOT/site/public/papers-catalog.json")
    ;;
  verify)
    (cd "$REPO_ROOT/scripts/catalog" && go run . --repo "$REPO_ROOT" --out "$REPO_ROOT/papers-catalog.json" --verify)
    (cd "$REPO_ROOT/scripts/catalog" && go test -v ./...)
    ;;
  *)
    echo "Usage: $0 [generate|verify]" >&2
    exit 1
    ;;
esac

# Structural jq validation on papers-catalog.json
jq -e '
  .schema_version == "1.0"
  and .organization == "Hanzo AI, Inc. · San Francisco, CA"
  and (.total_papers | type == "number" and . > 0)
  and (.total_papers == (.papers | length))
  and (.audit_passed_count == .total_papers)
  and ([.papers[].slug] | length == (unique | length))
  and ([.papers[] | select(.audit_passed != true)] | length == 0)
  and ([.papers[] | select(.track | IN("weight_only","adaptive_zen8","architecture","systems","safety") | not)] | length == 0)
  and ([.papers[] | select((.title | length) == 0 or (.authors | length) == 0 or (.arxiv_category | length) == 0)] | length == 0)
' "$REPO_ROOT/papers-catalog.json" >/dev/null

# Verify Makefile arxiv target strips hanzocover and sets \pdfoutput=1
grep -q 'hanzocover\.sty' "$REPO_ROOT/Makefile"
grep -q '\\pdfoutput=1' "$REPO_ROOT/Makefile"

echo "OK: papers-catalog.json and publish-cycle audit checks passed ($(jq '.total_papers' "$REPO_ROOT/papers-catalog.json") primary papers, $(jq '.arxiv_ready_count' "$REPO_ROOT/papers-catalog.json") arXiv-ready)."
