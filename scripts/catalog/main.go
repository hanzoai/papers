package main

import (
	"bufio"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
)

type Catalog struct {
	SchemaVersion           string         `json:"schema_version"`
	GeneratedAt             string         `json:"generated_at"`
	Organization            string         `json:"organization"`
	TotalPapers             int            `json:"total_papers"`
	AuditPassedCount        int            `json:"audit_passed_count"`
	ArxivReadyCount         int            `json:"arxiv_ready_count"`
	Inventory               InventoryStats `json:"inventory"`
	Papers                  []PaperEntry   `json:"papers"`
}

type InventoryStats struct {
	TotalPrimaryPapers      int      `json:"total_primary_papers"`
	CoveredReviewEditions   int      `json:"covered_review_editions"`
	StandaloneArxivSources  int      `json:"standalone_arxiv_sources"`
	DualModeIfArxiv         int      `json:"dual_mode_ifarxiv"`
	CoveredOnlyNoIfArxiv    int      `json:"covered_only_no_ifarxiv"`
	SharedMacrosTemplates   []string `json:"shared_macros_and_templates"`
	ExcludedHelpers         []string `json:"excluded_helpers"`
}

type PaperEntry struct {
	Slug            string   `json:"slug"`
	Title           string   `json:"title"`
	Authors         []string `json:"authors"`
	AbstractExcerpt string   `json:"abstract_excerpt"`
	ArxivCategory   string   `json:"arxiv_category"`
	ReviewTex       *string  `json:"review_tex"`
	ArxivTex        *string  `json:"arxiv_tex"`
	ReviewPDF       *string  `json:"review_pdf"`
	BibtexPath      *string  `json:"bibtex_path"`
	ZooModels       []string `json:"zoo_models"`
	HipRefs         []string `json:"hip_refs"`
	Track           string   `json:"track"`
	AuditPassed     bool     `json:"audit_passed"`
	ArxivReady      bool     `json:"arxiv_ready"`
	AuditFindings   []string `json:"audit_findings,omitempty"`
}

type SitePapersJSON struct {
	Papers []SitePaper `json:"papers"`
}

type SitePaper struct {
	ID       string   `json:"id"`
	Title    string   `json:"title"`
	Subtitle string   `json:"subtitle"`
	Abstract string   `json:"abstract"`
	Pillar   string   `json:"pillar"`
	Hips     []string `json:"hips"`
	Authors  []string `json:"authors"`
	PDFUrl   string   `json:"pdfUrl"`
	LatexUrl string   `json:"latexUrl"`
	Tags     []string `json:"tags"`
}

var (
	reDocClass       = regexp.MustCompile(`(?m)^\\documentclass`)
	reIfArxiv        = regexp.MustCompile(`\\newif\\ifarxiv|\\ifarxiv\b`)
	reHanzoCover     = regexp.MustCompile(`hanzocover|\\hanzocoverpage|\\hanzocoverletter|\\luxcoverpage`)
	reHanzoDefense   = regexp.MustCompile(`\\usepackage(\[[^\]]*\])?\{hanzo-defense\}|\\makecover\b`)
	reInputSection   = regexp.MustCompile(`\\input\{([^}]+)\}`)
	reHipRef         = regexp.MustCompile(`\bHIP-\d{4}\b`)
	reBibFile        = regexp.MustCompile(`\\bibliography\{([^}]+)\}|\\addbibresource\{([^}]+)\}`)
	reWrite18        = regexp.MustCompile(`\\write18|shell-escape|\\ShellEscape`)
	reTitleCmd       = regexp.MustCompile(`(?s)\\title(?:\[[^\]]*\])?\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}`)
	reDocTitleCmd    = regexp.MustCompile(`(?s)\\doctitle\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}`)
	rePdfTitle       = regexp.MustCompile(`(?s)pdftitle=\{((?:[^{}]|\{[^{}]*\})*)\}`)
	reAuthorCmd      = regexp.MustCompile(`(?s)\\author(?:\[[^\]]*\])?\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}`)
	reDocAuthorCmd   = regexp.MustCompile(`(?s)\\docauthors\{((?:[^{}]|\{[^{}]*\})*)\}`)
	rePdfAuthor      = regexp.MustCompile(`(?s)pdfauthor=\{((?:[^{}]|\{[^{}]*\})*)\}`)
	reAbstractEnv    = regexp.MustCompile(`(?s)\\begin\{abstract\}(.*?)\\end\{abstract\}`)
	reAbstractInline = regexp.MustCompile(`(?s)\\textbf\{(?:\\small\s+)?Abstract\.?\}[:\s]*(.*?)(?:\\end\{minipage\}|\\vspace|\\section)`)
	reThanks         = regexp.MustCompile(`(?s)\\(?:thanks|footnote)\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}`)
	reTexCmdArg      = regexp.MustCompile(`\\(?:textbf|textit|emph|texttt|code|textsc|textsf|mathrm|mathbf|operatorname|url|nolinkurl|op|small|large|Large|LARGE|normalsize|footnotesize|scriptsize|bfseries|mdseries|itshape|color|textcolor)\{([^{}]*)\}`)
	reTexCmd2Arg     = regexp.MustCompile(`\\(?:href|texorpdfstring)\{[^{}]*\}\{([^{}]*)\}`)
	reTexCmdBare     = regexp.MustCompile(`\\[a-zA-Z@]+\*?(?:\[[^\]]*\])?`)
	reWhitespace     = regexp.MustCompile(`\s+`)

	// Strict publish-cycle audit patterns.
	reStreetAddr = regexp.MustCompile(`(?i)(995\s+Market|Ferry\s+Building|\b9410[0-9]\b|\b940[0-9]{2}\b|\b8030[0-9]\b|P\.?O\.?\s*Box|San\s+Francisco,\s*CA\s+[0-9]{5}|[0-9]{1,5}\s+[A-Z][a-z]+\s+(Street|St\.|Avenue|Ave\.|Boulevard|Blvd\.|Road|Rd\.|Drive|Dr\.|Plaza)\b)`)
	rePrivateIP  = regexp.MustCompile(`(^|[^0-9.])(10\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}|192\.168\.[0-9]{1,3}\.[0-9]{1,3}|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]{1,3}\.[0-9]{1,3})`)
	reHostLeak   = regexp.MustCompile(`(\\texttt\{(dgx|evo|van|isis|ra|dbc|spark)\}|\\code\{(dgx|evo|van|isis|ra|dbc|spark)\}|\\emph\{(dgx|evo|van|isis|ra|dbc|spark)\}|\b(dgx|evo|van|isis|ra|dbc|spark)\.local\b|\bhanzo-dgx\b|chain-isis-|127\.0\.0\.1:2224|\bgit\.zt\b|\bhanzo\.zt\b)`)
	reCoCEO      = regexp.MustCompile(`(?i)(\bco-?ceo\b|CEO/CTO|CTO/CEO|Zach\s+Kelling(?:\s*[-–,(]\s*|\s+(?:is|as)\s+)(?:co-?)?\bCEO\b|\bCEO\s*[-–:]\s*Zach\s+Kelling|Grace\s+Hopper\s*-\s*Founder|David\s+Wei|Marcus\s+Chen)`)
	reDroppedZen = regexp.MustCompile(`(?i)(zen[\s~._-]*6\.5|zen[\s~._-]*[678][\s~._-]*flash|\b125B-A6B\b|Zen\s+6\s+125B)`)
)

