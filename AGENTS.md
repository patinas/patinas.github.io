# Working rules for drpackman.xyz

Bilingual static site (data-en/data-da pairs, inner text = data-en), deployed to GitHub Pages from main.

## Testing rules (every change)
1. Real-browser check per change: run tools/screenshot-check.sh on every page you touched and inspect the PNGs (desktop 1440px + mobile 390px) before pushing. Screenshots are the evidence.
2. Branch, then PR for changes where feasible; no force-push, ever.
3. Post-deploy: run tools/smoke-test.sh and paste the result in the report.
4. When fixing a bug, add the failing case to tools/smoke-test.sh or tools/check-links.sh first (regression test), then fix.
5. Before opening a PR: tools/check-links.sh must pass.

## Content rules
- True statements only; claims carry dates and measured numbers.
- data-en and data-da counts must stay equal on every page; inner text identical to data-en.
- Links never inside paired text nodes; the <a> is its own paired node.
- Articles get a markdown mirror (.md) and BlogPosting JSON-LD; update llms.txt and sitemap.xml.
- No spend, no paywall/membership changes on Medium.
