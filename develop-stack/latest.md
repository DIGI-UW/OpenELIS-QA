# develop-stack: develop `7888856a`

fix(analyzer): a decision on a test takes its re-exported copy out of review (OGC-1667) (#5430)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/48161398857 · TZ UTC · 2026-12-09T00:12:27.132Z

**3 NEW FAILURE(S)**: 61 failing = 58 known + 3 new; 20 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 358 | 4 | 1 | 2 | 36 | 0 |
| census | 124 | 0 | 0 | 0 | 5 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 6 | 0 | 0 | 2 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 18 | 0 | 0 | 0 | 4 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 3 | 0 | 0 | 0 | 0 | 0 |
| guards | 19 | 0 | 0 | 0 | 4 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1367 | 46 | 1 | 5 | 121 | 8 |
| multicomponent | 3 | 0 | 0 | 0 | 0 | 0 |
| ogc1192 | 9 | 0 | 0 | 0 | 0 | 0 |
| panel-leak | 5 | 0 | 0 | 0 | 0 | 0 |
| personas-admin | 16 | 0 | 0 | 3 | 0 | 0 |
| personas-roles | 16 | 0 | 0 | 1 | 1 | 0 |
| pr3987 | 13 | 0 | 0 | 2 | 1 | 0 |
| preflight | 4 | 0 | 0 | 0 | 0 | 0 |
| probe-combo | 3 | 0 | 0 | 0 | 0 | 0 |
| qa | 0 | 1 | 0 | 0 | 0 | 0 |
| rbac | 57 | 0 | 0 | 0 | 4 | 0 |
| regression-chains | 98 | 9 | 1 | 4 | 3 | 0 |
| regression-seed | 16 | 0 | 0 | 0 | 0 | 0 |
| reval2 | 4 | 0 | 0 | 0 | 0 | 0 |
| revalidate | 3 | 0 | 0 | 0 | 0 | 0 |
| revalidate-unauth | 3 | 0 | 0 | 0 | 0 | 0 |
| rtype | 3 | 1 | 0 | 1 | 0 | 0 |
| workplan | 4 | 0 | 0 | 0 | 0 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- 487 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 260 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 241 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 145 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 96 s `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-12: Fill order details (dates, requester, site)`
- 90 s `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-NET network resilience > TC-OEV4-NET-02 a 60 s outage shows Reconnecting and recovers, with no dead-end modal (R-NET-1, M12, was TC-NET-02)`
- 64 s `all-tc|test-catalog|tests/calculated-results-bounded.spec.ts|Calculated results run on the bounded evaluator (#4852) > TC-CALCB-01 a whole-number result is stored with no trailing .0`
- 57 s `modules|modules|tests/order-entry-state.spec.ts|Order entry — state reset and lab number lifecycle (TC-OE) > TC-OE-05: nothing must be posted while the form sits untouched`

## New failures (3)

- `modules|modules|tests/pathology-workflow.spec.ts|Pathology workflow (TC-PATHW) > TC-IHCW-06: an empty IHC case cannot be saved as Completed`
- `regression-chains|chain-e|tests/chains/chain-e-sample-validation-lifecycle.spec.ts|Chain E — Sample Validation Lifecycle > Step 6 — Patient report contains corrected value, not initial value (CROSS-LINK, ROUND-TRIP)`
- `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (20)

- `modules|modules|tests/admin-config.spec.ts|Admin Configuration (TC-ADMIN) > TC-ADMIN-02: Reference labs list accessible`
- `modules|modules|tests/dashboard.spec.ts|Suite DASH-DEEP — Dashboard API Deep Validation (TC-DASH-DEEP) > TC-DASH-DEEP-03: Dashboard KPI values are numeric (non-negative)`
- `modules|modules|tests/locations-organizations.spec.ts|Locations & Organizations (OGC-1363) > TC-LORG-18: edits keep the FHIR UUID; Shipment Settings still points at its organization; FHIR and legacy reads still answer (FR-A5)`
- `modules|modules|tests/order-entry-duplicate-patient.spec.ts|TC-DUPPAT-03 existing patient chosen from the search stays one patient (guard)`
- `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-TIME one clock > TC-OEV4-TIME-04 order entry and its dashboard use one date format (R-TIME-4)`
- `regression-chains|chain-b|tests/chains/chain-b-rejection.spec.ts|Chain B — Rejection → NCE → Report > Step 3 — Reject the sample via API substitute (PERSIST)`
- `regression-chains|chain-d|tests/chains/chain-d-calculated-value.spec.ts|Chain D — Calculated Value > Step 4 — Verify all operand results persisted (ROUND-TRIP)`
- `regression-chains|chain-e|tests/chains/chain-e-sample-validation-lifecycle.spec.ts|Chain E — Sample Validation Lifecycle > Step 2 — Enter initial (wrong) result via API (PERSIST, §11.5)`
- `regression-chains|chain-n|tests/chains/chain-n-environmental-sampling.spec.ts|Chain N — Environmental Sampling (deep round-trip) > Step 4 — Env order create -> read-back (ROUND-TRIP)`
- `all-tc|test-catalog|test-catalog-chaos-admin.spec.ts|Test Catalog chaos: Sample Types (TC-CX-STY) > TC-CX-STY-03: the domain rule holds from the sample type side: a vector test cannot be linked to a clinical sample type`
- `all-tc|test-catalog|test-catalog-lab-unit-management.spec.ts|Lab Unit Management — first-increment CRUD contract (OGC-189, PR #4121) > LU-5: assigned-tests contract returns the expected per-test shape for a populated lab unit (ROUND-TRIP)`
- `deep||test-catalog-mgmt-deep.spec.ts|TC-DEEP-DOMAIN: domain change is guarded by sample-type consistency (422) [CONTRACT]`
- `deep||test-catalog-mgmt-deep.spec.ts|TC-DEEP-METHOD-LINK: link a method reads back via REST [ROUND-TRIP]`
- `rtype|rtype|tests/result-type-coverage.spec.ts|TC-RTYPE — result type coverage > TC-RTYPE-2: the editor does not offer a type the results UI cannot render`
- `personas-admin|persona-pd|tests/personas/persona-pd-lab-manager.spec.ts|Persona PD — Lab Manager > Step 3 — Pull Rejection Report PDF (REPORTABLE, BUG-29 catch)`
- `personas-admin|persona-pd|tests/personas/persona-pd-lab-manager.spec.ts|Persona PD — Lab Manager > Step 4 — Pull weekly Statistics Report (REPORTABLE)`
- `personas-admin|persona-pf|tests/personas/persona-pf-lab-administrator.spec.ts|Persona PF — Lab Administrator (first-time setup) > Step 4 — Enable EQA (the hidden-requirement catch)`
- `personas-roles|persona-pa-role|tests/personas/persona-pa-receptionist.spec.ts|Persona PA — Receptionist > Step 4 — Place order on Routine Testing program (PERSIST)`
- `pr3987|pr3987-patient|patient-photo-pr3987.spec.ts|item 10 — photo dialogs escape the disabled fieldset and keep their controls live`
- `pr3987|pr3987-fhir|fhir-specimen-terminology-pr3987.spec.ts|PR #3987 — FHIR terminology reaches, and respects, the specimen > items 3 + 6 + 4 — specimen codings emitted, filtered per specimen, names distinct`

## Known reds by ticket

- OGC-1782: 14
- harness: 14
- OGC-730: 12
- ci-env: 11
- lead: 2
- R49: 1
- OGC-1446: 1
- OGC-1367: 1
- question: 1
- OGC-515: 1