var excludedHelpers = map[string]bool{
	"cover-hanzo.tex":              true,
	"defense/logo-convert.tex":     true,
	"defense/hanzo-compendium.tex": true,
	"templates/PAPER_TEMPLATE.tex": true,
}

func main() {
	repoRoot := flag.String("repo", ".", "path to hanzoai/papers repo root")
	outPath := flag.String("out", "papers-catalog.json", "output JSON manifest path")
	siteOut := flag.String("site-out", "site/public/papers-catalog.json", "secondary site public JSON path (empty to skip)")
	verifyOnly := flag.Bool("verify", false, "verify existing papers-catalog.json and audit rules without writing")
	generatedAt := flag.String("generated-at", "2026-12-27T00:00:00Z", "deterministic ISO-8601 timestamp")
	flag.Parse()

	cat, failures, err := BuildCatalog(*repoRoot, *generatedAt)
	if err != nil {
		fmt.Fprintf(os.Stderr, "error: %v\n", err)
		os.Exit(1)
	}

	if *verifyOnly {
		if err := VerifyExisting(*outPath, cat, failures); err != nil {
			fmt.Fprintf(os.Stderr, "VERIFY FAILED: %v\n", err)
			os.Exit(1)
		}
		fmt.Printf("VERIFY PASS: %d primary papers (%d/%d audit_passed, %d arxiv_ready)\n",
			cat.TotalPapers, cat.AuditPassedCount, cat.TotalPapers, cat.ArxivReadyCount)
		return
	}

	data, err := json.MarshalIndent(cat, "", "  ")
	if err != nil {
		fmt.Fprintf(os.Stderr, "marshal error: %v\n", err)
		os.Exit(1)
	}
	data = append(data, '\n')

	if err := os.WriteFile(*outPath, data, 0o644); err != nil {
		fmt.Fprintf(os.Stderr, "write %s: %v\n", *outPath, err)
		os.Exit(1)
	}
	if *siteOut != "" {
		if err := os.MkdirAll(filepath.Dir(*siteOut), 0o755); err == nil {
			if err := os.WriteFile(*siteOut, data, 0o644); err != nil {
				fmt.Fprintf(os.Stderr, "write %s: %v\n", *siteOut, err)
				os.Exit(1)
			}
		}
	}

	fmt.Printf("Wrote %s: %d primary papers (%d/%d audit_passed, %d arxiv_ready)\n",
		*outPath, cat.TotalPapers, cat.AuditPassedCount, cat.TotalPapers, cat.ArxivReadyCount)
	if len(failures) > 0 {
		for _, f := range failures {
			fmt.Fprintf(os.Stderr, "AUDIT FAIL: %s\n", f)
		}
		os.Exit(2)
	}
}

func VerifyExisting(path string, expected *Catalog, failures []string) error {
	if len(failures) > 0 {
		return fmt.Errorf("%d audit failure(s): %s", len(failures), strings.Join(failures, "; "))
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		return fmt.Errorf("read %s: %w", path, err)
	}
	var got Catalog
	if err := json.Unmarshal(raw, &got); err != nil {
		return fmt.Errorf("invalid JSON in %s: %w", path, err)
	}
	if got.TotalPapers != len(got.Papers) || got.TotalPapers == 0 {
		return fmt.Errorf("total_papers mismatch: header=%d len=%d", got.TotalPapers, len(got.Papers))
	}
	if got.TotalPapers != expected.TotalPapers {
		return fmt.Errorf("catalog paper count drift: disk=%d live=%d", got.TotalPapers, expected.TotalPapers)
	}
	seen := map[string]bool{}
	validTracks := map[string]bool{
		"weight_only": true, "adaptive_zen8": true, "architecture": true, "systems": true, "safety": true,
	}
	for _, p := range got.Papers {
		if p.Slug == "" || seen[p.Slug] {
			return fmt.Errorf("empty or duplicate slug: %q", p.Slug)
		}
		seen[p.Slug] = true
		if p.Title == "" {
			return fmt.Errorf("%s: empty title", p.Slug)
		}
		if len(p.Authors) == 0 {
			return fmt.Errorf("%s: empty authors", p.Slug)
		}
		if !validTracks[p.Track] {
			return fmt.Errorf("%s: invalid track %q", p.Slug, p.Track)
		}
		if p.ArxivCategory == "" {
			return fmt.Errorf("%s: empty arxiv_category", p.Slug)
		}
		if !p.AuditPassed {
			return fmt.Errorf("%s: audit_passed=false (%v)", p.Slug, p.AuditFindings)
		}
	}
	return nil
}

