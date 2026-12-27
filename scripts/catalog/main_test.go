package main

import (
	"path/filepath"
	"strings"
	"testing"
)

func TestAuditTextCatchesViolations(t *testing.T) {
	cases := []struct {
		name string
		line string
		want string
	}{
		{"street address", "Hanzo AI, 995 Market St, San Francisco, CA 94105", "street/ZIP"},
		{"ferry building", "1 Ferry Building, San Francisco, CA", "street/ZIP"},
		{"private LAN IP", "connect to 10.0.0.19:9630 for RPC", "private LAN IP"},
		{"internal hostname", `benchmarked on \texttt{dgx} and \code{evo}`, "internal hostname"},
		{"co-ceo", "Zach Kelling, Co-CEO of Hanzo AI", "leadership/authorship"},
		{"ceo/cto", "Hanzo's founding CEO/CTO was ranked", "leadership/authorship"},
		{"placeholder author", `\author{David Wei, Marcus Chen}`, "leadership/authorship"},
		{"dropped zen6.5", "Zen 6.5 introduces new sparse layers", "dropped Zen taxonomy"},
		{"dropped zen7-flash", `served via \texttt{zen7-flash} endpoint`, "dropped Zen taxonomy"},
		{"dropped 125B", "Zen 6 125B-A6B sparse MoE in validation", "dropped Zen taxonomy"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			findings := auditText("test.tex", tc.line)
			if len(findings) == 0 {
				t.Fatalf("expected finding containing %q for %q, got none", tc.want, tc.line)
			}
			joined := strings.Join(findings, "; ")
			if !strings.Contains(joined, tc.want) {
				t.Fatalf("got findings %q, want substring %q", joined, tc.want)
			}
		})
	}
}

func TestAuditTextAllowsCleanContent(t *testing.T) {
	clean := strings.Join([]string{
		`\documentclass{article}`,
		`Hanzo AI, Inc. · San Francisco, CA (https://hanzo.ai)`,
		`Antje Worring (CEO), Zach Kelling (Founding CTO)`,
		`Leadership (Antje Worring CEO, Zach Kelling Founding CTO)`,
		`RFC 5737 test CIDR 192.0.2.1 and 198.51.100.0/24`,
		`NVIDIA DGX Spark GB10 sm_121a and AMD Strix Halo gfx1151`,
		`Zen 6 27B and Zen 7 35B-A3B and Zen 8 Open Intelligence Network`,
	}, "\n")
	if findings := auditText("clean.tex", clean); len(findings) > 0 {
		t.Fatalf("unexpected findings on clean input: %v", findings)
	}
}

func TestRepoCatalogPassesAudit(t *testing.T) {
	repoRoot, err := filepath.Abs("../..")
	if err != nil {
		t.Fatal(err)
	}
	cat, failures, err := BuildCatalog(repoRoot, "2026-12-27T00:00:00Z")
	if err != nil {
		t.Fatalf("BuildCatalog failed: %v", err)
	}
	if len(failures) > 0 {
		t.Fatalf("repo audit failures (%d):\n%s", len(failures), strings.Join(failures, "\n"))
	}
	if cat.TotalPapers < 250 {
		t.Fatalf("expected >= 250 primary papers, got %d", cat.TotalPapers)
	}
	if cat.AuditPassedCount != cat.TotalPapers {
		t.Fatalf("audit_passed_count=%d != total_papers=%d", cat.AuditPassedCount, cat.TotalPapers)
	}
	if err := VerifyExisting(filepath.Join(repoRoot, "papers-catalog.json"), cat, failures); err != nil {
		t.Fatalf("VerifyExisting failed: %v", err)
	}
}
