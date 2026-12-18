# Product rulings that decide QA findings

Casey's standing calls as product owner. **Read this before filing, commenting or grading.** A
finding that a ruling covers is not a bug: record it as "covered by ruling R-xx" in the session
notes and move on. When Casey makes a new call in a session, add a row here in the same QA PR
(`npm run build:plugin` copies this file into the plugin).

Rows are grouped by area. "Since" is the date of the call. If a newer design, FRS or ticket seems
to contradict a row, ask Casey which stands; do not pick one yourself.

## Never a bug

| Id | Ruling | Since |
|---|---|---|
| R-01 | **All dates and times follow the server time zone**: display, defaults (such as a pre-filled Reception Time) and the day a record is filed under. Dates or times shifted by the server zone, or differing from the browser clock, are never a bug. A way to set the server time zone easily is being built. | 2026-11-02, 12-01 |
| R-02 | Each country runs its own server, so relying on the server time zone is acceptable. | 2026-10 |
| R-03 | Duplicate-patient-ID behaviour is a **lab setting** (labs can configure OpenELIS to refuse a second patient with the same ID), not a regression. | 2026-10-02 |
| R-04 | Saved export configurations are **shared across users** by intent. Missing duplicate-name prompt, the 20-report limit and no rename are accepted gaps. | 2026-10-02, 10-22 |
| R-05 | An order with no tests may be saved on Enter Order and finished later, but must not show on Results entry. "Save and exit" with a test-less sample is by design. | 2026-11-02 |
| R-06 | Questioning an out-of-valid-range value at Save, rather than on leaving the field, is acceptable. | 2026-10-22 |
| R-07 | Testing instances are disposable. Seeding QA data there is expected; leave useful seed data in place. | 2026-09 |
| R-08 | Missing translations (French, Spanish and others) for **frontend** strings in an unmerged PR are not a bug: CI blocks edits to the language files and Transifex fills them after merge. Re-check after merge and a Transifex pull. Backend `message_*.properties` text (printed reports, emails) is added by hand in the PR and stays a finding when missing. | 2026-12-01 |
| R-09 | The patient report results column is headed **"Normal Range"** (`label.results.range`, #4716), not "Reference Range". | 2026-12-01 |

## Findings go to a redesign, not a ticket

| Id | Area | Ruling | Since |
|---|---|---|---|
| R-10 | Pathology, IHC, cytology case views | Not in use. Findings go to the redesign (OGC-264), not the current release. | 2026-09-28 |
| R-11 | Label & Store, order entry (legacy), calculation/reflex rule authoring, navigation menu | Rewrites planned. Findings on these pages wait for the rewrite (the new nav is expected to fix bench roles seeing Admin). | 2026-10-02 |
| R-12 | Inventory | Being reworked (OGC-438). Note findings on the rework, do not file them. GeneXpert cartridge tracking belongs in the new module. | 2026-10-02 |
| R-13 | Generic Sample (generic order) | Shelved. No tickets. | 2026-09-28 |
| R-14 | AMR / Microbiology V2 | Settled by the v3.2 FRS (OGC-1528). V2 findings go to the v3 redesign. | 2026-11-02 |

## How the product should behave (use these as the expected result)

| Id | Area | Ruling | Since |
|---|---|---|---|
| R-20 | Result flags | Out of normal range: yellow. Out of valid range: red with a modal (should not be possible). Critical: bright orange with a pop-up the person entering the result must acknowledge. | 2026-10-02 |
| R-21 | Result precision | Flags and critical values judge the full (unrounded) value, not the rounded reported value. Supersedes the OGC-1544 rule. | 2026-10-31 |
| R-22 | Viral load | log10 on patient reports is on for VL tests seeded on install; tests a lab added itself stay off. | 2026-10-31 |
| R-23 | Patient reports | A new version to print comes only after validation; unvalidated results don't show. | 2026-10-20 |
| R-24 | Report Print Queue | Home tile counts every unprinted order (no date bound), labelled "Unprinted results". | 2026-10-22 |
| R-25 | Destructive actions | Need a confirmation. | 2026-10-26 |
| R-26 | Lists | There is always a search option rather than a manual select (UX heuristic H12). | 2026-10-19 |
| R-27 | Order entry | After the final step the order is complete and the user returns to the dashboard. Collector is not a required field. | 2026-10-02 |
| R-28 | Programs (OGC-781) | A Program picker on the main Enter Order screen (questionnaire on the same page), not a separate "Order Programs" menu. Keep shipped programs seeded; don't invent new ones. | 2026-10-02 |
| R-29 | Referral results | Some referred tests must be recordable as "not performed", and reflex tests the reference lab ran must be addable to the order. | 2026-09 |
| R-30 | Cytology | A test in the Cytology lab unit always opens a Cytology case, whether or not the Cytology program was picked. | 2026-10-02 |
| R-31 | Connectivity | Sites have very poor connectivity. Anything that needs a stable connection is a real defect (resilience is a requirement). | 2026-09 |
| R-32 | EQA | Cycle link: no hard gate; warn and offer to create a cycle inline. Deadlines may only be extended after distribution, with an audit trail. EQA samples stay in routine worklists with an EQA badge (in-house blinded ones stay hidden), storage optional, no locked "EQA/PT Sample" type, Reject rather than Resample, wizard numbers allow negatives and scientific notation. EQA samples are excluded from patient-care statistics but kept in workload counts. | 2026-10-13 |
| R-33 | Analyzers | No fuzzy matching engine (deferred to Catalyst): auto-match only on exact keys. Labs never type a sender name; the analyzer is identified from what it sends. Connecting is an IT and lab collaboration; OpenELIS does not guess the server address. Setup traffic is a setup capture, not results. | 2026-10-28 |
| R-34 | RBAC | Cancelling a test with results and cancelling one without results are two separate permissions. | 2026-10-06 |
| R-35 | Install | Install the latest release; every release ships an offline package; the online install staying on develop images is fine; recommend the latest Ubuntu LTS. | 2026-10-09 |
| R-36 | Calculated results | A coded calculated result (OGC-1610 Ebola and Marburg RESULT) works like every other calculated value: an empty result is calculated from its inputs and recalculates when they change; a result entered or edited by hand is kept and not overwritten (as TC-CALCI-04 to 06). Hand entry of RESULT is allowed. Answers OGC-1610 open question 5; corrects the first wording of 18 Nov. | 2026-11-18 |
| R-37 | Analyzers (OGC-1057) | Guided setup cannot finish until every switched-on assay and its results are mapped, marked "Do not receive", or the assay is switched off. The Verify step must say so (not "You can confirm and connect"). Connecting first and mapping from real traffic is OGC-1573. Unmapped results that do arrive are held and mapped later on the analyzer's mapping page. | 2026-11-18 |
| R-38 | Microbiology v3 default AST panels (OGC-1528) | Accepted as built: one default panel per organism, chosen by Default for (species, then genus, then lab group), set in the panel file or on the AST panels page. No sample-type targeting or Default switch. Not a finding against R-01, AC-R-01 or AC-R-02. | 2026-12-01 |
| R-39 | Referral rejected (OGC-1270) | The REFERRAL_REJECTED_NEEDS_RECOLLECTION clinician notification ships switched on. | 2026-12-01 |
| R-47 | Lab units, Results filter | An inactive lab unit stays in the Results Lab Unit filter while it still holds pending work, marked Inactive and listed last; once it holds no open work it drops out. A unit with catalog tests but no pending work may be hidden. | 2026-12-01 |
| R-48 | AST interpretation, clinical indication (OGC-1535) | The lab chooses the breakpoint standard and version. Within it, a run reads the row for its clinical indication where the standard has one (for example EUCAST Meningitis or Endocarditis); otherwise it falls back to the general (Non-meningitis) row and shows the indication beside the result. "Not stated" uses the general row. "No breakpoint" is only for an agent the standard does not cover at all. | 2026-12-01 |
| R-49 | AST run technique default (OGC-1528) | The run's technique comes from the panel the lab built: a panel whose agents carry only disk contents starts on Disk diffusion, an MIC-only panel on Broth microdilution, a mixed panel starts blank and the tech must pick. The reading field shows its unit (mm or mg/L). The app does not pick a technique for the user otherwise. | 2026-12-01 |
| R-50 | TB resistance classification (Microbiology v3) | "Pan-susceptible" only when first-line and second-line drugs (at least one fluoroquinolone) were tested and all are susceptible. First-line drugs only, all susceptible: "Susceptible to first-line drugs tested", with the tested drugs listed on the report. Incomplete and Discordant stay as they are. | 2026-12-09 |
| R-51 | AST/DST ordered agents (Microbiology v3) | Each ordered agent can be marked "Not tested" with a required reason (not reported by the reference lab, not performed, insufficient growth, contaminated). It counts as complete for validation, is left off the patient report and out of the TB classification (a missing rifampicin or isoniazid reads Incomplete), and is audited. Report selection must not depend on the panel being the organism default (OGC-1719); Adjust panel is not the way to drop an agent. Same principle as R-29 for referrals. | 2026-12-09 |
| R-52 | AST/DST "Not tested" reasons (OGC-1790) | A fixed seeded list: Not reported by the reference laboratory, Not performed, Insufficient growth, Contaminated, Other (note required). Same shape as the OGC-1700 release-without-DST reasons. Lab-defined reasons are a later follow-up. | 2026-12-09 |
| R-53 | WHONET and GLASS export of a "Not tested" agent (OGC-1790) | Exported with no result (blank cell, which WHONET reads as not tested); the reason is not exported. It never counts as tested in GLASS or any aggregate. The reason stays in OpenELIS for audit. | 2026-12-09 |
| R-54 | Changing a "Not tested" agent after validation (OGC-1790) | Only through Repeat or Retest (a new attempt), never by editing the validated run, as for every other validated AST correction. Depends on the v3 case page being able to report a repeat (OGC-1755). | 2026-12-09 |
| R-55 | Merged-away patients in Enter Order's patient search (TC-MP-06) | Enter Order lists only the kept (surviving) record; the merged-away record is not offered. Replaces the 9 Sep 2026 allow-and-disclose call for the retired Add Order. | 2026-12-16 |
| R-56 | GeneXpert HIV-1 VL call from the main line (OGC-1793) | A quantified number sent with an empty call sets the call to DETECTED. A below or above range result (<40, >1E7) keeps the DETECTED the instrument sends; <40 is detected below the quantifiable range, never Not detected. A number never becomes Not detected (NOT DETECTED comes from the instrument, with no number). The call comes from the main line only, never the HIV-1 probe line. | 2026-12-18 |

## Release calls

| Id | Ruling | Since |
|---|---|---|
| R-40 | OGC-1446 item 1, OGC-1238 SD-02/SD-12 and OGC-1369 do not block a release and need no release note. | 2026-11-02 |
| R-41 | FHIR becomes read-only (#4893): OK. Release and upgrade notes must say integration accounts need the new reader roles. | 2026-11-02 |
| R-42 | Attachments JPEG/PNG/PDF up to 10 MB, HTTP backup receiver removed, SVG logos no longer served, study CSVs need Reports access: all OK as they are. | 2026-11-02 |
| R-43 | The release go/no-go verdict is Casey's call. QA writes what blocks a cut and what flips it to GO. | 2026-10-15 |
| R-44 | Runs (OGC-1200): the /AnalyzerResults redirect and the menu retirement ship with slice 3 (Accept on the run view), not slice 1. Until then the old import page stays reachable and is not a finding. | 2026-11-05 |
| R-45 | A pathology or cytology case that can be released to Completed with no findings (R51, TC-PATHW-03) is OK for now: the stage gating was changed on purpose. Keep it on the list for final release testing; not a ticket. | 2026-12-01 |
| R-46 | Panel domain upgrade (OGC-1599): the upgrade re-derives existing panels' domains only. Existing vector tests may stay Clinical on upgraded sites; new installs are what matter. | 2026-12-01 |

## Who gets a ticket

| Area | Owner |
|---|---|
| Order entry (v4 and legacy), barcode and labels, multi-stage validation, openelis-docker installer | Mozzy |
| Analyzers, AMR / microbiology | Piotr |
| Referral, sample shipment, FHIR referral and shipment import, eOrders | Samuel Male |
| Environmental compliance: compliance standards, evaluation engine, Compliance Report and certificate (Casey, 2026-11-09) | Mozzy |
| Alternate when Piotr is unavailable | Herbert |
| PNG work | set Contract = CPHL PNG |
