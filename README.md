# From the Gallows to the Dissection Table

A documentary site about Virginia's State Anatomical Board, which from 1884 to 1948 claimed the bodies
of people the state executed and sent them to medical schools for dissection.

Research by Kevin Hegg. The site and much of the newspaper research were produced with AI assistance and
are still being checked.

## December 23 review

The [counts and checks](research/review.md) cover 484 execution records, 176 Board or school classifications, 188 other outcomes and 120 unresolved. For 1880–1948 the corresponding counts are 396, 174, 153 and 69. There are 1,242 newspaper entries, 892 distinct readable clippings, 249 death records, 66 CourtListener entries and 236 prison catalog descriptions. See [the 53 names and the governor’s figure of 45](research/rape-1908-1951.md).

Run `python tools/build_data.py export.xlsx`, then `node tools/audit_evidence.cjs` and `node tools/audit_evidence.cjs --check`. Work on pardon-revision only. Use a full checkout for new scans. For unchanged scans in a sparse checkout, GTD_CERT_MANIFEST may point to the prior certificates.js from the same revision. This reuses only scan layout metadata and checks paths against source-assets.csv. Superseded newspaper captures are inventoried from that CSV. Check new scans directly.

## Reviewing the trial evidence

Run `python tools/pardon_review.py export.xlsx` before rebuilding. The established review holds 100 rows. Abel Anthony (1868) was newly confirmed in original county court sources and is listed in the execution register separately pending assessment for an expanded cohort. The case selector checks 93 register entries and the Martinsville Seven, whose Pardon status begins "Already pardoned". Three columns describe the 36 attempted rape cases (what he was accused of doing, who made the accusation, other witnesses). There the page prints "Not found" as a statement. In every other column it leaves "Not found" out. The build exports only designated trial fields and source references. Ratings, family leads, archive priorities and the compensation note stay in the private workbook. Check the method page snapshot against each later build. Recheck the dates and source links in [the search report](research/record-search.md).

Use `index.html#pardon-review` to open the filtered list and `index.html#pardons-2021` for the seven cases. At 390px and desktop width, run [the reader test](tools/check_pardon_site.js) in a fresh page's console. Check the press map separately. Keep noindex until Kevin explicitly approves removal.

## What is here

| Path | What it is |
|---|---|
| `index.html` | Landing page, timeline, searchable case files, six featured stories and the 100-person pardon filter. |
| `press-network.html`, `photographs.html`, `ai.html` | Press maps, photograph holdings and methods. |
| `css/site.css`, `css/revision.css` | Shared styles and the review layouts. |
| `js/app.js` | Figures in the text, the ten charts, the names, the records explorer, the press list, the tabbed clipping and certificate cards. |
| `js/map.js` | The animated map. |
| `data/site-data.js` | Every execution and article, generated from the master workbook. Do not edit by hand. |
| `data/executions.csv`, `data/articles.csv` | The same data for download. |
| `data/va-map.js` | Virginia counties and cities, already projected to SVG paths. |
| `data/certificates.js`, `data/certificates.csv` | Death records and local image paths from the master and the early returns in `tools/death-registers.json`. |
| `clips/` | Newspaper clippings and page captures (PNG and JPEG) shown in the source reader. |
| `data/appeals.js`, `data/appeals.csv` | Appellate decisions matched to people in the records, from CourtListener. Generated from the master. |
| `img/` | Photographs and newspaper engravings used in the story. |
| `img/certs/` | Full returns, facing pages and burial details. |
| `fonts/` | Libre Caslon Display, Source Serif 4, IBM Plex Mono (SIL Open Font License). |
| `tools/build_data.py` | Rebuilds every data file from the comprehensive master workbook. |

There is no build step and nothing is loaded from other sites. To look at it locally, open `index.html`
in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.

## The comprehensive master

All the data lives in one Google Sheet in Kevin's Drive:

**COMPREHENSIVE MASTER - Virginia executions and the State Anatomical Board, 1880-1962 (drives the website)**


It holds the data used by the exhibit. Hegg also maintained a separate newspaper index for his research on rape prosecutions.
It was copied on December 19, 2026 from the earlier "MASTER" sheet, which is kept unchanged, as is Kevin's
original research sheet. The build combines workbook entries with the editorial files in `tools/`. Regenerate the files in `data/` after a correction.

