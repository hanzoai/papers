PAPER = vertical-composition

.PHONY: all clean

all: $(PAPER).pdf

$(PAPER).pdf: $(PAPER).tex references.bib ../shared/hanzocover.sty
	@if command -v tectonic >/dev/null 2>&1; then \
		tectonic -X compile $(PAPER).tex; \
	elif command -v latexmk >/dev/null 2>&1; then \
		latexmk -pdf -halt-on-error -bibtex -interaction=nonstopmode $(PAPER).tex; \
	else \
		pdflatex -interaction=nonstopmode $(PAPER).tex && \
		bibtex $(PAPER) && \
		pdflatex -interaction=nonstopmode $(PAPER).tex && \
		pdflatex -interaction=nonstopmode $(PAPER).tex; \
	fi

clean:
	rm -f *.aux *.bbl *.blg *.fdb_latexmk *.fls *.log *.out *.toc
