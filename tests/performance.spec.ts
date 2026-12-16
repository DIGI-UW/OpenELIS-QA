import { test, expect } from '@playwright/test';
import { expectOffered, optionTexts, pick } from '../helpers/searchable';
import { BASE, ADMIN, PATIENT_NAME, PATIENT_ID, ACCESSION, QA_PREFIX, TIMEOUT, CONFIRMED_ADMIN_URLS, login, navigateWithDiscovery, fillSearchField, getDateRange, getFutureDateRange, orderWizardForward } from '../helpers/test-helpers';

/**
 * Performance and Data Integrity Tests
 * Suites:
 *   - Performance Smoke (TC-PERF) — 6 tests
 *   - Data Integrity and Cross-Module Consistency (TC-DI) — 5 tests
 *   - Phase 4 — X-DEEP: Performance — 3 tests
 *   - Phase 4 — Y-DEEP: Data Integrity — 2 tests
 * Total: 16 tests
 */

// ---------------------------------------------------------------------------
// Suite 26 — Performance Smoke (TC-PERF)
// ---------------------------------------------------------------------------
test.describe('Performance Smoke (TC-PERF)', () => {
  test('TC-PERF-01: Login page load time', async ({ page }) => {
    const start = Date.now();
    await page.goto(`${BASE}/LoginPage`, { waitUntil: 'domcontentloaded' });
    const elapsed = Date.now() - start;
    console.log(`TC-PERF-01: Login page DOMContentLoaded in ${elapsed}ms`);
    expect(elapsed).toBeLessThan(10000); // hard fail at 10s
  });

  test('TC-PERF-02: Add Order wizard step transition time', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. Step timing on the order flow is not measured yet: queued in the 15 Dec session doc.');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}/SamplePatientEntry`);
    await page.waitForTimeout(1500);

    const timings: number[] = [];
    const nextBtn = orderWizardForward(page);

    for (let step = 0; step < 3; step++) {
      if (!(await nextBtn.waitFor({ timeout: 2000 }).then(() => true, () => false))) break;
      const start = Date.now();
      await nextBtn.click();
      await page.waitForTimeout(300);
      // Wait for new content to render
      await page.locator('form, [class*="step"], fieldset, table').first().waitFor({ timeout: 5000 }).catch(() => {});
      const elapsed = Date.now() - start;
      timings.push(elapsed);
    }

    console.log(`TC-PERF-02: Step transitions: ${timings.map(t => `${t}ms`).join(', ')}`);
    // No transitions measured means the wizard never offered a Next button —
    // that is a different failure from a slow one, so report it as such rather
    // than passing on Math.max([], 0) === 0.
    expect(timings.length, 'the Add Order wizard offered no Next button, so no transition could be timed').toBeGreaterThan(0);
    const maxTime = Math.max(...timings);
    expect(maxTime, `slowest wizard step transition was ${maxTime}ms (budget 5000ms)`).toBeLessThan(5000);
  });

  test('TC-PERF-03: Results By Order search latency', async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}/AccessionResults`);
    await page.waitForTimeout(1000);

    const accField = page.locator('input[id*="accession" i]').first();
    if (!(await accField.waitFor({ timeout: 3000 }).then(() => true, () => false))) {
      console.log('TC-PERF-03: SKIP — no accession field');
      return;
    }

    await accField.fill('26CPHL00008V');
    const start = Date.now();
    await page.keyboard.press('Enter');
    await page.getByText(/Sebby|HGB/i).first().waitFor({ timeout: 10000 }).catch(() => {});
    const elapsed = Date.now() - start;

    console.log(`TC-PERF-03: Search latency = ${elapsed}ms`);
    expect(elapsed).toBeLessThan(10000);
  });

  test('TC-PERF-04: Validation queue load time', async ({ page }) => {
    // REWORKED 2026-10-08: the one-page Validation (#4513) lists nothing until a lab unit is
    // loaded, so waiting for a table row always burned the full 15 s and the case measured its own
    // timeout. It now times what a validator waits for: the page, then one lab unit's queue.
    await login(page, ADMIN.user, ADMIN.pass);
    const start = Date.now();
    await page.goto(`${BASE}/validation`);
    const unit = page.locator('main').getByRole('combobox', { name: 'Lab Unit' });
    // The Lab Unit filter is a searchable list since OGC-1515 (#4922); pick by label (helpers/searchable).
    await expectOffered(unit, 'Hematology', 15000);
    const pageReady = Date.now() - start;
    await pick(unit, 'Hematology');
    const queue = page.waitForResponse((r) => /\/rest\/AccessionValidation\?/.test(r.url()) && r.request().method() === 'GET', { timeout: 15000 });
    await page.locator('main').getByRole('button', { name: 'Load results' }).click();
    expect((await queue).status(), 'the queue answers').toBe(200);
    // 'main table' never became visible here although the rows rendered; a role query skips hidden tables.
    await page.locator('main').getByRole('table').first().waitFor({ timeout: 15000 });
    const elapsed = Date.now() - start;

    console.log(`TC-PERF-04: Validation page ready in ${pageReady}ms, Hematology queue loaded in ${elapsed}ms`);
    const domNodes = await page.evaluate(() => document.querySelectorAll('*').length);
    console.log(`TC-PERF-04: DOM nodes = ${domNodes}`);
    expect(elapsed).toBeLessThan(15000);
  });

  test('TC-PERF-05: Dashboard KPI render time', async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    const start = Date.now();
    await page.goto(`${BASE}`);
    // Wait for KPI content (numbers, not loading spinners)
    await page.locator('[class*="tile"], [class*="card"], [class*="kpi"]').first()
      .waitFor({ timeout: 10000 }).catch(() => {});
    const elapsed = Date.now() - start;

    console.log(`TC-PERF-05: Dashboard KPIs rendered in ${elapsed}ms`);
    expect(elapsed).toBeLessThan(10000);
  });

  test('TC-PERF-06: Memory leak indicator after 10 navigations', async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);

    const getMemory = async () => {
      return page.evaluate(() => {
        const perf = (performance as any).memory;
        return perf ? perf.usedJSHeapSize : -1;
      });
    };

    // The baseline is the app already drawn once (2026-11-17): read right after login, the heap
    // held only the sign-in page, so any first visit to the app read as 50x "growth".
    await page.goto(`${BASE}/Dashboard`).catch(() => {});
    await page.waitForTimeout(2000);
    const initialMem = await getMemory();

    const urls = [
      '', '/SamplePatientEntry', '/AccessionResults',
      '/ResultValidation', '/WorkPlan', '/PatientManagement',
      '/MasterListsPage', '', '/AccessionResults', '/ResultValidation',
    ];

    for (const u of urls) {
      await page.goto(`${BASE}${u}`).catch(() => {});
      await page.waitForTimeout(500);
    }

    const finalMem = await getMemory();

    // Was a console verdict only (2026-11-17).

    expect(initialMem > 0 && finalMem > 0, 'Chrome reports heap size (performance.memory)').toBe(true);

    expect(finalMem / initialMem, 'heap at most doubles after 10 navigations').toBeLessThan(2.0);

    if (initialMem > 0 && finalMem > 0) {
      const ratio = finalMem / initialMem;
      console.log(`TC-PERF-06: Memory ${(initialMem/1024/1024).toFixed(1)}MB → ${(finalMem/1024/1024).toFixed(1)}MB (${(ratio*100).toFixed(0)}%)`);
      console.log(ratio < 2.0
        ? 'TC-PERF-06: PASS — memory growth within acceptable range'
        : 'TC-PERF-06: WARN — memory doubled after 10 navigations (potential leak)');
    } else {
      console.log('TC-PERF-06: SKIP — performance.memory not available (non-Chrome or restricted)');
    }
  });
});

// ---------------------------------------------------------------------------
// Suite 27 — Data Integrity / Cross-Module Consistency (TC-DI)
// ---------------------------------------------------------------------------
test.describe('Data Integrity and Cross-Module Consistency (TC-DI)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  const ACC = '26CPHL00008V';

  test('TC-DI-01: Accession data consistent across Results and Order Search', async ({ page }) => {
    // Get data from Results By Order
    await page.goto(`${BASE}/AccessionResults`);
    await page.waitForTimeout(1000);
    const accField = page.locator('input[id*="accession" i]').first();
    if (await accField.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await accField.fill(ACC);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }
    const resultsText = await page.textContent('body') ?? '';

    // Get data from Order Search
    const orderSearchUrls = ['/SampleEdit?type=readwrite', '/SampleEdit', '/OrderSearch'];
    let orderText = '';
    for (const u of orderSearchUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        const searchField = page.locator('input[id*="accession" i]').first();
        if (await searchField.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
          await searchField.fill(ACC);
          await page.keyboard.press('Enter');
          await page.waitForTimeout(2000);
          orderText = await page.textContent('body') ?? '';
        }
        break;
      }
    }

    const resultHasSebby = /Sebby/i.test(resultsText);
    const orderHasSebby = /Sebby/i.test(orderText);
    const resultHasHGB = /HGB|Haemoglobin|Hemoglobin/i.test(resultsText);
    const orderHasHGB = /HGB|Haemoglobin|Hemoglobin/i.test(orderText);

    console.log(`TC-DI-01: Results: Sebby=${resultHasSebby} HGB=${resultHasHGB} | Order: Sebby=${orderHasSebby} HGB=${orderHasHGB}`);

    // ACC is instance-specific fixture data. If neither module can see it at
    // all there is nothing to compare, and asserting consistency between two
    // empty pages would pass vacuously — so skip rather than fake agreement.
    const fixturePresent = resultHasSebby || orderHasSebby || resultHasHGB || orderHasHGB;
    test.skip(!fixturePresent, `fixture accession ${ACC} is not present in either module on this instance`);

    // The actual claim: the SAME accession must show the SAME patient and the
    // SAME test in both modules.
    expect(orderHasSebby, `patient visible in Results (${resultHasSebby}) but not Order Search (${orderHasSebby}) for ${ACC}`).toBe(resultHasSebby);
    expect(orderHasHGB, `test visible in Results (${resultHasHGB}) but not Order Search (${orderHasHGB}) for ${ACC}`).toBe(resultHasHGB);
  });

  // eslint-disable-next-line playwright/expect-expect -- prints only: an integer result is valid, so 'has a decimal' is no check; needs a seeded decimal result to assert on.
  test('TC-DI-03: Result value round-trip (decimal precision)', async ({ page }) => {
    await page.goto(`${BASE}/AccessionResults`);
    await page.waitForTimeout(1000);

    const accField = page.locator('input[id*="accession" i]').first();
    if (await accField.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await accField.fill(ACC);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    // Check if a result value is displayed and examine its precision
    const resultCell = page.locator('td, [class*="result"]').filter({ hasText: /^\d+\.?\d*$/ }).first();
    if (await resultCell.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      const val = await resultCell.textContent() ?? '';
      console.log(`TC-DI-03: Displayed result value = "${val.trim()}"`);
      // Check that decimal isn't truncated
      const hasDecimal = /\d+\.\d+/.test(val.trim());
      console.log(hasDecimal
        ? 'TC-DI-03: PASS — decimal value preserved'
        : 'TC-DI-03: NOTE — integer value or no result displayed (may be acceptable)');
    } else {
      console.log('TC-DI-03: SKIP — no numeric result cell found');
    }
  });

  // eslint-disable-next-line playwright/expect-expect -- prints only: the dashboard counts orders and the workplan pages its tests, so the two numbers are not comparable as written.
  test('TC-DI-04: Order count consistency (Dashboard vs Workplan)', async ({ page }) => {
    // Dashboard count
    await page.goto(`${BASE}`);
    await page.waitForTimeout(2000);
    const dashText = await page.textContent('body') ?? '';
    const dashMatch = dashText.match(/awaiting.*?(\d+)|(\d+).*?awaiting|pending.*?(\d+)|(\d+).*?pending/i);
    const dashCount = parseInt(dashMatch?.[1] ?? dashMatch?.[2] ?? dashMatch?.[3] ?? dashMatch?.[4] ?? '-1', 10);

    // Workplan count
    const wpUrls = ['/WorkPlan', '/WorkPlanByTestSection'];
    let wpRows = -1;
    for (const u of wpUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        await page.waitForTimeout(1500);
        wpRows = await page.getByRole('row').count();
        break;
      }
    }

    console.log(`TC-DI-04: Dashboard pending = ${dashCount}, Workplan rows = ${wpRows}`);
    if (dashCount >= 0 && wpRows >= 0) {
      const delta = Math.abs(dashCount - wpRows);
      console.log(delta <= 5
        ? `TC-DI-04: PASS — consistent (delta = ${delta})`
        : `TC-DI-04: FAIL — discrepancy of ${delta} between dashboard and workplan`);
    } else {
      console.log('TC-DI-04: SKIP — could not extract both counts');
    }
  });

  test('TC-DI-06: Orphan detection — results with missing data', async ({ page }) => {
    await page.goto(`${BASE}/AccessionResults`);
    await page.waitForTimeout(2000);

    // Look for any table rows with empty critical cells
    const orphans = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('table tbody tr'));
      let issues = 0;
      rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll('td'));
        const texts = cells.map(c => c.textContent?.trim() ?? '');
        // Flag if first 3 cells are all empty (likely orphan)
        if (texts.slice(0, 3).every(t => t === '' || t === '—')) issues++;
      });
      return issues;
    });

    // Was a console verdict only (2026-11-17).
    expect(orphans, 'result rows with empty critical cells').toBe(0);
    console.log(orphans === 0
      ? 'TC-DI-06: PASS — no orphaned/malformed result rows detected'
      : `TC-DI-06: WARN — ${orphans} row(s) with empty critical cells`);
  });
});

// =====================================================================
// Phase 4 — X-DEEP: Performance (3 TCs)
// =====================================================================
test.describe('Phase 4 — X-DEEP: Performance', () => {
  test.beforeEach(async ({ page }) => { await login(page, ADMIN.user, ADMIN.pass); });

  test('TC-X-DEEP-01: Dashboard page load metrics', async ({ page }) => {
    await page.goto(`${BASE}/Dashboard`);
    await page.waitForSelector('text=In Progress');
    const metrics = await page.evaluate(() => {
      const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        ttfb: Math.round(perf.responseStart - perf.requestStart),
        domNodes: document.getElementsByTagName('*').length,
        resources: performance.getEntriesByType('resource').length,
      };
    });
    expect(metrics.ttfb).toBeLessThan(5000); // TTFB under 5s
    expect(metrics.domNodes).toBeLessThan(5000); // DOM nodes reasonable
  });

  test('TC-X-DEEP-02: Large dropdown renders', async ({ page }) => {
    // REWORKED 2026-10-08: the menu path "Workplan > By Test Type" no longer exists by that text;
    // clicking 'text=...' landed on another page and counted the locale picker's options. The
    // page is Workplan By Test (/WorkPlanByTest); its test type picker is the large dropdown.
    await page.goto(`${BASE}/WorkPlanByTest`);
    await expect(page.getByRole('heading', { name: 'Workplan By Test' })).toBeVisible();
    // A searchable list since OGC-1515 (#4922), #workplan-test; it offers /rest/test-list.
    const picker = page.locator('#workplan-test');
    await expect(picker).toBeVisible({ timeout: 30_000 });
    await expect.poll(async () => (await optionTexts(picker)).length, { timeout: 30_000 }).toBeGreaterThan(100);
    const optionCount = (await optionTexts(picker)).length;
    console.log(`TC-X-DEEP-02: ${optionCount} test types listed`);
    expect(optionCount).toBeGreaterThan(100); // 236 on testing, 16 Nov 2026
  });

  test('TC-X-DEEP-03: Memory utilization check', async ({ page }) => {
    await page.goto(`${BASE}/Dashboard`);
    await page.waitForSelector('text=In Progress');
    const heapPct = await page.evaluate(() => {
      const mem = (performance as any).memory;
      return mem ? (mem.usedJSHeapSize / mem.jsHeapSizeLimit * 100) : -1;
    });
    // Was conditional (2026-11-17): the case asserted nothing when this did not hold.
    expect(heapPct >= 0, 'precondition: heapPct >= 0').toBeTruthy();
    expect(heapPct).toBeLessThan(50); // Under 50% heap usage
  });
});

// =====================================================================
// Phase 4 — Y-DEEP: Data Integrity (2 TCs)
// =====================================================================
test.describe('Phase 4 — Y-DEEP: Data Integrity', () => {
  test.beforeEach(async ({ page }) => { await login(page, ADMIN.user, ADMIN.pass); });

  test('TC-Y-DEEP-01: Dashboard KPI vs Validation consistency', async ({ page }) => {
    await page.goto(`${BASE}/Dashboard`);
    await page.waitForSelector('text=Ready For Validation');
    const dashKPI = await page.locator('text=Ready For Validation').locator('..').innerText();
    const kpiValue = parseInt(dashKPI.match(/\d+/)?.[0] || '0');
    expect(kpiValue).toBeGreaterThanOrEqual(0);
    // Navigate to Validation - page should load. REWORKED 2026-10-08: Validation is one page now
    // (#4513); its Routine submenu and "Select Test Unit" picker became the Lab Unit filter.
    await page.getByRole('navigation', { name: 'Side navigation' }).getByText('Validation', { exact: true }).first().click();
    const routine = page.getByRole('navigation', { name: 'Side navigation' }).getByText('Routine', { exact: true });
    if (await routine.waitFor({ timeout: 2000 }).then(() => true, () => false)) await routine.click();
    await expect(page).toHaveURL(/\/validation\b|ResultValidation/i);
    await expect(page.getByRole('heading', { name: 'Validation', exact: true })).toBeVisible();
    await expect(page.locator('main').getByRole('combobox', { name: 'Lab Unit' })).toBeVisible();
  });

  test('TC-Y-DEEP-02: Cross-module data model consistency', async ({ page }) => {
    await page.goto(`${BASE}/Dashboard`);
    await page.waitForSelector('text=In Progress');
    const inProgressText = await page.locator('text=In Progress').locator('..').locator('..').innerText();
    const inProgressVal = parseInt(inProgressText.match(/\d+/)?.[0] || '0');
    expect(inProgressVal).toBeGreaterThanOrEqual(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Performance Extended — API Latency & Throughput (TC-PERF-EXT)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Performance Extended — API Latency & Throughput (TC-PERF-EXT)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-PERF-EXT-01: Home dashboard metrics API p50 latency under 2s', async ({ page }) => {
    /**
     * US-PERF-1: The dashboard metrics API is called every time a supervisor
     * refreshes the page. p50 (median) latency must be acceptable for regular use.
     * Phase 11 CI suite showed ~370ms for all endpoints (network-bound).
     */
    await page.goto(`${BASE}`);

    const latencies = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const times: number[] = [];
      for (let i = 0; i < 5; i++) {
        const start = Date.now();
        await fetch('/api/OpenELIS-Global/rest/home-dashboard/metrics', {
          headers: { 'X-CSRF-Token': csrf },
        });
        times.push(Date.now() - start);
      }
      times.sort((a, b) => a - b);
      return { times, p50: times[2], min: times[0], max: times[4] };
    });

    console.log(`TC-PERF-EXT-01: p50=${latencies.p50}ms, min=${latencies.min}ms, max=${latencies.max}ms`);
    expect(latencies.p50, 'Dashboard metrics p50 must be under 2000ms').toBeLessThan(2000);
  });

  test('TC-PERF-EXT-02: LogbookResults Hematology loads under 3s', async ({ page }) => {
    /**
     * US-PERF-2: Lab technicians open the Hematology worklist at the start of
     * every shift. A 3s load time is the maximum acceptable for a productive workflow.
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const start = Date.now();
      const res = await fetch('/api/OpenELIS-Global/rest/LogbookResults?type=Hematology', {
        headers: { 'X-CSRF-Token': csrf },
      });
      const elapsed = Date.now() - start;
      const data = await res.json().catch(() => null);
      const rowCount = Array.isArray(data?.testResult) ? data.testResult.length : 0;
      return { status: res.status, elapsed, rowCount };
    });

    console.log(`TC-PERF-EXT-02: Hematology LogbookResults in ${result.elapsed}ms, rows=${result.rowCount}`);
    expect(result.status).toBe(200);
    expect(result.elapsed, 'Hematology worklist must load in under 3000ms').toBeLessThan(3000);
  });

  test('TC-PERF-EXT-03: AccessionResults lookup under 2s for known accession', async ({ page }) => {
    /**
     * US-PERF-3: Result lookup by accession is a high-frequency operation —
     * receptionists and clinicians do this dozens of times per shift.
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const start = Date.now();
      const res = await fetch('/api/OpenELIS-Global/rest/accession-results?accessionNumber=26CPHL00008V', {
        headers: { 'X-CSRF-Token': csrf },
      });
      const elapsed = Date.now() - start;
      return { status: res.status, elapsed };
    });

    console.log(`TC-PERF-EXT-03: AccessionResults in ${result.elapsed}ms`);
    expect(result.status).toBe(200);
    expect(result.elapsed, 'AccessionResults lookup must complete in under 2000ms').toBeLessThan(2000);
  });

  test('TC-PERF-EXT-04: 10 sequential API requests complete without degradation', async ({ page }) => {
    /**
     * US-PERF-4: A lab in a busy session makes many sequential API calls.
     * The last call should not be significantly slower than the first —
     * indicates no connection leak or progressive slowdown.
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const times: number[] = [];
      for (let i = 0; i < 10; i++) {
        const start = Date.now();
        await fetch('/api/OpenELIS-Global/rest/home-dashboard/metrics', {
          headers: { 'X-CSRF-Token': csrf },
        });
        times.push(Date.now() - start);
      }
      return { times, first3avg: (times[0] + times[1] + times[2]) / 3, last3avg: (times[7] + times[8] + times[9]) / 3 };
    });

    const degradation = result.last3avg / result.first3avg;
    console.log(`TC-PERF-EXT-04: first3avg=${result.first3avg.toFixed(0)}ms, last3avg=${result.last3avg.toFixed(0)}ms, ratio=${degradation.toFixed(2)}x`);
    // Last 3 calls should not be more than 3x slower than first 3 (indicates no connection leak)
    expect(degradation, 'Sequential requests must not degrade by more than 3x').toBeLessThan(3);
  });

  test('TC-PERF-EXT-05: SPA navigation does not accumulate DOM nodes', async ({ page }) => {
    /**
     * US-PERF-5: React SPA navigation should clean up after itself.
     * DOM node accumulation across navigations indicates a memory leak
     * that will eventually crash the browser tab in a long work session.
     * Phase 11 CL-DEEP confirmed stable at 853 nodes across 10 navigations.
     */
    await page.goto(`${BASE}`);
    await page.waitForLoadState('networkidle');
    // Measure the dashboard once it has drawn, both times. The baseline used to be read at
    // networkidle, before the app drew (189 nodes, the shell), and compared with the drawn
    // dashboard after the last step (1,135): "growth" of 500% with no leak (CI run 293, testing).
    const drawn = () => page.getByRole('heading', { name: 'Dashboard', level: 1 }).waitFor({ timeout: 30_000 }).then(() => page.waitForTimeout(1500));
    await drawn();

    const measure = () => page.evaluate(() => document.querySelectorAll('*').length);

    const baseline = await measure();
    const routes = [
      `${BASE}/LogbookResults`,
      `${BASE}/SamplePatientEntry`,
      `${BASE}/ResultValidation`,
      `${BASE}/LogbookResults`,
      `${BASE}`,
    ];

    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300);
    }
    await drawn();

    const after = await measure();
    const growth = after - baseline;
    const growthPct = (growth / baseline) * 100;

    console.log(`TC-PERF-EXT-05: baseline=${baseline} nodes, after=${after} nodes, growth=${growth} (${growthPct.toFixed(1)}%)`);
    // Allow up to 100% growth (DOM can legitimately grow as React hydrates more content)
    expect(growth, 'DOM node growth after 5 SPA navigations must be reasonable').toBeLessThan(baseline);
  });

  test('TC-PERF-EXT-06: Report generation API responds within 5s', async ({ page }) => {

    // Was a silent pass (2026-11-17): its checks never ran here. Not run, with the reason, until rewritten.

    test.fixme(true, 'the report endpoint at the candidate path answers 404');
    /**
     * US-PERF-6: Report generation is batch-heavy but must complete in reasonable
     * time. A supervisor waiting more than 5s for a report will abandon it.
     */
    await page.goto(`${BASE}`);
    await page.waitForTimeout(500);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
      const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10).replace(/-/g, '/');

      const start = Date.now();
      const res = await fetch(`/api/OpenELIS-Global/rest/Report?type=patient&startDate=${oneMonthAgo}&endDate=${today}`, {
        headers: { 'X-CSRF-Token': csrf },
      });
      return { status: res.status, elapsed: Date.now() - start };
    });

    console.log(`TC-PERF-EXT-06: Report API status=${result.status} in ${result.elapsed}ms`);
    // Was conditional (2026-11-17): the case asserted nothing when this did not hold.
    expect(result.status !== 404, 'precondition: result.status !== 404').toBeTruthy();
    expect(result.elapsed, 'Report generation must respond within 5000ms').toBeLessThan(5000);
  });
});