| Tab | What it holds | Read by the build |
|---|---|---|
| About | What the file is, how it was merged, who compiled what | no |
| Executions | One row per execution, 1880-1962, with Kevin's original finding beside the current one | yes |
| Articles | One row per newspaper article, with transcription and who found it | yes |
| Certificates | One row per death certificate image, with the reading of the burial lines | yes |
| Family relationships | One row per relative: the executed person, the relationship, the relative’s name, whether the site may show it, and the sources. Only `Yes` under "Show name on the site" publishes a name. Any other value publishes the relationship with an opaque identifier from `Withheld reference ID` instead of the name. Keep that ID permanent and unique. Optional `Historical record citations` and `Historical record URLs` contain paired, newline-separated citations and direct links to original historical record images; these are emitted only for rows marked `Yes` | yes |
| Next steps | Records that someone still has to request from an archive, a clerk or another office. Drives `next-steps.html` | yes |
| Commuted cases | Men whose death sentences were commuted, with source citations and a distinction between rape comparators and cases excluded from the execution register | no |
| Certificate family lines | Marital status, birth, parents and spouse as each death record gives them, for tracing families in the census | no |
| Family research | Unproved leads and people who may be living | no |
| Appeals | Appellate decisions matched to people, with the basis for each match | yes |
| Appeal leads | Opinions not confirmed, or checked and rejected | no |
| Photograph holdings | Where dissection photographs are held and how far each lead was checked | no |
| Remains evidence | What is known about remains after dissection, how each item was checked, and where records may be | no |
| Illustrations | Newspaper pictures of people in the records, their sources, and where each is used on the site | no |
| Summary, Follow-up | Counts and open questions from the merge | no |

## Updating the data

The short version: add rows to the comprehensive master, run one command, read its report, push.
`CLAUDE.md` in this repository has the same steps written for an AI assistant, so "update the site from the
master" is enough of an instruction for one.

1. Open the comprehensive master and download it as an Excel file (File > Download > Microsoft Excel).
2. Run:

   ```
   pip install openpyxl Pillow
   python3 tools/build_data.py "path/to/COMPREHENSIVE MASTER - ... .xlsx"
   ```

3. Read the report it prints. The same text is saved as `data/build-report.txt`. It has three parts:
   * **The numbers on the site**, with the old value beside any that moved.
   * **What changed since the last build**: each new person, each change in what happened to a body, each
     change of destination, and how many articles are new and who found them.
   * **To look at**: rows it skipped, values it did not understand, links that point nowhere, clippings named
     in the sheet but missing from `clips/`, and new people it could not place on the map.
4. Open `index.html` and check that the page still reads correctly. Every number marked `data-stat` in the
   text is recalculated from the data, and so are the map, the charts, the names and the records. The
   sentences around the numbers are not, so reread the chart titles and the "How AI was used" section if the
   pattern changes. The timeline entries and the Marable section are written by hand.
5. Commit `data/` (and `clips/` or `img/certs/` if you added images) and push.

Keep the downloaded workbook out of the repository. It contains private links and other research material.

### What the build accepts in new rows

The script finds columns by their headings. Add columns at the right of a tab freely; do not rename the
headings it reads. It stops with a plain message if one of the few headings it cannot do without is gone.

For a new row in **Executions**, only a name, an execution date and "Sent to Anatomical Board" are needed.

| Column | What the build accepts |
|---|---|
| ID | Leave blank and the build makes one up and reports it. Paste it into the sheet so it stays the same. |
| Name of Offender | `Last, First` or `First Last` |
| Execution date | `1895-04-24`, `4/24/1895`, `April 24, 1895`, or a real date cell |
| Year, Method | Worked out from the date when blank (hanging before October 13, 1908, the electric chair after) |
| County / city, FIPS | The county name alone is enough when it is spelled as in other rows or on the map, such as `Henrico` or `Roanoke City` |
| Race | `Black`, `White`, or blank. `black`, `B`, `Negro` and `colored` are read as Black. Anything else is kept and reported |
| Sent to Anatomical Board | `Yes`, `No`, `Unknown`, `Maybe`, `Conflicting`. `Sent`, `Buried` and `No data` are understood. Anything else counts as Unknown and is reported |
| Medical school / destination | `University of Virginia`, `Medical College of Virginia`, `University College of Medicine`, or blank for an unnamed medical school before January 28, 1884, or the Board with no school named from that date. `UVA`, `MCV` and `UCM` are understood |
| Original sheet status | Leave blank for a person who was not in Kevin's first sheet |

For a new row in **Articles**, a newspaper and an issue date are needed.

| Column | What the build accepts |
|---|---|
| Article ID | Leave blank and the build makes one up and reports it |
| Execution ID | The person's ID. When blank or wrong, the build matches the row's "Name of Offender" and "Execution date" to the Executions tab. Leave all three blank for an article about the law or the Board in general |
| Article type | One of the types already in the tab. A new type is kept, appears under "All", and is reported |
| Found by | `Muse`, `Claude` or `Kevin Hegg (original sheet)`. The AI section counts from this |
| Genre | `Reporting` (an account of something that happened) or `Editorial` (the paper's opinion, or a reader's letter). Blank is read as Reporting for execution reports and reported for anything else |
| Timeline headline | Optional. The title of an editorial's entry on the timeline. Blank uses the headline in "Topic / headline". `no` keeps the editorial off the timeline |
| Clip file | The file name of the clipping. It appears on the site once the PNG is in `clips/` |

### Articles that are listed but not read

An article row can be a lead rather than a reading: a summary an assistant wrote, a search result, or the
title of a clipping. The **Reading** column says which.