func BuildCatalog(root, generatedAt string) (*Catalog, []string, error) {
	siteByLatex, siteBySlug := loadSiteMetadata(root)
	sharedFiles := collectSharedFiles(root)

	var allDocTex []string
	err := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(root, p)
		if err != nil {
			return err
		}
		rel = filepath.ToSlash(rel)
		if d.IsDir() {
			switch d.Name() {
			case ".git", "site", "pdfs", "shared", "sections", "node_modules", "arxiv":
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(rel, ".tex") {
			return nil
		}
		if strings.Contains(rel, "/sections/") || strings.HasPrefix(rel, "sections/") {
			return nil
		}
		b, err := os.ReadFile(p)
		if err != nil {
			return err
		}
		if reDocClass.Match(b) {
			allDocTex = append(allDocTex, rel)
		}
		return nil
	})
	if err != nil {
		return nil, nil, err
	}
	sort.Strings(allDocTex)

	// Separate excluded helpers & pair *-review.tex with standalone sibling.
	var helpers []string
	var primaryTex []string
	reviewPairs := map[string]string{} // standalone tex -> review tex
	reviewSet := map[string]bool{}

	for _, rel := range allDocTex {
		if excludedHelpers[rel] {
			helpers = append(helpers, rel)
			continue
		}
		if strings.HasSuffix(rel, "-review.tex") {
			base := strings.TrimSuffix(rel, "-review.tex") + ".tex"
			if fileExists(filepath.Join(root, base)) {
				reviewPairs[base] = rel
				reviewSet[rel] = true
				continue
			}
		}
		primaryTex = append(primaryTex, rel)
	}
	sort.Strings(helpers)

	// Audit non-TeX repo governance files too (LICENSE, AUTHORSHIP_STANDARD.md).
	var auditFailures []string
	for _, govFile := range []string{"LICENSE", "AUTHORSHIP_STANDARD.md"} {
		if raw, err := os.ReadFile(filepath.Join(root, govFile)); err == nil {
			if f := auditText(govFile, string(raw)); len(f) > 0 {
				auditFailures = append(auditFailures, f...)
			}
		}
	}

	var entries []PaperEntry
	usedSlugs := map[string]int{}
	stats := InventoryStats{
		SharedMacrosTemplates: sharedFiles,
		ExcludedHelpers:       helpers,
	}

	for _, rel := range primaryTex {
		reviewTexPath := reviewPairs[rel]
		entry, findings, err := processPaper(root, rel, reviewTexPath, siteByLatex, siteBySlug, &stats)
		if err != nil {
			return nil, nil, fmt.Errorf("%s: %w", rel, err)
		}
		// Ensure deterministic unique slug.
		if count := usedSlugs[entry.Slug]; count > 0 {
			dirPrefix := strings.ReplaceAll(filepath.Dir(rel), "/", "-")
			if dirPrefix != "." && dirPrefix != "" && !strings.HasPrefix(entry.Slug, dirPrefix) {
				entry.Slug = dirPrefix + "-" + entry.Slug
			} else {
				entry.Slug = fmt.Sprintf("%s-%d", entry.Slug, count+1)
			}
		}
		usedSlugs[entry.Slug]++
		if len(findings) > 0 {
			entry.AuditFindings = findings
			for _, msg := range findings {
				auditFailures = append(auditFailures, fmt.Sprintf("%s: %s", entry.Slug, msg))
			}
		}
		entries = append(entries, entry)
	}

	sort.Slice(entries, func(i, j int) bool { return entries[i].Slug < entries[j].Slug })

	auditPassed := 0
	arxivReady := 0
	for _, e := range entries {
		if e.AuditPassed {
			auditPassed++
		}
		if e.ArxivReady {
			arxivReady++
		}
	}
	stats.TotalPrimaryPapers = len(entries)

	return &Catalog{
		SchemaVersion:    "1.0",
		GeneratedAt:      generatedAt,
		Organization:     "Hanzo AI, Inc. · San Francisco, CA",
		TotalPapers:      len(entries),
		AuditPassedCount: auditPassed,
		ArxivReadyCount:  arxivReady,
		Inventory:        stats,
		Papers:           entries,
	}, auditFailures, nil
}

