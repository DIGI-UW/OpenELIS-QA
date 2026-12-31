# develop-stack: develop `f2b26afd`

feat(admin): edit the patient report's logos, signature and header lines in Report Management, and retire Printed Report Configuration (OGC-1111) (#5999)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/52904328650 · TZ UTC · 2026-12-31T07:08:05.147Z

**40 NEW FAILURE(S)**: 73 failing = 33 known + 40 new; 17 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 168 | 4 | 4 | 0 | 40 | 0 |
| census | 124 | 0 | 0 | 0 | 2 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 7 | 0 | 0 | 1 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 4 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1308 | 58 | 34 | 16 | 120 | 8 |
| multicomponent | 3 | 0 | 0 | 0 | 0 | 0 |
| ogc1192 | 9 | 0 | 0 | 0 | 0 | 0 |
| panel-leak | 5 | 0 | 0 | 0 | 0 | 0 |
| personas-admin | 16 | 0 | 0 | 0 | 0 | 0 |
| personas-roles | 16 | 0 | 0 | 0 | 1 | 0 |
| pr3987 | 10 | 0 | 0 | 0 | 1 | 0 |
| preflight | 4 | 0 | 0 | 0 | 0 | 0 |
| probe-combo | 3 | 0 | 0 | 0 | 0 | 0 |
| rbac | 57 | 0 | 0 | 0 | 4 | 0 |
| regression-chains | 98 | 8 | 0 | 0 | 4 | 0 |
| regression-seed | 16 | 0 | 0 | 0 | 0 | 0 |
| reval2 | 4 | 0 | 0 | 0 | 0 | 0 |
| revalidate | 3 | 0 | 0 | 0 | 0 | 0 |
| revalidate-unauth | 3 | 0 | 0 | 0 | 0 | 0 |
| rtype | 3 | 1 | 0 | 0 | 0 | 0 |
| workplan | 2 | 2 | 2 | 0 | 1 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 468 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 233 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 218 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 133 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 64 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`
- 63 s `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-02 Workplan Panel Type: type to search, pick, worklist loads`
- 63 s `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-03 Workplan Unit Type: type to search, pick, worklist loads`

## New failures (40)

- `modules|modules|tests/cphl-field-report.spec.ts|Results entry Method list (OGC-1614) > TC-CPHL-31: the Method list offers the test's linked active methods, A to Z`
- `modules|modules|tests/dashboard.spec.ts|Suite DASH-DEEP — Dashboard API Deep Validation (TC-DASH-DEEP) > TC-DASH-DEEP-03: Dashboard KPI values are numeric (non-negative)`
- `modules|modules|tests/eqa-participant-deep.spec.ts|EQA participant lane, deep (TC-EQAPT) > TC-EQAPT-03: two panel items are received through the order flow and linked to the cycle`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-01 Workplan Test Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-02 Workplan Panel Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-03 Workplan Unit Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: the calls calculate RESULT at result entry > TC-EBOV-04: Ebola Not detected with IC Detected gives Not detected; Marburg and IC both Not detected give Invalid, retest`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-04: A merge completes and consolidates the duplicate`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-07b: the merge confirmation step lists the patients' identifiers`
- `modules|modules|tests/performance.spec.ts|Phase 4 — X-DEEP: Performance > TC-X-DEEP-02: Large dropdown renders`
- `modules|modules|tests/reports-openpdf.spec.ts|Aggregate reports (IndicatorReport, StatisticsReport, ValidationBacklogReport) > TC-RPTPDF-20 Statistics Report counts this month's validated tests, on the next paper size up`
- `modules|modules|tests/reports-openpdf.spec.ts|Printed workplans (WorkplanPdf) > TC-RPTPDF-30 Workplan by unit prints the unit and every row the screen listed`
- `modules|modules|tests/shipment-integrity.spec.ts|Sample Shipment integrity > TC-SHIPI-11: the Cancel Referral dialog names the destination and the test`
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
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-08: priority levels are distinct values, not one repeated label`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-09: a workplan longer than one page shows its pages and a Total Tests line`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-10: Total Tests counts the whole queue and Print Workplan prints every page`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-rules.spec.ts|Test Catalog chaos: Alerts (TC-CX-AL) > TC-CX-AL-01: lifecycle: create a rule, rename it, disable it, enable it, delete it; each step reads back`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-1: every unit in the picker answers without a 5xx`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-2: a 5xx on the workplan query must not unmount the app`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (17)

- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-home: Home dashboard has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-enter-order: Enter Order (v4) has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-results: Results Entry has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-validation: Validation has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-patient: Patient Management has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-pathology-dashboard: Pathology dashboard has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-pathology-case: Pathology case view has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-eqa-my-cycles: EQA My Cycles has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-inventory: Inventory Management has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-storage: Storage Management has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-locations: Locations & Organizations has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-admin: Admin landing has no new serious or critical WCAG violations`
- `modules|modules|tests/a11y-axe-scan.spec.ts|Accessibility scan, WCAG 2.1 A/AA (TC-AXE) > TC-AXE-alerts: Alerts has no new serious or critical WCAG violations`
- `modules|modules|tests/locations-organizations.spec.ts|Locations & Organizations (OGC-1363) > TC-LORG-29: malformed files are refused with a reason, never a 500 (FR-F7)`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: coded calculated values (Ebola and Marburg PCR) > TC-EBOV-02: a calculated-values file loads coded rules that read each call and write an answer to RESULT`
- `modules|modules|tests/pathology-workflow.spec.ts|Pathology workflow (TC-PATHW) > TC-IHCW-06: an empty IHC case cannot be saved as Completed`
- `deep||test-catalog-mgmt-deep.spec.ts|TC-DEEP-PANEL-ASSIGN: assign test to a panel reads back via REST [ROUND-TRIP]`

## Known reds by ticket

- OGC-730: 12
- ci-env: 10
- harness: 4
- lead: 3
- OGC-1782: 1
- R49: 1
- OGC-1446: 1
- OGC-515: 1
