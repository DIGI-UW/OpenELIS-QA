# Uncovered workflows catalogue (written 2026-09-27)

**Why:** `workflow-coverage.json` rates these workflows `none` or `smoke`: no spec reads back anything a user did there. Existing catalogue entries for them (TC-CYT-01/02, TC-IHC-01, TC-NOTE-01/02, TC-MENU-05, TC-HP-STUDYMENU-01) only check that a page loads.
**Target:** testing.openelis-global.org 3.2.3.0. **Source:** Chrome walk-through on 2026-09-27 (project doc `release-qa-3.2.3.md`, R19, R26, R32, R48-R50) plus `coverage-thin-2026-09-27.md`.
**Status:** catalogued, not yet automated unless a spec is named. Each case states the observable result; "Today" records what 3.2.3.0 does where it differs.
**Data rule:** seed everything with the QA_ / QA- prefix; a missing record is a seeding task, not a finding.

## Cross-cutting: timezone (TC-TZ)

Found on 2026-09-27 with the browser at UTC+10 (Port Moresby). CI runs in UTC and hides all of these. Automate with `test.use({ timezoneId: 'Pacific/Port_Moresby' })` and a second run at `America/Los_Angeles`.

### TC-TZ-01: A no-future-date picker allows today after a full page load
Open any report page by URL, read `#startDate._flatpickr.config.maxDate`. **Expected:** today in the browser zone. **Today:** Fri 9 Jan 2026 at UTC+10, correct in UTC (R26). Automated: TC-DP-01 (now zone-pinned). **Criterion:** FUNCTION.

### TC-TZ-02: Order Programs shows the received date the order was saved with
Seed an order received after 14:00 local at UTC+10, open /genericProgram. **Expected:** the row's Received Date equals SampleEdit `receivedDateForDisplay`. **Today:** shown as the next day (R48). Automated (test.fail, zone-pinned): `tests/order-entry-defaults.spec.ts`. **Criterion:** ROUND-TRIP. **Retired 2026-12-01 (RULINGS R-01: dates follow the server time zone).**

### TC-TZ-03: IHC and Cytology dashboards date a case on the local day it was requested
Create a pathology case early in the local morning at UTC+10, refer to IHC. **Expected:** Request Date is the local date, in the site date format. **Today:** IHC shows the UTC date in ISO format (2026-09-26 for a 27/09 order). **Criterion:** RENDER. **2026-12-01:** the date shift is covered by RULINGS R-01; only the ISO format (not the site format) is still a finding.

### TC-TZ-04: Alert Created timestamps are real times
Trigger an alert (reject a referral). **Expected:** Created is within minutes of now. **Today:** 1/22/1970 (R19). Automated (test.fail): `tests/alerts-correctness.spec.ts`. **Criterion:** RENDER.

### TC-TZ-05: Add Order Reception Time defaults to the browser's local time
Open Add Order at UTC+10. **Expected:** the hour/minute default to the local clock. **Today:** UTC (08:50 at 18:52 local, R52). Automated (test.fail, zone-pinned): `tests/order-entry-defaults.spec.ts`. **Criterion:** FUNCTION. **Retired 2026-12-01 (RULINGS R-01: dates follow the server time zone).**

### TC-TZ-06: Validation shows the local time a result was entered
Enter a result at UTC+10, open its Validation review panel. **Expected:** "Entered on" is the local time. **Today:** UTC shown as local (09:12 for 19:12, R55). Automated (test.fail, zone-pinned): `tests/validation-review-panel.spec.ts`. **Criterion:** RENDER. **Retired 2026-12-01 (RULINGS R-01: dates follow the server time zone).**

### TC-TZ-07: IHC test-date pickers default to the local clock
**Today:** UTC (08:59 at 18:59 local, R53a). **Criterion:** FUNCTION. **Retired 2026-12-01 (RULINGS R-01: dates follow the server time zone).**

## Alerts & notifications (TC-ALRT)

### TC-ALRT-00: The alerts table lists rows with a type and a status
Canary for TC-TZ-04 and TC-ALRT-04/05. Automated: `tests/alerts-correctness.spec.ts`. **Criterion:** RENDER.

### TC-ALRT-01: Critical alert tile counts only open critical alerts
Seed one open and one acknowledged critical alert. **Expected:** Critical Alerts tile = 1; after acknowledging the open one, 0. Observed working 2026-09-27. **Criterion:** FUNCTION.

### TC-ALRT-02: Acknowledge requires a resolution comment for critical alerts
Open Acknowledge on a critical alert. **Expected:** the confirm button is disabled until a comment is typed. Observed working. **Criterion:** FUNCTION.

### TC-ALRT-03: Acknowledge sets the alert to Acknowledged, not Resolved
**Expected:** status Acknowledged after Acknowledge; a separate Resolve action moves it to Resolved. **Today:** Acknowledge sets Resolved (R50). **Criterion:** PERSIST.

### TC-ALRT-04: An acknowledged alert can still be resolved from the UI
**Expected:** the Actions cell of an Acknowledged row offers Resolve. **Today:** empty (R50). Automated (test.fail): `tests/alerts-correctness.spec.ts`. **Criterion:** FUNCTION.

### TC-ALRT-05: The Alert Type filter offers every type present in the table
**Expected:** "Referral Rejected" is a filter option and filtering by it lists those rows. **Today:** not offered (R50). Automated (test.fail): `tests/alerts-correctness.spec.ts`. **Criterion:** FUNCTION.

### TC-ALRT-06: A STAT order past its turnaround shows under Overdue STAT Orders
Seed a STAT order with collection time older than the STAT threshold and no result. **Expected:** the Overdue STAT tile increments and a STAT Overdue row appears. Automated (test.fail): `tests/stat-overdue-alert.spec.ts`. **Criterion:** FUNCTION. **Today:** tile stays 0 with DEV...0008 (STAT, 36 h, unresulted) and DEV...0277 (STAT, received 2 days ago) (R58, re-check pending).

### TC-ALRT-07: A sample past its expiry shows under Samples Expiring
Seed a sample whose expiry is within the warning window. **Expected:** the tile and a Sample Expiration row appear. **Criterion:** FUNCTION.

### TC-ALRT-08: A STAT order notification carries the searchable lab number
Save a STAT order. **Expected:** the bell notification text contains the lab number exactly as the search box accepts it. **Today:** garbled (R18). **Criterion:** RENDER.

### TC-ALRT-09: Alert search filters the table by message text
Type part of a message into Search alerts. **Expected:** only matching rows remain; clearing restores all. **Criterion:** FUNCTION.

## Programs & order questionnaires (TC-PRGW)

### TC-PRGW-01: A program created in admin is offered on Add Order
Create QA_ program with a questionnaire in Admin > Programs. **Expected:** it appears in the Program dropdown on Add Clinical Order. Observed working 2026-09-27 (program 12, QA Prog Zero927, offered immediately). Automated: `tests/programs-admin.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-PRGW-02: Questionnaire answers entered on the order are stored and shown on Order Programs
Answer every question type on an order. **Expected:** Order Programs lists the order under the program; opening it shows the same answers. **Criterion:** ROUND-TRIP.

### TC-PRGW-03: Each order appears once on Order Programs
**Expected:** Total Entries equals the number of distinct accessions. **Today:** DEV...090 listed twice (R49). Automated (test.fail): `tests/programs-admin.spec.ts`. **Criterion:** RENDER.

### TC-PRGW-04: The Questionnaire column is readable
**Expected:** a link or label that opens the answers. **Today:** raw UUID (R49). Automated (test.fail): `tests/programs-admin.spec.ts`. **Criterion:** RENDER.

### TC-PRGW-05: A deactivated program is no longer offered for new orders but existing orders keep it
Deactivate QA_ program. **Expected:** gone from Add Order; old orders still show it on Order Programs. Reactivate restores it. Deactivation observed working 2026-09-27 (confirm dialog, then gone from Add Order); the keep-on-existing-orders half still needs a program with orders. Automated: `tests/programs-admin.spec.ts`. **Criterion:** PERSIST.

### TC-PRGW-06: Search by accession number on Order Programs finds the order
**Expected:** exactly that order's row(s). Observed working 2026-09-27. **Criterion:** FUNCTION.

### TC-PRGW-07: An environmental program questionnaire round-trips into an env order
Create an env program with a questionnaire, place an env order with answers. **Expected:** answers visible on the order and on Order Programs. **Criterion:** ROUND-TRIP.

## Study management (TC-STDY)

### TC-STDY-00: Every Study page renders its content
Canary for TC-STDY-01/05. Automated: `tests/study-pages.spec.ts`. **Criterion:** RENDER.

### TC-STDY-01: Every Study menu entry opens a page without a raw message key
**Expected:** no "sidenav.label..." or other raw keys; each page has a heading. **Today:** the legacy study UI shows "sidenav.label.environmental.compliance" (coverage-thin). Automated (test.fail): `tests/study-pages.spec.ts`. **Criterion:** RENDER.

### TC-STDY-02: A study electronic order can be entered and found again
Enter a QA- study e-order via /StudyElectronicOrders. **Expected:** saved and retrievable by its number. **Criterion:** ROUND-TRIP.

### TC-STDY-03: General Export (CIStudyExport) contains the study sample just entered
**Expected:** the export row for the sample carries the entered fields. **Criterion:** ROUND-TRIP.

### TC-STDY-04: Study audit trail report lists the edit just made
Edit a study sample field. **Expected:** the audit trail report shows old and new values, user and time. **Criterion:** ROUND-TRIP.

### TC-STDY-05: View study electronic orders is in the user's language
**Today:** French search prompt "Rechercher par code Patient ou par Site de prise en charge" in the English locale (R53h). Automated (test.fail): `tests/study-pages.spec.ts`. **Criterion:** RENDER.

## Cytology (TC-CYTW)

### TC-CYTW-01: A cytology order creates a case on the Cytology dashboard
Order a Cytology-unit test on a QA patient. **Expected:** Cases in Progress increments and the case row shows the lab number. Needs an orderable Cytology-unit test; the spec seeds QA_Cytology Pap Smear when missing. Passed by hand 2026-09-27 (DEV...0256, case 9). Automated: `tests/cytology-workflow.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-CYTW-02: A case moves through Preparing slides, Screening, Ready for Cytopathologist, Completed
**Expected:** each status filter lists the case at that stage only; the Awaiting Cytopathologist tile counts it at Ready. **Criterion:** FUNCTION.

