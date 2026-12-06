# Sindhu–Saraswati Valley Civilization of Bharat

An evidence-led digital museum, archaeological atlas, research laboratory and library. The portal uses Sindhu–Saraswati Valley Civilization as its editorial identity; original scholarly terms, titles, URLs and geographic names remain unchanged.

## Run locally

No backend or package installation is required. Serve the repository root over HTTP, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. A local HTTP server is needed for the paper reader and some downloads. The remote corpus, museum images and Wikimedia images require internet access. GitHub Pages can serve the repository root as a static site; this commit does not enable or verify Pages.

## Architecture

- `index.html`, `src/styles.css`: semantic shell and liquid-glass theme.
- `src/core.js`: shared state, navigation, safe HTML and source-link helpers.
- `src/archive.js`: site, map, artifact, gallery and monument views.
- `src/architecture.js`: schematic models and conceptual house studio.
- `src/research-ui.js`: script, research paper, bibliography and computational interfaces.
- `src/learning.js`: educational modules, comparisons and project policy.
- `src/data-model.js`, `src/search-ui.js`: validated data, search and routing helpers.
- `app.js`: route initialization and event dispatch.
- `data.js`, `encyclopedia-data.js`: existing canonical records; `data/archive.json`: generated structured export with stable record identifiers and linked source IDs.
- `corpus.js`: pinned derivative inscription-corpus analytics.
- `research-paper.md`, `research-paper.pdf`: unchanged original research manuscript.
- `tests/phase1.test.cjs`: regression tests; `docs/`: research policy and audit.

The browser files are deliberately ordered classic scripts to preserve current shared state and routes while splitting the monolith; an ES-module conversion and full database migration remain future work.

## Validation and development

Requires Node.js 20+ for tests, no npm dependencies.

```sh
npm test
npm run export:data
npm test
```

Regenerate `data/archive.json` whenever canonical records change. The normalized archive is also available through the site's Research Tools export. The schema describes v1 shape; the custom validator checks cross-record references and field integrity.

## Research integrity

The script is undeciphered; pattern statistics are not translations. The paper is a research manuscript, not peer-reviewed. Dates, site coordinates, photograph rights and interpretations require source review. 3D scenes and the house design tool are schematic and rule-based, not measured reconstructions or a trained AI.

See [methodology](docs/methodology.md), [data policy](docs/data-policy.md), [contributing](CONTRIBUTING.md), and [Phase 1 audit](docs/phase-1-audit.md).

## Licensing

No blanket license is asserted for third-party text, photographs, museum data or corpora. Follow the individual source and image licenses. The pinned external corpus is attributed in the research module. Project-wide code licensing remains to be selected by the repository owner.