func processPaper(
	root, texRel, reviewPairRel string,
	siteByLatex map[string]SitePaper,
	siteBySlug map[string]SitePaper,
	stats *InventoryStats,
) (PaperEntry, []string, error) {
	rawBytes, err := os.ReadFile(filepath.Join(root, texRel))
	if err != nil {
		return PaperEntry{}, nil, err
	}
	raw := string(rawBytes)
	fullText := expandInputs(root, texRel, raw)

	var reviewRaw string
	if reviewPairRel != "" {
		rb, err := os.ReadFile(filepath.Join(root, reviewPairRel))
		if err != nil {
			return PaperEntry{}, nil, err
		}
		reviewRaw = string(rb)
	}

	hasIfArxiv := reIfArxiv.MatchString(raw)
	hasCover := reHanzoCover.MatchString(raw)
	hasDefenseStyle := reHanzoDefense.MatchString(raw)

	var reviewTexPtr, arxivTexPtr *string
	if reviewPairRel != "" {
		r := reviewPairRel
		a := texRel
		reviewTexPtr = &r
		arxivTexPtr = &a
		stats.CoveredReviewEditions++
		stats.StandaloneArxivSources++
	} else if hasIfArxiv && hasCover {
		r := texRel
		a := texRel
		reviewTexPtr = &r
		arxivTexPtr = &a
		stats.DualModeIfArxiv++
		stats.CoveredReviewEditions++
		stats.StandaloneArxivSources++
	} else if hasCover || hasDefenseStyle {
		r := texRel
		reviewTexPtr = &r
		stats.CoveredOnlyNoIfArxiv++
		stats.CoveredReviewEditions++
	} else {
		a := texRel
		arxivTexPtr = &a
		stats.StandaloneArxivSources++
	}

	slug := deriveSlug(texRel)
	siteMeta, hasSite := siteByLatex[texRel]
	if !hasSite && reviewPairRel != "" {
		siteMeta, hasSite = siteByLatex[reviewPairRel]
	}
	if !hasSite {
		siteMeta, hasSite = siteBySlug[slug]
	}
	if hasSite && siteMeta.ID != "" {
		slug = siteMeta.ID
	}

	title := ""
	if hasSite && siteMeta.Title != "" {
		title = normalizeDisplayCopy(siteMeta.Title)
	} else {
		title = normalizeDisplayCopy(extractTitle(raw, slug))
	}

	authors := []string(nil)
	if hasSite && len(siteMeta.Authors) > 0 {
		authors = append([]string{}, siteMeta.Authors...)
	} else {
		authors = extractAuthors(raw)
	}
	if len(authors) == 0 {
		authors = []string{"Hanzo AI Research"}
	}

	abstractExcerpt := ""
	if hasSite && siteMeta.Abstract != "" {
		abstractExcerpt = excerptText(normalizeDisplayCopy(siteMeta.Abstract), 300)
	} else {
		abstractExcerpt = excerptText(normalizeDisplayCopy(extractAbstract(fullText)), 300)
	}

	// Audit both primary and paired review .tex (plus included sections).
	findings := auditText(texRel, fullText)
	if reviewPairRel != "" {
		findings = append(findings, auditText(reviewPairRel, reviewRaw)...)
	}
	if reWrite18.MatchString(fullText) || reWrite18.MatchString(reviewRaw) {
		findings = append(findings, "forbidden \\write18 or shell-escape directive")
	}
	if strings.TrimSpace(title) == "" {
		findings = append(findings, "missing title")
	}

	auditPassed := len(findings) == 0

	hasStructTitle := reTitleCmd.MatchString(raw) || reDocTitleCmd.MatchString(raw) || rePdfTitle.MatchString(raw)
	hasStructAuthor := reAuthorCmd.MatchString(raw) || reDocAuthorCmd.MatchString(raw) || rePdfAuthor.MatchString(raw)
	hasStructAbstract := reAbstractEnv.MatchString(fullText) || reAbstractInline.MatchString(fullText) ||
		strings.Contains(fullText, "\\section*{Abstract}") || strings.Contains(fullText, "\\section{Executive Summary}")

	arxivReady := auditPassed && arxivTexPtr != nil && hasStructTitle && hasStructAuthor && hasStructAbstract

	reviewPDF := findReviewPDF(root, texRel, reviewPairRel, slug, siteMeta, hasSite)
	bibPath := findBibtex(root, texRel, raw)
	hips := extractHips(fullText, siteMeta, hasSite)
	zooModels := extractZooModels(slug, texRel, fullText)
	track := classifyTrack(slug, texRel, title, siteMeta, hasSite)
	arxivCat := classifyArxivCategory(slug, texRel, title, siteMeta, hasSite)

	return PaperEntry{
		Slug:            slug,
		Title:           title,
		Authors:         authors,
		AbstractExcerpt: abstractExcerpt,
		ArxivCategory:   arxivCat,
		ReviewTex:       reviewTexPtr,
		ArxivTex:        arxivTexPtr,
		ReviewPDF:       reviewPDF,
		BibtexPath:      bibPath,
		ZooModels:       zooModels,
		HipRefs:         hips,
		Track:           track,
		AuditPassed:     auditPassed,
		ArxivReady:      arxivReady,
	}, findings, nil
}

func auditText(fileLabel, content string) []string {
	// Fast pre-check over the whole text before scanning line-by-line.
	if !reStreetAddr.MatchString(content) &&
		!rePrivateIP.MatchString(content) &&
		!reHostLeak.MatchString(content) &&
		!reCoCEO.MatchString(content) &&
		!reDroppedZen.MatchString(content) {
		return nil
	}
	var out []string
	scanner := bufio.NewScanner(strings.NewReader(content))
	scanner.Buffer(make([]byte, 0, 64*1024), 4*1024*1024)
	lineNo := 0
	for scanner.Scan() {
		lineNo++
		line := scanner.Text()
		trimmed := strings.TrimSpace(line)
		if strings.HasPrefix(trimmed, "%") {
			continue
		}
		if m := reStreetAddr.FindString(line); m != "" {
			out = append(out, fmt.Sprintf("%s:%d street/ZIP leak (%q)", fileLabel, lineNo, m))
		}
		if m := rePrivateIP.FindString(line); m != "" {
			out = append(out, fmt.Sprintf("%s:%d private LAN IP (%q)", fileLabel, lineNo, strings.TrimSpace(m)))
		}
		if m := reHostLeak.FindString(line); m != "" {
			out = append(out, fmt.Sprintf("%s:%d internal hostname (%q)", fileLabel, lineNo, m))
		}
		if m := reCoCEO.FindString(line); m != "" {
			out = append(out, fmt.Sprintf("%s:%d leadership/authorship violation (%q)", fileLabel, lineNo, m))
		}
		if m := reDroppedZen.FindString(line); m != "" {
			out = append(out, fmt.Sprintf("%s:%d dropped Zen taxonomy (%q)", fileLabel, lineNo, m))
		}
	}
	return out
}

func expandInputs(root, texRel, raw string) string {
	dir := filepath.Dir(filepath.Join(root, texRel))
	var sb strings.Builder
	sb.WriteString(raw)
	seen := map[string]bool{}
	for _, m := range reInputSection.FindAllStringSubmatch(raw, -1) {
		inc := strings.TrimSpace(m[1])
		if inc == "" || strings.HasPrefix(inc, "../shared/") {
			continue
		}
		if !strings.HasSuffix(inc, ".tex") {
			inc += ".tex"
		}
		full := filepath.Join(dir, inc)
		if seen[full] {
			continue
		}
		seen[full] = true
		if b, err := os.ReadFile(full); err == nil {
			sb.WriteString("\n")
			sb.Write(b)
		}
	}
	return sb.String()
}

