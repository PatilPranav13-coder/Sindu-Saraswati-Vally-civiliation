# Data policy and provenance

Canonical legacy datasets: data.js and encyclopedia-data.js. The new pure adapter produces data/archive.json (schema version 1.0.0); use npm run export:data to regenerate it. Do not hand-edit the generated JSON. The existing site and object routes are preserved. IDs identify portal records, not official excavation accession numbers.

Source IDs in the legacy bibliography are resolved against existing HTTPS URLs. Source titles, names, dates and identifiers are not normalized into invented metadata. Encyclopedia records keep their direct source lists, photo credits, and evidence statuses. Blank dates and unknown metadata remain blank/null or explicitly unknown. Source-level association is not the same as claim-level page/figure verification.

The validator checks required fields, source references, duplicates, coordinate ranges, image credit fields, museum identifiers and URL safety. This is structural validation, not a guarantee that a historical claim is true or a remote link works. The checked-in schema describes the exported JSON shape; the project-specific validator enforces additional cross-record rules.

Photo credit and license fields must remain attached to the original file. External museum images are loaded only when the API identifies them as public domain and supplies an HTTPS URL. Rights and external URL availability require independent review. Do not invent images or their licensing.

The original paper is preserved as Markdown and PDF. A preferred editorial heading in the portal does not change the original manuscript citation.