### TC-CYTW-03: A completed cytology case produces a report with the entered diagnosis
**Expected:** report PDF opens and contains the diagnosis text. **Criterion:** ROUND-TRIP.

### TC-CYTW-04: The dashboard pages at a usable size
**Expected:** default Items per page of 10 or more. **Today:** 1. **Criterion:** RENDER.

### TC-CYTW-05: Search by lab number or family name finds the case
**Criterion:** FUNCTION.

### TC-CYTW-06: A case cannot be Completed without slides, adequacy, a report and a cytopathologist
Set Status = Completed on a fresh case and Save. **Expected:** refused with a message naming what is missing. **Today:** saved; the case leaves every worklist (R51). Automated (test.fail): `tests/cytology-workflow.spec.ts`. **Criterion:** PERSIST.

### TC-CYTW-07: Program questionnaire answers from the order appear on the case view
Observed working 2026-09-27 (Nature of Specimen, Source of Smear, Reason for Smear). Automated: `tests/cytology-workflow.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-CYTW-08: Technician and cytopathologist lists offer only real users with the right role
**Today:** system accounts ("External,Service", "Daemon,System") are offered (R53). **Criterion:** RENDER.

### TC-CYTW-09: Status is shown as a translated label, not an enum
**Today:** PREPARING_SLIDES (R53). Automated (test.fail): `tests/table-labels.spec.ts`. **Criterion:** RENDER.

## Immunohistochemistry (TC-IHCW)

### TC-IHCW-01: Referring a completed pathology case to IHC creates the IHC case
Observed working 2026-09-27 (DEV...090). Automated: `tests/pathology-workflow.spec.ts` (a pathology case referred with no requested stains still creates the IHC case). **Criterion:** ROUND-TRIP.

### TC-IHCW-02: The Stage column shows a translated stage, not an enum
**Expected:** "In Progress". **Today:** IN_PROGRESS. Automated (test.fail): `tests/table-labels.spec.ts`. **Criterion:** RENDER.

### TC-IHCW-03: An IHC case reaches Ready for Pathologist and Completed, with a report
**Expected:** tiles and filters follow the case; report contains the stain results. **Criterion:** FUNCTION.

### TC-IHCW-04: IHC markers entered on the case are stored
Enter two markers with results. **Expected:** reopening shows both with their results. **Criterion:** PERSIST.

### TC-IHCW-05: The dashboard pages at a usable size
**Today:** Items per page 1. **Criterion:** RENDER.

### TC-IHCW-06: An empty IHC case cannot be saved as Completed
**Today:** saved (R51). Automated (test.fail): `tests/pathology-workflow.spec.ts`. **Criterion:** PERSIST.

## Electronic lab notebook (TC-ELNW)

### TC-ELNW-01: A notebook entry saves with all required metadata and appears under its project
Seed an experiment type (Dictionary: NoteBook Experiment Type, with Local Abbreviation). **Expected:** Total Entries and Drafts increment; the entry is listed under QA Notebook Project 1. **Criterion:** ROUND-TRIP.

### TC-ELNW-02: Save with a required metadata field empty says what is missing
**Expected:** inline error naming the field. **Today:** on the project form, clearing the required Objective shows "Successfully saved" but keeps the old value (R59). The project pencil on the dashboard opens /NoteBookEntryForm/<id>. Automated (test.fail): `tests/notebook-project.spec.ts`. **Criterion:** FUNCTION.

### TC-ELNW-03: A draft submitted for review moves to Pending Review, then Finalized
**Expected:** the tiles follow the entry; a finalized entry is read-only. **Criterion:** FUNCTION.

### TC-ELNW-04: Filters by status, experiment type, tag and date narrow the list
**Criterion:** FUNCTION.

### TC-ELNW-05: An edited project Objective is kept
Canary for TC-ELNW-02. Observed working 2026-09-27. Automated: `tests/notebook-project.spec.ts`. **Criterion:** ROUND-TRIP.

## Provider & Organization admin (TC-ORGW)

### TC-ORGW-00: A new organization saves and is listed
**Retired 2026-10-02.** Organization Management was replaced by Locations & Organizations (OGC-1363, #4500); `tests/org-admin.spec.ts` drove the old screen and is removed. Now TC-LOC-02 (create with every section, read back in list, form, REST and DB). **Criterion:** ROUND-TRIP.

### TC-ORGW-01: A new organization saves and is offered as a referring site on Add Order
**Criterion:** ROUND-TRIP.

### TC-ORGW-02: A duplicate organization name is refused
**Retired 2026-10-02.** The OGC-1363 FRS (FR-C4) makes a duplicate name in the same type and place a warning, not a refusal. Now TC-LOC-06b (warns and saves; today the warning is overwritten by "added.", tripwire). **Criterion:** PERSIST.

### TC-ORGW-03: A new provider saves and is offered as requester on Add Order
**Criterion:** ROUND-TRIP.

### TC-ORGW-04: Deactivating an organization removes it from Add Order but keeps it on existing orders
**Criterion:** PERSIST.

### TC-ORGW-05: Add Order Site Name search matches a multi-word name as it is typed
Type "QA Aut" for "QA Auto Clinic". **Expected:** the clinic is suggested. Observed working by hand 2026-09-27 (one input event per character lists the sites; they are preloaded in referringSiteList). Two Playwright runs typing key by key saw "No suggestions available"; treated as a harness timing issue, the spec uses fill(). **Criterion:** FUNCTION.

## Locations & Organizations admin (TC-LORG; OGC-1363, OpenELIS-Global-2 #4500)

Added 2026-10-02 against local develop (images 2026-10-01 17:48 UTC). Automated: `tests/locations-organizations.spec.ts`; how the page is driven: `references/playwright-notes/locations-organizations.md`. Replaces TC-ORGW-00 and TC-ORGW-02 (the Organization Management screen they drove is gone). "Today" is what develop does where it differs from the FRS; those cases are `test.fail()` tripwires.

| Case | What it holds | AC / FR | Criterion | Today |
|---|---|---|---|---|
| TC-LORG-01 | SideNav entry with four items in order; legacy routes redirect; breadcrumb and explainer on each view; `q`/`status` restored from the URL | AC1 | RENDER | pass |
| TC-LORG-01b | `organizationEdit?ID=` / `?id=` opens a record that is not on page 1 | AC1 | FUNCTION | **fails**: only page-1 records open |
| TC-LORG-02 | A record with every section filled reads back the same in list, form, REST and DB (identifiers, location, referral block, category, ownership) | FR-C3 | ROUND-TRIP | pass |
| TC-LORG-03 | Each section edit is saved; History lists user, time, old and new values; the old name still finds it | AC22, FR-K | PERSIST | pass |
| TC-LORG-04-* (7) | A save answered 500 (JSON, HTML), 502 empty, 400, 409, 422 or no response says it failed, keeps the typed values, saves nothing, and Save works again | OGC-1263 | FUNCTION | pass |
| TC-LORG-04m-* (3) | The failure text is written for a lab user | OGC-1263 residual | RENDER | **fails**: "Unexpected token '<' ... is not valid JSON", "Failed to execute 'json' ...", "Failed to fetch" |
| TC-LORG-04p | An error notification stays until dismissed | heuristic | RENDER | **fails**: gone after 6 s |
| TC-LORG-04-low, 04-ok | Error and success notices are on screen when the record is low in the list | heuristic | RENDER | **fail**: the notice sits at the page top, 500 to 900 px above |
| TC-LORG-05 | Every input is capped at its column length or refuses; nothing is cut silently | OGC-1264 | PERSIST | **fails**: Contact name (and Description) uncapped, cut to 100 with "saved." |
| TC-LORG-05b | Over-long REST values are refused with 422 | OGC-1264 | PERSIST | **fails**: name and identifier 500; street, website, code cut and saved |
| TC-LORG-05c | A malformed email is refused under Email; a long valid one saves exactly | OGC-1265 | PERSIST | pass |
| TC-LORG-05d | A 150-character identifier typed in the form is refused with a readable message | OGC-1264 | FUNCTION | **fails**: 500 and "org.hibernate.exception.DataException" shown |
| TC-LORG-06 | Required name and type, GPS ranges, duplicate identifier (names the other record), repeated label | FR-C4, FR-I3 | FUNCTION | pass |
| TC-LORG-06b | A duplicate name warns and saves | FR-C4 | RENDER | **fails**: warning overwritten by "added." |
| TC-LORG-06c | A referral lab without an approval status is refused visibly | FR-J1 | RENDER | **fails**: message far below the fold, nothing else |
| TC-LORG-06d | The Add form saves without a code | FR-I2 | FUNCTION | **fails**: blank pre-filled Code row answers 422 |
| TC-LORG-07 | Exact code listed first; ward name returns its organization; no ward at top level | AC3, FR-B3, FR-B6 | FUNCTION | pass |
| TC-LORG-07w | A ward search opens its organization with the ward highlighted | AC3, FR-B6 | FUNCTION | **fails**: not expanded |
| TC-LORG-07b | Type = referral lab, Status = Inactive: only inactive referral labs; named tag; URL restores | AC2 | FUNCTION | pass |
| TC-LORG-07c | Location = province includes records beneath it; Location sort groups them | AC18 | FUNCTION | pass |
| TC-LORG-07g | Default Name sort is in name order | FR-B2 | RENDER | **fails**: two name-sorted runs back to back ("QA 1263" ... "Test LIMS", then "QA Loc ...") |
| TC-LORG-07d | DHIS2 ID search finds and says so; typed labels are suggested on other records | AC19 | FUNCTION | pass |
| TC-LORG-07e | Review overdue tag and filter | AC21 | RENDER | pass |
| TC-LORG-07f | No-match empty state names matches in the other view | FR-B8, FR-B9 | RENDER | pass |
| TC-LORG-08 | Two wards added inline save as dept under the organization and show in `departments-for-site` | AC5, FR-D2, FR-D4 | ROUND-TRIP | pass |
| TC-LORG-08b | Own GPS kept on move, inherited GPS follows the new parent, inactive ward leaves the picker | AC5, FR-D2a, FR-D3 | PERSIST | pass |
| TC-LORG-08c | Draft wards are saved or warned about when the form Save is pressed | heuristic | PERSIST | **fails**: dropped silently |
| TC-LORG-08d | A partial ward save does not duplicate on retry | FR-D2 | PERSIST | **fails**: first ward saved twice |
| TC-LORG-09 | Guard counts, "only" keeps wards active, Undo restores, ward under inactive parent blocked, history has both | AC4, AC23, FR-E | PERSIST | pass |
| TC-LORG-09b | Guard open-order count matches usage; Cancel changes nothing | AC4 | FUNCTION | pass |
| TC-LORG-09c | No Delete anywhere | AC4 | RENDER | pass |
| TC-LORG-09d | Inactive organizations leave the order entry site list and referral lab list | FR-E1 | FUNCTION | pass |
| TC-LORG-13 | A site added here is a vector sampling site; rename and deactivation mirrored; order site search follows | FR-A3, AC6 | ROUND-TRIP | pass |
| TC-LORG-13b | A site made through the vector API appears here, edits mirrored | FR-A3 | ROUND-TRIP | pass |
| TC-LORG-14 | Areas added at the top and under a parent with level-named buttons; rename keeps the old name searchable | FR-B7 | PERSIST | pass |
| TC-LORG-14t | An area name can be typed key by key | FR-B7 | FUNCTION | **fails**: one character, focus lost |
| TC-LORG-14e | A parent shows its new child (aria-expanded) | FR-B7, FR-L1 | RENDER | **fails** until reload |
| TC-LORG-14b | Tree by keyboard; level and expanded state exposed | AC24, FR-L1 | FUNCTION | pass |
| TC-LORG-14c | Area with active contents cannot be deactivated; child under inactive parent cannot be reactivated | FR-B7, FR-E3 | FUNCTION | pass |
| TC-LORG-15 | Row click opens nothing; one row at a time; sticky Save / Cancel | AC25, FR-C1 | FUNCTION | pass |
| TC-LORG-15t | Type picker names the chosen types | FR-C3, FR-B4 | RENDER | **fails**: shows "1" |
| TC-LORG-15b | Close with unsaved changes asks | FR-C1 | FUNCTION | **fails**: no prompt |
| TC-LORG-16 | On 409 the user's typed values are kept | FR-C5 | PERSIST | **fails**: replaced by the stored record |
| TC-LORG-17 | Registry record: tag, edit warning, never in Replace deactivations (registry simulated by `source`) | AC17, FR-H | FUNCTION | pass |
| TC-LORG-18 | FHIR UUID kept through edits; Shipment Settings still Alpha; FHIR and legacy reads answer | FR-A5 | ROUND-TRIP | pass |
| TC-LORG-18f | FHIR Organization carries labelled identifiers | FR-I5 | ROUND-TRIP | **fails**: DHIS2 ID missing, no type.text |
| TC-LORG-19-* (3) | Receptionist, Lab Tech, Validator: no page, writes 403 | Access | FUNCTION | pass |
| TC-LORG-20 | Add & update by code: same id, rest created, nothing else changed (DB checksum) | AC7 | PERSIST | pass |
| TC-LORG-21 | Preview writes nothing (DB checksum of four tables) | AC10 | PERSIST | pass |
| TC-LORG-22 | Blank cell keeps value; active=N deactivates; Replace reactivates | AC11, FR-F5 | PERSIST | pass |
| TC-LORG-23 | Ward-scoped Replace touches only that organization's wards; acknowledgement gate | AC15, FR-F3b, FR-F9 | PERSIST | pass |
| TC-LORG-24 | Sites-only Replace deactivates only sites (preview) | AC8, FR-F3a | FUNCTION | pass |
| TC-LORG-24t | Replace preview shows real open-order counts for sites | FR-F6 | RENDER | **fails**: 0 for a site with 44 |
| TC-LORG-25 | Decision queue, Apply gated, Remember this name | AC9, FR-F8 | FUNCTION | pass |
| TC-LORG-26 | Possible rename, "Same place, renamed" keeps id and history | AC16, FR-F12 | PERSIST | pass |
| TC-LORG-27 | identifier:DHIS2 ID matches (preview) | AC20 | FUNCTION | pass |
| TC-LORG-28 | Export in the import format with identifier columns; sites round trip 0 / 0 / 0 | AC12, FR-G, FR-I5 | ROUND-TRIP | pass |
| TC-LORG-28t | Referral-lab export round trip in Replace changes nothing | AC12 | PERSIST | **fails**: 36 referring clinics would be deactivated |
| TC-LORG-29 | Malformed files refused with reasons, never 500; quoted commas; 5,000 rows in under 30 s | FR-F7 | FUNCTION | pass |
| TC-LORG-29d | An identifier value repeated inside one file is rejected | FR-F7, FR-I3 | FUNCTION | **fails**: both rows preview as new |
| TC-LORG-29w | An unknown column is reported as ignored (organizations and geographic levels files) | FR-M | RENDER | guard: passes since OGC-1600 (#4937), 4 Nov 2026 |
| TC-LORG-29e | Excel "CSV UTF-8" (BOM) and Windows-1252 files import | FR-F1 | FUNCTION | **fails** |
| TC-LORG-29b | Different "... Health Centre" names are not offered as renames | FR-F12 | FUNCTION | **fails**: every one is |
| TC-LORG-30 | Runs listed with who, when, mode, counts; report downloads; previews recorded | FR-F10, FR-F9 | RENDER | pass |
| TC-LORG-30t | Runs name their files and mark preview vs apply | FR-F10 | RENDER | **fails** |
| TC-LORG-31 | Indonesia levels and values files preview as no change where the startup loader ran | AC13 | FUNCTION | pass |
| TC-LORG-40 | Four routes open at the top, no raw keys, no sideways scroll (except Import, below) | H1-H11 | RENDER | pass |
| TC-LORG-40t | Import / Export fits 1280 px | heuristic | RENDER | **fails**: 253 px wider |
| TC-LORG-41 | Keyboard path Edit -> fields in reading order -> Save | FR-L | FUNCTION | pass |
| TC-LORG-42 | Add, Cancel, Add opens an empty form | heuristic | FUNCTION | pass |
| TC-LORG-99 | Retires every record the run made | data rule | n/a | n/a |

Area-dependent cases skip on an instance with no geographic levels (testing.openelis-global.org). Not automated yet: AC6 and FR-I4 on upgraded data (checked on the 3.2.2 copy with seeded CLIA numbers and sampling sites, see the session doc), AC14 in French (only 5 of 244 `locations` keys are in fr.json), downstream order entry UI (the site and department lists are checked through `/rest/SamplePatientEntry` and `/rest/departments-for-site`), M-16 and WHONET consumers.

## Electronic signatures (TC-ESIGW; the page-level TC-ESIG-01..13 live in tests/electronic-signature.spec.ts)

### TC-ESIGW-01: Validating a result writes an entry to the e-signature log
Validate a QA result. **Expected:** /qa/qms/e-signature-log lists user, time, record and meaning. **Criterion:** ROUND-TRIP.

### TC-ESIGW-02: The e-signature log filters by user and date
**Criterion:** FUNCTION.

### TC-ESIGW-03: With e-signatures enabled, Results Save requires certification/signature
Turn on site setting electronicSignatureEnabled, enter a result, Save. **Expected:** the Electronic Signature Certification (first use) or Sign dialog opens; Cancel saves nothing. Observed working 2026-09-27 up to the dialog. Completing it needs the signer's password; automate only with the suite's own login credentials if approved. Restore the setting afterwards. **Criterion:** FUNCTION.

### TC-ESIGW-04: With e-signatures enabled, Validate & release requires a signature
Same as TC-ESIGW-03 on the Validation review panel. Observed working 2026-09-27 up to the dialog. **Criterion:** FUNCTION.

### TC-ESIGW-05: No result-finalizing path skips the signature when e-signatures are enabled
Check every path that finalizes a result: Results, Validation (single and "Release all clear"), Reference Lab Results "Enter result", referral auto-validation (R23), analyzer import, Pathology/Cytology/IHC sign-out. **Expected:** each asks for a signature and writes an E-Signature Log entry. **Today:** Results, Validation and Reference Lab Results checked (all prompt); the others unchecked. **Criterion:** FUNCTION.

## Localization (TC-I18NK)

### TC-I18NK-01: Add Clinical Order in French has no English strings
Switch locale to Francais. **Expected:** every label, button and message is French. **Today:** many English strings (R32). **Criterion:** RENDER.

### TC-I18NK-02: Order Dashboard in French has no English strings
**Criterion:** RENDER.

### TC-I18NK-03: No raw message keys on any menu page, in either locale
Walk the menu (`/rest/menu`) and look for dotted lower-case keys. **Criterion:** RENDER.

### TC-I18NK-04: Add Order payment status options are translated labels
**Today:** raw keys normalCash / normalInsurance / reducedCash / reducedInsurance (R53). Automated (test.fail): `tests/order-entry-defaults.spec.ts`. **Criterion:** RENDER.

## Accessibility (TC-AXE)

### TC-AXE-01: The ten busiest pages have no serious or critical axe violations
Home, Add Clinical Order, Order Dashboard, Results, Validation, Patient search, Reports, Alerts, Pathology dashboard, Admin landing. **Criterion:** RENDER.

### TC-AXE-02: Every dialog traps focus and returns it on close
Acknowledge Alert, Add Dictionary, Add Label Preset. **Criterion:** FUNCTION.

### TC-AXE-03: Every form control has an accessible name
The Carbon toggle on Sample Type Editor has one via its label; check dropdowns in Add Dictionary and the merge panels. **Criterion:** RENDER.
**Automated** (2026-09-28): `tests/a11y-control-names.spec.ts` checks every visible control on every menu page. Known misses (R74) are allow-listed by count.

## Environmental compliance dashboard (TC-ENVC)

/EnvironmentalDashboard ("Compliance Dashboard" in the menu). Not in any catalogue before 2026-09-27.

### TC-ENVC-01: Environmental orders in the date range are counted
Seed two env orders at a QA- sampling site. **Expected:** Total Orders and Sites Monitored include them. **Today:** 0 / 0 with env orders present (R34 = OGC-1192). Automated (test.fail): `tests/ogc1192-env-order-visibility.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-ENVC-02: A result outside the compliance standard appears under Exceedance Summary
Enter a QA_Water pH result above the QA Water Quality Standard threshold. **Expected:** one exceedance row with lab number, site, parameter, result, threshold; Compliance Rate drops. **Criterion:** ROUND-TRIP.