func loadSiteMetadata(root string) (map[string]SitePaper, map[string]SitePaper) {
	byLatex := map[string]SitePaper{}
	bySlug := map[string]SitePaper{}
	raw, err := os.ReadFile(filepath.Join(root, "site/public/papers.json"))
	if err != nil {
		return byLatex, bySlug
	}
	var parsed SitePapersJSON
	if err := json.Unmarshal(raw, &parsed); err != nil {
		return byLatex, bySlug
	}
	for _, p := range parsed.Papers {
		bySlug[p.ID] = p
		if idx := strings.Index(p.LatexUrl, "/blob/main/"); idx >= 0 {
			rel := p.LatexUrl[idx+len("/blob/main/"):]
			byLatex[rel] = p
		}
	}
	return byLatex, bySlug
}

func collectSharedFiles(root string) []string {
	var out []string
	for _, dir := range []string{"shared", "templates"} {
		entries, err := os.ReadDir(filepath.Join(root, dir))
		if err != nil {
			continue
		}
		for _, e := range entries {
			if !e.IsDir() {
				out = append(out, filepath.ToSlash(filepath.Join(dir, e.Name())))
			}
		}
	}
	if fileExists(filepath.Join(root, "defense/hanzo-defense.sty")) {
		out = append(out, "defense/hanzo-defense.sty")
	}
	sort.Strings(out)
	return out
}

func deriveSlug(texRel string) string {
	base := strings.TrimSuffix(filepath.Base(texRel), ".tex")
	if base == "main" {
		base = filepath.Base(filepath.Dir(texRel))
	}
	base = strings.TrimSuffix(base, "_whitepaper")
	return base
}

func extractTitle(raw, fallbackSlug string) string {
	for _, re := range []*regexp.Regexp{reTitleCmd, reDocTitleCmd, rePdfTitle} {
		if m := re.FindStringSubmatch(raw); len(m) > 1 {
			t := cleanLatex(m[1])
			if t != "" {
				return t
			}
		}
	}
	return strings.ReplaceAll(fallbackSlug, "-", " ")
}

func extractAuthors(raw string) []string {
	if m := rePdfAuthor.FindStringSubmatch(raw); len(m) > 1 {
		if parsed := splitAuthors(cleanLatex(m[1])); len(parsed) > 0 {
			return parsed
		}
	}
	for _, re := range []*regexp.Regexp{reAuthorCmd, reDocAuthorCmd} {
		if m := re.FindStringSubmatch(raw); len(m) > 1 {
			s := reThanks.ReplaceAllString(m[1], "")
			// Keep only first line before affiliation breaks when multi-line.
			if idx := strings.Index(s, `\\`); idx > 0 {
				first := cleanLatex(s[:idx])
				if first != "" {
					if parsed := splitAuthors(first); len(parsed) > 0 {
						return parsed
					}
				}
			}
			if parsed := splitAuthors(cleanLatex(s)); len(parsed) > 0 {
				return parsed
			}
		}
	}
	return []string{"Hanzo AI Research"}
}

func splitAuthors(s string) []string {
	s = strings.ReplaceAll(s, " and ", ", ")
	s = strings.ReplaceAll(s, " & ", ", ")
	s = strings.ReplaceAll(s, " — ", ", ")
	s = strings.ReplaceAll(s, " --- ", ", ")
	s = strings.ReplaceAll(s, " · ", ", ")
	parts := strings.Split(s, ",")
	var out []string
	seen := map[string]bool{}
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p == "" || strings.Contains(p, "@") || strings.Contains(p, "http") {
			continue
		}
		lower := strings.ToLower(p)
		if strings.HasPrefix(lower, "san francisco") || strings.HasPrefix(lower, "inc.") || lower == "ca" || lower == "hanzo ai, inc." {
			continue
		}
		if !seen[p] {
			seen[p] = true
			out = append(out, p)
		}
	}
	return out
}

func extractAbstract(fullText string) string {
	if m := reAbstractEnv.FindStringSubmatch(fullText); len(m) > 1 {
		return cleanLatex(m[1])
	}
	if m := reAbstractInline.FindStringSubmatch(fullText); len(m) > 1 {
		return cleanLatex(m[1])
	}
	return ""
}

func cleanLatex(s string) string {
	s = reThanks.ReplaceAllString(s, "")
	s = strings.ReplaceAll(s, `\\`, " ")
	s = strings.ReplaceAll(s, `\quad`, ", ")
	s = strings.ReplaceAll(s, `\qquad`, ", ")
	s = strings.ReplaceAll(s, `\and`, ", ")
	s = strings.ReplaceAll(s, `---`, " — ")
	s = strings.ReplaceAll(s, `--`, "–")
	s = strings.ReplaceAll(s, `~`, " ")
	s = strings.ReplaceAll(s, `\,`, " ")
	s = strings.ReplaceAll(s, `\&`, "&")
	s = strings.ReplaceAll(s, `\_`, "_")
	s = strings.ReplaceAll(s, `\%`, "%")
	s = strings.ReplaceAll(s, `\$`, "$")
	s = strings.ReplaceAll(s, `\#`, "#")
	for i := 0; i < 4; i++ {
		s = reTexCmd2Arg.ReplaceAllString(s, "$1")
		s = reTexCmdArg.ReplaceAllString(s, "$1")
	}
	s = reTexCmdBare.ReplaceAllString(s, " ")
	s = strings.ReplaceAll(s, "{", "")
	s = strings.ReplaceAll(s, "}", "")
	s = strings.ReplaceAll(s, "$", "")
	s = reWhitespace.ReplaceAllString(s, " ")
	return strings.TrimSpace(s)
}

func normalizeDisplayCopy(s string) string {
	replacer := strings.NewReplacer(
		"Zen3-Omni", "Zen Omni",
		"Zen 3 Omni", "Zen Omni",
		"Zen3-Guard", "Zen Guard",
		"Zen 3 Guard", "Zen Guard",
		"Zen3-VL", "Zen VL",
		"Zen 3 VL", "Zen VL",
		"Zen3-Embedding", "Zen Embedding",
	)
	return replacer.Replace(s)
}