| Reading | Meaning | On the site |
|---|---|---|
| blank | The words under Transcription were read from the page or the clip | A normal article |
| Excerpt recorded by Muse ... | An excerpt nobody has checked against the page | Shown with a warning that it may paraphrase |
| Summary only ... | The finder's summary; nothing transcribed | "Research lead" |
| Search result only ... | Seen in a list of search results; the page was not opened | "Research lead" |
| Kevin Hegg's clipping note ... | The title Kevin gave his own Newspapers.com clipping | "Research lead" |
| Quoted in ... | A sentence quoted in a book or chapter; the page was not seen | "Research lead" |

For every value except blank and Excerpt, put the finder's words under **Finder's summary** and leave
Transcription empty. The site lists these rows apart, in the press section and in each person's record,
counts none of them as an article read, and never puts one on the timeline. When someone reads the page,
paste the passage under Transcription and clear Reading.

A row with no issue date stays in the sheet and off the site. The build names it in its report.

### Adding clippings

Put the PNG in `clips/`. The file name is the `Clip file` value from the Articles tab, lower-cased, with
every run of spaces or punctuation turned into a hyphen: `1895-05-04 Hopkins sn84025841 p1.png` becomes
`1895-05-04-hopkins-sn84025841-p1.png`. Then run the build script again.

### What the build leaves out on purpose

* Executions and newspapers dated after 1962. The 1880–1948 comparison period applies only to the historical analysis and execution map.
* Links to private Google Drive files.

### Small fixes made in the build, not in the sheet

`tools/build_data.py` has two short tables at the top:

* `PLACE_FIPS` places rows whose FIPS code is missing or obsolete (for example "Bedford City", or the four
  "Montgomery" rows carrying 51123 instead of 51121).
* `OVERRIDES` corrects the medical school for three cases where the workbook's derived column disagrees with
  the newspapers (Morris Hopkins, Joe Higginbotham, Solomon Marable).

Fixing these in the master sheet would be better; the tables can then be emptied.

## Where the map and charts stop

`CUTOFF_YEAR` at the top of `js/app.js` is set to 1948. The map, every chart and the headline figures use
executions through that year: the Board was abolished on July 1, 1948, and the last death certificate that
names a medical school (Johnnie James) is dated October 1948. The records list still holds every execution
through 1962, and the two later certificates that say "stored" by the Anatomical Board (1951 and 1955) are
listed at the end of the names. Change the one number to move the cut-off.

## The three outcomes

Every mark on the site uses the same three categories, taken from the master sheet's
"Sent to Anatomical Board" column:

* **Board or medical school** (red). Before January 28, 1884, `Yes` means a transfer directly to a
  medical school or its agent. The 1883 transfers of Isaac Evans and Reuben King are in this group.
  From the date of the act the category also includes the State Anatomical Board and its agents,
  even if a body was later released.
* **Buried by family or county** (blue): `No`.
* **Unknown** (open gray): `Unknown`, `Maybe` or `Conflicting`.

## Editing the story

Long passages are folded into `<details>` elements so the page opens short. A section's "Open all" button
has `data-fold-all` pointing at the container whose folds it opens.

The timeline is the `<ol class="tl">` in `index.html`. Each entry is one `<li class="tl-item" data-kind="...">`
holding a `<details>`, with `data-kind` set to `law`, `case`, `press`, `record` or `context`. A button with
`data-record="<execution ID>"` opens that person's record; if the ID no longer exists the button hides itself.

The story is told as three takings: the life (`#pattern`), the body (`#law` to `#paper`) and the dignity
(`#dignity`). The Richmond Planet's sentence of 1895 names the first two.

### Newspaper evidence and tabs

Every newspaper article is drawn by one function, `articleCard` in `js/app.js`. When the article has a
clipping in `clips/` the card has two tabs, Clipping and Transcription, so a reader can compare them.
When there is no clipping the transcription is shown alone with a note.

* In the timeline, each entry's record button automatically gets a "Newspaper evidence" block above it with
  up to two of that person's articles. Nothing needs to be written in the HTML.
* Anywhere else, `<div data-proof="<execution ID>" data-max="6"></div>` draws the same block.
* `<div data-articles="A0270,A0271"></div>` draws the named articles, whoever they are about. The remains section uses it.

### Death certificates

The Certificates tab of the master has one row per certificate: its ID (the image file name in
`img/certs/`, without `.jpg`), the execution ID, the kind (`sent`, `buried` or `stored`), and the reading of
the burial and undertaker lines, one per line of text as `label | what is written | how`. "Show first" marks
the six the Certificates section opens with. Put the full page in `img/certs/<id>.jpg`. A facing page
(`<id>-p2.jpg`) and a detail (`<id>-line.jpg`) are optional. Add a row and rebuild with openpyxl
and Pillow installed. The build reads each scan's dimensions to reserve space while images load.

Six earlier register entries are described in `tools/death-registers.json` using the execution IDs
in the master. A matching Certificates row takes precedence. Each entry counts once, including
the two Portsmouth returns on facing pages. The death return for Johnson gives January 18,
1889. The execution date remains provisionally January 11.

