# develop-stack: develop `44acd830`

test(reflex): add standalone MockMvc tests for TestReflexRuleRestController (#5585) (#5587)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/50575792145 · TZ UTC · 2026-12-20T12:58:07.428Z

**1 NEW FAILURE(S)**: 53 failing = 52 known + 1 new; 1 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 358 | 4 | 0 | 0 | 36 | 0 |
| census | 124 | 0 | 0 | 0 | 2 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 6 | 0 | 0 | 0 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 3 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1338 | 40 | 1 | 1 | 114 | 8 |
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

- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 474 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 240 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 225 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 136 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 65 s `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-53: Not ordered after all clears the mark and the item is critical again; it is disabled when nothing selected is on order`
- 63 s `all-tc|test-catalog|tests/calculated-results-bounded.spec.ts|Calculated results run on the bounded evaluator (#4852) > TC-CALCB-01 a whole-number result is stored with no trailing .0`
- 62 s `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-NET network resilience > TC-OEV4-NET-02 a 60 s outage shows Reconnecting and recovers, with no dead-end modal (R-NET-1, M12, was TC-NET-02)`
- 57 s `modules|modules|tests/order-entry-state.spec.ts|Order entry — state reset and lab number lifecycle (TC-OE) > TC-OE-05: nothing must be posted while the form sits untouched`

## New failures (1)

- `modules|modules|tests/reference-lab-results-fhir-contract.spec.ts|Reference Lab Results — FHIR contract (OGC-802 / 805 / 809) > RLR-FHIR-03 [OGC-809]: the browser-reachable FHIR facade does not serve Task`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (1)

- `modules|modules|tests/pathology-workflow.spec.ts|Pathology workflow (TC-PATHW) > TC-IHCW-06: an empty IHC case cannot be saved as Completed`

## Known reds by ticket

- OGC-1782: 14
- OGC-730: 12
- ci-env: 12
- lead: 5
- harness: 5
- OGC-1805: 1
- R49: 1
- OGC-1446: 1
- OGC-515: 1
