# develop-stack: develop `8412ac04`

docs: use the current Lab on FHIR setting names in the OpenMRS page (#5760) (#5786)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/52458956016 · TZ UTC · 2026-12-29T14:01:32.093Z

**7 NEW FAILURE(S)**: 43 failing = 36 known + 7 new; 17 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 357 | 5 | 1 | 0 | 38 | 0 |
| census | 124 | 0 | 0 | 0 | 2 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 6 | 0 | 0 | 0 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 4 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1350 | 30 | 6 | 16 | 122 | 8 |
| multicomponent | 3 | 0 | 0 | 0 | 0 | 0 |
| ogc1192 | 9 | 0 | 0 | 0 | 0 | 0 |
| panel-leak | 5 | 0 | 0 | 0 | 0 | 0 |
| personas-admin | 16 | 0 | 0 | 0 | 0 | 0 |
| personas-roles | 16 | 0 | 0 | 0 | 1 | 0 |
| pr3987 | 10 | 0 | 0 | 0 | 1 | 0 |
| preflight | 4 | 0 | 0 | 0 | 0 | 0 |
| probe-combo | 3 | 0 | 0 | 0 | 0 | 0 |
| rbac | 57 | 0 | 0 | 0 | 4 | 0 |
| regression-chains | 99 | 7 | 0 | 1 | 3 | 0 |
| regression-seed | 16 | 0 | 0 | 0 | 0 | 0 |
| reval2 | 4 | 0 | 0 | 0 | 0 | 0 |
| revalidate | 3 | 0 | 0 | 0 | 0 | 0 |
| revalidate-unauth | 3 | 0 | 0 | 0 | 0 | 0 |
| rtype | 3 | 1 | 0 | 0 | 0 | 0 |
| workplan | 4 | 0 | 0 | 0 | 0 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- 489 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 250 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 235 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 142 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 66 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`
- 64 s `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-NET network resilience > TC-OEV4-NET-02 a 60 s outage shows Reconnecting and recovers, with no dead-end modal (R-NET-1, M12, was TC-NET-02)`
- 63 s `all-tc|test-catalog|tests/calculated-results-bounded.spec.ts|Calculated results run on the bounded evaluator (#4852) > TC-CALCB-01 a whole-number result is stored with no trailing .0`
- 60 s `modules|modules|tests/ogc-1515-part3.spec.ts|OGC-1515 part 3: searchable lists (#4929) > TC-1515-24 Study export: every offered study exports with each date type; an empty trends export answers 200`

## New failures (7)

- `all-tc|test-catalog|test-catalog-chaos-rules.spec.ts|Test Catalog chaos: Alerts (TC-CX-AL) > TC-CX-AL-01: lifecycle: create a rule, rename it, disable it, enable it, delete it; each step reads back`
- `modules|modules|tests/dashboard.spec.ts|Suite DASH-DEEP — Dashboard API Deep Validation (TC-DASH-DEEP) > TC-DASH-DEEP-03: Dashboard KPI values are numeric (non-negative)`
- `modules|modules|tests/ogc-1610-coded-calculations.spec.ts|OGC-1610: the calls calculate RESULT at result entry > TC-EBOV-04: Ebola Not detected with IC Detected gives Not detected; Marburg and IC both Not detected give Invalid, retest`
- `modules|modules|tests/order-entry-duplicate-patient.spec.ts|TC-DUPPAT-03 existing patient chosen from the search stays one patient (guard)`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-04: A merge completes and consolidates the duplicate`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-07b: the merge confirmation step lists the patients' identifiers`
- `modules|modules|tests/shipment-integrity.spec.ts|Sample Shipment integrity > TC-SHIPI-11: the Cancel Referral dialog names the destination and the test`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (17)

- `regression-chains|chain-e|tests/chains/chain-e-sample-validation-lifecycle.spec.ts|Chain E — Sample Validation Lifecycle > Step 6 — Patient report contains corrected value, not initial value (CROSS-LINK, ROUND-TRIP)`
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
- harness: 5
- lead: 4
- OGC-515: 1
- OGC-1782: 1
- R49: 1
- OGC-1446: 1
