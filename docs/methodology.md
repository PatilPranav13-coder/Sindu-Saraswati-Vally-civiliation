# Research methodology

The portal presents evidence, interpretations, calculations and testable hypotheses separately. Use primary excavation reports, museum collection records and peer-reviewed research where available. Unknown dates, dimensions, excavation context and authorship are not guessed.

## Naming

The editorial name is **Sindhu–Saraswati Valley Civilization of Bharat**. The standard scholarly labels Indus Valley Civilization and Harappan Civilization are retained in original source titles, catalogue names, quotations and the preserved manuscript. River names and modern geographic locations are not renamed. Identification of the Ghaggar-Hakra with the textual Sarasvati and the ancient river's hydrology remain debated.

## Inscription statistics

Corpus source: https://github.com/sheoran1/indus_valley_script_corpus/blob/30308260d8da50151a79185c9e98404db9da331a/inscriptions.csv
Pinned Git blob: 8a8bc202fd2c7c9cf524c30a930e575dc640be49.

The source is a derivative of ICIT/Mahadevan/Lipi cataloguing, not an independently audited photographic corpus. The source repository declares an MIT license for its software; rights in upstream data and images must be checked separately. The portal fetches CSV directly or accepts a local import, ignores translation fields, preserves line divisions and stored orientation, and excludes 000/999 from known-sign counts without joining across unknown tokens.

The existing conditional permutation test selects lines containing the target sign(s), holds unknown positions fixed, shuffles the remaining known signs within each line, and computes the one-sided Monte Carlo probability (exceedances + 1)/(iterations + 1). Results are exploratory and not adjusted for multiple tests. The 2,000-iteration cap remains; alternative null models, larger asynchronous research runs, allograph sensitivity, held-out evaluation and stratification belong to Phase 3. No claims of decipherment are warranted.

## Archaeological interpretation

A site coordinate is approximate. The atlas is schematic; ancient routes and palaeochannels are uncertain. Models are original teaching geometry, not excavated scans. The house studio is a conceptual procedural design generator, not a building plan. Evidence status labels describe the type of statement and do not establish independent peer review.

## Research assessments and citations

The Evidence Lab links each assessment to specific records in the claim ledger. Each claim records what was checked, where it appears in the source, and what limits its application. An abstract check supports a statement about what the authors reported. Assessing the analysis itself requires the relevant methods, data, and context. Archaeological observations, statistical results, and interpretations retain separate labels.

The original manuscript is available alongside these assessments. Consult the ledger for the updated source checks. Edit the canonical claim records in `data/evidence-ledger.json` and run `npm run export:data` to update the browser copy.


## Research method for house interiors

The house viewer groups selected rooms and architectural features by site, excavation area, and report identifier. The 3D outlines are roofless interpretations redrawn from published plans or descriptions. Some entries cover the better-preserved part of a house or a proposed household within a larger complex. Coordinates, wall heights, and fixture shapes in the viewer are schematic. Each house lists its plans and each room lists pages or figures for the evidence shown.

A documented installation represents a fixed feature or a vessel found in place. A simplified mesh represents its presence and form. The room label and discussion distinguish the excavator’s proposed use from the surviving evidence. Movable finds whose precise location or form was reconstructed are marked as illustrative. Some illustrative objects explain a possible activity using a type of object documented elsewhere. The object labels identify those cases. The viewer leaves rooms without enough evidence unfurnished and avoids combining installations from conflicting occupation phases.

The first release covers 21 houses or domestic contexts and 76 room, court, or feature records from four sites. The source list includes both report text and plate volumes where applicable. The original reports can be consulted from the house viewer and the Publications page.

- **Farmana.** Shinde, Osada, Uesugi and Kumar, *A Report on Excavations at Farmana 2007–08*, chapter VI. [Excavation report](https://www.academia.edu/695516/A_Report_on_Excavations_at_Farmana_2007_08)
- **Harappa.** Vats, *Excavations at Harappa* (1940), volume I, pp. 61–65 and 131–132, and volume II, plates XV and XXVI. Meadow and Kenoyer, *Excavations at Harappa 1994–1995* (1997), pp. 148–153, figs. 5–7. [Vats text](https://archive.org/details/in.ernet.dli.2015.210462) · [Vats plates](https://archive.org/details/excavationsatharappamadhosarupvatsvol2_685_n/page/n41/mode/1up) · [Meadow and Kenoyer](https://www.harappa.com/sites/default/files/pdf/Kenoyer1997_Excavations%20at%20Harappa%201994-1995%20New%20Perspective.pdf)
- **Mohenjo-daro.** Marshall (ed.), *Mohenjo-daro and the Indus Civilization* (1931), volume I, pp. 179–181 and 216–219, and volume III, plates XXXIX and LIII. [Report text](https://archive.org/details/in.ernet.dli.2015.722) · [Plates](https://archive.org/details/in.gov.ignca.48270)
- **Chanhu-daro.** Mackay, *Chanhu-daro Excavations 1935–36* (1943), pp. 47 and 59–61, plates II, IV, XX and XXII. [Excavation report](https://archive.org/details/in.ernet.dli.2015.105167)

## Research intelligence

The Research intelligence page searches published portal claims, encyclopedia sections, and site records. Each excerpt carries its evidence type. Claims can have a passage-level locator and a qualification. The site and encyclopedia sources apply to the record as a whole. Excerpts are ranked for relevance, so their order does not measure the strength of the evidence.

Keyword search weights rarer words and title matches. The optional neural search uses the pretrained, quantized all-MiniLM-L6-v2 Transformer to rank excerpts by their similarity to the question. The browser downloads approximately 23 MB of model weights plus the WebAssembly runtime on first use. It computes embeddings in a worker and combines cosine similarity with the keyword score. The portal does not train the model or infer sign meanings from it. [Model card](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)

With a local language model configured, signed-in readers can request a draft from the displayed excerpts. The server resolves the requested passage IDs from its own public catalogue and checks that each returned paragraph cites a supplied excerpt. A citation connects a draft to evidence readers can inspect. It does not verify the truth of the draft or establish that the cited text entails it.
