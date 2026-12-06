# Phase 1 repository audit

Baseline: 1fad995b5ec36fbd7e2a4e40ab45e5940500d6a8

## Findings and actions

- The approximately 67 KB UI monolith mixed route dispatch, rendering and research. Split it into ordered feature scripts, extracted CSS, and introduced pure routing/search/data helpers. The root entry point and original hash routes remain.
- Positional record arrays were difficult to inspect. Added a named, versioned JSON projection and schema, plus a deterministic export script. Canonical arrays remain for compatibility; full database migration is deferred.
- Editorial terminology was inconsistent. Standardized the interface on Sindhu–Saraswati Valley Civilization while preserving academic titles, geographic names and the original paper.
- Citation chips now resolve against the curated bibliography and expose the source title. Added structural provenance checks and HTTPS URL validation. Claim-level page/figure review remains incomplete.
- Search now indexes sites, artifacts, encyclopedia, bibliography, topics, infrastructure, media, chronology, object types and hypotheses, with accent/hyphen-tolerant matching.
- Added a skip link, navigation current-page semantics, search announcements, dialog labeling and focus restoration. Reviewed imported corpus keys, remote image URLs and route lookup; used null-prototype counters to prevent prototype-key collisions. A complete security and accessibility audit still requires real-browser tests.
- Empty corpus CSV input and nonfinite permutation arguments now fail explicitly. Existing statistical method, dataset snapshot, limits and results are preserved.
- Added Node regression tests, no third-party dependency installation, and documentation of the data and methodology.

## Structural checks executed during this change

- PASS: all archived records pass structural and reference checks
- PASS: normalized site count preserved
- PASS: normalized encyclopedia count preserved
- PASS: Priest-King search
- PASS: Great Bath search
- PASS: preferred name searchable
- PASS: standard term searchable
- PASS: unknown route falls back
- PASS: object route preserved
- PASS: unsafe links rejected
- PASS: missing source detected
- PASS: empty query returns no results

Record counts: 10 sites, 8 catalogued objects, 29 encyclopedia records, 45 bibliography entries. Structural validation reported 0 errors and 15 warnings; warnings concern missing dates or photographs, not fabricated replacements.

## Known limits and blockers

- Direct Git network access from the execution container was unavailable. The connector-based structural checks above ran against the actual repository data. The complete Node test suite is provided for local/CI execution; a real-browser, mobile and live deployment test has not been completed here.
- External image availability, image license provenance and links were checked for structure, not independently fetched and verified in this phase. Claim-level sourcing is not exhaustive.
- No backend, full GIS, advanced metrology or new data ingestion was introduced. No original research content was rewritten and no new historical claims were fabricated.
- Next milestone after review: Phase 2, structured digital collection with source-linked object comparisons and expanded provenance.