### TC-ENVC-03: Filtering by sampling site and standard narrows every tile and table
**Criterion:** FUNCTION.

### TC-ENVC-04: Drill down by site lists that site's orders
**Criterion:** FUNCTION.

### TC-ENVC-05: Export PDF contains the same figures as the tiles
**Criterion:** ROUND-TRIP.

## Cross-cutting: tables (TC-TBL)

### TC-TBL-00: The Test Catalog list offers several page sizes
Canary for TC-TBL-01 (moved off Inventory 8 Dec 2026: the CI stack has no inventory rows, so no pager). Automated: `tests/table-labels.spec.ts`. **Criterion:** RENDER.

### TC-TBL-01: Every paged table offers the standard page sizes
Results, Validation, Cytology, IHC, Order dashboards. **Expected:** 10/20/50/100 (as Inventory and Alerts do). **Today:** one option equal to the current row count (R55). Automated (test.fail): `tests/table-labels.spec.ts`. **Criterion:** FUNCTION.

### TC-TBL-02: Validation review panel names the user who entered the result
**Expected:** "Entered by" matches the History row's user. **Today:** "Not recorded" (R4, retested 2026-09-27). Automated (test.fail): `tests/validation-review-panel.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-TBL-03: Validation review panel History names the user who entered the result
Canary for TC-TBL-02. Observed working 2026-09-27. Automated: `tests/validation-review-panel.spec.ts`. **Criterion:** RENDER.

