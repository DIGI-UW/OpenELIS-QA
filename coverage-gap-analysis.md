# OpenELIS Global v3.2.1.3 — Test Coverage Gap Analysis

**Date:** 2026-03-24
**Audited against:** Live instance at `https://www.jdhealthsolutions-openelis.com`
**Existing suites:** A–Z (148 test cases across 26 suites)

---

## Complete Live Menu Map

Below is every menu item discovered in the live hamburger menu and Admin page, mapped against our existing test coverage.

### Legend
- **COVERED** = existing test case(s) exercise this screen
- **PARTIAL** = some paths tested but sub-screens missing
- **GAP** = no test coverage at all

---

## 1. Hamburger Menu Items

### Order
| Menu Item | Status | Covered By |
|---|---|---|
| Add Order | COVERED | Suite B (TC-ORD-01–06) |
| Incoming Orders | **GAP** | — |
| Batch Order Entry | **GAP** | — |
| Electronic Orders | PARTIAL | Suite R (TC-EO-01–05, FHIR inbound) |

### Patient
| Menu Item | Status | Covered By |
|---|---|---|
| Add/Edit Patient | COVERED | Suite H (TC-PAT-01–06) |
| Patient Search | COVERED | Suite H (TC-PAT-01) |
| Merge Patient | **GAP** | — |

### Alerts
| Menu Item | Status | Covered By |
|---|---|---|
| Alerts (top-level) | **GAP** | — |

### EQA Distributions
| Menu Item | Status | Covered By |
|---|---|---|
| EQA Distributions | **GAP** | — |

### Storage
| Menu Item | Status | Covered By |
|---|---|---|
| Storage Management | **GAP** | — |
| Cold Storage Monitoring | **GAP** | — |

### Analyzers
| Menu Item | Status | Covered By |
|---|---|---|
| Analyzer List | **GAP** | — |
| Error Dashboard | **GAP** | — |
| Analyzer Types | **GAP** | — |

### Non-Conform
| Menu Item | Status | Covered By |
|---|---|---|
| Report Non-Conforming Event | COVERED | Suite F (TC-NC-01–06) |
| View New Non-Conforming Events | **GAP** | — |
| Corrective Actions | **GAP** | — |

### Workplan
| Menu Item | Status | Covered By |
|---|---|---|
| By Test Type | COVERED | Suite N (TC-WP-01–06) |
| By Panel | **GAP** | — |
| By Unit | COVERED | Suite N (TC-WP-02) |
| By Priority | **GAP** | — |

### Pathology
| Menu Item | Status | Covered By |
|---|---|---|
| Pathology (top-level) | **GAP** | — |

### Immunohistochemistry
| Menu Item | Status | Covered By |
|---|---|---|
| Immunohistochemistry | **GAP** | — |

### Cytology
| Menu Item | Status | Covered By |
|---|---|---|
| Cytology | **GAP** | — |

### Results
| Menu Item | Status | Covered By |
|---|---|---|
| By Unit | COVERED | Suite C (TC-RES-01–06) |
| By Patient | **GAP** | — |
| By Order | **GAP** | — |
| Referred Out | COVERED | Suite M (TC-REF-01–06) |
| By Range of Order Numbers | **GAP** | — |
| By Test, Date or Status | **GAP** | — |
| Order Programs | **GAP** | — |

### Validation
| Menu Item | Status | Covered By |
|---|---|---|
| Routine | COVERED | Suite D (TC-VAL-01–06) |
| By Order | **GAP** | — |
| By Range of Order Numbers | **GAP** | — |
| By Date | **GAP** | — |

### Reports
| Menu Item | Status | Covered By |
|---|---|---|
| **Routine > Patient Status Report** | PARTIAL | Suite L (TC-RPT-01) |
| **Aggregate Reports > Statistics Report** | **GAP** | — |
| **Aggregate Reports > Summary of All Tests** | **GAP** | — |
| **Management Reports > Rejection Report** | **GAP** | — |
| **Management Reports > Activity Reports > Referred Out Tests Report** | **GAP** | — |
| **Management Reports > Non Conformity > Delayed Validation** | **GAP** | — |
| **Management Reports > Non Conformity > Audit Trail** | PARTIAL | Suite P (TC-SYS-03) |
| **WHONET Report** | **GAP** | — |