The public exports use local paths for scans. The build converts Ancestry URLs to text citations.
Keep source URLs in the research master. Check each scan against the name and date before adding it.

* `<div data-cert="1943-03-19-mooring"></div>` draws one certificate card anywhere in the story.
* A record shows its certificate automatically when the execution ID matches.
* The later forms carry a Social Security number field. Cover it before adding an image.

### The AI section

The before-and-after table on `ai.html` records the December 23 snapshot calculated from the `Original sheet status` and `Change vs. original`
columns of the master workbook (exported as `was` and `change`). Keep those columns when the sheet is updated.

The current 484-record register retains 361 records from Hegg's Anatomical Board sheet, which runs from March 1889 to March 1962. Of the 120 additional records in the preceding 481-record comparison, 61 are in his 2019 copy of the Espy file (400 Virginia executions, 1866–1962), Charles Bolling (1880) is in his rape-crimes workbook, and 58 are on Wikipedia's list of people executed in Virginia before 1972. Do not describe these 120 records as discoveries. Abel Anthony, newly confirmed from original court records, brought the register to 482. The Lynchburg court orders and burial ledger support including Marcellus and Sam, bringing the total to 484. Each of the 58 has a report of the execution that was read. For Harrison Flood it is a Freedmen's Bureau letter; for the rest it is a newspaper. That list has 488 entries for 1865-1962. It lacks Mark Banks (1902). Of its 12 entries that were not here, five were confirmed and added on December 25, 2026 (Flood, with a corrected date; Archie Johnson; Cornelius Coggins, A0957; Benjamin F. Harden, A0960–A0961; and Abel Anthony, with an actual-day date still provisional), one is an Alabama case (Sherman Stevens), Randall Watson's death sentence was commuted on May 15, 1891 (The Baltimore Sun, May 16, p. 4, A0953; corroborated by Richmond Dispatch, May 20, p. 1, A0954), two are strongly corroborated by the Lynchburg records, and three remain unconfirmed (Execution checks tab and [Execution verification](execution-checks.html)). A0958 supplies an unnamed Eastville death-sentence report that may concern Abel Anthony; its identification remains unverified. The Northampton County Court order of September 14, 1869 (Order Book 46, pp. 312–313) independently confirms Anthony's execution in 1868 and authorizes payment for his coffin; July 24 is the scheduled execution date, not independently verified as the actual day. A0962–A0964 record conflicting contemporary clemency reports for Solomon Stamper (Grayson, 1866); the November execution remains unverified. The clipping estimate uses the same grouping as js/evidence.js. Credit a group to Hegg if any contributor or archive credit names Kevin Hegg or if it includes A0070, A0088, A0091 or A0209 from his earlier clipping list. This gives 304 credited and 587 other clippings. Certificates.Source credits Hegg with 21 of 198 forms. Another 45 local records in Certificates and six in tools/death-registers.json bring the total to 249. The AI-assisted additions include 177 forms, 51 register entries, 66 distinct court clusters and 236 catalog descriptions. These counts describe collection growth. They cannot establish who first discovered a report. Newspaper collection and transcription are separate activities.
On December 21, 2026, the Articles tab of Kevin Hegg’s *Virginia Executions for Rape Crimes* contained 341
distinct article IDs, including 207 distinct Newspapers.com clipping IDs. The Related Newspaper Clippings tab
of his Anatomical Board sheet contained 33 rows. These counts overlap. They cannot be added together or
subtracted from the website’s index to calculate how many articles an assistant discovered.

The build uses `tools/newspaper-credits.json` to retain earlier source credits alongside later indexing work.
The entry field identifies the earlier index record, the related website record or the chapter. Match the source,
date, page and subject or the clipping identifier before adding a credit. Repeated printings and excerpts
indexed under several people may share a credit. The list documents confirmed matches and remains incomplete.

### Cross-checking the newspaper index

The build reads `tools/hegg-index.csv` alongside the master workbook.
Each row keeps the original Article-ID and maps it to one site ID and one or more execution records.
The input contains the original archive links for matching. The published `data/hegg-index.csv`
and `data/articles.csv` use site-relative URLs such as `index.html#news-A0128`. The same
reader in `js/press.js` serves the register, maps and illustrated essays. Keep newspaper
references within that reader. Use a site article ID in `data-newspaper` or an essay’s `art`
field. Keep a plain citation where no local source is available.
Kevin Hegg’s working notes remain in his original index.

The initial cross-check matched 38 rows to 32 existing A-series entries. The other 303 rows
provided 280 H-series citations. The 312 entries link to 73 people. These are counts of
catalog entries. A report can appear in more than one archive, continue on another page,
or concern several people. The match used the clipping identifier or the paper, date,
page and subject. Some clippings cover different articles on the same page.

