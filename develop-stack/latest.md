# develop-stack: develop `7a32f3e4`

test(pathology): the stable list key tests mock the lab unit technician list (#5978)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/52722841420 · TZ Pacific/Port_Moresby · 2026-12-30T15:22:12.032Z

**8 NEW FAILURE(S)**: 45 failing = 37 known + 8 new; 16 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 357 | 5 | 1 | 0 | 39 | 0 |
| census | 124 | 0 | 0 | 0 | 3 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 6 | 0 | 0 | 0 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 3 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1335 | 31 | 7 | 16 | 103 | 8 |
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
| workplan | 4 | 0 | 0 | 0 | 0 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- 456 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 229 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 209 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 131 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 90 s `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-NET network resilience > TC-OEV4-NET-02 a 60 s outage shows Reconnecting and recovers, with no dead-end modal (R-NET-1, M12, was TC-NET-02)`
- 65 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`
- 63 s `all-tc|test-catalog|tests/calculated-results-bounded.spec.ts|Calculated results run on the bounded evaluator (#4852) > TC-CALCB-01 a whole-number result is stored with no trailing .0`
- 56 s `modules|modules|tests/order-entry-state.spec.ts|Order entry — state reset and lab number lifecycle (TC-OE) > TC-OE-05: nothing must be posted while the form sits untouched`

## New failures (8)

- `modules|modules|tests/eqa-participant-deep.spec.ts|EQA participant lane, deep (TC-EQAPT) > TC-EQAPT-03: two panel items are received through the order flow and linked to the cycle`
- `modules|modules|tests/management-overview.spec.ts|Management Overview: API > TC-MGMT-03 the subtitle count and the Total samples tile agree, and match the database (guard)`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: the calls calculate RESULT at result entry > TC-EBOV-04: Ebola Not detected with IC Detected gives Not detected; Marburg and IC both Not detected give Invalid, retest`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-04: A merge completes and consolidates the duplicate`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-07b: the merge confirmation step lists the patients' identifiers`
- `modules|modules|tests/reports-openpdf.spec.ts|Aggregate reports (IndicatorReport, StatisticsReport, ValidationBacklogReport) > TC-RPTPDF-20 Statistics Report counts this month's validated tests, on the next paper size up`
- `modules|modules|tests/shipment-integrity.spec.ts|Sample Shipment integrity > TC-SHIPI-11: the Cancel Referral dialog names the destination and the test`
- `all-tc|test-catalog|test-catalog-chaos-rules.spec.ts|Test Catalog chaos: Alerts (TC-CX-AL) > TC-CX-AL-01: lifecycle: create a rule, rename it, disable it, enable it, delete it; each step reads back`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (16)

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

## Known reds by ticket

- OGC-730: 12
- ci-env: 11
- lead: 5
- harness: 5
- OGC-1782: 1
- R49: 1
- OGC-1446: 1
- OGC-515: 1