### Billing
| Menu Item | Status | Covered By |
|---|---|---|
| Billing (top-level) | **GAP** | — |

### Aliquot
| Menu Item | Status | Covered By |
|---|---|---|
| Aliquot (top-level) | **GAP** | — |

### NoteBook
| Menu Item | Status | Covered By |
|---|---|---|
| NoteBook (top-level) | **GAP** | — |

### Help
| Menu Item | Status | Covered By |
|---|---|---|
| User Manual | **GAP** (low priority) | — |

---

## 2. Admin Page Items

| Admin Item | Status | Covered By |
|---|---|---|
| Reflex Tests Configuration | **GAP** | — |
| Analyzer Test Name | **GAP** | — |
| Lab Number Management | **GAP** | — |
| Program Entry | **GAP** | — |
| EQA Program Management | **GAP** | — |
| Provider Management | **GAP** | — |
| Barcode Configuration | **GAP** | — |
| List Plugins | **GAP** | — |
| Organization Management | PARTIAL | Suite K (TC-ADMIN-04, org listing) |
| Result Reporting Configuration | **GAP** | — |
| User Management | COVERED | Suite K (TC-ADMIN-01–03) |
| Batch test reassignment and c... | **GAP** | — |
| Test Management | COVERED | Suite A (TC-01–04), Suite B, Suite E |
| Menu Configuration | **GAP** | — |
| General Configurations | **GAP** | — |
| Application Properties | **GAP** | — |
| Test Notification Configuration | **GAP** | — |
| Dictionary Menu | PARTIAL | Suite O (TC-LOINC-04–06) |
| Notify User | **GAP** | — |
| Search Index Management | **GAP** | — |
| Logging Configuration | **GAP** | — |
| Localization | PARTIAL | Suite T (TC-I18N-01–05) |
| Legacy Admin | **GAP** | — |

---

## 3. Gap Summary

### Fully Uncovered Top-Level Areas (12)
1. **Alerts** — notification/alert queue
2. **EQA Distributions** — external quality assessment
3. **Storage** — sample storage management + cold chain monitoring
4. **Analyzers** — instrument list, error dashboard, types
5. **Pathology** — pathology workflow module
6. **Immunohistochemistry** — IHC workflow module
7. **Cytology** — cytology workflow module
8. **Billing** — billing/invoicing module
9. **Aliquot** — sample aliquoting workflow
10. **NoteBook** — lab notebook feature
11. **Incoming Orders** — orders received from external systems
12. **Batch Order Entry** — bulk order creation

### Partially Covered Areas with Significant Gaps (7)
1. **Results** — only By Unit and Referred Out tested; missing By Patient, By Order, By Range, By Test/Date/Status, Order Programs (5 sub-screens)
2. **Validation** — only Routine tested; missing By Order, By Range, By Date (3 sub-screens)
3. **Reports** — only Patient Status Report partially tested; missing Statistics, Summary of All Tests, Rejection, Activity, Delayed Validation, WHONET (6+ sub-screens)
4. **Non-Conform** — only Report NC Event tested; missing View New NC Events queue, Corrective Actions (2 sub-screens)
5. **Workplan** — only By Test Type and By Unit; missing By Panel, By Priority (2 sub-screens)
6. **Admin** — only User Mgmt and Test Mgmt covered well; 15+ admin screens untested
7. **Patient** — Add/Edit and Search covered; missing Merge Patient

### Gap Counts
| Category | Total Menu Items | Covered | Partial | Gap |
|---|---|---|---|---|
| Hamburger Menu | ~45 | 10 | 4 | ~31 |
| Admin Page | 23 | 3 | 3 | 17 |
| **TOTAL** | **~68** | **13** | **7** | **~48** |

**Current coverage: ~29% of discoverable UI surface**

---

## 4. Prioritized Gap Backlog