The build applies `tools/index-readings.json` after matching the index. Each reading
identifies the person, publication date, page, local images in reading order and transcript.
The first scan goes in `clip` and additional scans in `clip_more`. The reader shows all
images together. The `ocr` label identifies uncorrected machine output, which is excluded
from the geographic coverage map. The `checked` and `passage` labels identify
AI-assisted readings made from the images, including incomplete passages. None implies
independent historical verification. The reader labels partial readings and research leads separately.
A saved page capture alone does not establish that an article has been transcribed.

The review at `index.html#newspaper-review` covers 38 Virginia newspaper leads dated
1930–1961. The build matches `tools/lead-readings.json` by article ID, newspaper,
date, execution ID and original page capture. It preserves the earlier captures in
`press_review` and records the source image number when a second scan was used.
There are 36 full readings, 2 excerpts and 0 unresolved leads. A0543 names
Sam Hayes, who died after an attack of appendicitis. A0576 includes the full House report. For A0556 and A0565, the reader
links parallel newspaper accounts that helped interpret blurred print. Brackets
in A0565 include words supplied from parallel editions.
Readers should check uncertain readings against the images, especially when the
only available copy is a small page capture.

Subsequent recoveries are in `tools/press-recovery.json`. Each record retains the
original citation identity. The reader distinguishes complete articles from passages.
A0391 and A0118 reproduce the same December 23 Kimbrough report. Both IDs still
resolve, and the newspaper map counts it once.

Of 296 entries lacking a local image, 194 matched 200 of Hegg’s saved clippings
and five matched additional pages in his files. All 199 entries now have public images and readings.
ChatGPT compared all 175 OCR drafts with their scans. The public files contain all 175 readings, including 26 partial texts. Original spelling and punctuation
are retained, with line wraps normalized. Editorial brackets flag uncertain restorations,
illegible print, missing text or page divisions. The source may itself contain brackets.
A passage may contain all the available print if the clipping ends before the article does.
H0257 includes the final column of Woodson’s report and three adjacent dispatches.
The December 23, 1902 Kimbrough report replaces a prior excerpt and is outside the 296.
The copy labeled December 22 shows the December 23 page, so A0117 remains unresolved.

* Keep each index ID unique. Assign the same site ID to overlapping clippings and continuations.
  When the master gains a transcription, change the group's site ID to its A-series ID.
  Put the master record first in record_ids. Other IDs must follow in the same order as the names in people.
* The first record appears under eid in articles.csv. The other records appear under related_eids.
  The build counts a shared citation once in each person's record. The hegg_ids and related_eids fields use
  spaces as delimiters. The locator field separates archival identifiers with a vertical bar.
* The register reverses the earlier IDs for Matthews and Rollins and uses different identifiers for
  Charles Hairston, Robert Williams and Arthur Neal (Albert Neale). The name check prevents silent swaps.
  The March 25, 1905 report also names Peter Dancy. Two June 1912 reports also identify Byrd Jackson.
* In the Richmond files before the merger, the Newspapers.com Times-Dispatch series includes
  The Times. The Dispatch was a separate newspaper. For example, the Walter Johnson clipping
  (H0008) and the Dispatch excerpt (A0020) disagree about how long his body hung.
* The issue date in the index and the archive URL disagree for one Danville Bee citation (H0328).
  Its date remains provisional. The card records both dates.
* A row marked index has a citation and may have an editorial description. Keep it out of
  transcription, newspaper coverage and press network totals until someone examines the text.

## Next steps

`next-steps.html` lists the records that nobody has read yet, by institution. It is the third item under About.
The build writes its three data files (`data/next-steps.js`, `data/next-steps.csv` and `data/execution-files.csv`)
from the **Next steps** tab and from the Library of Virginia lines in **Research notes** on the Executions tab.

* **Kind** is `Institution` for the introduction to a section and `Record` for a request.
* **Status** is `Not yet asked`, `Asked` or `Received`. Give **Date asked** for the last two. The build stops if it is missing.
* **Group** may start with a number, such as `1.`, for reading in the sheet. The page leaves the number out.
* **Private note** never goes on the site. Do not put a clerk's name or email address in any other column.
* When a record arrives, change its status, then add what it says to the tabs where it belongs.

## Court decisions

