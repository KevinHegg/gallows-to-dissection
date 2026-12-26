# Life, body and dignity

December 23, 2026 · pardon-revision. The [starting edition](https://github.com/KevinHegg/gallows-to-dissection/tree/f1447d11c64d70ca99b04fdc00e719ce182abd49) has six illustrated stories and 477 case files. [Pannell research note](pannell.md).

## What the counts mean

The working register spans 1865–1962. Of 485 rows, 481 have execution dates. The earliest documented year is 1866. Four rows retain old identifiers for cross-reference. John Kennedy escaped after a postponement, Arizona Wilson was shot by a policeman, Albert Neale duplicates Arthur Neal, and the row labeled Andrew Chabrol duplicated the March 1915 Halifax execution under a wrong name. The working sheet retains the evidence for each exclusion.

The comparison covers 1880–1948. There are 54 dated entries earlier and 29 later. Compare the number of electrocuted people across the full register (236) with the [penitentiary series description](https://arvasarchive.org/catalog/vi_vi00990_c02_c05). Matching totals do not verify individual identities. Two later hangings, Joel Payne in 1909 and William Turner in 1921, make a date-only rule unreliable.

| Recorded race | Executions | Board or school | Other disposition | Uncertain or missing | Board or school among classified cases |
| --- | ---: | ---: | ---: | ---: | ---: |
| Black | 331 | 165 | 105 | 61 | 165/270 (61.1%) |
| White | 62 | 9 | 43 | 10 | 9/52 (17.3%) |
| unknown | 3 | 0 | 3 | 0 | 0/3 (0.0%) |
| Total | 396 | 174 | 151 | 71 | 174/325 (53.5%) |

For all years the [register](../data/research-register.csv) records 176 transfers to the Board or a school, 186 other dispositions and 120 unresolved. The denominator above includes classified cases only. A pre-1884 transfer to a school predates the Board. A transfer does not prove dissection. A0031, A0661–62, H0072, H0232, A0837, A0747, A0829, A0851, A0418, A0850 and A0843 leave seven dispositions uncertain. The capture for Morris Cremeans (A0423) does not establish custody either. His category is now Unknown.

Of 1,242 newspaper catalog rows, 956 have readings representing 892 distinct clippings. The New York Herald’s June 17, 1873 report (A0965) supplies Archie Johnson’s previously unresolved burial disposition and contemporary family leads. There are 286 leads, index entries or other rows without readings. The [audit](../data/evidence-audit.csv) links 249 death records (251 pages), 66 CourtListener entries (nine provisional) for 62 people and 236 prison file descriptions. Several names in a finding aid may share a folder. The 1880–1948 chart includes 93 rape-related entries across all races, 92 Black, including murder combinations. See the [separate 1908–1951 comparison](rape-1908-1951.md).

Nationwide June 1867–March 1868 Newspapers.com searches for Thomas H. Laurence, Lawrence and Prewitt/Pruitt supplied no identified execution report; the county court order and death registers remain the priority. Broad OCR results are not exhaustive.

## Sources and reproducibility

See [build instructions](../README.md) and [build report](../data/build-report.txt). The site groups a repeated image once and combines A0187 and A0695. Related printings do not count as independent testimony. Press map links describe a possible route for a report. A similar story in two newspapers alone cannot establish which editor copied the other.

The occupation values are [Espy V21 labels](https://web.stanford.edu/group/ssds/dewidocs/icpsr8451/cb8451.pdf). The original code and page references remain alongside each decoded value. Offense standardization changes spacing and the order of robbery and murder. See crime_original for the prior wording.

## Petition review

The selection uses dated execution records throughout the full register, recorded sex Male and race Black, with rape anywhere in the offense label and murder absent. The result is 100. Seven of them, the Martinsville Seven, were pardoned on August 31, 2021 and carry that note. The other 93 are listed for review. All 100 contain a public trial section with source links. A separate list retains eight murder combinations and Arthur Neal (A0782). Run `python tools/pardon_review.py export.xlsx` to verify this against the private review.

Use these as research leads, never as a count of confirmed rape convictions. H0257 reports that the jury convicted Henry Williams of robbery and the reporter expected a separate charge to be dropped. In the Dobie case, [the opinion](https://www.courtlistener.com/opinion/1209390/dobie-v-commonwealth/) and [prison file description](https://arvasarchive.org/catalog/vi_vi00990_c02_c05_c225) name Lloyd Junius Dobie. The death certificate names Floyd J. Dobie. Verify identity before attributing the plea proceedings to the person on the certificate.

The December 23 review links all 93 files to at least one newspaper reading. The Dobie link remains provisional. All 93 now have at least one [report published before execution](record-search.md#reports-before-execution). Some describe only an arrest, a sentence or a reprieve. The July account of Johnnie Edward James (A0869) reports first-degree murder. The October account (A0880) names rape and murder. Check the judgment before counting the conviction under either offense. These counts exclude contextual matches. A newspaper date is not a trial date. Days use calendar differences only where timing is documented. Where a report supplies only a weekday or a relative interval the review identifies the calculation or leaves the value open. The review assesses the documentation for further inquiry. It makes no determination of guilt.


December 25, 2026: original Northampton County court orders confirm Abel Anthony was executed in 1868. The scheduled date is July 24; the actual day is provisional, and the final body disposition remains unknown. This adds a register record, not a case to the established 93-person pardon-review cohort.