### Priority 1 — Clinical Workflow Gaps (patient safety)
| Gap | Risk | Suggested Suite |
|---|---|---|
| Results > By Patient | Techs can't find patient results | AA |
| Results > By Order | Can't look up specific order results | AA |
| Validation > By Order | Supervisors can't validate by order | AB |
| Validation > By Date | Can't validate by date range | AB |
| Merge Patient | Duplicate patient data risk | AC |
| Corrective Actions (NC) | Regulatory compliance | AD |

### Priority 2 — Reporting Gaps (regulatory/management)
| Gap | Risk | Suggested Suite |
|---|---|---|
| Statistics Report | Can't generate aggregate stats | AE |
| Summary of All Tests | Missing test summary reporting | AE |
| Rejection Report | Can't track rejection rates | AF |
| Referred Out Tests Report | Missing referral tracking report | AF |
| WHONET Report | AMR surveillance compliance | AG |
| Delayed Validation Report | Can't monitor TAT compliance | AG |

### Priority 3 — Operational Gaps
| Gap | Risk | Suggested Suite |
|---|---|---|
| Incoming Orders / Batch Order Entry | Can't process bulk/external orders | AH |
| Workplan By Panel / By Priority | Incomplete workplan navigation | AI |
| Results By Range / By Test-Date-Status | Missing result search modes | AJ |
| Order Programs | Program-based ordering not tested | AJ |

### Priority 4 — Specialized Modules
| Gap | Risk | Suggested Suite |
|---|---|---|
| Pathology | Entire module untested | AK |
| Immunohistochemistry | Entire module untested | AK |
| Cytology | Entire module untested | AK |
| Storage Management + Cold Chain | Sample storage untested | AL |
| Analyzers (List, Errors, Types) | Instrument integration UI untested | AM |
| EQA Distributions | EQA workflow untested | AN |
| Aliquot | Aliquoting workflow untested | AO |
| Billing | Billing module untested | AP |

### Priority 5 — Admin Configuration Gaps
| Gap | Risk | Suggested Suite |
|---|---|---|
| Reflex Tests Configuration | Auto-reflex rules untested | AQ |
| Analyzer Test Name mapping | Analyzer-LIS mapping untested | AQ |
| Lab Number Management | Accession numbering config untested | AR |
| Program Entry | Program setup untested | AR |
| Provider Management | Provider registry untested | AS |
| Barcode Configuration | Barcode settings untested | AS |
| Result Reporting Configuration | Result routing config untested | AT |
| Menu Configuration | Menu customization untested | AT |
| General Configurations | System settings untested | AU |
| Application Properties | App properties untested | AU |
| Test Notification Configuration | Notification setup untested | AV |
| Search Index Management | Search reindexing untested | AV |
| Logging Configuration | Logging level config untested | AW |
| Legacy Admin | Legacy admin panel untested | AW |
| NoteBook | Lab notebook feature untested | AX |
| Alerts | Notifications/alerts untested | AX |

---

## 5. Recommendation

Our existing 26 suites (A–Z) provide solid coverage of the core lab workflow: Order → Results → Validation → Referral, plus foundational Admin (users, tests), Non-Conforming Events, Dashboard, and cross-cutting concerns (i18n, a11y, performance, data integrity).

**Before writing more suites**, we should **validate the existing 26 suites** against the live instance to confirm they actually pass. Known bugs (BUG-1 through BUG-8) already indicate several expected failures. Live validation will give us confidence in what we have before expanding coverage.

**Suggested next phase (Suites AA–AJ)** would add ~50 test cases covering Priority 1 and Priority 2 gaps — the clinical workflow and reporting screens that matter most for patient safety and regulatory compliance.


---

## 2026-07-01 — Monthly consolidation: new-feature coverage delta

Light pass reconciling the QA catalog against `openelis-design`'s `spec-registry.md` /
`current-state-gotchas.md`. The 26-suite baseline above (2026-03-24) is largely closed by the
DEEP-suite phases in `references/suite-catalog.md`; the items below are the **candidate deltas**
since then. Confidence is limited (no live-app pass this cycle) — each is a candidate to confirm
against `master-test-cases.md`, not an asserted gap.