The Appeals tab of the master links 66 decisions to 62 people: 57 opinions of the Supreme Court of Appeals of
Virginia and 9 federal decisions (petitions to the U.S. Supreme Court and Odell Waller's habeas corpus case).
They were found in CourtListener in December 2026 by searching case names for every surname in the records,
in windows of a few years before each execution. A record shows its decisions automatically, with the basis
for the match, and the records explorer can filter on them.

A surname and a date are not enough: nearly thirty opinions that fit both were read and turned out to be
other people. A match was kept only when the text gave a first name, a county or the charge. The "Appeal
leads" tab lists what was rejected and the two opinions still unconfirmed.

What the opinions added to the records:

* A county for five people Espy lists without one: Peter Wright (Bedford), Albert Mitchell (Louisa), Dock
  Wright (Pittsylvania), Wes Honesty and Tably Banks (Winchester).
* Peter Wright's first death sentence was reversed in 1879; he was retried, and the second was affirmed.
* *Hawley v. Commonwealth* is the appeal of Peter Hawley, an accessory, not of Marcus Hawley, who was executed.
* A possible missing execution: Nelson Mitchell of Amherst County was sentenced to be hung in February 1880
  and the court affirmed (74 Va. 872). He is not in the records. Whether he was hanged or his sentence was
  commuted has not been checked.
* Walter Paul Harrison's death sentence (1943) was reversed, which may be why he is not in the records.

Not done:

* Whether each appeal was affirmed or reversed, except where the note says so.
* Cases whose name does not include the person's surname, and unreported orders refusing a writ of error.
* Federal decisions were matched by case name and date only; the orders were not read.
* Searches for "Anatomical Board", dissection and rights in a dead body found no Virginia case.
* The free CourtListener account allows 125 requests a day and 50 an hour; about 90 were used.

## Rows that open, and phones

`css/rows.css` loads last on `index.html`. It gives every row that opens one style: a serif title, a red plus sign and
one line above. Use `<details class="fold">` for a new one. At phone width (35rem and below) the file also hides the
small link rows under section headings, because the menu lists the same places, and shows Nine People as a short list.

A newspaper link inside a sentence is an ordinary link, `<a class="inline-btn" href="#news-A0951" data-newspaper="A0951">`,
so that it wraps with the words around it.

## The menu

One list of links in the top bar (`<nav class="nav">` in `index.html`) drives both menus.

* On wide screens (75rem and up) it is a single row.
* On narrower screens it is replaced by a button that names the section being read. The button opens two
  rows: the parts of the site as tabs, then a lighter tray of bordered buttons for the sections of the part
  chosen. The page dims while the rows are open, so they cannot be mistaken for part of it. Choosing a
  section goes there and closes the rows. A thin red line under the bar shows how far down the page the
  reader is. Keep the names short: three buttons have to fit across a phone.

Each link carries `data-group` (the part it belongs to; parts appear in the order they first occur),
optionally `data-label` (a longer name for the two-row menu), and optionally `data-menu-only` (a section
too small for the wide row, such as "The remains"). To add a section to the menu, add a link.

The rows do not loop or scroll against each other. The site has an order (the life, the law, the body, the
dignity), and the menu keeps it. Motion is switched off for readers who ask their device to reduce it.

## Reporting and editorials

Every article has a **Genre**: `Reporting` or `Editorial`. It is separate from "Article type", which says what
the article is about (an execution, the law, another body, a lynching victim).

* On the timeline, every editorial and letter gets an entry of its own, made from the data and placed by
  date. The "Editorials" filter shows them. An entry written by hand in `index.html` can stand in for one:
  give its `<li>` the attribute `data-article="A0124"` and the automatic entry is skipped.
* In the press section the first filter is editorials and letters; the other three are reports.
* Reports of executions are not listed in either place. They appear with each person's record and under the
  cases on the timeline.

The first 274 articles were sorted by Claude on December 19, 2026: 13 editorials or letters, 249 reports, and
12 whose passage was never captured and so have no genre. One editorial (A0099) is about West Virginia's
board and is kept off the timeline.

## Two charts that read the page as well as the data

* **The flow diagram** (`#chart-flow`) follows everyone executed through race, charge, what happened to the
  body and where it went. It needs nothing but the data.
* **School years and photographs** (`#chart-session`) lists the men whose record names the University of
  Virginia, by school year, beside the years with a surviving dissecting-club photograph. The photographs are
  listed in the chart's own `data-photos` attribute in `index.html`: `y` is the year the school year began,
  `label` and `club` are shown, `img` and `href` are optional, and `"loose": true` marks a picture dated only
  by a calendar year. To add a photograph, add a line there.

## Remains after dissection

The fold "What became of the remains" in the dignity section rests on the **Remains evidence** tab of the
comprehensive master and on articles A0270 to A0274. No source found so far says where the remains of any
executed person went.

What was searched, on December 19, 2026:

* The cached text of every Virginia page in Chronicling America that contains "anatomical", "dissecting",
  "dissected" or "dissection", 1880 to 1963 (about 2,700 pages), for burial, cremation, lime, bones,
  skeletons, vats and wells near those words.
* The University of Virginia Board of Visitors minutes site (eight searches by meaning).
* Published work on the Medical College of Virginia and University of Virginia sites (Koste 2012, Schmitz,
  the East Marshall Street Well Project, UVA Magazine 2017).

What was read and what was not:

* Read from the page image: Richmond Dispatch, Oct. 29, 1893 (A0270); The Times and the Dispatch,
  June 27, 1895 (A0271, A0272). Clippings are in `clips/`.
* Read from Virginia Chronicle scans of The Times Dispatch, July 18, 1911, p. 3 and
  July 20, 1911, p. 12 (A0273 and A0274). The Library of Congress page API confirmed
  reel 0017503187A, frames 0361 and 0390. A0473 and A0478 refer to the same pages.
  The reader also links to the unmodified full-page PDFs from Chronicling America.
  The Library of Congress reel is in batch_vi_blue_ver01, sn85038615.
* Second-hand: the 1939 well under the Egyptian Building (Koste, citing the Richmond Times-Dispatch of
  March 8, 1939, which is not in a free archive) and Chris Baker's quicklime and five-dollar skeletons
  (Schmitz, citing the college Bulletin of 1940 and The Scarab of 1954).
* Not done: the 1939 Times-Dispatch, Oakwood
  Cemetery registers, Richmond Health Department records, Bliley ledgers, the schools' own archives.

The 1884 act says "decently interred." An earlier version of the site quoted it as "decently buried";
that was wrong and is corrected.

## Case files

Each execution has one case file at `index.html#r-<eid>`. The search, maps, evidence lists and Nine People
cards all open the same reader. In `js/app.js`, the scrolling and page views share the same sections
so an open transcript or certificate stays in place when switching views. See `css/case-file.css`.

Twelve files include illustrated narratives. To feature one on the landing page, link its card in
`#files` to the corresponding case file and set `data-record` to its execution ID.
`casefiles.html` holds the three background essays, including Henry Robinson, who was pardoned and so has no execution record. It forwards old story links like
`casefiles.html#fife/5` to the corresponding page of the individual case file.

The narratives and essays are written by hand in `FILES` in `js/cases.js`. Each uses these page types.

| Kind | What it shows |
|---|---|
| `cover` | The person's name and facts, read from the Executions data by `eid` |
| `text` | A heading and short paragraphs |
| `quote` | A quotation with its source. `art` opens the local reader. |
| `pic` | A picture with a caption (`img`, and `iw`, `ih` for its size) |
| `doc` | A newspaper clipping and reading in adjacent tabs, or an archival document |
| `clip` | A newspaper source selected by article ID, with the scan and transcription where available |
| `stats` | Counts worked out from the data (`from` and `to` set the years; `white: true` adds a line on white people; `before` and `after` are paragraphs) |
| `end` | What is not known, and links to the record and the next file |

Rules for a file: every quotation is copied from the page image, not from machine text; a `doc` page types
out everything its picture shows; a quotation taken from someone else's book says so in its source line;
and nothing is said about a person that the sources do not say. Pictures cut for the files live in
`img/cases/`. The text is a draft until Kevin has read it.

## Open questions in the data

Three records have no recorded race and two lack map coordinates. A0423 still needs a legible page. A0661 and A0662 support July 16 provisionally. A0418 and A0850 disagree on an execution date. See [review notes](research/review.md) for the denominators and [the build report](data/build-report.txt) for source rows requiring investigation.

## Mob threats and due process (`mob.html`)

`mob.html`, `css/mob.css` and `js/mob.js` compare lynchings, threatened lynchings and executions. The short section `#mob` on
`index.html` uses the same script. The data file is `data/mob.js`:

    python3 tools/build_mob.py INVENTORY.xlsx LYNCHINGS.xlsx

Run it after `tools/build_data.py`. INVENTORY is the private Google Sheet "Combined threatened lynchings inventory (Virginia,
1866-1955)", exported as .xlsx. LYNCHINGS is "Lynching in VA Master Dataset FEB 3 2025". Commit neither. Only yearly counts, and
the threat record of people who are already in the register, may leave the inventory. The threat datasets and the
`virginia-threats-dashboard` repository are read-only sources. One of the lists in the inventory is unpublished research by another scholar, so `build_mob.py`
leaves out everything that comes only from it. Do not start newspaper searches from it. 

