# Notes for an AI assistant working in this repository

This is the website "From the Gallows to the Dissection Table" (static HTML, CSS and vanilla JavaScript, no
build step in the browser). It is public. Its subject is the bodies of people executed by Virginia that were
sent to medical schools for dissection. Write about them plainly and with respect.

## The one rule

The site's data files in `data/` are generated. Never edit them by hand. The source is a private Google
Sheet, the **comprehensive master**:

    COMPREHENSIVE MASTER - Virginia executions and the State Anatomical Board, 1880-1962 (drives the website)


## "Update the site from the master"

1. Export the comprehensive master as .xlsx (Google Drive connector: download the file with the export type
   `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, saved to a file). Keep the workbook
   outside the repository. Never commit it: it holds the full text of articles published after 1928.
2. `python3 tools/build_data.py /path/to/workbook.xlsx`
3. Read the report it prints (also saved as `data/build-report.txt`). Tell the user what changed in the
   numbers and list everything under "To look at". Fix what can be fixed in the sheet, not in `data/`.
   If the build made up an ID, write it into the sheet's ID column.
4. If the report lists clippings that are in Drive but not in `clips/`, and the user wants them on the site,
   copy the PNGs into `clips/` under the name the report gives, and build again.
5. Check the page: `node --check js/app.js js/map.js`, then open `index.html` in a headless browser at a
   phone width (390px) and a desktop width. There should be no console errors, no sideways scrolling, and
   no "NaN" or "undefined" in the text.
6. Reread the sentences around numbers that moved (they are `<span data-stat="...">` in `index.html`). The
   numbers update themselves; the sentences do not.
7. Commit `data/`, `clips/` and any page changes, on `pardon-revision` only. Push to `main` only when Kevin approves that version. GitHub Pages serves the `main` branch at
   https://kevinhegg.github.io/gallows-to-dissection/

## Do not

* Do not change Kevin Hegg's earlier sheets (his research sheet and the first MASTER). New information goes
  in the comprehensive master only.
* Do not delete or trash files in his Drive.
* Do not put a person's fate on the site without a source in the sheet. "Unknown" is an honest value.
* Do not show a summary, a search result or a clipping title as a transcription. Such rows carry a value in
  the **Reading** column and their words go under **Finder's summary** (see README, "Articles that are
  listed but not read"). Muse's page captures are screenshots of a viewer, not clippings: do not copy them
  into `clips/`.
* Kevin approved retaining existing transcriptions through 1962 on December 23, 2026.
  Accusers may be named throughout. Keep private links and review ratings off the site.
* Kevin decided on December 24, 2026 that parents and other kin named in public records belong on the site. Name
  them, and cite the record. Survivors who may still be living appear with the relationship shown, the name
  replaced by its permanent opaque `KIN-####` identifier and a note to email Kevin with that reference. The private master `Withheld reference ID` column supplies identifiers; unconfirmed candidate references are maintained separately in the restricted lookup. Never derive identifiers from names, reuse identifiers or publish the lookup sheet or its URL. Their names, and the citation of any obituary that lists them, stay in the private master (`Family research`, and `Family relationships` with "Show name on the site" set to Withhold) and must never
  enter this public repository, including code, data, tests and commit messages.
  For the July 1, 2027 reference date, classify a descendant born after July 1, 1927 with no documented death as potentially living. Withhold names and identifying citations when dates are unknown or ambiguous. Reaching 100 is not proof of death; retain withholding when there is other reason to believe the person may be living. Never present a possible match as a relationship.
  `data/kin.js` is built from `Family relationships`. The build stops if a withheld name appears in a visible name or note, or an identifier is missing or duplicated. It also stops if an article about that
  person prints the name. Black the name out in the clipping and write [name withheld] in the transcription (A0779 is the example).
* Do not remove the `noindex` and `no-referrer` tags from `index.html` unless Kevin asks.

## Where things are

`casefiles.html` (with `css/cases.css` and `js/cases.js`) is the case-file reader; its text is written by hand
in `js/cases.js` and every quotation in it must be copied from the page image (README, "Case files").

`README.md` describes the tabs of the master, what the build accepts in new rows, the page's placeholders
(`data-stat`, `data-cert`, `data-proof`, `data-articles`) and the open questions in the data.
