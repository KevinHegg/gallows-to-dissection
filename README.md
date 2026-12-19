# From the Gallows to the Dissection Table

A documentary site about Virginia's State Anatomical Board, which from 1884 to 1948 claimed the bodies
of people the state executed and sent them to medical schools for dissection.

Research by Kevin Hegg. The site and much of the newspaper research were produced with AI assistance and
are still being checked.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The whole page: story, timeline and the Marable case study are written here as plain HTML. |
| `css/site.css` | All styling. |
| `js/app.js` | Figures in the text, the ten charts, the names, the records explorer, the press list, the tabbed clipping and certificate cards. |
| `js/map.js` | The animated map. |
| `data/site-data.js` | Every execution and article, generated from the master workbook. Do not edit by hand. |
| `data/executions.csv`, `data/articles.csv` | The same data for download. |
| `data/va-map.js` | Virginia counties and cities, already projected to SVG paths. |
| `data/certificates.js` | The 21 death certificates shown on the site, with the reading of each burial line. Written by hand. |
| `clips/` | Newspaper clippings (PNG), shown inside a record when the article was published before 1929. |
| `data/appeals.js`, `data/appeals.csv` | Appellate decisions matched to people in the records, from CourtListener. Written by hand. |
| `img/` | Photographs and newspaper engravings used in the story. |
| `img/certs/` | Death certificates: the whole form (`<date>-<name>.jpg`) and a crop of the burial lines (`<date>-<name>-line.jpg`). |
| `fonts/` | Libre Caslon Display, Source Serif 4, IBM Plex Mono (SIL Open Font License). |
| `tools/build_data.py` | Rebuilds the data files from the master workbook. |

There is no build step and nothing is loaded from other sites. To look at it locally, open `index.html`
in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.

## Updating the data

1. Open the master Google Sheet ("MASTER - Virginia executions and the State Anatomical Board 1880-1962")
   and download it as an Excel file (File > Download > Microsoft Excel).
2. Run:

   ```
   pip install openpyxl
   python3 tools/build_data.py "path/to/MASTER - ... .xlsx"
   ```

   It prints how many executions, articles and clips it found and how many people cannot be placed on the map.
3. Open `index.html` and check that the page still reads correctly. Every number marked `data-stat` in the
   text is recalculated from the data, so counts and percentages update by themselves. The sentences around
   them do not, so reread the "By the numbers" section and the chart titles if the pattern changes.
4. Commit `data/` (and `clips/` if you added clippings).

The script expects the tabs `Executions` and `Articles` with the column names the master sheet has now.

### Adding clippings

Put the PNG in `clips/`. The file name is the `Clip file` value from the Articles tab, lower-cased, with
every run of spaces or punctuation turned into a hyphen: `1895-05-04 Hopkins sn84025841 p1.png` becomes
`1895-05-04-hopkins-sn84025841-p1.png`. Then run the build script again.

### What the build leaves out on purpose

* The text of articles published in 1929 or later, which may still be in copyright. The citation, the link and
  the research note stay.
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

* **Sent to the Board** (red): `Yes`. A source says the body was delivered to the State Anatomical Board,
  its agent or a medical school, even if it was later released.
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

### Death certificates

`data/certificates.js` lists the certificates in date order. Each entry names its two images in
`img/certs/`, the execution ID, the kind (`sent`, `buried` or `stored`), and the reading of the burial and
undertaker lines. `key: true` marks the six shown first in the Certificates section.

* `<div data-cert="1943-03-19-mooring"></div>` draws one certificate card anywhere in the story.
* A record shows its certificate automatically when the execution ID matches.
* The later forms carry a Social Security number field. Cover it before adding an image.

### The AI section

The before-and-after table in `#ai` is computed from the `Original sheet status` and `Change vs. original`
columns of the master workbook (exported as `was` and `change`). Keep those columns when the sheet is updated.

## Appellate decisions

`data/appeals.js` links 52 reported opinions of the Supreme Court of Appeals of Virginia to 56 people. They
were found in CourtListener in December 2026 by searching case names for every surname in the records, then
confirming each match by a first name, county or charge in the opinion's text. A record shows its opinions
automatically, and the records explorer can filter on them.

Not yet done:

* 1908-1930 was searched only for opinions that mention a death sentence, hanging or electrocution, so
  appeals worded differently may be missing.
