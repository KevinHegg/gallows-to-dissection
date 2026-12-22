# Website evidence and data audit — December 22, 2026

## Coverage and provenance

The published register contains 477 execution records (1865–1962), including 361 retained original rows and 116 additions from AI-assisted research. The 1880–1948 comparison contains 396 executions. Classified disposition rows across the full register rose from 302 to 365: 75 newly classified, offset by 12 now unresolved. These are classification counts, not proof of dissection. The register's 111 rape-related flags are working offense classifications rather than verified rape convictions.

Hegg's original research, including the original newspaper index, death records and anatomical board register, is preserved. Claude, Muse and ChatGPT contributed source discovery, clipping, transcription, reconciliation, site construction and visualizations. Some newspaper items credit multiple contributors; their counts are not additive. The original datasets remain preserved; the public research register is a derived snapshot, not a replacement for the master.

## Repository file audit

- 1,134 newspaper entries; 978 have a primary clipping path, including unverified lead captures. The Evidence section counts 782 distinct eligible newspaper groups, excluding leads (not a count of files).
- 249 death-record entries; every listed primary scan and second page is present. The public image tree contains 272 death-record files, including detail crops.
- 86 person-level court matches, representing 66 distinct decisions/orders; some matches are provisional. Five CourtListener canonical URLs were confirmed against API metadata. The service rate-limited the review; the remaining recorded cluster links have not been revalidated. The court CSV identifies the URLs checked in this pass. A catalog URL is not a digitized trial record.
- All 1,130 newspaper file references in the active data resolve to paths in the repository tree. The new searchable source-file inventory enumerates 1,520 image/PDF files: 1,211 newspaper files, 272 death-record files, 15 case illustrations, 18 exhibit images/documents, and 4 research images. Of these, 43 are earlier or alternate newspaper captures and 38 newspaper files have no active article association. They are available as supplementary captures, not attributed as verified evidence.
- The private archive inventory contains 679 newspaper PNGs and 253 death-record files. Of newspaper images, 605 match public filenames exactly; 40 other names have a possible corresponding published issue locator, not a byte-for-byte match. 34 have no exact filename or locator match, including 3 later kinship/context items outside 1865–1962. The other 31 require visual reconciliation before public linkage. They remain retained in the private archive. The 253 death-record files are not asserted to be identical to the 272 public scans and derivatives.

## Data and presentation

The research register is a 477-row, 24-column CSV with public case URLs, recorded offense labels, disposition, provenance, source counts/URLs, and evidence cautions. It omits full newspaper transcriptions and private Drive/Ancestry links. The full data exports remain available. The full-period decade visualization supplements, rather than replaces, the 1880–1948 Board-era comparison. The nine case-specific legal review corrections are synchronized between the CSV and interactive register and preserved in `tools/legal-review.json` for future builds.

`tools/export_research.py` regenerates the scholar-facing exports from the public data and repository assets after `tools/build_data.py` and `tools/audit_evidence.cjs`. The row-level evidence audit passes, with six disposition classifications flagged for review. Data consistency and asset-path checks passed. Bibliographic and visual source verification remains ongoing; the existence of a file path does not verify its transcription, legal meaning, or match to a person.