## Order entry defaults (TC-OED)

### TC-OED-00: An order placed at UTC+10 stores the received date and time entered
Canary for TC-OED-01, TC-TZ-02, TC-TZ-05. Automated: `tests/order-entry-defaults.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-OED-01: An empty "Date of next visit" stays empty
Place an order through Add Order leaving Date of next visit blank. **Expected:** no next visit date stored; the audit trail shows none. **Today:** today's date is stored (R57). Automated (test.fail, zone-pinned): `tests/order-entry-defaults.spec.ts`. **Criterion:** PERSIST.

### TC-OED-02: The audit trail records the order as entered, with local times
Observed working 2026-09-27 (DEV...0256: patient, order, sample, test, provider, organization rows at 18:40/18:52 local). **Criterion:** ROUND-TRIP.

## Pathology case workflow (TC-PATHW)

Rated deep by the classifier, but no spec drove an order into a case. Shares `helpers/order-wizard.ts` with the Cytology spec.

### TC-PATHW-01: A Histopathology order creates a case on the Pathology dashboard
Automated: `tests/pathology-workflow.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-PATHW-02: Histopathology questionnaire answers appear on the case view
Automated: `tests/pathology-workflow.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-PATHW-03: An empty pathology case cannot be saved as Completed
**Today:** saved (R51; same for Cytology and IHC). Automated (test.fail): `tests/pathology-workflow.spec.ts`. **Criterion:** PERSIST.

## Modify Order (TC-MOP)

### TC-MOP-00: Modify Order saves an unchanged order
Canary for TC-MOP-01. Automated: `tests/modify-order-priority.spec.ts`. **Criterion:** PERSIST.

### TC-MOP-02: Modify Order changes the priority to STAT
Works ("STAT" is both label and enum). Automated: `tests/modify-order-priority.spec.ts`. **Criterion:** PERSIST.

### TC-MOP-01: Modify Order changes the priority to one whose label differs from its code (Routine)
**Today:** posts the label ("Routine") instead of the enum; 400 and "Oops, Server error please contact administrator" (R62). Automated (test.fail): `tests/modify-order-priority.spec.ts`. **Criterion:** PERSIST.

### TC-MOP-03: Modify Order adds a test to an existing sample
Assign a test in "Available Tests", Submit. **Expected:** the order lists both tests. Observed working 2026-09-27 (DEV...0276: QA Grp 10067 added beside Glucose). **Criterion:** ROUND-TRIP.

## Order workflow steps (TC-OWF)

Collect -> Label & Store -> QA Review for an existing order (/order/clinical/collect, scan the lab number).

### TC-OWF-00: An existing order loads by lab number on the Collect page
Canary for TC-OWF-01/02. Automated: `tests/order-workflow-steps.spec.ts`. **Criterion:** RENDER.

### TC-OWF-01: The workflow progress counter matches the steps shown Complete
**Today:** lags one step (2/4 with three Complete; 3/4 with four Complete) (R63a). Automated (test.fail): `tests/order-workflow-steps.spec.ts`. **Criterion:** RENDER.

### TC-OWF-02: A freshly loaded or saved order shows no "Unsaved changes" banner
**Today:** banner shown on load and after Save/Submit (R63b). Automated (test.fail): `tests/order-workflow-steps.spec.ts`. **Criterion:** RENDER.

### TC-OWF-03: Label & Store assigns a storage location that reads back
Pick room, device, shelf; Save. Observed working 2026-09-27 (DEV...0285 -> QA Main Lab Room > QA Fridge 1 > Shelf A; one movement record). **Criterion:** ROUND-TRIP.

### TC-OWF-04: QA Review acceptance checklist accepts the sample
Pass each item, Accept sample, Submit. Observed working 2026-09-27 (status Accepted). **Criterion:** PERSIST.

### TC-OWF-05: QA Review shows the received date of a received order
**Today:** "Received —" (R63d). **Criterion:** RENDER.

## Sample Shipment integrity (TC-SHIPI)

Create Box -> Mark Ready -> Send -> Receive, and the Unassigned Samples list. Existing `sample-shipment.spec.ts` and Chain R check that the pages render and boxes round-trip; nothing checked that a box only carries samples bound for its destination, or that reception is limited to inbound boxes.

### TC-SHIPI-00: Unassigned Samples lists referred samples with Add to Box
Canary for TC-SHIPI-01..04. Automated: `tests/shipment-integrity.spec.ts`. **Criterion:** RENDER.

### TC-SHIPI-01: A referral the reference lab REJECTED is not offered for shipping
**Today:** REJECTED referrals listed with Add to Box, no status column (R64b). Automated (test.fail). **Criterion:** FUNCTION.

### TC-SHIPI-02: Create Box refuses (or warns on) a sample referred to a different facility
**Today:** added silently; the box saves, sends and the manifest lists the sample under the wrong lab (R64a). Automated (test.fail; never saves). **Criterion:** FUNCTION.

### TC-SHIPI-03: Receive Box refuses an outbound box sent by this lab
**Today:** reception form shown; Confirm Reception marks it RECEIVED and the dashboard counts it DELIVERED (R65a). Automated (test.fail). **Criterion:** FUNCTION.

### TC-SHIPI-04: The Receive view expects exactly the samples in the box
**Fixed** (R65b, seen on testing 30 Dec 2026): was "1 accepted / 2 expected" for a 1-sample box. Automated (guard). **Criterion:** RENDER.

### TC-SHIPI-05: Sending a box marks each referral in it as sent
Send a box; each referral's sent date becomes the box send time and its status moves on. **Today:** works for a normal referral (BOX-2026-0004), not for a REJECTED one (R64c). **Criterion:** PERSIST.

### TC-SHIPI-06: Looking up a box on Receive does not write
Scan a box id and leave. **Today:** the scan POSTs reconcile-shipment (R65c). **Criterion:** FUNCTION.

### TC-SHIPI-07: A Ready to Send box can be recalled to Draft
manifest-data says canRecall: true. **Today:** no Recall action on the box page (R65f). **Criterion:** FUNCTION.

### TC-SHIPI-08: Receive form controls are labelled
Each row's reception status select and notes input have an accessible name. **Today:** empty labels (R65d). **Criterion:** A11Y.

### TC-SHIPI-09: Box capacity is enforced when adding samples
Capacity 1, scan two samples. Observed working 2026-09-27 (1 / 1, second not added). **Criterion:** FUNCTION.

### TC-SHIPI-10: Box Label Prefix rejects characters that break IDs (space, slash)
**Today:** "Q A/1" saves with no message. **Criterion:** FUNCTION.

### TC-SHIPI-11: Cancel Referral and Mark as Lost dialogs name the referral's destination and test
**Cancel Referral fixed** (R73, seen on testing 30 Dec 2026): both fields were empty. Mark as Lost not rechecked. Reason is required (button disabled until typed): working. **Criterion:** RENDER.

### TC-SHIPI-12: Import from FHIR brings in an inbound box addressed to this lab
Covered by TC-SHIPF-00/01 below (simulated external lab, 2026-09-28). **Criterion:** CROSS-LINK.

### TC-SHIPI-13: Import from FHIR explains when no remote server or site organization is configured
**Today:** says only "No incoming shipments" (POST import-from-fhir returns imported 0). With the shipped default remote.source.identifier=Practitioner/* nothing can ever match either (R83). **Criterion:** RENDER.

### TC-SHIPI-14: Add to Box with no draft box carries the sample into the new box
Unassigned Samples > Add to Box for a destination with no DRAFT box, then Create New Box. **Today:** Create Box opens empty (destination "Select", 0 samples) although the URL carries facilityId and sampleItemId (R91). Automated (test.fail, read-only). **Criterion:** CROSS-LINK.

### TC-SHIPI-15: Referrals whose results are already back are not offered for shipping
**Today:** DEV01260000000000069 listed with its referral COMPLETED (R92). Automated (test.fail). **Criterion:** FUNCTION.

## Inbound shipments and referrals over FHIR (TC-SHIPF)

Needs the simulated external lab in `scripts/fhir-sim` (plain HAPI server on the compose network, two property changes, a webapp restart). `tests/fhir-inbound-shipment.spec.ts` automates the read-only checks and skips when the simulated data is absent. The cases marked **Manual** change the remote server or settings between steps; follow the bundle numbers in the README.

### TC-SHIPF-00: Import from FHIR answers 200, and a second run imports nothing
Automated. **Criterion:** FUNCTION.

### TC-SHIPF-01: An imported box shows sender, temperature and every expected specimen
QA-EXT-BOX-0001: inbound, In Transit, "QA External Reference Lab", 2-8C, 0 accepted / 3 expected. Automated. **Criterion:** CROSS-LINK.

### TC-SHIPF-02: Text sent by another lab is displayed, not executed
QA-EXT-BOX-0013 carries an img/onerror payload in source, notes and temperature. Automated (works). **Criterion:** SECURITY.

### TC-SHIPF-03: A box whose FHIR id is not a UUID keeps its specimen list
**Today:** 0 accepted / 0 expected (R90). Automated (test.fail). **Criterion:** CROSS-LINK.

### TC-SHIPF-04: A referral specimen in a box names its order and offers Accept Sample
QA-EXT-BOX-0012 shows QA-EXT-ORD-0001, Awaiting acceptance. Automated. **Criterion:** CROSS-LINK.

### TC-SHIPF-05: Accept Sample opens Add Order filled from the referral
**Today:** LabOrderSearchProvider 500 (NPE) and an empty form when the sender's order number is not its ServiceRequest id (R87); ignored entirely while "external orders" is off. Works for an OpenELIS-style sender (referral 2: patient, requester, Serum + Creatinine filled). Automated (test.fail). **Criterion:** CROSS-LINK.

### TC-SHIPF-06: Incoming Orders finds a referral by the referring lab number
**Today:** "No Electronic Orders" for QA-EXT-ORD-0001; found by name and national ID (R89). Automated (test.fail). **Criterion:** FUNCTION.

### TC-SHIPF-07: This Laboratory filters which boxes are imported
Set This Laboratory to Beta, push bundle 02, import. **Today:** QA-EXT-BOX-0004 (to Alpha) imported, 0005 (to Beta) skipped (R83). Manual. **Criterion:** FUNCTION.

### TC-SHIPF-08: One malformed delivery does not block the others
Push 03 then 04, import. **Today:** 500 and nothing imports until the sender pushes 03b (R84). Expected: the good box imports and the bad one is reported by box ID. Manual. **Criterion:** FUNCTION.

### TC-SHIPF-09: A box ID that already exists locally is reported, not dropped
Bundle 02 includes BOX-2026-0002. **Today:** silently skipped (R85). Manual. **Criterion:** RENDER.

### TC-SHIPF-10: Referral end to end: Task, order, box, reception
Push 07, wait for the 2-minute poller (Task becomes accepted, electronic order Entered), push 08, import, Accept Sample, pick the site, Submit (order Realized), scan QA-EXT-BOX-0014 (1 accepted / 1 expected, sample linked), Confirm Reception (RECEIVED). Verified working 2026-09-28 (DEV01260000000000498). Manual. **Criterion:** CROSS-LINK.

### TC-SHIPF-11: Confirm Reception with specimens unaccounted records them
**Today:** "Confirm reception of 0 sample(s)?", box RECEIVED, the missing specimen is not recorded; the list shows the box In Transit until reload (R86). Manual (changes box state). **Criterion:** FUNCTION.

### TC-SHIPF-12: "external orders" off refuses inbound referrals
**Today:** the Task is accepted and the order created anyway (R88). Manual. **Criterion:** FUNCTION.

### TC-SHIPF-13: Results for a received referral reach the sending lab
Creatinine 1.1 released on DEV01260000000000498; the sender's Task stays accepted and no Observation appears on the simulator. OpenELIS may expect the sender to pull results from this lab's own FHIR store, which needs mTLS to read; not yet checked. **Criterion:** CROSS-LINK.

## Referral results returned by the reference lab (TC-RRET)

This lab refers a test out; the simulated external lab (scripts/fhir-sim bundles 10-return-*) plays the reference lab and publishes a completed Task, a completed ServiceRequest and Observations. The 2-minute poller moves the referral to Returned; Accept on Reference Lab Results posts the result. `tests/referral-return-fhir.spec.ts` finds each fixture by its requestor tag (QA_AUTO RET-*) and skips when absent.

### TC-RRET-00: The reference lab acknowledging the Task moves the referral to At reference lab
RET-ACK: remote Task accepted, referral REQUESTED to RECEIVED on the next poll. Works. Automated. **Criterion:** FUNCTION.

### TC-RRET-01: A returned result is listed with value and unit, and Accept posts it
RET-NORMAL: Returned card "5.4 mmol/L"; Accept 204; row moves to History; the value is on the Results page. Works. Automated. **Criterion:** CROSS-LINK.

### TC-RRET-02: The posted value keeps the reference lab's unit or is converted
**Today:** 5.4 mmol/L stored as 5.4 on a mg/dl test (R95). Automated (test.fail). **Criterion:** FUNCTION.

### TC-RRET-03: A test the reference lab did not perform is recorded as not performed, with the reason
Observation status cancelled + dataAbsentReason not-performed + note. **Today:** Accept makes it Results final with a blank value; the reason is dropped (R93). Automated (test.fail). **Criterion:** FUNCTION.

### TC-RRET-04: A reflex test added by the reference lab can be accepted and lands on its own test
Two Observations (the referred Glucose plus ALT). **Today:** Accept 500, nothing posted, stuck in Returned (R94); the code would put the ALT value on the Glucose analysis anyway. Expected: the reflex test is added to the order (flagged as done by the reference lab) with its result. Automated (test.fail). **Criterion:** CROSS-LINK.

### TC-RRET-05: Entering a referral result by hand offers "not performed" and adding tests the reference lab ran
Reference Lab Results > Enter result opens Results for the referred analysis. **Today:** the panel offers a value, method, analyser, notes, Report Non-Conformity and a reference lab report date; there is no not-performed/cancelled outcome and no way to add a reflex test to the referral (only Modify Order, which adds an ordinary in-house test) (R96). Manual. **Criterion:** FUNCTION.

### TC-RRET-06: A referral of several tests where the reference lab performs only some
One referral covering two tests; the reference lab returns one result and marks the other not performed. Not run yet: `createDispatchedReferral` seeds one test per referral, and setReferralResult carries "TODO make this work for multiple service requests". Manual. **Criterion:** CROSS-LINK.


### TC-RRET-07: A coded answer whose first coding is LOINC is stored, not finalized empty
RET-CODED: the Observation's CodeableConcept has LOINC LA11883-8 first and the local text NOT DETECTED second; the Returned card reads "MTB not detected". **Today:** Accept 204 and the referred test is Results final with an empty result: only the first coding's code is compared, literally, with the dictionary text (OGC-1742; seen 2 Dec 2026 on testing 18a90f51, 2600043L). Bundles: `scripts/fhir-sim/coded-return.py`. Automated (test.fail). **Criterion:** CROSS-LINK.

### TC-RRET-08: A coded answer carrying only the local coding is stored
RET-CODECTL: the same answer with only the local coding NOT DETECTED. Stored as NOT DETECTED (2600043M). Control for TC-RRET-07. Automated. **Criterion:** CROSS-LINK.

## Analyzer coded results that match no answer (TC-ANCF)

An analyzer code bound to a coded test with no answer mappings (the shipped GeneXpert default for MTB on Xpert MTB/RIF). A call that is not an exact answer text is stored as whichever answer row comes first (OGC-1740; RULINGS R-33, R-37). `tests/analyzer-coded-fallback.spec.ts` reads fixture orders named in ANCF_ACCESSIONS and skips when absent; the fixture needs the Bridge (`scripts/analyzer-sim/send-genexpert-astm.py`), so CI skips it.

### TC-ANCF-01: GeneXpert "MTB NOT DETECTED" is stored as sent, or held for mapping
**Today:** saved as MTB DETECTED and waiting in Validation with no warning (2600042H, 2600043P, testing 2 Dec 2026). Automated (test.fail). **Criterion:** CROSS-LINK.

## Critical alerts from Validation's Modify (TC-VMCA)

A value saved into the critical range must reach the Alerts dashboard whichever screen saved it (AlertType CRITICAL_RESULT). `tests/validation-modify-critical-alert.spec.ts` seeds its own test (normal 3.5 to 5.1, critical below 2.5 or above 6.5) and two Serum orders.

### TC-VMCA-00: Seed a test with critical bounds and two orders
Setup case; order A gets 4.2 at Results Entry. Automated. **Criterion:** PERSIST.

### TC-VMCA-01: A critical value typed on Results Entry creates a Critical Result alert
Order B, 7.1 with the acknowledgement: the CRITICAL_RESULT alert names the order. Works. Automated. **Criterion:** CROSS-LINK.

### TC-VMCA-02: A value changed into the critical range by Validation Modify creates a Critical Result alert
Order A, Modify 4.2 to 7.1 with the acknowledgement. **Today:** no alert, before or after release (OGC-1743; testing 3f1f0dc6, 2600042F). Automated (test.fail). **Criterion:** CROSS-LINK.

## Patient configuration on open screens (TC-PCFG)

From Casey's report (2026-09-28): a National ID was demanded while editing a patient although it was switched off in admin. `tests/patient-config-stale.spec.ts`; release-qa-3.2.3 R97.

### TC-PCFG-01: A fresh screen follows "National ID required" = false
Control: with the setting off, editing a patient with no National ID saves. Automated. **Criterion:** FUNCTION.

### TC-PCFG-02: An open screen picks up an admin change to "National ID required"
**Today:** a screen opened while the setting was on keeps requiring National ID after the admin turns it off; Save sends nothing until a reload (R97). Automated (FLIP-WHEN-FIXED). **Criterion:** FUNCTION.

## UX heuristic pass (TC-HEUR)

Added 2026-09-28 at Casey's request ("add the heuristic pass for all future tests"): would a person have trouble with this page? Checks H1 to H11 live in `helpers/ux-heuristics.ts`; the rules and Casey's feedback log are in `references/ux-heuristics.md`. The pass reports pass / warn / fail per page; `npm run heuristics:report` writes the review list.

### TC-HEUR-00: Heuristic pass over every menu page
H2 (opens at the top), H4 (disabled action says why), H5 (no false unsaved changes), H7 (one date format), H8 (no sideways scroll at 1280 / 1024), H9 (no raw keys), H11 (dropdown values not cut off). Automated: `tests/ux-heuristics-sweep.spec.ts`, report-only. **Criterion:** RENDER.

### TC-HEUR-01: Add Environmental Order resets for the next order after Save
H1 / H3 / H5. **Today:** every value and the lab number stay after Save; requestor name stops accepting typing (R98). Automated (test.fail): `tests/ux-heuristics-forms.spec.ts`. **Criterion:** FUNCTION.

### TC-HEUR-02: Clinical Add Order and Vector Enter Order reset after Save
Same H1 / H3 / H5 checks on the other two order entry forms. Not automated yet. **Criterion:** FUNCTION.

### TC-HEUR-03: Label & Store opens at the top
Reported by Casey: the page opens part way down the form (H2). Covered by the sweep; confirm with the heuristics report. **Criterion:** RENDER.

### TC-HEUR-04: Program dropdown and Statistics Report year are not cut off
Reported by Casey (H11). Covered by the sweep for native selects and closed Carbon dropdowns; open menus are not measured yet. **Criterion:** RENDER.

### TC-HEUR-05: Keyboard reach and reload on the order entry forms
H10 / H6 via `keyboardReach()` and `afterReload()`. Not automated yet. **Criterion:** FUNCTION.

## Aliquot workflow (TC-ALQW)

`tests/aliquot.spec.ts` (TC-ALQ-01..13) checks that the page loads and searches. Nothing split a sample and read the aliquot back.

### TC-ALQW-00: A sample with a quantity is listed with it on the Aliquot page
Canary. Seeds an order with 4 mL Serum (`seedOrder(page, tag, { quantity, uomId })`). Automated: `tests/aliquot-workflow.spec.ts`. **Criterion:** RENDER.

### TC-ALQW-01: "Show Aliquoting" on its own opens the aliquoting section
**Today:** label toggles, row stays closed (R66a). Automated (test.fail). **Criterion:** FUNCTION.

### TC-ALQW-02: An aliquot carrying the sample's test saves and reads back
Add Aliquot, full quantity, move the test to it, Save. **Expected:** `<accession>-1.1` appears in /rest/SampleItem. Automated. **Criterion:** ROUND-TRIP.

### TC-ALQW-03: Saving an aliquot with no test either saves it or says why not
**Today:** with the test left on the parent, Save does nothing and says nothing (R66c); for a sample with no tests at all the request carries sampleItems: [], 200, page resets, nothing said (R66b). Automated (test.fail). **Criterion:** FUNCTION.

### TC-ALQW-04: Saving with quantity left unallocated explains itself
**Today:** Save does nothing, no message (R66c). **Criterion:** FUNCTION.

### TC-ALQW-05: Aliquot quantity cannot exceed the parent's remaining quantity
Observed working 2026-09-27 (7 entered, capped to 5). **Criterion:** FUNCTION.

### TC-ALQW-06: An aliquoted sample shows its existing aliquots when searched again
Search the accession after TC-ALQW-02. **Expected:** the aliquot is listed with its test and the parent shows its remaining quantity. **Criterion:** ROUND-TRIP.

### TC-ALQW-07: Results and Workplan list the test under the aliquot's ID after the move
**Today:** Results shows the parent accession and the sample type only, for both the /Aliquot tool (DEV...0370) and Sample Management (DEV...0372-1.1) (R76). **Criterion:** CROSS-LINK.

## Cold Storage navigation (TC-CSN)

### TC-CSN-00: /FreezerMonitoring opens with its five tabs, Dashboard selected
Canary. Automated: `tests/cold-storage-nav.spec.ts`. **Criterion:** RENDER.

### TC-CSN-01: The sidebar's Cold Storage entries (?tab=1..4) open the matching tab
**Today:** every entry shows the Dashboard (R67). Automated (test.fail). **Criterion:** FUNCTION.

## Generic Sample round trip (TC-GSR)

`tests/generic-sample.spec.ts` (TC-GEN) checks the five pages render. Nothing saved a generic sample and opened it again.

### TC-GSR-00: A generic sample order saves
Generate Lab Number, Serum, 3 mL, From, Collector, Save. **Expected:** "Successfully saved"; the sample exists. Automated: `tests/generic-sample-roundtrip.spec.ts`. **Criterion:** PERSIST.

### TC-GSR-01: Edit Order opens the generic sample just saved
**Today:** "No sample found"; the lookup answers 500 (R68). Automated (test.fail). **Criterion:** ROUND-TRIP.

### TC-GSR-02: An edit on Edit Order saves and reads back
Change quantity and collector, Save, search again. **Blocked by** TC-GSR-01. **Criterion:** ROUND-TRIP.

### TC-GSR-03: A generic sample saved with a notebook carries the notebook's fields
Pick "QA Notebook Project 1" in Notebook Selection, fill its fields, save; the fields read back. **Criterion:** ROUND-TRIP.

### TC-GSR-04: Generic Sample Import validates and imports a CSV
Upload a CSV with headers `labNo,sampleType,quantity,sampleUnitOfMeasure,from,collector,collectionDate`, Validate, Import; the samples exist with their sample type and quantity. Observed working 2026-09-28 for one Serum row (DEV...0476). **Criterion:** ROUND-TRIP.

### TC-GSR-07: Import reads dates in the site's date order
**Today:** 03/04/2026 stored as 4 March on a dd/MM site (R80a). **Criterion:** PERSIST.

### TC-GSR-08: Import validation rejects an unknown sample type, a negative quantity, an unknown unit and a future collection date
**Today:** all four validate as Valid (R80b). **Criterion:** FUNCTION.

### TC-GSR-06: Import rejects a file with none of the expected columns
**Today:** "foo,bar" validates as Valid and imports a sample with no sample item (R69). Automated (test.fail; validate only). **Criterion:** FUNCTION.

### TC-SMG-01: Sample Management refuses an over-quantity aliquot, then splits the sample into equal aliquots
Observed working 2026-09-28 ("exceeds remaining quantity (3)"; 2 mL into 2 x 1 mL, 201). Automated: `tests/generic-sample-roundtrip.spec.ts`. **Criterion:** ROUND-TRIP.

### TC-SMG-02: Sample Management Add Tests attaches a test to a generic sample item
Observed working 2026-09-28 (HIV INFANT VIRAL LOAD on DEV...0372-1.1; the test list offers only tests mapped to the item's sample type). **Criterion:** ROUND-TRIP.

### TC-SMG-03: Print Barcode for a selected aliquot prints that aliquot's own ID
**Today:** prints the parent order's labels (LabelMakerServlet?labNo=<order>), so aliquots share a barcode (R76). **Criterion:** FUNCTION.

### TC-GSR-05: Sample Unit Of Measure offers sample units only
**Today:** the list mixes result units (mg/dl, ppm, pg, Ct) with sample units (mL, tubes, slides). **Criterion:** RENDER.

## Provider Management (TC-PRVW)

### TC-PRVW-00: A provider with a valid email is added
Canary. Automated: `tests/provider-admin.spec.ts`. **Criterion:** PERSIST.

### TC-PRVW-01: A malformed email is flagged on the field, not answered with a server error
**Today:** 500, generic toast, modal closes (R70). Automated (test.fail). **Criterion:** FUNCTION.

### TC-PRVW-02: The phone field enforces its hinted format
**Today:** "abcdefg" saves (R70). **Criterion:** FUNCTION.

### TC-PRVW-03: Adding a provider whose name matches an existing one warns first
**Today:** accepted silently (R70, same as R60 for organizations). **Criterion:** FUNCTION.

### TC-PRVW-04: Modify changes a provider and Deactivate hides it from Add Order's requester search
**Criterion:** CROSS-LINK.

## Home dashboard counts (TC-HDB)

The tiles were checked for rendering only. None was cross-checked against the orders it claims to count.

### TC-HDB-00: The Partially Completed Today tile shows a count and opens its list
Canary. Automated: `tests/home-dashboard-counts.spec.ts`. **Criterion:** RENDER.

### TC-HDB-01: Seeding an order with no tests finished does not raise the Partially Completed count
**Today:** the count rises by one per new order (R71). Automated (test.fail). **Criterion:** FUNCTION.

### TC-HDB-05: The Partially Completed list matches the tile's number
**Today:** tile 182, list 171 rows, newest orders missing (R71). **Criterion:** CROSS-LINK.

### TC-HDB-02: Ready For Validation equals the Validation page's count
Home said 13; 13 analyses were in Technical Acceptance (agrees on 2026-09-27). **Criterion:** CROSS-LINK.

### TC-HDB-03: Orders Completed Today counts orders whose every test was finalized today
Agrees on 2026-09-27 (26 = orders with all tests released today). **Criterion:** CROSS-LINK.

### TC-HDB-04: Each tile states its unit (orders vs tests) and its time window
**Today:** "Awaiting Result Entry" counts tests across all days beside tiles that count today's orders (R71). **Criterion:** RENDER.

## Patient Status Report printing (TC-PSR)

### TC-PSR-01: Printing an order's Patient Status Report removes it from UnPrinted Results
Observed working 2026-09-27 (DEV...0266, 0317; count 25 -> 23). **Criterion:** CROSS-LINK.

### TC-PSR-02: One malformed stored result does not fail the whole report
**Today:** a dictionary-type result holding "9.9" makes Report By Lab Number return a raw 500 (R72). Needs a dedicated seed that does not rely on the modify endpoint's missing validation. **Criterion:** FUNCTION.

### TC-PSR-03: The validation modify endpoint rejects a value that is not one of the test's dictionary options
**Today:** accepted and stored (R72). Automating it as a tripwire would corrupt an order on every run while the defect stands; run by hand against a throwaway order. **Criterion:** FUNCTION.

## UI text sweep (TC-UIX)

### TC-UIX-01: No page in the menu shows [object Object], NaN, undefined, raw i18n keys or a server error
Visits every active /rest/menu route (about 140) and scans the main area, including screen-reader-only text. Already-filed hits are listed in the spec's KNOWN map, so it fails only on something new. Automated: `tests/ui-text-sweep.spec.ts` (read-only). **Criterion:** RENDER.

### TC-UIX-02: No Admin page shows [object Object], NaN, undefined, raw i18n keys or a server error, or gets a 5xx while loading
Same scan over every /MasterListsPage link in the Admin navigation. Automated: `tests/ui-text-sweep.spec.ts`. **Criterion:** RENDER.

## Enter Order unsaved-changes guard (TC-OEG)

### TC-OEG-00: The three Enter Order pages load
Canary. Automated: `tests/order-entry-unsaved-guard.spec.ts`. **Criterion:** RENDER.

### TC-OEG-01: An untouched Enter Order page shows no "Unsaved changes" and does not block leaving
One case per domain (Clinical, Environmental, Vector). Observed 2026-09-28: banner on load and a "Leave site?" prompt on exit on all three (R75). Environmental and Vector fixed by 8 Oct; Clinical a guard since 21 Oct (the count of 2 after the fix was the closed "Discard unsaved changes?" dialog, hidden but in the DOM; only visible text counts now). Automated. **Criterion:** FUNCTION.

### TC-OEG-02: After typing into the form, leaving does ask
The guard must still work once there is something to lose. **Criterion:** FUNCTION.

## Report connection leaks (TC-LEAK)

### TC-LEAK-01: Running each report once leaves no database connection "idle in transaction"
Needs read access to `pg_stat_activity` (SSH), so it is manual. Run every report in the Reports menu once over a one-day range, excluding the Statistics Report with "All" time frames. Then check that no connection sits "idle in transaction" with a report query. **Today:** Export Routine CSV (R46, OGC-1360) and Rejection Report (R77) each leak one connection per run. Do not automate either as a routine test while the leak stands: about 20 runs take the instance down. The harness already skips Export Routine CSV unless QA_ALLOW_LEAKY_EXPORTS=1, and no spec generates the Rejection Report. **Criterion:** FUNCTION.

## Result rejection (TC-RREJ)

Needs the Result Configuration setting allowResultRejection turned on (restore it afterwards).

### TC-RREJ-01: "Reject result" appears only when allowResultRejection is on
Observed working 2026-09-28 (present with true, absent with false). **Criterion:** FUNCTION.

### TC-RREJ-02: A rejected test with a reason goes to Validation as a rejection, not as an abnormal result
**Today:** status Technical Rejected, but the Validation row carries "Abnormal" on the empty result. **Criterion:** RENDER.

### TC-RREJ-03: Releasing a rejected test prints the rejection clearly on the patient report
**Today:** Finalized with a blank result; the report shows Status "Validated" plus the reason as a note. Product call on wording. **Criterion:** CROSS-LINK.

## Sample volume use and disposal (TC-VOL)

Results Entry row panel, "Storage & sample disposal".

### TC-VOL-01: Record amount used refuses more than the remaining volume
**Today:** 5 mL recorded against 1 mL left is accepted, and the tube is marked used up (exhausted) (R78). **Criterion:** FUNCTION.

### TC-VOL-02: Recording part of the volume decrements it and leaves the sample active
**Criterion:** PERSIST.

### TC-VOL-03: Mark used up, then Start disposal and Confirm disposal, shows the item as Disposed in Storage
Observed working 2026-09-28 (DEV...0370-1.1: exhausted, then disposed with reason, method and notes; Storage shows "Disposed"). Exhausted-but-not-disposed items stay "Active" by design. **Criterion:** CROSS-LINK.

### TC-VOL-04: Mark used up asks for confirmation; Confirm disposal says which field is missing
**Today:** Mark used up acts on one click; Confirm disposal with no method does nothing and says nothing (R78). **Criterion:** FUNCTION.

## Results Entry row panel helpers (TC-RPH)

### TC-RPH-01: The Dilution helper rounds its result to the test's precision and the result saves
**Today:** writes "1.00" into a 0-decimal test and Save refuses it (R79). **Criterion:** FUNCTION.

### TC-RPH-02: Reagent lots recorded on a result decrement inventory (FEFO) and write a consumption transaction
Observed working 2026-09-28: Amylase linked to QA Amylase Reagent Kit; lot shown once QC Passed; 9 of 5 refused (409); 1 used -> lot 5 to 4, inventory_usage row for the analysis. Automated: `tests/reagent-consumption.spec.ts`. **Criterion:** CROSS-LINK.

### TC-RPH-05: A reagent lot awaiting QC is shown as awaiting QC, not as missing
**Today:** "No available lots in inventory for this reagent". **Criterion:** RENDER.

### TC-RPH-03: Interpretation entered by rule or free text prints on the patient report
Observed working 2026-09-28 for free text (printed as a dated note under the result). Rule-based interpretation not yet tried. **Criterion:** CROSS-LINK.

### TC-RPH-04: The panel's "Aliquots · create" makes the same aliquots as Sample Management
Three aliquot entry points exist (Order > Aliquot, Generic Sample > Sample Management, Results row panel); they should agree on quantity checks and IDs. Observed 2026-09-28: the panel calls the Sample Management endpoint and refuses 10 mL of 4 ("exceeds remaining volume (4.0)"); the old Order > Aliquot page is the odd one out (R66). **Criterion:** FUNCTION.

## Concurrent result editing (TC-RCON)

### TC-RCON-01: A second screen saving the same result is told it is stale
Observed working 2026-09-28: 409 error.results.staleSave, with a dialog asking the user to refresh. Automated: `tests/results-stale-save.spec.ts`. **Criterion:** FUNCTION.

### TC-RCON-03: A stale Modify Order submit does not undo another user's change
**Today:** the second screen's submit answers 200 and silently puts priority back from STAT to ROUTINE (R81). Automated (test.fail): `tests/modify-order-lost-update.spec.ts`. **Criterion:** FUNCTION.

### TC-RCON-02: Two validators releasing the same analysis: the second is told it was already released
Observed working 2026-09-28: 409 notAwaitingValidation, with "This result changed since the page loaded. Reload and review it again." Automated: `tests/results-stale-save.spec.ts`. **Criterion:** FUNCTION.

### TC-RCON-04: Two screens editing the same patient: the second save is refused with a message, not a silent overwrite
Patient Management: toggle Edit, one screen changes the phone and the other the email. **Today:** the overwrite is blocked, but the second save gets a raw 500 (Hibernate stale row) and the screen says nothing (R81c). Automated (test.fail): `tests/patient-concurrent-edit.spec.ts`. **Criterion:** FUNCTION.

### TC-RCON-05: Two admins editing the same test in the Test Catalog editor: the second save is refused
**Today:** the second save (description only) answers 200 and puts the name back (R81b). **Criterion:** FUNCTION.

### TC-RCON-06: Two users creating shipping boxes at the same time both succeed with different box numbers
**Today:** both forms show the same number; the second save fails with a duplicate-key 500 and cannot recover without a reload (R82). **Criterion:** FUNCTION.

### TC-RCON-07: The same referred sample cannot end up in two boxes
Two screens add one unassigned sample to two different boxes. Scanning a sample that is already boxed is refused (message "not found", which could say "already in BOX-..."); the simultaneous case is not yet checkable while R82 blocks the second box. **Criterion:** FUNCTION.
