/**
 * tests/validation-modify-critical-alert.spec.ts
 *
 * OGC-1743: a value saved into the critical range by Validation's Modify gets no Critical
 * Result entry on the Alerts dashboard, while the same value typed on Results Entry does.
 * Found 2026-12-02 on testing (develop 3f1f0dc6) from an outside report on 3.3.0; catalogue
 * uncovered-workflows-catalogue.md, TC-VMCA.
 *
 * Self-seeding: one numeric test with critical bounds (normal 3.5 to 5.1, critical below 2.5
 * or above 6.5) and two Serum orders. Order A gets a normal 4.2 at Results Entry, then 7.1 by
 * Validation's Modify; order B gets 7.1 at Results Entry (the control).
 *
 *   TC-VMCA-01 (guard): 7.1 at Results Entry creates a CRITICAL_RESULT alert for order B.
 *   TC-VMCA-02 (tripwire, test.fail): 7.1 by Validation Modify creates one for order A.
 *     Goes red when OGC-1743 is fixed; then take the test.fail() out.
 */
import { test, expect, Page } from '@playwright/test';
import {
  createTestViaRest,
  setComponentViaRest,
  setNormalCriticalRangeViaRest,
  activateViaRest,
  placeLegacySerumOrder,
} from '../legacy-order-helper';
import { signIfAsked } from '../helpers/esign';

const USER = process.env.OE_USER ?? 'admin';
const PASS = process.env.OE_PASS ?? '';

test.describe.configure({ mode: 'serial' });

type Alert = { alertType?: string; alertEntityType?: string; alertEntityId?: number | string; message?: string };

const stamp = `${Date.now()}`.slice(-6);
const testName = `QA_AUTO VMCA ${stamp}`;
const testCode = `QAVM${stamp}`;
let orderA = '';
let orderB = '';

async function alertsFor(page: Page, accession: string): Promise<Alert[]> {
  const all: Alert[] = await page.evaluate(async () => {
    const r = await fetch('/api/OpenELIS-Global/rest/alerts?page=0&size=500', { credentials: 'include', headers: { Accept: 'application/json' } });
    return r.ok ? r.json() : [];
  });
  return (Array.isArray(all) ? all : []).filter(a => a.alertType === 'CRITICAL_RESULT' && (a.message ?? '').includes(accession));
}

async function enterAtResults(page: Page, accession: string, value: string) {
  await page.goto('/Results', { waitUntil: 'domcontentloaded' });
  const search = page.getByPlaceholder(/Search by lab number/i);
  await search.fill(accession);
  await search.press('Enter');
  const box = page.locator('input[id^="unifiedResultValue-"][id$="-primary"]').first();
  await expect(box, `result box for ${accession}`).toBeVisible({ timeout: 30_000 });
  await box.fill(value);
  await box.press('Tab');
  const saved = page.waitForResponse(
    r => /\/rest\/results-entry\/analysis\/\d+\/result$/.test(r.url()) && r.request().method() === 'POST' && r.status() === 200,
    { timeout: 60_000 },
  );
  await page.getByRole('button', { name: 'Save', exact: true }).first().click();
  const ack = page.getByRole('button', { name: 'Acknowledge and save' });
  await ack.waitFor({ timeout: 5_000 }).catch(() => undefined);
  if (await ack.count()) await ack.click();
  await signIfAsked(page, USER, PASS);
  expect((await saved).status(), `result saved for ${accession}`).toBe(200);
}

test('TC-VMCA-00: seed a test with critical bounds and two orders', async ({ page }) => {
  test.setTimeout(240_000);
  const id = await createTestViaRest(page, { name: testName, code: testCode });
  await setComponentViaRest(page, id, { code: testCode, label: 'K', resultType: 'N', significantDigits: 1 });
  await setNormalCriticalRangeViaRest(page, id, { lowNormal: 3.5, highNormal: 5.1, lowCritical: 2.5, highCritical: 6.5 });
  await activateViaRest(page, id);
  orderA = await placeLegacySerumOrder(page, testName);
  orderB = await placeLegacySerumOrder(page, testName);
  expect(orderA, 'order A placed').toBeTruthy();
  expect(orderB, 'order B placed').toBeTruthy();
  await enterAtResults(page, orderA, '4.2');
});

test('TC-VMCA-01: a critical value typed on Results Entry creates a Critical Result alert', async ({ page }) => {
  test.setTimeout(180_000);
  test.skip(!orderB, 'seed did not run');
  await enterAtResults(page, orderB, '7.1');
  await expect.poll(async () => (await alertsFor(page, orderB)).length, { timeout: 30_000, message: 'CRITICAL_RESULT alert for the Results Entry value' }).toBeGreaterThan(0);
});

test('TC-VMCA-02: a value changed into the critical range by Validation Modify creates a Critical Result alert (OGC-1743)', async ({ page }) => {
  test.setTimeout(240_000);
  test.skip(!orderA, 'seed did not run');
  await page.goto('/validation', { waitUntil: 'domcontentloaded' });
  const search = page.locator('main').getByRole('searchbox').first();
  await expect(search).toBeVisible({ timeout: 30_000 });
  await search.fill(orderA);
  await page.locator('main').getByRole('button', { name: /^Load results$/ }).click();
  const row = page.getByRole('row').filter({ hasText: testName }).first();
  await expect(row, 'order A waits in Validation').toBeVisible({ timeout: 30_000 });
  await row.locator('button').first().click();
  await page.getByTestId('review-modify').first().click();
  const box = page.getByTestId('review-modify-editor').locator('input').first();
  await box.fill('7.1');
  await box.press('Tab');
  const reason = page.locator('main textarea').last();
  if (await reason.count()) await reason.fill('QA TC-VMCA-02: modify into the critical range');
  const modify = page.waitForResponse(r => /\/AccessionValidation\/analysis\/\d+\/modify$/.test(r.url()) && r.request().method() === 'POST' && r.status() === 200, { timeout: 60_000 });
  await page.getByRole('button', { name: 'Save modification' }).click();
  const ack = page.getByRole('button', { name: /Acknowledge/i });
  await ack.first().waitFor({ timeout: 10_000 }).catch(() => undefined);
  if (await ack.count()) await ack.first().click();
  await signIfAsked(page, USER, PASS);
  expect((await modify).status(), 'the modification saves').toBe(200);
  // Guard since OGC-1743 was fixed (#5537, 15 Dec 2026); flipped on CI run 375.
  await expect.poll(async () => (await alertsFor(page, orderA)).length, { timeout: 30_000, message: 'CRITICAL_RESULT alert for the modified value' }).toBeGreaterThan(0);
});