func excerptText(s string, maxLen int) string {
	s = strings.TrimSpace(reWhitespace.ReplaceAllString(s, " "))
	if len(s) <= maxLen {
		return s
	}
	cut := s[:maxLen]
	if idx := strings.LastIndex(cut, " "); idx > maxLen/2 {
		cut = cut[:idx]
	}
	return strings.TrimRight(cut, ",;:- ") + "..."
}

func findReviewPDF(root, texRel, reviewPairRel, slug string, siteMeta SitePaper, hasSite bool) *string {
	candidates := []string{}
	if reviewPairRel != "" {
		candidates = append(candidates, strings.TrimSuffix(reviewPairRel, ".tex")+".pdf")
	}
	if hasSite && siteMeta.PDFUrl != "" {
		u := strings.TrimPrefix(siteMeta.PDFUrl, "https://papers.hanzo.ai/")
		u = strings.TrimPrefix(u, "/")
		candidates = append(candidates, "site/public/"+u)
	}
	candidates = append(candidates,
		strings.TrimSuffix(texRel, ".tex")+".pdf",
		"site/public/pdfs/"+slug+".pdf",
		"site/public/zen/"+slug+".pdf",
	)
	for _, c := range candidates {
		if fileExists(filepath.Join(root, c)) {
			res := filepath.ToSlash(c)
			return &res
		}
	}
	return nil
}

func findBibtex(root, texRel, raw string) *string {
	dir := filepath.Dir(texRel)
	if m := reBibFile.FindStringSubmatch(raw); len(m) > 2 {
		ref := m[1]
		if ref == "" {
			ref = m[2]
		}
		for _, part := range strings.Split(ref, ",") {
			part = strings.TrimSpace(part)
			if part == "" {
				continue
			}
			if !strings.HasSuffix(part, ".bib") {
				part += ".bib"
			}
			cand := filepath.ToSlash(filepath.Clean(filepath.Join(dir, part)))
			if fileExists(filepath.Join(root, cand)) {
				return &cand
			}
		}
	}
	cand := filepath.ToSlash(filepath.Clean(filepath.Join(dir, "references.bib")))
	if fileExists(filepath.Join(root, cand)) {
		return &cand
	}
	return nil
}

func extractHips(fullText string, siteMeta SitePaper, hasSite bool) []string {
	seen := map[string]bool{}
	if hasSite {
		for _, h := range siteMeta.Hips {
			if reHipRef.MatchString(h) {
				seen[h] = true
			}
		}
	}
	for _, h := range reHipRef.FindAllString(fullText, -1) {
		seen[h] = true
	}
	out := make([]string, 0, len(seen))
	for h := range seen {
		out = append(out, h)
	}
	sort.Strings(out)
	return out
}

// Canonical /v1/zoo/models/{id} slugs.
var knownZooModels = []struct {
	slug    string
	pattern *regexp.Regexp
}{
	{"zen8", regexp.MustCompile(`(?i)\bzen[\s~-]*8\b`)},
	{"zen7", regexp.MustCompile(`(?i)\bzen[\s~-]*7(\.0)?\b|zen7-35b-a3b`)},
	{"zen7-coder", regexp.MustCompile(`(?i)\bzen7-coder\b|zen\s*7(\.0)?\s+coder`)},
	{"zen7-cyber", regexp.MustCompile(`(?i)\bzen7-cyber\b|zen\s*7(\.0)?\s+cyber`)},
	{"zen7-mini", regexp.MustCompile(`(?i)\bzen7-mini\b|zen\s*7(\.0)?\s+mini`)},
	{"zen6", regexp.MustCompile(`(?i)\bzen[\s~-]*6\b`)},
	{"zen6-nano", regexp.MustCompile(`(?i)\bzen[\s~-]*6[\s~-]*nano\b`)},
	{"zen6-coder", regexp.MustCompile(`(?i)\bzen[\s~-]*6[\s~-]*coder\b`)},
	{"zen6-cyber", regexp.MustCompile(`(?i)\bzen[\s~-]*6[\s~-]*cyber\b`)},
	{"zen5", regexp.MustCompile(`(?i)\bzen[\s~-]*5\b`)},
	{"zen4", regexp.MustCompile(`(?i)\bzen[\s~-]*4\b`)},
	{"zen4-coder", regexp.MustCompile(`(?i)\bzen4-coder\b`)},
	{"zen4-mini", regexp.MustCompile(`(?i)\bzen4-mini\b`)},
	{"zen4-pro", regexp.MustCompile(`(?i)\bzen4-pro\b`)},
	{"zen4-ultra", regexp.MustCompile(`(?i)\bzen4-ultra\b`)},
	{"zen3", regexp.MustCompile(`(?i)\bzen[\s~-]*3\b`)},
	{"zen3-nano", regexp.MustCompile(`(?i)\bzen[\s~-]*3[\s~-]*nano\b`)},
	{"zen2", regexp.MustCompile(`(?i)\bzen[\s~-]*2\b`)},
	{"zen1", regexp.MustCompile(`(?i)\bzen[\s~-]*1\b`)},
	{"zen-omni", regexp.MustCompile(`(?i)\bzen[\s~-]*3?[\s~-]*omni\b`)},
	{"zen-guard", regexp.MustCompile(`(?i)\bzen[\s~-]*3?[\s~-]*guard\b`)},
	{"zen-vl", regexp.MustCompile(`(?i)\bzen[\s~-]*3?[\s~-]*vl\b`)},
	{"zen-embedding", regexp.MustCompile(`(?i)\bzen[\s~-]*3?[\s~-]*embedding\b`)},
	{"zen-reranker", regexp.MustCompile(`(?i)\bzen-reranker\b`)},
	{"zen-asr", regexp.MustCompile(`(?i)\bzen[\s~-]*asr\b`)},
	{"zen-tts", regexp.MustCompile(`(?i)\bzen[\s~-]*tts\b`)},
	{"zen-image", regexp.MustCompile(`(?i)\bzen[\s~-]*image\b`)},
	{"zen-video", regexp.MustCompile(`(?i)\bzen[\s~-]*video\b`)},
	{"zen-director", regexp.MustCompile(`(?i)\bzen[\s~-]*director\b`)},
	{"zen-musician", regexp.MustCompile(`(?i)\bzen[\s~-]*musician\b`)},
	{"zen-foley", regexp.MustCompile(`(?i)\bzen[\s~-]*foley\b`)},
	{"zen-3d", regexp.MustCompile(`(?i)\bzen[\s~-]*3d\b`)},
	{"zen-world", regexp.MustCompile(`(?i)\bzen[\s~-]*world\b`)},
	{"zen-coder", regexp.MustCompile(`(?i)\bzen-coder\b`)},
	{"zen-agent", regexp.MustCompile(`(?i)\bzen-agent\b`)},
	{"zen-medical", regexp.MustCompile(`(?i)\bzen-medical\b`)},
	{"zen-legal", regexp.MustCompile(`(?i)\bzen-legal\b`)},
	{"kai-1", regexp.MustCompile(`(?i)\bkai[\s~-]*1(\.\d+)?\b|hanzoai/kai`)},
	{"jin-2", regexp.MustCompile(`(?i)\bjin[\s~-]*2\b|\bhanzo[\s~-]*jin\b`)},
	{"enso-2", regexp.MustCompile(`(?i)\benso[\s~-]*[12]\b`)},
	{"satori-1", regexp.MustCompile(`(?i)\bsatori[\s~-]*1\b`)},
	{"nio-1", regexp.MustCompile(`(?i)\bnio[\s~-]*1\b`)},
	{"sekai-1", regexp.MustCompile(`(?i)\bsekai\b`)},
	{"mugen-1", regexp.MustCompile(`(?i)\bmugen\b`)},
}

