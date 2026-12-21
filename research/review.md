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

### Coverage over time

The opening map follows the [threatened lynchings exhibit](https://kevinhegg.github.io/virginia-threats-dashboard/newspaper-network/#network). Each line connects the approximate trial locality to a newspaper town. Its direction in playback illustrates geographic reach. A separate map shows the editorial evidence for transmission.

The present index provides 418 case entries after unread leads are set aside. Of those, 400 entries for 245 people have usable geography and a linked source. The 18 exclusions include 13 worksheet notes, Marcus Hawley (A0002, no trial locality), Evening News, News and Virginia Star (A0128, A0245 and A0250, publication place unconfirmed), and A0784 (does not name Sam Pannell). A further 35 selected Virginia policy entries contribute at the newspaper end only. Together the 435 entries represent 36 newspaper towns and 221 distinct trial-locality and newspaper-town pairs. Some entries share a newspaper page. Richmond's 209 entries reflect the scope of this collection. The map cannot establish what fraction of all reporting came from Richmond.

The published metadata for “Alexandria, D.C.” identifies the Alexandria Gazette. It is placed at Alexandria, Virginia. The town list in `js/coverage.js` resolves short titles and supplements the independent city coordinates from the execution map. The Library of Congress catalog entry for the Charlotte Gazette (LCCN sn85025300) locates the 1908 and 1910 issues in Charlotte Court House.

The rust overlay uses terms in the recorded passages and a supplemental list of article IDs including later pages where only a summary can be displayed. It is an aid to finding coverage, independent of the register's classification of disposition. Recheck new passages and short titles with each workbook refresh. Playback advances through 156 occupied publication quarters, allowing more time for larger groups. The slider includes intervening quarters.

### Dispatches and reprints

Eight stories draw on a selection of 63 printings in 13 cities. The map has 65 entries because A0790 combines an Associated Press account, a dispatch and a newspaper quotation. Four pairs of article IDs each describe a single printing (A0139/A0142, A0735/A0736, A0772/A0773 and A0824/A0825). The project transcriptions supplied the credits. Some await independent review against the page images.

A0628 explicitly reproduces A0034. A0611 responds to the Staunton Vindicator. A0640 identifies a telegram, while A0639 and A0641 share its wording without identifying the service. A0642 and A0643 have matching wording and a common dateline. Neither provides a basis for an arrow from one Roanoke paper to the other.

The calendar uses publication dates. Locations are approximate. A named agency or a shared dateline cannot document the intermediate offices, wire route or physical handling of a clipping.

## Rebuilding and testing

Run the workbook build described in the README from a full checkout. The December 21 review used the four native Sheet tabs read in row order and a temporary workbook. The exhibit uses 512 distinct pre-1929 clippings. Entries marked as leads still require review. Newspaper citations stay on the site. Local images appear alongside their readings or research notes. The site supplies readings for 243 death records, and displays available scans locally. These sets overlap. The record viewer matches certificates by the execution identifier, preserving variant spellings. Missing scans, indirect leads and excluded rows remain visible in the [build report](../data/build-report.txt). Do not upload the workbook, private links or additional scans without checking them.

Run `python tools/check_exhibit.py` with Playwright and Chromium installed. The checks cover the four viewport sizes, article restrictions, record references, six case links, the execution and press maps, annual counts, search and certificate views. Reconcile totals in the tests after checking any changes to the article index or the selections in `js/coverage.js` and `js/exhibit.js`.
