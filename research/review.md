# Life, body and dignity

Review branch, December 21, 2026. The original site is preserved at [523b504](https://github.com/KevinHegg/gallows-to-dissection/tree/523b504f603140e13afe86042b740abd1de5e0ae). This branch starts with the five case files at c816eb4. The main page now introduces those five and Solomon Marable separately. [Pannell research note](pannell.md).

## What the counts mean

The working register spans 1865–1962. Of 481 rows, 477 have execution dates. The earliest documented year is 1866. Four rows retain old identifiers for cross-reference. John Kennedy escaped after a postponement, Arizona Wilson was shot by a policeman, Albert Neale duplicates Arthur Neal, and the row labeled Andrew Chabrol duplicated the March 1915 Halifax execution under a wrong name. The working sheet retains the evidence for each exclusion.

The comparison covers 1880–1948. There are 52 dated entries earlier and 29 later. Compare the number of electrocuted people across the full register (236) with the [penitentiary series description](https://arvasarchive.org/catalog/vi_vi00990_c02_c05). Matching totals do not verify individual identities. Two later hangings, Joel Payne in 1909 and William Turner in 1921, make a date-only rule unreliable.

| Recorded race | Executions | Board or school | Other disposition | Uncertain or missing | Board or school among classified cases |
| --- | ---: | ---: | ---: | ---: | ---: |
| Black | 331 | 167 | 107 | 57 | 167/274 (60.9%) |
| White | 62 | 11 | 44 | 7 | 11/55 (20.0%) |
| Unrecorded | 3 | 0 | 3 | 0 | 0/3 (0.0%) |
| Total | 396 | 178 | 154 | 64 | 178/332 (53.6%) |

Newspaper evidence resolved 12 of the previous 76 uncertain cases. Three reports name the University of Virginia. Nine describe another disposition. Leonard Clark remains among the 64 uncertain cases.

The master gives 179 affirmative entries in this period. The site counts Thornton Parker as uncertain because A0031 describes an anticipated transfer. Records naming a college as undertaker count as institutional links. A transfer cannot establish that dissection took place. The 28 Charlottesville and 41 Richmond links count people once each. Another 109 lack a named school. Two people lack a mapped trial locality. Their records still contribute to totals.

The comparison contains 93 people charged with rape or attempted rape alone or in combination, 92 of them Black. This is a different population from the original 93 Black men in the longer study. The three white men across the full register are John Perkins (rape), Luther Canter and George Hailey (both rape and murder). Check sentencing orders before attributing a death sentence in a combined case to a particular count.

## Reading the press map

Eight stories draw on a selection of 63 printings in 13 cities. The map has 65 entries because A0790 combines an Associated Press account, a dispatch and a newspaper quotation. Four pairs of article IDs each describe a single printing (A0139/A0142, A0735/A0736, A0772/A0773 and A0824/A0825). The project transcriptions supplied the credits. Some await independent review against the page images.

A0628 explicitly reproduces A0034. A0611 responds to the Staunton Vindicator. A0640 identifies a telegram, while A0639 and A0641 share its wording without identifying the service. A0642 and A0643 have matching wording and a common dateline. Neither provides a basis for an arrow from one Roanoke paper to the other.

The calendar uses publication dates. Locations are approximate. A named agency or a shared dateline cannot document the intermediate offices, wire route or physical handling of a clipping.

## Rebuilding and testing

Run the workbook build described in the README from a full checkout. The December 21 review used the four native Sheet tabs read in row order and a temporary workbook. The exhibit uses 511 distinct pre-1929 clippings. Entries marked as leads still require review. Later articles link to the source where available. The site supplies readings for 243 death records, links to 225 Ancestry records and reuses the 21 existing image pairs. These sets overlap. The record viewer matches certificates by the execution identifier, preserving variant spellings. Missing scans, indirect leads and excluded rows remain visible in the [build report](../data/build-report.txt). Do not upload the workbook, private links or additional scans without checking them.

Run `python tools/check_exhibit.py` with Playwright and Chromium installed. The checks cover the four viewport sizes, article restrictions, record references, six case links, the two maps, annual counts, search and certificate views. Revise the expected press selection if editing the curated examples in `js/exhibit.js`.
