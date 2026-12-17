/**
 * OGC-1750 (#5543, d1bb351f): referring a test from its Results row.
 *
 * - TC-1750-01: the referral saves (200), the row reads "Referred out" without a reload, and the
 *   panel no longer offers "Refer this test" (a second save could raise a rival referral).
 * - TC-1750-02: the saved referral leaves no empty "Orginal Result:" note on the test.
 *
 * The headline fix (a FHIR store that cannot be reached no longer fails the save with a 500) is
 * not driven here: a shared server's store cannot be taken down from a spec. The dev team covers it
 * in ResultEntryRestControllerTest.
 */
import { test, expect, type Page } from '@playwright/test';
import { ADMIN } from '../helpers/test-helpers';
import { API, placeOrder, serverToday, WHOLE_BLOOD } from '../helpers/report-pdf';

const WBC = '13';
const RBC = '14';

/** Sign when a signature dialog opens (servers with e-signatures on); a no-op otherwise. */
async function signIfAsked(page: Page): Promise<void> {
  const pw = page.locator('input[type="password"]').locator('visible=true').first();
  if (!(await pw.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false))) return;
  const ack = page.getByRole('checkbox', { name: /I have read/i }).first();
  if (await ack.isVisible().catch(() => false)) await ack.check({ force: true });
  const user = page.getByPlaceholder(/username/i).locator('visible=true').first();
  if (await user.isVisible().catch(() => false)) await user.fill(ADMIN.user);
  await pw.fill(ADMIN.pass);
  await page.getByRole('button', { name: /^(certify|sign|confirm|continue|submit)/i }).locator('visible=true').last().click();
  await expect(pw, 'the signature dialog closes').toBeHidden({ timeout: 20_000 });
}

let lab = '';

test.describe.serial('OGC-1750 referring a test from Results', () => {
  test('TC-1750-01: the referral saves, the row reads Referred out at once, and Refer is not offered again', async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('/');
    await page.waitForFunction(() => !!localStorage.getItem('CSRF'), null, { timeout: 60_000 });
    const date = await serverToday(page);
    const sites = await page.evaluate(async (api) => (await fetch(`${api}/displayList/SAMPLE_PATIENT_REFERRING_CLINIC`)).json(), API);
    const stamp = String(Date.now()).slice(-7);
    lab = await placeOrder(page, { date, siteId: String(sites[0].id), patient: {
      nationalId: `QAREF${stamp}`, subjectNumber: `QAREFS${stamp}`, lastName: 'Refqa', firstName: 'Ogc', gender: 'F',
      birthDateForDisplay: '01/01/1990', aka: '', streetAddress: '', city: '', primaryPhone: '', email: '', guid: '',
    } }, [{ type: WHOLE_BLOOD, tests: [WBC, RBC] }]);

    await page.goto(`/Results?accessionNumber=${lab}`, { waitUntil: 'domcontentloaded' });
    const main = page.getByRole('main');
    const row = main.getByRole('row').filter({ hasText: 'Red Blood Cells Count (RBC)' }).first();
    await expect(row, `the RBC row of ${lab}`).toBeVisible({ timeout: 60_000 });
    await row.getByRole('button', { name: 'Expand row' }).click();
    await main.getByRole('button', { name: 'Refer this test' }).click();
    const labBox = main.getByRole('combobox', { name: 'Reference laboratory' });
    const reason = main.getByRole('combobox', { name: 'Referral reason' });
    await expect.poll(() => labBox.locator('option').count(), { timeout: 30_000 }).toBeGreaterThan(1);
    await labBox.selectOption({ index: 1 });
    await expect.poll(() => reason.locator('option').count(), { timeout: 30_000 }).toBeGreaterThan(1);
    await reason.selectOption({ index: 1 });

    const saved = page.waitForResponse(
      (r) => /\/rest\/results-entry\/analysis\/\d+\/result$/.test(r.url()) && r.request().method() === 'POST',
      { timeout: 60_000 },
    );
    await main.getByTestId(/^panel-\d+-primary$/).getByRole('button', { name: 'Save', exact: true }).click();
    await signIfAsked(page);
    const r = await saved;
    expect(r.status(), `referral save on ${lab}: ${(await r.text()).slice(0, 200)}`).toBe(200);

    await expect(row, 'the row reads Referred out without a reload').toContainText('Referred out', { timeout: 20_000 });
    await expect(main.getByRole('button', { name: 'Refer this test' }), 'Refer this test is not offered again').toHaveCount(0);
  });

  test('TC-1750-02: a referral made before any value leaves no empty "Orginal Result:" note', async ({ page }) => {
    test.skip(!lab, 'TC-1750-01 did not create the order');
    await page.goto('/');
    const form = await page.evaluate(async ({ api, lab }) => (await fetch(`${api}/LogbookResults?labNumber=${lab}`)).json(), { api: API, lab });
    const text = JSON.stringify(form);
    expect(text, 'no misspelt, empty original-result note').not.toMatch(/Orginal Result/);
    expect(text, 'no empty original-result note').not.toMatch(/Original Result:\s*(\\n|"|$)/);
  });
});
