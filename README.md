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

Open `#updates` for research findings by topic, including charts for Khirsara crops and the 2013–16 Rakhigarhi cemetery. The [review of twelve Indus studies](docs/indus-research-findings.md) compares earlier coverage with the evidence added to the archive. Each study links to the cited publication and its supporting claims.

The script is undeciphered; pattern statistics are not translations. The paper is a research manuscript, not peer-reviewed. Dates, site coordinates, photograph rights and interpretations require source review. 3D scenes and the house design tool are schematic and rule-based, not measured reconstructions or a trained AI.

See [methodology](docs/methodology.md), [data policy](docs/data-policy.md), [contributing](CONTRIBUTING.md), and [Phase 1 audit](docs/phase-1-audit.md).

## Licensing

No blanket license is asserted for third-party text, photographs, museum data or corpora. Follow the individual source and image licenses. The pinned external corpus is attributed in the research module. Project-wide code licensing remains to be selected by the repository owner.

## Research intelligence

Open `#intelligence` for evidence search. Keyword search runs on GitHub Pages and with the optional Python server. Select **Enable neural search** to download and run a pretrained MiniLM Transformer locally in the browser.

Cited drafts require the optional server and a running Ollama instance at `127.0.0.1:11434`. For example, start Ollama on the same machine and run:

```sh
ollama pull qwen2.5:3b
SS_OLLAMA_MODEL=qwen2.5:3b python3 backend/server.py
```

Open the server URL, sign in through the Research workspace, and select **Draft a cited answer** after a search. Only the current question and public archive excerpts go to the configured local model. The portal does not store drafts or send notebook contents. GitHub Pages supports search and has no Python or Ollama service. [Research methodology](docs/methodology.md)

## Visiting the museum

Open the home page for the illustrated introduction, or use **Explore → Field guides** for two guided investigations of water engineering and objects in use. The 3D museum includes 17 teaching models. Try `#museum3d?model=drain` to expose a covered channel, `#museum3d?model=bath` to compare the paved court with its buried foundations, or `#museum3d?model=perforated` to inspect a pierced vessel. The model selector and sliders work with a keyboard. Reduced motion disables automatic rotation and skips the moving cover sequence.

The [model notes](docs/methodology.md#learning-from-a-model) describe which details are illustrative. The [asset register](docs/assets.md) credits the photographs and fonts and identifies generated artwork.

## Photographed artifacts

Choose **Explore → Artifact archive** or open `#artifacts`. Search by object, material, place or accession number. Try `57.99.7`, `toy` or `Priest-King`. Each catalogue page links to its evidence. The [photograph register](docs/finds.md) explains what is included and credits the images.

When adding a find, keep its twelve catalogue fields in `data.js` and supply an `artifactNotes` entry keyed by the Met object ID or the unique object name. Include a description of visible details, the source, and any verified image with its author and licence. Run `npm run export:data` and `npm test` after changing the catalogue.
