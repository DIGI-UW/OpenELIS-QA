# develop-stack: develop `fb220cb6`

feat(analyzers): required checks and service status (OGC-1015 slice 3) (#6115)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/53300460124 · TZ UTC · 2027-01-02T15:20:36.994Z

**52 NEW FAILURE(S)**: 82 failing = 30 known + 52 new; 2 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 169 | 3 | 3 | 0 | 40 | 0 |
| census | 124 | 0 | 0 | 0 | 1 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 7 | 0 | 0 | 0 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 3 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 0 | 0 |
| modules | 1323 | 67 | 46 | 2 | 133 | 8 |
| multicomponent | 3 | 0 | 0 | 0 | 0 | 0 |
| ogc1192 | 9 | 0 | 0 | 0 | 0 | 0 |
| panel-leak | 5 | 0 | 0 | 0 | 0 | 0 |
| personas-admin | 16 | 0 | 0 | 0 | 0 | 0 |
| personas-roles | 16 | 0 | 0 | 0 | 1 | 0 |
| pr3987 | 10 | 0 | 0 | 0 | 0 | 0 |
| preflight | 4 | 0 | 0 | 0 | 0 | 0 |
| probe-combo | 3 | 0 | 0 | 0 | 0 | 0 |
| rbac | 57 | 0 | 0 | 0 | 4 | 0 |
| regression-chains | 95 | 9 | 1 | 0 | 4 | 0 |
| regression-seed | 16 | 0 | 0 | 0 | 0 | 0 |
| reval2 | 4 | 0 | 0 | 0 | 0 | 0 |
| revalidate | 3 | 0 | 0 | 0 | 0 | 0 |
| revalidate-unauth | 3 | 0 | 0 | 0 | 0 | 0 |
| rtype | 3 | 1 | 0 | 0 | 0 | 0 |
| workplan | 2 | 2 | 2 | 0 | 1 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 472 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 238 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 221 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 167 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 141 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 82 s `modules|modules|tests/result-alerts.spec.ts|Alerts and notices a released result sends (TC-RALERT) > TC-RALERT-07: a patient gets one ready notice, after the last test is released; one with no email is recorded as Skipped`
- 66 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`

## New failures (52)

- `modules|modules|tests/cphl-field-report.spec.ts|Results entry Method list (OGC-1614) > TC-CPHL-31: the Method list offers the test's linked active methods, A to Z`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Deep GET Endpoint Structure (Phase 31) > TC-DEEP-02: WorkPlanByTest returns form with testTypes`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Deep GET Endpoint Structure (Phase 31) > TC-DEEP-03: WorkPlanByPanel returns form with panelTypes`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Parameterized GET Tests (Phase 31) > TC-DEEP-12: WorkPlanByTest accepts ?type=Hematology parameter`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Parameterized GET Tests (Phase 31) > TC-DEEP-13: WorkPlanByTest accepts ?testTypeID=36 parameter`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-01 Workplan Test Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-02 Workplan Panel Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-03 Workplan Unit Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: the calls calculate RESULT at result entry > TC-EBOV-06: with the call missing RESULT stays empty and the test stays open; entering the call completes it`
- `modules|modules|tests/order-entry-v4-acceptance.spec.ts|OGC-1423 Refer Out from Prepare Samples > TC-OEV4-REF-03 every tube referred: order entry finishes at Prepare Samples and the test leaves the worklist`
- `modules|modules|tests/performance.spec.ts|Phase 4 — X-DEEP: Performance > TC-X-DEEP-02: Large dropdown renders`
- `modules|modules|tests/reference-lab-results-fhir-contract.spec.ts|Reference Lab Results — FHIR contract (OGC-802 / 805 / 809) > RLR-FHIR-03 [OGC-809]: the browser-reachable FHIR facade does not serve Task`
- `modules|modules|tests/reflex-refusal-and-section-category.spec.ts|TC-FSEC-01: every FHIR Observation names a lab unit this lab has`
- `modules|modules|tests/reflex-refusal-and-section-category.spec.ts|Reflex rule refusals (TC-RFXV) > TC-RFXV-02: the reflex editor shows the reason a rule was refused`
- `modules|modules|tests/reports-openpdf.spec.ts|Patient Status Report (PatientResultsPdf) > TC-RPTPDF-02 results, flags, ranges and units print as stored; Complete vs Partial per order`
- `modules|modules|tests/reports-openpdf.spec.ts|Patient Status Report (PatientResultsPdf) > TC-RPTPDF-03 unvalidated results are not printed; a rejected sample says so`
- `modules|modules|tests/reports-openpdf.spec.ts|Printed workplans (WorkplanPdf) > TC-RPTPDF-30 Workplan by unit prints the unit and every row the screen listed`
- `modules|modules|tests/reports-openpdf.spec.ts|Printed Reports Configuration: paper size and page numbers > TC-RPTPDF-50 Letter with page numbers: the reports follow the setting, then the saved settings come back`
- `modules|modules|tests/result-alerts.spec.ts|Alerts and notices a released result sends (TC-RALERT) > TC-RALERT-07: a patient gets one ready notice, after the last test is released; one with no email is recorded as Skipped`
- `modules|modules|tests/results-save-all-and-notes.spec.ts|Results page: Save all and phrases in notes > TC-SAVEALL-04: with signatures on, one ceremony gives each result a signature of its own`
- `modules|modules|tests/system-misc.spec.ts|FHIR Integration (TC-EO) > TC-EO-01: FHIR metadata endpoint responds`
- `modules|modules|tests/system-misc.spec.ts|Suite AM — Analyzers > TC-ANZ-01: Analyzer List screen loads`
- `modules|modules|tests/system-misc.spec.ts|Suite AM — Analyzers > TC-ANZ-02: Analyzer list shows instruments`
- `modules|modules|tests/system-misc.spec.ts|Phase 4 — M-DEEP: Analyzer Interactions > TC-M-DEEP-01: Analyzer search filters the list`
- `modules|modules|tests/workplan-deep.spec.ts|Suite AJ — Workplan By Panel/Priority Core (TC-WPD) > TC-WPD-01: Workplan By Panel page is reachable`
- `modules|modules|tests/workplan-deep.spec.ts|Suite AJ — Workplan By Panel/Priority Core (TC-WPD) > TC-WPD-02: Workplan By Panel has panel selector with ≥40 options`
- `modules|modules|tests/workplan-deep.spec.ts|Suite N-DEEP-EXT — Workplan Deep Extended (TC-WPD-06–10) > TC-WPD-06: WorkPlanByTest has ≥200 test types in dropdown`
- `modules|modules|tests/workplan-deep.spec.ts|Suite N-DEEP-EXT — Workplan Deep Extended (TC-WPD-06–10) > TC-WPD-07: WorkPlanByTestSection has ≥5 section options`
- `modules|modules|tests/workplan.spec.ts|Workplan and Sample Tracking (TC-WP) > TC-WP-01: the application advertises the four workplan routes, and each renders`
- `modules|modules|tests/workplan.spec.ts|Workplan and Sample Tracking (TC-WP) > TC-WP-02: each workplan selector is populated from its own display list`
- `modules|modules|tests/workplan.spec.ts|Workplan and Sample Tracking (TC-WP) > TC-WP-03: a seeded order appears in the workplan for the test it ordered`
- `modules|modules|tests/workplan.spec.ts|Workplan and Sample Tracking (TC-WP) > TC-WP-04: the workplan queue is scoped to the selection, not the whole lab`
- `modules|modules|tests/workplan.spec.ts|Suite AI — Workplan By Panel & By Priority > TC-WPP-01: By Panel renders its own screen`
- `modules|modules|tests/workplan.spec.ts|Suite AI — Workplan By Panel & By Priority > TC-WPP-02: the panel selector offers real panels from PANELS`
- `modules|modules|tests/workplan.spec.ts|Suite AI — Workplan By Panel & By Priority > TC-WPP-03: selecting a panel queries that panel`
- `modules|modules|tests/workplan.spec.ts|Suite AI — Workplan By Panel & By Priority > TC-WPP-04: By Priority renders its own screen`
- `modules|modules|tests/workplan.spec.ts|Suite AI — Workplan By Panel & By Priority > TC-WPP-05: every priority level can be queried`
- `modules|modules|tests/workplan.spec.ts|Phase 4 — J-DEEP: Workplan Interaction Tests > TC-J-DEEP-01: By Test — the selection drives the query parameter`
- `modules|modules|tests/workplan.spec.ts|Phase 4 — J-DEEP: Workplan Interaction Tests > TC-J-DEEP-02: By Panel — the selection drives the query parameter`
- `modules|modules|tests/workplan.spec.ts|Phase 5 — N-DEEP: Workplan Interaction Tests > TC-N-DEEP-01: By Test offers every test the user may work on, not a truncated list`
- `modules|modules|tests/workplan.spec.ts|Phase 5 — N-DEEP: Workplan Interaction Tests > TC-N-DEEP-02: By Panel renders what the endpoint actually returned`
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-06: the panel selector matches the PANELS display list exactly`
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-07: a seeded order reaches a panel or test queue`
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-08: priority levels are distinct values, not one repeated label`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-09: a workplan longer than one page shows its pages and a Total Tests line`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-10: Total Tests counts the whole queue and Print Workplan prints every page`
- `regression-chains|chain-t|tests/chains/chain-t-workplan-worklist.spec.ts|Chain T — Workplan worklist > Step 2 — WorkPlanByTestSection returns the unit worklist (ROUND-TRIP)`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-1: every unit in the picker answers without a 5xx`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-2: a 5xx on the workplan query must not unmount the app`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (2)

- `modules|modules|tests/pathology-workflow.spec.ts|Pathology workflow (TC-PATHW) > TC-IHCW-06: an empty IHC case cannot be saved as Completed`
- `modules|modules|tests/programs-admin.spec.ts|Programs admin (TC-PRGW) > TC-PRGW-03: Order Programs lists each order once`

## Known reds by ticket

- ci-env: 10
- OGC-730: 9
- harness: 4
- lead: 3
- OGC-1782: 1
- OGC-1803: 1
- OGC-1446: 1
- OGC-515: 1