func extractZooModels(slug, texRel, fullText string) []string {
	// Match against slug + first 6KB (title/abstract/intro) to avoid incidental passing mentions in bibliography.
	head := fullText
	if len(head) > 6000 {
		head = head[:6000]
	}
	haystack := slug + " " + texRel + " " + head
	var out []string
	for _, m := range knownZooModels {
		if m.pattern.MatchString(haystack) {
			out = append(out, m.slug)
		}
	}
	if out == nil {
		return []string{}
	}
	return out
}

func classifyTrack(slug, texRel, title string, siteMeta SitePaper, hasSite bool) string {
	s := strings.ToLower(slug + " " + texRel + " " + title)
	// 1. adaptive_zen8: Zen 8, continual learning, Titans TTT, HMEM, Satori, Nio, Sekai, Mugen, neural editing.
	if strings.Contains(s, "zen8") || strings.Contains(s, "zen-8") ||
		strings.Contains(s, "adaptive-intelligence") || strings.Contains(s, "open-intelligence-network") ||
		strings.Contains(s, "satori") || strings.Contains(s, "nio1") || strings.Contains(s, "nio-") ||
		strings.Contains(s, "sekai") || strings.Contains(s, "mugen") || strings.Contains(s, "hmem") ||
		strings.Contains(s, "continual") || strings.Contains(s, "titans") || strings.Contains(s, "context-memory") ||
		strings.Contains(s, "temporal-assertion") || strings.Contains(s, "locomo") || strings.Contains(s, "aso") ||
		strings.Contains(s, "dso") || strings.Contains(s, "neural-moe") {
		return "adaptive_zen8"
	}
	// 2. safety: security, PQ crypto, defense, proofs, attestation, credential isolation, guard, safety, alignment.
	if strings.HasPrefix(texRel, "defense/") || strings.HasPrefix(texRel, "proofs/") ||
		strings.Contains(s, "safety") || strings.Contains(s, "guard") || strings.Contains(s, "alignment") ||
		strings.Contains(s, "attestation") || strings.Contains(s, "credential-isolation") ||
		strings.Contains(s, "security") || strings.Contains(s, "encryption") || strings.Contains(s, "fhe") ||
		strings.Contains(s, "threshold-signing") || strings.Contains(s, "pq-crypto") ||
		strings.Contains(s, "pq-native") || strings.Contains(s, "sovereign-zt") || strings.Contains(s, "soundness") ||
		strings.Contains(s, "hallucination") || strings.Contains(s, "adversarial") ||
		(hasSite && (siteMeta.Pillar == "transport-security" || siteMeta.Pillar == "hardware-tee")) {
		return "safety"
	}
	// 3. weight_only: Zen 1-7 foundation/specialist/QAT models, Kai, Jin, Enso.
	if strings.HasPrefix(texRel, "zen/") || strings.HasPrefix(slug, "zen") ||
		strings.Contains(s, "kai") || strings.Contains(s, "jin") || strings.Contains(s, "enso") ||
		strings.Contains(s, "ternary-qat") || strings.Contains(s, "quantization") ||
		strings.Contains(s, "distillation") || strings.Contains(s, "finetuning") ||
		(hasSite && siteMeta.Pillar == "foundation-models") {
		return "weight_only"
	}
	// 4. systems: cloud, microVM, runtime, benchmarks, consensus, networking, storage, serving, gateway, tokenomics.
	if strings.Contains(s, "cloud") || strings.Contains(s, "vm") || strings.Contains(s, "microvm") ||
		strings.Contains(s, "engine") || strings.Contains(s, "runtime") || strings.Contains(s, "bench") ||
		strings.Contains(s, "perf") || strings.Contains(s, "zap") || strings.Contains(s, "quasar") ||
		strings.Contains(s, "consensus") || strings.Contains(s, "ingress") || strings.Contains(s, "router") ||
		strings.Contains(s, "gateway") || strings.Contains(s, "storage") || strings.Contains(s, "sql") ||
		strings.Contains(s, "pubsub") || strings.Contains(s, "stream") || strings.Contains(s, "hotpath") ||
		strings.Contains(s, "oracle") || strings.Contains(s, "vertical-composition") ||
		strings.Contains(s, "observability") || strings.Contains(s, "o11y") || strings.Contains(s, "tokenomics") ||
		strings.Contains(s, "clearing") || strings.Contains(s, "settlement") || strings.Contains(s, "coinage") ||
		strings.Contains(s, "ledger") || strings.Contains(s, "dex") || strings.Contains(s, "hmm") ||
		(hasSite && (siteMeta.Pillar == "inference-runtime" || siteMeta.Pillar == "consensus-protocols" || siteMeta.Pillar == "cloud-systems")) {
		return "systems"
	}
	return "architecture"
}