`tools/mob-effects.csv` is written by hand. It has one row for each effect of a mob that a source reports in a case: `moved`, `guard`,
`rush`, `lawyer`, `refused`, `jury`, `mercy` or `confession`. The definitions are on the page. Every row needs a source: an article ID, a
citation, or `case file` when the sources are in the person's case file. `build_mob.py` checks each row, draws the counts from it and writes
`data/mob-effects.csv`. Rows that cite a newspaper without an article ID rest on computer-read text and still need a check against the
page image. `FOUND` in `build_mob.py` lists executed people whose threats were found by newspaper search in December 2026.

The court passages in `mob.html` are written by hand and quote the opinions on CourtListener.

## Publishing with GitHub Pages

Keep noindex and no-referrer. Only Kevin can authorize removing noindex. The revision branch must remain separate from main. Preserve the existing transcriptions through 1962, distinguish them from leads. Parents and other kin named in public records appear on the site (Kevin, December 24, 2026). Survivors who may be living appear with a permanent `KIN-####` reference ID and a note to email Kevin with the ID; the restricted lookup stays private. Transcripts use the same IDs in place of withheld names. Original clippings stay redacted. For the July 1, 2027 reference date, classify a descendant born after July 1, 1927 with no documented death as potentially living. Withhold names and identifying citations when dates are unknown or ambiguous. Reaching 100 is not proof of death; retain withholding when there is other reason to believe the person may be living.

