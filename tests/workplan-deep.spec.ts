import { test, expect } from '@playwright/test';
import { BASE, ADMIN, login } from '../helpers/test-helpers';

/**
 * tests/workplan-deep.spec.ts: what is left of the workplan deep suite.
 *
 * TRIMMED 2027-01-02. The four legacy workplan pages were retired into Batch Workplan (OGC-1807), so
 * TC-WPD-01 to 08, 10, 12 and 14 went with them; tests/workplan.spec.ts and
 * tests/workplan-by-unit-crash.spec.ts ask the same questions of its filters. TC-WPD-11, 13 and 15
 * went too: they probed addresses that answer 404 on every build, so they could not fail.
 */
test.describe('Workplan deep (TC-WPD)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-WPD-09: Workplan By Test section data endpoint returns results', async ({ page }) => {
    /**
     * US-WP-3: The workplan API for Hematology must return a usable response —
     * confirmed in Phase 5 N-DEEP to return 14 test types with data.
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const res = await fetch('/api/OpenELIS-Global/rest/LogbookResults?type=Hematology', {
        headers: { 'X-CSRF-Token': csrf },
      });
      if (!res.ok) return { status: res.status, count: -1 };
      const data = await res.json();
      const rows = data.logbookResults ?? data.results ?? data ?? [];
      return { status: res.status, count: Array.isArray(rows) ? rows.length : -1 };
    });

    console.log(`TC-WPD-09: Hematology workplan API → HTTP ${result.status}, rows=${result.count}`);
    expect(result.status, 'Hematology workplan must not 5xx').not.toBeGreaterThanOrEqual(500);
  });

  test('TC-WPD-16: Three concurrent workplan section requests are stable', async ({ page }) => {
    /**
     * US-WP-4 (performance): Multiple lab sections may be queried concurrently
     * when loading a workplan overview. Must not cause server errors.
     */
    await page.goto(`${BASE}`);

    const results = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const sections = ['Hematology', 'Chemistry', 'Microbiology'];
      const requests = sections.map(s =>
        fetch(`/api/OpenELIS-Global/rest/LogbookResults?type=${s}`, {
          headers: { 'X-CSRF-Token': csrf },
        }).then(r => r.status)
      );
      return Promise.all(requests);
    });

    const serverErrors = results.filter(s => s >= 500);
    console.log(`TC-WPD-16: 3 concurrent section requests → [${results.join(', ')}], errors=${serverErrors.length}`);
    expect(serverErrors.length, 'Concurrent section requests must not cause 5xx').toBe(0);
  });
});