func classifyArxivCategory(slug, texRel, title string, siteMeta SitePaper, hasSite bool) string {
	s := strings.ToLower(slug + " " + texRel + " " + title)
	switch {
	case strings.Contains(s, "pq-") || strings.Contains(s, "post-quantum") || strings.Contains(s, "crypto") ||
		strings.Contains(s, "fhe") || strings.Contains(s, "threshold-signing") || strings.Contains(s, "attestation") ||
		strings.Contains(s, "credential-isolation") || strings.Contains(s, "security") || strings.Contains(s, "cyber") ||
		strings.Contains(s, "encryption") || strings.Contains(s, "sovereign-zt") || strings.Contains(s, "guard") ||
		strings.Contains(s, "countermeasures") || strings.Contains(s, "compliance") || strings.Contains(s, "qkd"):
		return "cs.CR"
	case strings.HasPrefix(texRel, "proofs/") || strings.Contains(s, "formal-verification") || strings.Contains(s, "soundness"):
		return "cs.LO"
	case strings.Contains(s, "quasar") || strings.Contains(s, "consensus") || strings.Contains(s, "blockchain") ||
		strings.Contains(s, "ai-chain") || strings.Contains(s, "aci") || strings.Contains(s, "proof-of-ai") ||
		strings.Contains(s, "zap") || strings.Contains(s, "distributed") || strings.Contains(s, "cloud") ||
		strings.Contains(s, "vertical-composition") || strings.Contains(s, "ingress") || strings.Contains(s, "pubsub") ||
		strings.Contains(s, "microvm") || strings.Contains(s, "vm-") || strings.Contains(s, "base-runtime"):
		return "cs.DC"
	case strings.Contains(s, "tokenomics") || strings.Contains(s, "hmm") || strings.Contains(s, "mechanism") ||
		strings.Contains(s, "clearing") || strings.Contains(s, "settlement") || strings.Contains(s, "coinage") ||
		strings.Contains(s, "surplus") || strings.Contains(s, "dex") || strings.Contains(s, "economics") ||
		strings.Contains(s, "commerce") || strings.Contains(s, "payments") || strings.Contains(s, "ledger") ||
		strings.Contains(s, "checkout") || strings.Contains(s, "custody"):
		return "cs.GT"
	case strings.Contains(s, "vision") || strings.Contains(s, "vl") || strings.Contains(s, "image") ||
		strings.Contains(s, "artist") || strings.Contains(s, "video") || strings.Contains(s, "director") ||
		strings.Contains(s, "3d") || strings.Contains(s, "designer"):
		return "cs.CV"
	case strings.Contains(s, "audio") || strings.Contains(s, "tts") || strings.Contains(s, "asr") ||
		strings.Contains(s, "dub") || strings.Contains(s, "musician") || strings.Contains(s, "foley") ||
		strings.Contains(s, "voice") || strings.Contains(s, "scribe"):
		return "cs.SD"
	case strings.Contains(s, "search") || strings.Contains(s, "embedding") || strings.Contains(s, "reranker") ||
		strings.Contains(s, "retrieval") || strings.Contains(s, "rag"):
		return "cs.IR"
	case strings.Contains(s, "coder") || strings.Contains(s, "coding") || strings.Contains(s, "code-") ||
		strings.Contains(s, "mcp") || strings.Contains(s, "sdk"):
		return "cs.SE"
	case strings.Contains(s, "bench") || strings.Contains(s, "perf") || strings.Contains(s, "hotpath") ||
		strings.Contains(s, "engine") || strings.Contains(s, "gpu") || strings.Contains(s, "candle") ||
		strings.Contains(s, "oracle") || strings.Contains(s, "kernel"):
		return "cs.PF"
	case strings.Contains(s, "multilingual") || strings.Contains(s, "translator") || strings.Contains(s, "legal"):
		return "cs.CL"
	case strings.Contains(s, "agent") || strings.Contains(s, "kai") || strings.Contains(s, "enso") ||
		strings.Contains(s, "satori") || strings.Contains(s, "sekai") || strings.Contains(s, "hmem") ||
		strings.Contains(s, "memory") || strings.Contains(s, "reasoning") || strings.Contains(s, "planning") ||
		strings.Contains(s, "world") || strings.Contains(s, "cognitive"):
		return "cs.AI"
	case strings.HasPrefix(texRel, "zen/") || strings.HasPrefix(slug, "zen") ||
		strings.Contains(s, "qat") || strings.Contains(s, "quantization") || strings.Contains(s, "grpo") ||
		strings.Contains(s, "training") || strings.Contains(s, "moe") || strings.Contains(s, "jin") ||
		strings.Contains(s, "nio") || strings.Contains(s, "mugen"):
		return "cs.LG"
	}
	if hasSite {
		switch siteMeta.Pillar {
		case "transport-security", "hardware-tee":
			return "cs.CR"
		case "consensus-protocols", "cloud-systems":
			return "cs.DC"
		case "economics-markets":
			return "cs.GT"
		case "inference-runtime":
			return "cs.PF"
		case "cognitive-memory":
			return "cs.AI"
		case "foundation-models":
			return "cs.LG"
		}
	}
	return "cs.AI"
}

func fileExists(p string) bool {
	st, err := os.Stat(p)
	return err == nil && !st.IsDir()
}

var _ = errors.New