* These opinions fit a surname and a date but were not confirmed, and are not on the site: Robinson (73 Va.
  866, 1879), Wright (73 Va. 941, 1879), Mitchell (74 Va. 872 and 75 Va. 856, 1880), Robinson (88 Va. 900,
  1892), Brown (89 Va. 379, 1892), Williams (2 Va. Dec. 201, 1895), Brown (97 Va. 791 and 98 Va. 366, 1900),
  Davis (99 Va. 838 and 868, 1901), Jones (103 Va. 1012, 1905), Johnson (104 Va. 881, 1906), Harrison (183
  Va. 394, 1944), Johnson (184 Va. 466, 1945).
* Checked and rejected: Hairston (97 Va. 754, an eight-year sentence), Carter (96 Va. 791, contempt), Lewis
  (90 Va. 843, liquor), Taylor (109 Va. 825, cocaine), Jones (100 Va. 842, ten years).
* No federal courts were searched (habeas petitions, the U.S. Supreme Court).
* Whether each appeal was affirmed or reversed has not been recorded.
* Searches for "Anatomical Board", dissection and rights in a dead body found no Virginia appellate case.
* The free CourtListener account allows 125 requests a day, which is what limited the search.

## Open questions in the data

* 71 people executed through 1948 have no documented outcome. Many date from 1908 to 1912, when the law
  forbade newspapers to describe executions and death certificates had not begun.
* Five people have no race recorded (George Gibson, Wayne Powers, William Finchum, John Kennedy, Arizona
  Wilson). The Roanoke Times calls Wilson "the negro hanged at Charlottesville".
* The site says that in each Cadaver Society photograph a Black man is posed below the students. Encyclopedia
  Virginia's captions call these men "probably" custodians of the Anatomical Laboratory, and suggest that an
  eleventh name on the 1899-1900 coffin lid may be the man's. Kevin should confirm the reading for the
  1898-99 photograph, which Encyclopedia Virginia does not publish.
* The readings of the death certificates in `data/certificates.js` were made by an AI assistant from Kevin's
  images. The clerk's "Antomical Board" (1912-1925) and the place on Harry Farris's certificate (read as
  "Forest Lawn"; Kevin's file name says Crest Lawn) need a human eye.
* William Brown's certificate gives March 27, 1959 as the date of death; the dataset has April 24, 1959.
* Certificates and the dataset disagree on some ages (John Winzor 22 against 25, Mency Harris 20 against 19,
  Grover Lucas 51 against 57) and spellings (Ferby/Furby, Winzor/Winsor, Bunch/Burch, McCray/McGray).
* Chris Baker's arrest is dated December 1882 on the site, following the Library of Virginia. A Style Weekly
  article gives 1892.
* The photograph holdings at VCU's Tompkins-McCaw Library ("Anatomy Class", the class of 1900 portrait) are
  taken from a published guide and a magazine article and have not been confirmed with the archive.
* Virginia's Black population share (41.8% in 1880, 22.1% in 1950) was taken from a Wikipedia table of census
  figures and should be checked against the Census Bureau's own tables.
* Four executions found in newspapers are not in the Espy file and need their dates and details checked:
  William Downing and Charles Williams (Norfolk, 1896 or 1897), John Kennedy (1904) and Arizona Wilson (1910).
* Sources conflict for Burrell Johnson (1902) and Willie Leake (1937).
* All seven Martinsville defendants are dated February 2, 1951; three of them were executed on February 5.
* The "Rape related" column flags 62 rows, but 101 rows carry a rape or attempted-rape charge. The site uses
  the charge text.
* Aurelius Christian's "Change vs. original" value says "Confirmed by new source" although his outcome is
  still Unknown.
* Morris Hopkins's original note says "the Morris family"; it should read "the Hopkins family".
* 15 rows have no county and so do not appear on the map.
* Twelve passages found in Virginia Chronicle were not captured legibly and are not shown.

## Publishing with GitHub Pages

In the repository on GitHub: Settings > Pages > Build and deployment > Deploy from a branch > `main`, folder
`/ (root)`. The page carries `noindex` so search engines are asked not to list it; remove that line from the
`<head>` of `index.html` when the research is ready to be found.

## Credits

Photographs: University of Virginia Visual History Collection, Historical Collections & Services, Claude
Moore Health Sciences Library, Charlottesville, Va. The dead were removed from the photographs by Kevin Hegg,
following Ken Gonzales-Day's *Erased Lynchings*.

Death certificates: Virginia Department of Health, viewed at Ancestry; located, read and saved by Kevin Hegg.

AI assistance: Claude (Anthropic; Opus 5.5 and Fable 5.2) searched Chronicling America, merged the datasets
and wrote this site. Muse searched Virginia Chronicle. The `#ai` section of the site gives the counts.

Newspapers: Chronicling America (Library of Congress), Virginia Chronicle (Library of Virginia),
Newspapers.com. Executions: the Espy file. Map boundaries: U.S. Census Bureau via us-atlas.
