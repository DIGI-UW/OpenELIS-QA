# develop-stack: develop `c82d5d8d`

fix(fhir): do not queue a repeated non-conforming EMR order (issue - #5452) (#5496)

Run: https://github.com/DIGI-UW/OpenELIS-QA/actions/runs/49809471530 · TZ Pacific/Port_Moresby · 2026-12-16T16:09:09.935Z

**80 NEW FAILURE(S)**: 138 failing = 58 known + 80 new; 18 known reds now pass.

| suite | passed | failing | new | known reds now passing | minutes | helper waits over 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| all-tc | 358 | 4 | 1 | 2 | 36 | 0 |
| census | 124 | 0 | 0 | 0 | 2 | 0 |
| cfg | 3 | 0 | 0 | 0 | 1 | 0 |
| deep | 6 | 0 | 0 | 2 | 3 | 0 |
| disc | 1 | 0 | 0 | 0 | 1 | 0 |
| e2e | 15 | 3 | 3 | 0 | 16 | 0 |
| envseed | 3 | 0 | 0 | 0 | 0 | 0 |
| eqa | 2 | 1 | 1 | 0 | 2 | 0 |
| guards | 17 | 2 | 2 | 0 | 6 | 0 |
| lp | 10 | 0 | 0 | 0 | 3 | 0 |
| modify-order | 7 | 0 | 0 | 0 | 1 | 0 |
| modules | 1261 | 112 | 68 | 5 | 132 | 8 |
| multicomponent | 3 | 0 | 0 | 0 | 0 | 0 |
| ogc1192 | 9 | 0 | 0 | 0 | 0 | 0 |
| panel-leak | 5 | 0 | 0 | 0 | 0 | 0 |
| personas-admin | 16 | 0 | 0 | 3 | 0 | 0 |
| personas-roles | 16 | 0 | 0 | 1 | 1 | 0 |
| pr3987 | 10 | 3 | 2 | 1 | 4 | 0 |
| preflight | 4 | 0 | 0 | 0 | 0 | 0 |
| probe-combo | 3 | 0 | 0 | 0 | 0 | 0 |
| qa | 0 | 1 | 0 | 0 | 0 | 0 |
| rbac | 57 | 0 | 0 | 0 | 4 | 0 |
| regression-chains | 95 | 10 | 2 | 3 | 5 | 0 |
| regression-seed | 15 | 1 | 1 | 0 | 1 | 0 |
| reval2 | 4 | 0 | 0 | 0 | 0 | 0 |
| revalidate | 3 | 0 | 0 | 0 | 0 | 0 |
| revalidate-unauth | 3 | 0 | 0 | 0 | 0 | 0 |
| rtype | 3 | 1 | 0 | 1 | 0 | 0 |
| workplan | 4 | 0 | 0 | 0 | 0 | 0 |

## Slowest tests

- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-5: Basic Info save round-trips the name, the French name, the Active toggle and a truncated description`
- 540 s `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- 461 s `modules|modules|tests/ux-heuristics-sweep.spec.ts|TC-HEUR-00: heuristic pass over every menu page`
- 360 s `e2e|e2e|test-catalog-titer-runtime.spec.ts|Test Catalog editor — Titer result type at runtime > TCC-T: Titer test → order → renders an interactive result-entry control`
- 360 s `e2e|e2e|test-catalog-critical-indicator.spec.ts|OGC-1121 — critical vs abnormal result indicator (patient safety) [GUARD] > TCG-02: a CRITICAL value is flagged Critical at result entry, distinct from an ABNORMAL value (OGC-1121)`
- 232 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-01: no page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 218 s `modules|modules|tests/a11y-control-names.spec.ts|TC-AXE-03: every visible form control on every menu page has an accessible name`
- 180 s `guards|guards|test-catalog-critical-indicator.spec.ts|OGC-1121 — critical vs abnormal result indicator (patient safety) [GUARD] > TCG-02: a CRITICAL value is flagged Critical at result entry, distinct from an ABNORMAL value (OGC-1121)`
- 132 s `modules|modules|tests/ui-text-sweep.spec.ts|TC-UIX-02: no Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading`
- 120 s `eqa|probe|tests/eqaflip.spec.ts|set eqaEnabled to true`

## New failures (80)

- `modules|modules|tests/accessibility.spec.ts|Accessibility WCAG Smoke (TC-A11Y) > TC-A11Y-05: Error messages use aria-describedby`
- `modules|modules|tests/app-shell.spec.ts|Page titles (OGC-1448) > TC-SHELL-10: each screen #4681 walked has exactly one h1, its title`
- `modules|modules|tests/cphl-field-report.spec.ts|Site Information: a translated setting saves (OGC-1609) > TC-CPHL-50: changing the banner on Site Information saves, shows in the header and survives a reload`
- `modules|modules|tests/cytology-workflow.spec.ts|Cytology workflow (TC-CYTW) > TC-CYTW-01: a Cytology order creates a case on the Cytology dashboard`
- `modules|modules|tests/eqa-participant-deep.spec.ts|EQA participant lane, deep (TC-EQAPT) > TC-EQAPT-03: two panel items are received through Add Order and linked to the cycle`
- `modules|modules|tests/eqa-participant-happy-path.spec.ts|EQA participant happy path (TC-EQAHP) > TC-EQAHP-02: Receive panel opens Add Order for this cycle and the EQA sample is ordered`
- `modules|modules|tests/eqa-prereq.spec.ts|set eqaEnabled to true`
- `modules|modules|tests/generic-sample.spec.ts|Generic Sample — Create Order (US-GEN-1) > TC-GEN-04: Label quantities section shows running total`
- `modules|modules|tests/generic-sample.spec.ts|Generic Sample — Enter Results (US-GEN-4) > TC-GEN-10: Enter Results page has accession search and no server errors`
- `modules|modules|tests/generic-sample.spec.ts|Generic Sample — Sample Management (US-GEN-5) > TC-GEN-12: Sample Management loads with accession search`
- `modules|modules|tests/generic-sample.spec.ts|Generic Sample — Sample Management (US-GEN-5) > TC-GEN-13: Accession search does not crash on partial input`
- `modules|modules|tests/inventory-board.spec.ts|Run-out projection (OGC-438 #4356) > TC-INVB-10: steady use well ahead of the lead time projects run-out and order-by dates and reads Adequate`
- `modules|modules|tests/inventory-board.spec.ts|Run-out projection (OGC-438 #4356) > TC-INVB-11: stock that reaches its threshold within the lead time reads Reorder soon, with the order-by date still ahead`
- `modules|modules|tests/inventory-board.spec.ts|Run-out projection (OGC-438 #4356) > TC-INVB-12: an order-by date already passed reads Reorder now although stock is above the threshold`
- `modules|modules|tests/inventory-board.spec.ts|Defining items, tags, count mode and Reports (#4361 to #4365) > TC-INVB-35: Count mode: a counted quantity that differs corrects the lot as a physical count and stamps the last count (#4364)`
- `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-52: Mark as ordered with a note and expected date stamps the item, keeps its row and status, tags it On order and takes it out of the banner`
- `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-54: marking a selection is one request for every selected item, and every one is stamped`
- `modules|modules|tests/inventory-board.spec.ts|Ordering (OGC-438 #4359) > TC-INVB-60: a receipt closes the On order mark, so an item restocked and short again is critical again`
- `modules|modules|tests/locations-organizations.spec.ts|Locations & Organizations (OGC-1363) > TC-LORG-29: malformed files are refused with a reason, never a 500 (FR-F7)`
- `modules|modules|tests/management-overview.spec.ts|Management Overview: API > TC-MGMT-03 the subtitle count and the Total samples tile agree, and match the database (guard)`
- `modules|modules|tests/non-conforming.spec.ts|Non-conforming samples (TC-NC) > TC-NC-01: Reject Sample checkbox appears on Add Sample step`
- `modules|modules|tests/non-conforming.spec.ts|Non-conforming samples (TC-NC) > TC-NC-02: Checking Reject Sample reveals rejection reason UI`
- `modules|modules|tests/non-conforming.spec.ts|Non-conforming samples (TC-NC) > TC-NC-03: Order with rejected sample submits and shows NC icon in Results view`
- `modules|modules|tests/ogc-1362-optional-age.spec.ts|OGC-1362 optional patient age > TC-1362-AGE-01: no birth date means no age range, with the reason shown`
- `modules|modules|tests/ogc1159-save-failure-visibility.spec.ts|OGC-1159 — a failed order save must say so, readably > ENV-0: with no requester the environmental save is held, and the page says why in words`
- `modules|modules|tests/ogc1159-save-failure-visibility.spec.ts|OGC-1159 — a failed order save must say so, readably > VEC-0: with no requester the vector save is held, and the page says why in words`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-01: Navigate from Step 1 (Patient Info) to Step 2 (Program Selection)`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-02: Navigate from Step 2 (Program Selection) to Step 3 (Add Sample)`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-03: Navigate from Step 3 (Add Sample) to Step 4 (Add Order)`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-04: Verify progress indicator shows all 4 steps on load`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-05: Fill patient info fields (National ID, Last Name, Gender, Age, DOB)`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-06: First Name input documents React controlled input behavior`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-07: New Patient tab is visible and shows patient form fields`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-08: Select Serum sample type and verify selection`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-10: Test checkboxes persist after page scroll`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-11: Generate lab number produces a non-empty accession number`
- `modules|modules|tests/order-creation-e2e.spec.ts|Phase 32 — Order Creation E2E via UI > TC-ORD-12: Fill order details (dates, requester, site)`
- `modules|modules|tests/order-creation-e2e.spec.ts|Suite ORD-E2E-EXT — Order Creation E2E Extended > TC-ORD-EXT-01: Order wizard Step 1 validation — empty patient ID blocks progress`
- `modules|modules|tests/order-creation.spec.ts|Order Creation Wizard (Phase 30) > TC-ORDER-01: Order wizard Step 1 (Patient Info) loads`
- `modules|modules|tests/order-creation.spec.ts|Order Creation Wizard (Phase 30) > TC-ORDER-05: Step 2 (Program Selection) loads on Next`
- `modules|modules|tests/order-entry-defaults.spec.ts|Add Order defaults (UTC+10) > TC-OED-00: CANARY the order saved with the received date and time entered`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-00: [guard] legacy Add Order: a ticked test reaches Result Reporting`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-01: legacy Add Order: an unticked test is not ordered (OGC-1388) [FIXED OGC-1388]`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-02: legacy Add Order: Next then Back keeps an unticked test unticked (OGC-1388) [FIXED OGC-1388]`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-03: legacy Add Order: changing the sample type drops the old test from the order (OGC-1388) [FIXED OGC-1388]`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-04: legacy Add Order: test search follows a sample type change (OGC-1387) [FIXED OGC-1387]`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-30: legacy Add Order: the missing-test warning names the sample and its type (#4757)`
- `modules|modules|tests/order-entry-off-happy-path.spec.ts|Order entry off the happy path > TC-OEX-31: legacy Add Order: the labels table names each sample "Sample N: <type>" (#4757)`
- `modules|modules|tests/order-entry.spec.ts|Add Order workflow > TC-AO-01: Add Order page loads`
- `modules|modules|tests/order-entry.spec.ts|Add Order workflow > TC-AO-02: Patient search finds existing patient`
- `modules|modules|tests/order-entry.spec.ts|Add Order workflow > TC-AO-03: Full Add Order flow with HGB test`
- `modules|modules|tests/order-entry.spec.ts|Edit Order (ModifyOrder) > TC-EO-01: Edit Order page loads via SampleEdit`
- `modules|modules|tests/order-entry.spec.ts|Referral section (Add Order) > TC-REF-01: Referral checkbox enables table header`
- `modules|modules|tests/order-entry.spec.ts|Referral section (Add Order) > TC-REF-02: Referral row requires test selection first`
- `modules|modules|tests/order-entry.spec.ts|Referral section (Add Order) > TC-REF-03: the Institute chosen on a referral row stays selected (was BUG-2 KNOWN)`
- `modules|modules|tests/order-entry.spec.ts|Referral section (Add Order) > TC-REF-04: the referral row names the ticked test (was BUG-2 KNOWN)`
- `modules|modules|tests/order-entry.spec.ts|Multi-Patient Batch Workflow (TC-BATCH) > TC-BATCH-01: Place 3 orders — unique accessions generated`
- `modules|modules|tests/order-entry.spec.ts|Multi-Patient Batch Workflow (TC-BATCH) > TC-BATCH-02: All batch orders searchable in Results By Order`
- `modules|modules|tests/pathology-ihc-happy-path.spec.ts|Pathology and IHC happy path (TC-PATHHP, TC-IHCHP) > TC-PATHHP-00 [setup]: the login can act as pathologist`
- `modules|modules|tests/pathology-workflow.spec.ts|Pathology workflow (TC-PATHW) > TC-PATHW-01: a Histopathology order creates a case on the Pathology dashboard`
- `modules|modules|tests/patient-management.spec.ts|Suite AC — Merge Patient > TC-MP-06: Order entry accepts a merged-away patient, and discloses the merge`
- `modules|modules|tests/patient-management.spec.ts|Phase 4 — H-DEEP: Patient Interaction Tests > TC-H-DEEP-01: Search by national ID finds known patient`
- `modules|modules|tests/performance.spec.ts|Performance Smoke (TC-PERF) > TC-PERF-02: Add Order wizard step transition time`
- `modules|modules|tests/reflex-testing.spec.ts|Reflex Testing — Order Integration (Phase 28) > TC-REFLEX-05: Order creation wizard accessible for reflex test orders`
- `modules|modules|tests/system-misc.spec.ts|FHIR Integration (TC-EO) > TC-EO-01: FHIR metadata endpoint responds`
- `modules|modules|tests/system-misc.spec.ts|Suite AO — Aliquot > TC-ALQ-02: Aliquot entry form visible with fields`
- `modules|modules|tests/system-misc.spec.ts|Phase 4 — M-DEEP: Analyzer Interactions > TC-M-DEEP-02: Add Analyzer opens the setup flow`
- `modules|modules|tests/validation-modify-critical-alert.spec.ts|TC-VMCA-00: seed a test with critical bounds and two orders`
- `regression-chains|chain-e|tests/chains/chain-e-sample-validation-lifecycle.spec.ts|Chain E — Sample Validation Lifecycle > Step 6 — Patient report contains corrected value, not initial value (CROSS-LINK, ROUND-TRIP)`
- `regression-chains|chain-f|tests/chains/chain-f-eqa-distribution.spec.ts|Chain F — EQA Distribution > Step 1 — eqaEnabled config check (FUNCTION)`
- `all-tc|test-catalog|test-catalog-lab-unit-management-write.spec.ts|Lab Unit Management — write paths (OGC-189, PR #4121) > LU-W-10: deactivating a lab unit that still holds an assigned test asks first (OGC-189 deactivation flow)`
- `e2e|e2e|test-catalog-critical-indicator.spec.ts|OGC-1121 — critical vs abnormal result indicator (patient safety) [GUARD] > TCG-02: a CRITICAL value is flagged Critical at result entry, distinct from an ABNORMAL value (OGC-1121)`
- `e2e|e2e|test-catalog-sections-roundtrip.spec.ts|Test Catalog editor — section round-trips (A–G) > TCF-02: add-to-existing-panel and remove-membership round-trip`
- `e2e|e2e|test-catalog-titer-runtime.spec.ts|Test Catalog editor — Titer result type at runtime > TCC-T: Titer test → order → renders an interactive result-entry control`
- `guards|guards|test-catalog-critical-indicator.spec.ts|OGC-1121 — critical vs abnormal result indicator (patient safety) [GUARD] > TCG-02: a CRITICAL value is flagged Critical at result entry, distinct from an ABNORMAL value (OGC-1121)`
- `guards|guards|test-catalog-sections-roundtrip.spec.ts|Test Catalog editor — section round-trips (A–G) > TCF-02: add-to-existing-panel and remove-membership round-trip`
- `eqa|probe|tests/eqaflip.spec.ts|set eqaEnabled to true`
- `pr3987|pr3987-patient|patient-photo-pr3987.spec.ts|item 9 — Add Order loads an existing patient's photo on first paint`
- `pr3987|pr3987-patient|patient-photo-pr3987.spec.ts|follow-up: Add Order photo opens read-only on a read-only patient panel`
- `regression-seed|ci-fixtures|ci-fixtures.setup.ts|ci-fixture: eqaEnabled (chain F, EQA menus)`

## Known reds now passing (remove from ci-known-reds.json, check the ticket) (18)

- `modules|modules|tests/admin-config.spec.ts|Admin Configuration (TC-ADMIN) > TC-ADMIN-02: Reference labs list accessible`
- `modules|modules|tests/locations-organizations.spec.ts|Locations & Organizations (OGC-1363) > TC-LORG-18: edits keep the FHIR UUID; Shipment Settings still points at its organization; FHIR and legacy reads still answer (FR-A5)`
- `modules|modules|tests/order-entry-duplicate-patient.spec.ts|TC-DUPPAT-03 existing patient chosen from the search stays one patient (guard)`
- `modules|modules|tests/order-entry-v4-handoff.spec.ts|R-TIME one clock > TC-OEV4-TIME-04 order entry and its dashboard use one date format (R-TIME-4)`
- `modules|modules|tests/sample-shipment.spec.ts|Shipment API Extended (TC-SHIP-EXT) > TC-SHIP-EXT-02: Facilities API returns destination labs list`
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
- `pr3987|pr3987-fhir|fhir-specimen-terminology-pr3987.spec.ts|PR #3987 — FHIR terminology reaches, and respects, the specimen > items 3 + 6 + 4 — specimen codings emitted, filtered per specimen, names distinct`

## Known reds by ticket

- OGC-1782: 14
- harness: 14
- OGC-730: 12
- ci-env: 11
- lead: 3
- R49: 1
- OGC-1446: 1
- question: 1
- OGC-515: 1