**Confirmed already covered (spot-checked in master-test-cases.md):** analyzer Field Mappings
(`/analyzers/{id}/mappings`, kebab actions incl. Configure File Import / Copy Mappings); Analyzer
Types (`/analyzers/types`); Average TAT drill-down (TC-GX-KPI-TURNAROUND-01); Sample shipment
boxes (`/SampleShipment` → `/boxes`).

**Candidate UNCOVERED / thin (confirm before authoring):**
- **Referral reference-lab view** — `/SampleShipment/reference-lab-results` (the referral-redesign
  canonical in-transit view, D-016) appears covered only at the `/boxes` sub-view. Confirm whether
  the reference-lab-results sub-view + `ReferralStatus` in-transit signalling has a case. Why it
  matters: referral tracking / TAT. (Blocked on open-question #2 for expected status set.)
- **Vector deconvolution chain** — pooled-specimen `LABNO.X-Y` aliquot deconvolution has no deep
  chain case with per-aliquot landing checks. Why it matters: VECTOR result integrity. (Blocked on
  open-question #1 for expected behavior.)
- **Analyzer Maintenance & Service** — `/analyzers/maintenance`, `/analyzers/{id}/configuration`,
  `EquipmentMaintenanceLog` is **specced-not-built** (spec-registry). Not yet testable; **watch**
  for a build, then author. Do not file as a coverage gap while unbuilt.
- **NotebookDashboard** — newly implemented in v3.2.1.5 (per validation-history); confirm coverage
  is beyond RENDER (a PERSIST/ROUND-TRIP case for creating and reading back an entry).

**Not gaps (scope-controlled):** per-test TAT targets (deferred to v8, D-014); home-dashboard
Domain filtering (not built — see openelis-design current-state-gotchas). New admin config pages
(Test Notification, Menu Config, Application Properties) are admin-route coverage — deferred to
`openelis-design/admin-ia-inventory.md`, not maintained here.

## 2026-10-01: Monthly consolidation: new-surface coverage delta

Method: routes in the shipped router (2026-10-01) and develop merges since 2026-09-01, checked
against `master-test-cases.md` and the Playwright specs by route and ticket string. A spec that
mentions a route may only visit it; "no case" means no row in `master-test-cases.md`. Nothing
here was run. Confirm each item before authoring; expected results are **not** proposed for
workflows marked NEEDS-GUIDANCE.

**UNCOVERED (no case and no spec found):**
- **Microbiology case and worklist**: `/MicrobiologyWorklist`, `/MicrobiologyCaseView/:caseId`,
  admin `MicrobiologyReference`. First shipped micro screens. NEEDS-GUIDANCE (open-question 9):
  which case states are live on testing versus spec-only.
- **Validation triage and "Release all clear"** (OGC-1027 to OGC-1030, OGC-1226). The drift check
  confirmed the lanes and the guarded button live on 2026-09-22, but no case asserts the lane
  rule and `tests/validation-review*.spec.ts` have never run (no config collects them).
  NEEDS-GUIDANCE (open-question 10): whether a QA run may press Release on shared data.
- **Optional patient sex and age** (OGC-1362, develop PR #4455, merged 2026-09-28): the two new
  Order Entry Configuration settings and the "Range not applied" review signal. NEEDS-GUIDANCE
  (open-question 11): the range shown when sex is blank.
- **Storage Inventory Lots tab** (`/Storage/inventory-lots`, PRs #4016/#4033/#4026): lot storage
  location and barcode; "free a disposed lot's box" untested (needs a disposed lot).
- **Provider titles** (`providerTitleMenu`, OGC-1223) and **Programs admin** (OGC-781, develop PR
  #3979; `tests/programs-admin.spec.ts` exists, no case).
- **Analyzer profile authoring** (`/analyzers/types/:profileId/mapping`, Bridge profile catalog):
  no case. See `openelis-design` / `analyzer-mapping-spec` for the new profile model.
- **Admin pages with no case:** `ComplianceStandardsAdmin`, `stuckAnalyzerEvents` (route presence
  only; admin coverage is owned by `openelis-design/admin-ia-inventory.md`).

**THIN (spec exists, no master case):** `/qa/qi/*` and `/qa/qms/*` (QA module, develop PR #4069,
merged 2026-09-24; 2 specs each), `/qa/eqa/*` (coverage sits on the unmerged `qa/eqa-coverage`
branch), `/vector/deconvolution` (2 specs; still blocked on open-question 1's resolved intent
being authored), `/LaporanHasil`, `/EnvironmentalDashboard`, `/MasterListsPage/CatalogImport`
(render only; no import exercised).

**Carried from 2026-07-01, now resolvable:** the referral reference-lab view has its intent
(open-question 2 resolved); Analyzer Maintenance is still not built, so still not a gap.

## 2026-10-06: Consolidation top-up: coverage delta since 2026-10-01

Method as on 2026-10-01 (router `index-CeaYeajT.js` plus develop first-parent merges 2026-10-01 to
2026-10-06, checked against `main` specs and `master-test-cases.md`). Nothing run.

**Closed or narrowed since 2026-10-01 (QA PRs #197, #202, #203, #204 merged):**
- Storage Inventory Lots: `tests/inventory-happy-path.spec.ts` receives a lot into storage and
  disposes it (INVHP); "free a disposed lot's box" still unasserted.
- Pathology and IHC (`tests/pathology-ihc-happy-path.spec.ts`), EQA participant cycle
  (`tests/eqa-participant-happy-path.spec.ts`), e-signature end to end, Locations & Organizations
  (TC-LORG, 81 cases), duplicate patient on Enter Order (TC-DUPPAT). Still no rows in
  `master-test-cases.md` for any of these; the catalogues are `happy-path-modules.md` and the
  Playwright notes.

**UNCOVERED (new or still open):**
- **Microbiology WHONET export** (`/Microbiology/whonet`, new route) and the micro worklist/case
  pages under their new paths. NEEDS-GUIDANCE: open-question 9 still open.
- **Validation one-page search** (OGC-1418, develop #4513) and **critical-value acknowledgement
  on Results** (OGC-1417, #4512): no case. The acknowledgement flow is a story Casey ruled on
  2026-10-02, so expected behaviour exists in Jira; author from OGC-1417's AC, not from the UI.
- **Prepare Samples refer-out and print labels** (OGC-1423 #4594, OGC-1422 #4590, merged
  2026-10-06) and **Print Barcode by name** (OGC-1169 #4602): no case.
- **Label Presets content-fields editor** (OGC-1218 #4600, OGC-1219 #4589, OGC-1227 #4582, OGC-1217 #4598): the old
  Label Presets suite pinned OGC-1227 as a defect; it now needs flipping and a write case for the
  per-preset field editor.
- **Menu filtered by user privileges** (OGC-1151, #3996) and **Overdue STAT alerts / Acknowledge
  vs Resolve** (OGC-1372, #4502 merged 2026-10-05): the tracker's tripwires for both (R103,
  TC-TZ-04, ALRT-04/05) should flip; verify before closing.
- **Legacy Test Management and Results Entry retired** (#4528): any spec that opens the retired
  JSP pages will now fail on routing, not on behaviour. Needs a sweep. NEEDS-GUIDANCE: none.

**Harness vs constitution V.7 (Test Isolation, MANDATORY since 1.12.0):** specs that read
"everything from today" or depend on rows another spec seeded (shared `seedOrder`, chain seeds,
dashboard count specs such as `home-dashboard-counts`) are now non-compliant upstream. QUESTION
for Casey (open-question 14): bring the QA harness under V.7, or record it as an intentional
exception because this repo tests shared instances.

**Stale `test.fail()` markers to flip:** ST-2b, ST-3, ST-4 (`test-catalog-sample-type-management.spec.ts`),
STW-4, STW-6 (`test-catalog-admin-list-screens-write.spec.ts`): OGC-1156/1157 closed as fixed.
LU-W-11 should cite OGC-1415 (filed 2026-10-02) instead of OGC-189 alone.

## 2026-11-01: Monthly consolidation: coverage delta since 2026-10-06

Method: router re-read (`index-BmuW64ma.js`, logged out, Claude in Chrome) plus the 168 develop
merges from 2026-10-07 to 2026-11-01 (GitHub search, read-only), checked against `main` specs and
`*.md` catalogues by OGC key and route. Nothing run. Release 3.3.0 was cut on develop 2026-10-20
(#4777); develop is now 3.4.0-SNAPSHOT.

**Closed or narrowed since 2026-10-06 (QA #207 to #230):** Report Print Queue V1 (OGC-431, #224,
#227), Inventory items board, scan-first receive and reports (OGC-438, #215, #220, #221), Management
Overview (OGC-897, #230), EQA deep suite (#218), Test Catalog chaos to guards (OGC-1455 to 1467,
#214, #216, #220), app shell (OGC-1448, #217, #228), order entry 3-step rework and OGC-1419/1422/1423/1424
acceptance (#207, #212, #226), validation specs moved to the one-page Validation (#208, covers OGC-1418's
surface). Prepare Samples refer-out and print labels from the 2026-10-06 list are now covered.

**UNCOVERED (no case, new since 2026-10-06):**
- **Result Delivery foundation** (OGC-439, #4755) and its `/SentMessages` page. NEEDS-GUIDANCE:
  open-question 16.
- **Workplan batch: reagent lot, QC check, override release** (OGC-427, #4858) and
  `/Workplan/batch/:id/print`. NEEDS-GUIDANCE: open-question 17.
- **Microbiology V2 baseline** (OGC-1383, #4646, #4650, #4653). NEEDS-GUIDANCE: open-question 18
  (supersedes 9 for V2).
- **Analyzer baseline** (OGC-1054: per-analyzer mapping #4584, profile adoption and its review #4604
  and #4607, remediation in setup #4611, set-aside results on the types page #4625, one coding shape
  OGC-1519 #4770, Bridge missing or unreachable message OGC-1546 #4831). The upstream harness has its
  own E2E (#4629, #4647); this repo has none for the new screens. NEEDS-GUIDANCE: open-question 19.
- **Pathology OGC-264**: case view on the shared shell (#4392), blocks and slides as identified rows
  (#4410), grossing (#4859) and embedding (#4864) sections. Existing pathology specs predate them.
- **Modify Order add-test search, tags and panels** (OGC-1514, #4769) and **Modify Order opens only
  once loaded** (OGC-1543, #4822): no case; expected behaviour is in OGC-1514's AC and design D-371.
- **Redesigned V1 patient report** (OGC-932, #4747): two catalogue mentions, no case that reads the
  new layout.
- **Users: two people with the same name; refused saves say why** (OGC-1545, #4833), **rounded
  reported values keep the entered result** (OGC-1544, #4824), **NCE and dictionary values through
  Transifex keys** (OGC-1507, #4800, #4842), **configuration settings shown by name** (OGC-1547,
  #4836): no case.
- **Patient search by telecom email and phone** (#4236): no case.

**Still open from 2026-10-06:** critical-value acknowledgement on Results (OGC-1417), Print Barcode
by name (OGC-1169), Label Presets content-fields editor (OGC-1218 group), menu filtered by privilege
(OGC-1151), Overdue STAT alerts (OGC-1372), the `ReferredOutTests` specs (open-question 15), the
harness vs constitution V.7 question (open-question 14).

## 2027-01-01: Monthly consolidation: coverage delta since 2026-12-01

Method: router re-read (`index-xJhMSF4A.js`, logged out) plus develop's first-parent log since 2026-12-01
(431 commits: 62 `feat`, 282 `fix`), checked against `main` by OGC key and route. A key search misses
cases that do not cite their ticket, so read this as "no case cites it". Nothing run.

**Broken coverage (cases exist, the page moved):** the four legacy workplan pages redirect to
`/Workplan` (OGC-1807). 33 of the 49 new failures in develop-stack run 431 are workplan cases:
`tests/workplan.spec.ts`, `tests/workplan-deep.spec.ts`, `tests/workplan-by-unit-crash.spec.ts`,
`tests/ogc-1515-searchable-lists.spec.ts`, `tests/deep-endpoint-testing.spec.ts`, chain T and
TC-RPTPDF-30. NEEDS-GUIDANCE: open-question 23.

**UNCOVERED (no case on `main` cites it):**
- Batch Workplan as the only workplan, and `/Workplan/print` (OGC-1807).
- Report Management: print defaults, logos, signature, header lines (OGC-1111, #5952, #5999).
  TC-RPTPDF-50 still drives Printed Report Configuration.
- Custom lab number template (#2892, develop #5726) and the patient image upload switch (#5630).
  NEEDS-GUIDANCE: open-question 24.
- Reporting ranges and codes per method (#3481, develop #5742); default method on result entry (#2891, #5758).
- Several Analyzer Bridges on one OpenELIS (#5569); profile tests with no coding (OGC-1685).
- In-app help viewer `/help` (OGC-737); lab units import and export (OGC-189, #5617).
- AMR: versioned and partial release, referring-lab results (#5912, #5925, #5927), SDD range (OGC-1648).
- Pathology second opinion and bench requests (OGC-264, #5224, #5115); vector trap fields (OGC-777).
- Role checks added to many REST controllers (community issue #3966): no case cites it; check whether
  `rbac` already exercises those endpoints.
- Hematology reference range and dissolved oxygen LOINC corrections (develop #5567). The migration
  corrects the shipped rows; the dev test covers ranges a laboratory changed, and an upgrade check
  (qa-upgrade-check) should confirm it on real data.

## 2026-12-01: Monthly consolidation: coverage delta since 2026-11-01

Method: router re-read (`index-CxKo3av5.js`, logged out, bundle fetched directly) plus develop's
first-parent log from 2026-11-01 to 2026-12-01 (288 commits; 122 since the last QA merge on 11-23,
of which 20 `feat`, 63 `fix`), checked against `main` specs and `*.md` by OGC key and route. Nothing
run. Testing is on develop 3f1f0dc6 (deployed 30 Nov); 38 further merges landed on 1 Dec.

**Closed or narrowed since 2026-11-01 (QA #231 to #277):** OGC-1515 parts 1 to 4, OGC-1598, 1591,
1587, 1600, 1608, 1609, 1613 to 1617, 1619, 1620, 1549, 1635, 1647, 1362; Runs slice 1 and the empty
module system (OGC-1200, 1577, #241); OGC-1610 Ebola PCR coded calculated results (#257, #258, #260);
Microbiology V2 phrase library (OGC-1383, #254); OGC-1364 validation coverage (#249). From the
2026-11-01 list: Microbiology V2 baseline (open-question 18) and Modify Order search (OGC-1514) now
have cases.

**UNCOVERED (no case on `main`):**
- **Legacy results routes now redirect to `/Results`** (router, 2026-12-01): nine spec files open
  the old pages. NEEDS-GUIDANCE: open-question 20.
- **Runs slices after slice 3** (OGC-1200, #5188, #5197, #5200, #5203). NEEDS-GUIDANCE:
  open-question 21.
- **Pathology prior results and staining/coverslip QC** (OGC-264, #5135, #5102). NEEDS-GUIDANCE:
  open-question 22.
- **Module pages under `/m/:moduleId`** once a real module ships (only the empty system is checked).
- **Community `issue-NNNN` merges with user-facing effect**, none with a case: Active Alerts Clear
  action and Acknowledge (#4008), admin role checks on the user endpoint (#4955, security), idle
  timeout keeps the route mounted (#4981), patient info on the validation screen (#3923), analyzer
  delivery Retry/Dismiss in the audit trail (#4421), site-themed home dashboard tiles (#4765),
  imported QuestionnaireResponse for eOrders (#4982), clinical interpretation in FHIR
  DiagnosticReport and Observation (#4964). Expected behaviour is not in an FRS for most of these;
  NEEDS-GUIDANCE before writing expected results.
- **Still uncovered from 2026-11-01:** Result Delivery foundation and `/SentMessages` (OGC-439,
  open-question 16), Workplan batch print (OGC-427, open-question 17), analyzer adoption review
  (OGC-1054, open-question 19), Modify Order opens once loaded (OGC-1543), users with the same name
  (OGC-1545), Transifex keys for NCE and dictionary values (OGC-1507), configuration settings by
  name (OGC-1547). Still open from 2026-10-06: OGC-1169, OGC-1372, `ReferredOutTests` (open-question 15).

