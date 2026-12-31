# develop-stack: develop `a92d5aa2`

feat(workplan): named QC layouts lay out a batch run (OGC-1200) (#6023)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/52976244476 · TZ UTC · 2026-12-31T16:13:15.927Z

**49 NEW FAILURE(S)**: 80 failing = 31 known + 49 new; 19 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 168 | 5 | 4 | 0 | 40 | 0 |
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
| modules | 1302 | 63 | 42 | 18 | 128 | 8 |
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

- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 540 s `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- 463 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 296 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 237 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 224 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 141 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 92 s `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-NET network resilience > TC-OEV4-NET-02 a 60 s outage shows Reconnecting and recovers, with no dead-end modal (R-NET-1, M12, was TC-NET-02)`
- 65 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`

## New failures (49)

- `modules|modules|tests/cphl-field-report.spec.ts|Results entry Method list (OGC-1614) > TC-CPHL-31: the Method list offers the test's linked active methods, A to Z`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Deep GET Endpoint Structure (Phase 31) > TC-DEEP-02: WorkPlanByTest returns form with testTypes`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Deep GET Endpoint Structure (Phase 31) > TC-DEEP-03: WorkPlanByPanel returns form with panelTypes`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Parameterized GET Tests (Phase 31) > TC-DEEP-12: WorkPlanByTest accepts ?type=Hematology parameter`
- `modules|modules|tests/deep-endpoint-testing.spec.ts|Parameterized GET Tests (Phase 31) > TC-DEEP-13: WorkPlanByTest accepts ?testTypeID=36 parameter`
- `modules|modules|tests/eqa-participant-deep.spec.ts|EQA participant lane, deep (TC-EQAPT) > TC-EQAPT-03: two panel items are received through the order flow and linked to the cycle`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-01 Workplan Test Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-02 Workplan Panel Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1515-searchable-lists.spec.ts|OGC-1515 part 1: searchable lists (#4922) > TC-1515-03 Workplan Unit Type: type to search, pick, worklist loads`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: the calls calculate RESULT at result entry > TC-EBOV-04: Ebola Not detected with IC Detected gives Not detected; Marburg and IC both Not detected give Invalid, retest`
- `modules|modules|tests/order-entry-duplicate-patient.spec.ts|TC-DUPPAT-03 existing patient chosen from the search stays one patient (guard)`
- `modules|modules|tests/order-entry-v4-acceptance.spec.ts|OGC-1423 Refer Out from Prepare Samples > TC-OEV4-REF-03 every tube referred: order entry finishes at Prepare Samples and the test leaves the worklist`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-04: A merge completes and consolidates the duplicate`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-07b: the merge confirmation step lists the patients' identifiers`
- `modules|modules|tests/performance.spec.ts|Phase 4 — X-DEEP: Performance > TC-X-DEEP-02: Large dropdown renders`
- `modules|modules|tests/reports-openpdf.spec.ts|Patient Status Report (PatientResultsPdf) > TC-RPTPDF-02 results, flags, ranges and units print as stored; Complete vs Partial per order`
- `modules|modules|tests/reports-openpdf.spec.ts|Patient Status Report (PatientResultsPdf) > TC-RPTPDF-03 unvalidated results are not printed; a rejected sample says so`
- `modules|modules|tests/reports-openpdf.spec.ts|Printed workplans (WorkplanPdf) > TC-RPTPDF-30 Workplan by unit prints the unit and every row the screen listed`
- `modules|modules|tests/reports-openpdf.spec.ts|Printed Reports Configuration: paper size and page numbers > TC-RPTPDF-50 Letter with page numbers: the reports follow the setting, then the saved settings come back`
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
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-07: a seeded order reaches a panel or test queue`
- `modules|modules|tests/workplan.spec.ts|Relocated from gap-suites > TC-WPP-08: priority levels are distinct values, not one repeated label`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-09: a workplan longer than one page shows its pages and a Total Tests line`
- `modules|modules|tests/workplan.spec.ts|Workplan paging, total and print (OGC-1647) > TC-WPP-10: Total Tests counts the whole queue and Print Workplan prints every page`
- `regression-chains|chain-t|tests/chains/chain-t-workplan-worklist.spec.ts|Chain T — Workplan worklist > Step 2 — WorkPlanByTestSection returns the unit worklist (ROUND-TRIP)`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-03: the session ends while editing basic-info: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-04: the session ends while editing sample-results: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-access.spec.ts|Test Catalog chaos: permissions and session (TC-CX-PS) > TC-CX-PS-05: the session ends while editing storage: Save is not shown as saved, nothing is written, and the typing is not thrown away`
- `all-tc|test-catalog|test-catalog-chaos-rules.spec.ts|Test Catalog chaos: Alerts (TC-CX-AL) > TC-CX-AL-01: lifecycle: create a rule, rename it, disable it, enable it, delete it; each step reads back`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-1: every unit in the picker answers without a 5xx`
- `workplan|workplan|tests/workplan-by-unit-crash.spec.ts|TC-WP-UNIT — Workplan By Unit > TC-WP-UNIT-2: a 5xx on the workplan query must not unmount the app`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (19)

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
- `modules|modules|tests/reflex-testing.spec.ts|Reflex Tests Management (Phase 28) > TC-REFLEX-04b: POST /rest/reflexrule creates a new rule via API`
- `modules|modules|tests/reflex-testing.spec.ts|Reflex Rule Lifecycle Tests (Phase 28 Extended) > TC-REFLEX-07: Create reflex rule and verify it appears in GET /rest/reflexrules`
- `modules|modules|tests/reflex-testing.spec.ts|Reflex Rule Lifecycle Tests (Phase 28 Extended) > TC-REFLEX-09: Inactive reflex rule is visible in the list`
- `deep||test-catalog-mgmt-deep.spec.ts|TC-DEEP-PANEL-ASSIGN: assign test to a panel reads back via REST [ROUND-TRIP]`

## Known reds by ticket

- ci-env: 10
- OGC-730: 9
- harness: 5
- lead: 3
- OGC-1782: 1
- R49: 1
- OGC-1446: 1
- OGC-515: 1
