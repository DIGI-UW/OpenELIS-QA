# Release 3.4 feature cases (written 2026-12-30)

**Why:** the check-in of develop 22 to 30 Dec 2026 found shipped features with no QA case. The dev specs in OpenELIS-Global-2 cover each screen; these cases follow the work across screens and read it back somewhere else.
**Target:** testing.openelis-global.org, release 20c6a709. All cases ran there on 30 Dec 2026. CI has not run them yet.
**Data rule:** each file seeds its own test, site, provider and patients (`helpers/result-flow.ts`) and turns them off afterwards. No case changes the delivery channels.

## Alerts and notices (OGC-1506, OGC-1503). Spec: `tests/result-alerts.spec.ts`

### TC-RALERT-01: A rule turned off is kept, hidden and sends nothing; turned on again it sends
Turn a rule off in the test's Alerts section, release a matching result, turn it on, release another. **Expected:** no Delete is offered; the first order sends nothing, the second sends one alert. **Criterion:** CROSS-LINK.

### TC-RALERT-02: A rule naming two distribution lists tells each active member once
Two lists share an address; one member is deactivated on the page. **Expected:** one alert per active address, none to the inactive member, nothing before validation. **Criterion:** CROSS-LINK.

### TC-RALERT-03: The ordering clinician is alerted, and a channel with no address says so
**Expected:** one email to the provider's address and one Skipped SMS row, "No SMS address", in Sent Messages. **Criterion:** CROSS-LINK.

### TC-RALERT-04: A facility alert goes to the report addresses of the site and its ward
Enter the addresses in Locations and Organizations. **Expected:** both report addresses are used; the general email never is. **Criterion:** CROSS-LINK.

### TC-RALERT-05: A result a rule will send outside leads the validation queue
**Expected:** the unit's validator gets one in-app alert and another unit's validator none; the result is first in the queue with a Priority alert tag; a correction takes both away; release sends the alert. **Criterion:** CROSS-LINK.

### TC-RALERT-06: A test's Patient messages setting saves at once
**Expected:** each of the three choices survives a reload. **Criterion:** PERSIST.

### TC-RALERT-07: A patient gets one ready notice, after the last test is released
**Expected:** nothing while a test is open; one notice after the last release; a patient with no email gets a Skipped row, "No Email address". **Criterion:** CROSS-LINK.

### TC-RALERT-08: A STAT order tells the unit's Results users, and its first result the validators, once
**Expected:** one notice each; a correction adds none. **Criterion:** CROSS-LINK.

## Save all on the Results page (OGC-1766). Spec: `tests/results-save-all-and-notes.spec.ts`

### TC-SAVEALL-01: Save all counts the changed rows and saves every one
**Expected:** the count follows the edits; both values are there on a freshly opened page. **Criterion:** PERSIST.

### TC-SAVEALL-02: A critical value sent back for correction stays unsaved while the other row saves
**Expected:** the row says why; a second page shows the critical value was not stored. **Criterion:** PERSIST.

### TC-SAVEALL-03: Leaving with rows unsaved asks first
**Expected:** staying keeps the typed value. **Criterion:** FUNCTION.

### TC-SAVEALL-04: One signature ceremony gives each result a signature of its own
**Expected:** both results are listed for signing; each analysis has exactly one Authored signature. **Criterion:** CROSS-LINK.

## Phrases in result notes (OGC-1684). Spec: `tests/results-save-all-and-notes.spec.ts`

### TC-RPHR-01: A phrase added in the library goes into the result note as text
**Expected:** typing the code inserts the phrase; the validator reads the phrase and never the code. Pathology and other fields named in OGC-1684 are not covered. **Criterion:** CROSS-LINK.

### TC-RPHR-02: A result corrected after saving keeps the note saved with it
**Expected:** the note is still there at validation. **Criterion:** CROSS-LINK.

## Coded clinical findings (OGC-1686). Spec: `tests/clinical-findings.spec.ts`

### TC-CFIND-01: A finding found by synonym or by code is stored with its SNOMED code
**Expected:** the order holds name, system and code in order, and shows them when reopened. **Criterion:** PERSIST.

### TC-CFIND-02: Removing a finding takes only that one off the order
**Criterion:** PERSIST.

### TC-CFIND-03: More than 20 matches lead to Search all
**Expected:** every ticked finding is added and stored. **Criterion:** PERSIST.

## Reflex rule refusals (PR 5642). Spec: `tests/reflex-refusal-and-section-category.spec.ts`

### TC-RFXV-01: An incomplete reflex rule is refused with the reason, and nothing is stored
**Expected:** 400 with a message key for a missing name, condition, relation, value or action. **Criterion:** PERSIST.

### TC-RFXV-02: The reflex editor shows the reason a rule was refused
**Expected:** a blank name answers "Give the rule a name." Fixed with OGC-1821 (72b42ca41); older builds skip the case. **Criterion:** FUNCTION.

## Lab unit on FHIR Observations (PR 5488). Spec: `tests/reflex-refusal-and-section-category.spec.ts`

### TC-FSEC-01: Every FHIR Observation names a lab unit this lab has
**Expected:** a `/test_section` category whose code is a real lab unit. **Criterion:** CROSS-LINK.

## Still without a QA case (30 Dec 2026)

- **On testing, needs a setup testing lacks:** OGC-1505 (an external connection), OGC-1814 (OpenMRS), OGC-1685, OGC-1817 and more than one Bridge (analyzer Bridges), OGC-1700 (AMR).
- **On testing, not written yet:** OGC-1790, OGC-1737, OGC-737 (the help viewer has no content on testing), OpenAPI docs (switched off on testing).
- **On develop, not on testing:** OGC-1111, OGC-189 import and export, OGC-264 second opinion, OGC-1701, OGC-1801, OGC-1648, OGC-1741, OGC-1789, method source and per-method ranges, default method, lab number template, suggested answers for unmapped analyzer values, restricted patient image upload, reagent lot picker, old workplan links, questionnaire date picker.
