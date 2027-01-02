import { test, expect } from '@playwright/test';
import { openWorkplan, pending, pendingRaw, rows } from '../helpers/batch-workplan';

/**
 * TC-WP-UNIT: filtering the workplan by lab unit must not answer 5xx, and a 5xx must not blank the app.
 *
 * Found 2026-08-25 on testing v3.2.2.0: Workplan By Unit answered 500 for Biochemistry (unit 56) and
 * the page unmounted, leaving a blank screen. By Unit was retired into Batch Workplan on 31 Dec 2026
 * (OGC-1807), so both checks moved to the Lab Unit filter of Pending Tests on 2027-01-02.
 * TC-WP-UNIT-2 stubs the 500, so it does not depend on a unit being broken.
 */
test.describe('TC-WP-UNIT: workplan by lab unit', () => {
  test('TC-WP-UNIT-1: every lab unit answers without a 5xx', async ({ page }) => {
    await openWorkplan(page);
    // All the user's units, not only the ones with work: an empty unit must answer too.
    const r = await page.request.get('/api/OpenELIS-Global/rest/user-test-sections/Results');
    const units = (await r.json()) as { id: string; value: string }[];
    expect(units.length, 'an admin has lab units').toBeGreaterThan(0);
    const failures: string[] = [];
    for (const unit of units) {
      const res = await pendingRaw(page, { testSectionId: unit.id });
      if (res.status() !== 200) failures.push(`${unit.value} (id ${unit.id}) -> ${res.status()}`);
    }
    expect(failures, 'units whose workplan does not answer 200').toEqual([]);
    const offered = (await pending(page)).units.map((u) => u.id);
    expect(offered.filter((id) => !units.some((u) => String(u.id) === id)), 'units offered that the user does not hold').toEqual([]);
  });

  test('TC-WP-UNIT-2: a 5xx on the workplan query shows an error and keeps the app', async ({ page }) => {
    await page.route('**/rest/batch-workplans/pending-tests/page**', (route) => route.fulfill({
      status: 500, contentType: 'application/json', body: JSON.stringify({ status: 500, error: 'Internal Server Error' }),
    }));
    await openWorkplan(page, '/Workplan?testSectionId=56');
    // Each summary tile says it too, so there can be several.
    await expect(page.getByRole('main').locator('.cds--inline-notification--error').first(), 'the failure is said on screen').toBeVisible();
    await expect(rows(page)).toHaveCount(0);
    await expect(page.locator('#batch-filter-search'), 'the page is still usable').toBeEnabled();
  });
});
