/**
 * helpers/order-wizard.ts
 *
 * Place a clinical order the way a user does, with a program and its questionnaire:
 * Enter Order (patient, program + answers, sample + test, site, requester) -> Prepare Samples
 * -> Sample check (released for testing). Shared by the case-workflow specs (Cytology,
 * Pathology, IHC) and the STAT overdue tripwire.
 *
 * HISTORY. Extracted 2026-09-27 from cytology-workflow.spec.ts; it drove the legacy Add Order
 * wizard (/SamplePatientEntry: Patient, Program, Add Sample, Add Order, Submit). Add Order was
 * retired by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026) and the address now opens Enter
 * Order, so every caller stopped at #patientId (CI run 358 onwards). It now drives the order
 * flow (/order/clinical/enter), as the dev team's own program spec does
 * (order-entry-program-remembered-requester.spec.ts). Case workflows still come from the
 * PROGRAM, not the test's lab unit (release-qa-3.2.3 R56).
 */
import { expect, Page } from '@playwright/test';
import { apiGet } from './silentSave';
import { chooseCarbonOption } from './dev-vendor/carbon-select';
import { acceptanceMode, prepareAndRelease } from './dev-vendor/prepare-and-release';
import { openEnter, pickSampleAndTest, saveStep } from './order-entry-v4';

const BASE = process.env.BASE_URL || process.env.BASE || 'https://testing.openelis-global.org';

export interface WizardOrder {
  subjectNumber: string;
  patientId: string;
  siteName: string;
  /** Program on Enter Order, e.g. 'Cytology', 'Histopathology'. */
  program: string;
  /** Text that proves the program's questionnaire rendered, e.g. /Nature of Specimen/. */
  questionnaireMarker?: RegExp;
  /** Option labels to pick in the questionnaire's dropdowns (one per dropdown). */
  answers?: string[];
  sampleType: string;
  /** Test label prefix on the sample card. */
  testName: string;
  requesterLastName?: string;
  /** Priority option label, e.g. 'STAT'. Default: leave as is (ROUTINE). */
  priority?: string;
  /** Set the order date and the collection date this many days in the past (collected 06:00). */
  receivedDaysAgo?: number;
}

const ddmmyyyy = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;

export async function orderThroughWizard(page: Page, o: WizardOrder): Promise<string> {
  if (!page.url().startsWith(new URL(BASE).origin)) await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  const mode = await acceptanceMode(page);
  expect(mode, 'a mandatory acceptance checklist needs answers this helper does not give').not.toBe('MANDATORY');
  // 1. Enter Order: patient, program and its questionnaire, sample and test, site, requester.
  const labNo = await openEnter(page);
  // Find the patient by subject number ("Patient Id" searches the identifiers) and take the row
  // whose key is the patient's PK.
  await page.locator('#order-patient-search-patientId').fill(o.subjectNumber);
  await page.locator('#order-patient-search-local_search').click();
  const row = page.locator(`[data-cy="patient-result-row-${o.patientId}"]`);
  await expect(row, `patient ${o.patientId} (subject ${o.subjectNumber}) is listed`).toBeAttached({ timeout: 30_000 });
  await row.locator('label').first().click();
  await expect(page.getByRole('link', { name: 'Select or create the patient' }), 'the patient is on the order').toHaveCount(0, { timeout: 15_000 });
  const program = page.locator('#program');
  await program.scrollIntoViewIfNeeded();
  await chooseCarbonOption(program, o.program);
  if (o.questionnaireMarker) await expect(page.getByText(o.questionnaireMarker).first(), `the ${o.program} questionnaire shows`).toBeVisible({ timeout: 30_000 });
  for (const answer of o.answers ?? []) {
    const sel = page.locator('main select').filter({ has: page.locator('option', { hasText: new RegExp(`^${answer}$`) }) }).first();
    await sel.selectOption({ label: answer });
  }
  await pickSampleAndTest(page, 0, o.sampleType, o.testName);
  if (o.priority) await page.locator('#priority').selectOption({ label: o.priority });
  const past = o.receivedDaysAgo ? new Date(Date.now() - o.receivedDaysAgo * 86_400_000) : null;
  if (past) {
    await page.locator('#order_requestDate').fill(ddmmyyyy(past));
    await page.keyboard.press('Escape');
  }
  // The display list can name a clinic "<code> - <name>"; the site search matches the name.
  const site = o.siteName.includes(' - ') ? o.siteName.slice(o.siteName.indexOf(' - ') + 3).trim() : o.siteName;
  await expect(async () => {
    await page.locator('#siteName').fill('');
    await page.locator('#siteName').fill(site.slice(0, Math.min(5, site.length)));
    await page.getByRole('row').filter({ hasText: site }).first().getByRole('button', { name: /^Select$/ }).click({ timeout: 5_000 });
  }, `the site search offers ${site}`).toPass({ timeout: 45_000 });
  await page.locator('#providerFirstName').fill('Qadoc');
  await page.locator('#providerLastName').fill(o.requesterLastName ?? 'Wizard');
  const entered = await saveStep(page, 'next');
  expect(entered.status(), 'Enter Order saves').toBe(200);

  // 2. Prepare Samples, then Sample check: the samples and their tests exist from here on.
  await expect(page, 'Save and next opens Prepare Samples').toHaveURL(/\/order\/clinical\/collect/, { timeout: 60_000 });
  await expect(page.getByTestId('sample-collection-card-0')).toBeVisible({ timeout: 60_000 });
  const when = past ?? new Date();
  await page.locator('#collectionDate-0').fill(ddmmyyyy(when));
  await page.keyboard.press('Escape');
  await page.locator('#collectionTime-0').fill('06:00');
  await page.keyboard.press('Tab');
  await prepareAndRelease(page, mode);

  const saved = await apiGet<{ sampleOrderItems?: { program?: string } }>(page, `/rest/SampleEdit?accessionNumber=${labNo}`);
  expect(saved.json?.sampleOrderItems?.program, `${labNo} was saved under the ${o.program} program`).toBe(o.program);
  return labNo;
}