## Credits

Photographs: University of Virginia Visual History Collection, Historical Collections & Services, Claude
Moore Health Sciences Library, Charlottesville, Va. The dead were removed from the photographs by Kevin Hegg,
following Ken Gonzales-Day's *Erased Lynchings*.

Death certificates: Virginia Department of Health, viewed at Ancestry; located, read and saved by Kevin Hegg.

AI assistance: Claude (Anthropic; Opus 5.5 and Fable 5.2) searched Chronicling America, merged the datasets
and wrote this site. Muse searched Virginia Chronicle. The `#ai` section of the site gives the counts.

Newspapers: Chronicling America (Library of Congress), Virginia Chronicle (Library of Virginia),
Newspapers.com. Executions: the Espy file. Map boundaries: U.S. Census Bureau via us-atlas.

### Evidence inventory and register audit

The landing page at `#evidence` counts distinct items within each collection.
Shared newspaper images count once, as do the two scans A0187 and A0695.
Text-only duplicates use paper, date, page and text. Separate printings count
separately. Bare notes and unverified captures are outside the inventory.
The execution table counts people, including named participants in joint reports.
The two Pingley reports also establish the execution of Otis Cypress. Their
custody statements apply only to Pingley.

After building the site data, run `node tools/audit_evidence.cjs` and then
`node tools/audit_evidence.cjs --check`. Both use the same rules as the chart
in `js/evidence.js`. The CSV includes one row per execution with public source
links. The tests guard the figures printed in the narrative.

The review flags documentary gaps, provisional court associations, pre-execution
press coverage, storage, date differences and conflicting accounts. A flag calls
for examination of the record. Absence of a flag does not certify a claim.
The comparison under `#ev-comparison` sets aside classifications whose stated
basis is missing, limited to notes or a burial reference, or unsupported by
the expected linked material. It leaves the original register unchanged.


### Newspaper scans and transcripts

The 32 text-only passages represented 31 printings. The two passages on Walter
Harris and Robert Williams come from one Greensville report. The 29 Newspapers.com
pages and two Virginia Chronicle pages are transcribed through the visible end of
each article. The site displays 72 images in reading order. Shared printings retain
each source ID and case association. The inventory counts each clipping once.

The build applies `tools/source-scans.json` after the earlier newspaper corrections.
It checks the citation and the image files before applying each reading. The complete
A0798 report describes dispatch to Richmond. Receipt remains unverified.

### Checking custody and burial

The data build applies `tools/case-review.json` after the earlier newspaper corrections.
A shared report has one article ID and can be read from each linked record.
The review keeps the original register categories for comparison. Only a report
of custody, dispatch, release or burial can clear a corresponding flag here.
A plan alone leaves the flag in place. Reported dispatch does not establish
institutional receipt or dissection. Regenerate the downloadable audit with
`node tools/audit_evidence.cjs` and verify it with `node tools/audit_evidence.cjs --check`.

The ten off-frame captures were matched against later Virginia Chronicle images
in the research worksheet. Six repeated other citations. Their original IDs open
the same clipping as the corresponding primary ID and do not add a second item
to the Evidence inventory. Four concern deaths outside judicial execution. The
earlier images remain in the repository. Crops correct the aspect ratio of the
saved page where needed. No missing text has been reconstructed from summaries.

The 38 records in the initial custody review are marked by the cohort field
in tools/case-review.json. Other entries record comparisons of conflicting
sources. For instance, A0113 describes release to Burrell Johnson’s parents
and A0114 describes a proposed shipment. A0412 includes the Richmond Planet’s
portrait of Peter Dancey and links both men to one printing. A0365 and A0366
are separate printings of substantially the same account. Their shared wording
does not establish independent corroboration. The matched table preserves
earlier lead identifiers for five identified printings without assigning a
second copy to the same execution.

## Trial sections: wording

The "Trial and review" text comes from the "Pardon review" tab, columns F to Z. Write it for a reader, not a researcher:
name the newspaper and give its date instead of an article ID, and put checks still to be made in the Gaps column.
A cell that holds only a date such as `1894-09-10` appears on the page as "September 10, 1894". A line in Sources in the
form `Alexandria Gazette, 1889-05-18, p. 2 https://www.loc.gov/resource/...` becomes a labelled link to that page.
The count of cases with a mob or threat is every filled "Mob or lynching threat" cell except the IDs in `NO_THREAT`
in `tools/build_data.py`, where the source reports no specific threat. The counts for speed and deliberation in the
pardon section are typed in `index.html`: recount them when those columns change.

## Running the page tests

`CHROMIUM_PATH=/usr/bin/google-chrome python3 tools/check_exhibit.py` checks the home page, case files, sources page, methods
page and press network at 390, 1280, 320 and 768 pixels. Add widths to limit the run. It opens the folded exhibits
first, as a reader would. Fixed totals in the file are snapshots: when a rebuild changes one, check the new number
against the data before updating it. Do not remove a check to make the run pass.
