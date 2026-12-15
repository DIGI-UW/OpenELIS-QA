import { Page, expect } from '@playwright/test';
import { FIXTURES } from './app-map';
import { seedOrder } from './helpers/data-factory';

const BASE = process.env.BASE || 'https://testing.openelis-global.org';

export type ApiResult = { status: number; body: any };

/** In-page fetch against /rest/test-catalog with the CSRF token (the bare `request` fixture lacks it). */
export async function apiCall(page: Page, path: string, method: 'GET' | 'POST' | 'PUT', payload?: any): Promise<ApiResult> {
  return page.evaluate(async ({ path, method, payload }) => {
    const csrf = localStorage.getItem('CSRF') || '';
    const init: RequestInit = { method, headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, credentials: 'include' };
    if (method !== 'GET') init.body = JSON.stringify(payload ?? {});
    const r = await fetch('/api/OpenELIS-Global/rest/test-catalog' + path, init);
    let body: any; try { body = await r.json(); } catch { body = (await r.text().catch(() => '')).slice(0, 300); }
    return { status: r.status, body };
  }, { path, method, payload });
}

/**
 * DOCUMENTED add-test workflow (OGC-1142): POST /rest/test-catalog/tests → 201 {testId}. New tests
 * land INACTIVE. Use this instead of the UI `/TestCatalogEditor/new/basic-info` form, which drifted
 * with the OGC-1142 editor rework (getByLabel fill / waitForURL times out). Ensures CSRF is present.
 * labUnitId 56 = Biochemistry, sampleTypeId 2 = Serum.
 */
export async function createTestViaRest(
  page: Page,
  opts: { name: string; code: string; domain?: string; labUnitId?: string; sampleTypeId?: string },
): Promise<string> {
  await page.goto(`${BASE}/MasterListsPage/TestCatalogList?page=1&pageSize=25`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForFunction(() => !!localStorage.getItem('CSRF'), null, { timeout: 15000 }).catch(() => {});
  const res = await apiCall(page, '/tests', 'POST', {
    name: opts.name, reportingName: opts.name, code: opts.code,
    domain: opts.domain ?? 'CLINICAL', labUnitId: opts.labUnitId ?? '56', sampleTypeId: opts.sampleTypeId ?? '2',
  });
  expect(res.status, 'create test -> 201').toBe(201);
  const id = String(res.body?.testId ?? res.body?.id ?? '');
  expect(id, 'create returns a numeric testId').toMatch(/^\d+$/);
  return id;
}

/**
 * Activate a test via the documented REST verb (POST /rest/test-catalog/tests/{id}/activate), the
 * CSRF-aware in-page path — the bare Playwright `request` fixture omits the X-CSRF-Token and 403s.
 * Requires a complete, active primary component (set one via setComponentViaRest first). Verifies the
 * flip through GET /tests/{id}/basic-info. Replaces the editor's activate-switch UI, which drifted
 * with the OGC-1142 rework. A REST-activated test carrying a sampleType is orderable on its own — no
 * panel assignment needed.
 */
export async function activateViaRest(page: Page, id: string): Promise<void> {
  const res = await apiCall(page, `/tests/${id}/activate`, 'POST', {});
  const basic = await apiCall(page, `/tests/${id}/basic-info`, 'GET');
  expect(basic.body?.active,
    `test ${id} active after activate (POST ${res.status}: ${JSON.stringify(res.body).slice(0, 200)})`).toBeTruthy();
}

// Dictionary-backed result types (single-select, multi-select, cascading, titer) need options.
const OPTION_RESULT_TYPES = new Set(['D', 'M', 'C', 'T']);

/**
 * Configure the test's PRIMARY result component via REST (PUT /tests/{id}/sample-results), setting its
 * resultType. Returns the component id. The UI add-component flow drifted with the OGC-1142 rework, so
 * specs configure components through this documented endpoint instead. For dictionary-backed types
 * (D/M/C/T) it auto-borrows a few real options from a seeded dictionary test when none are supplied.
 */
export async function setComponentViaRest(
  page: Page,
  id: string,
  comp: { code: string; label: string; resultType: string; options?: any[]; significantDigits?: number },
): Promise<string> {
  const sr0 = await apiCall(page, `/tests/${id}/sample-results`, 'GET');
  const pid = sr0.body?.components?.[0]?.id;
  let options = comp.options ?? [];
  if (!options.length && OPTION_RESULT_TYPES.has(comp.resultType)) {
    // Borrow options from the seeded dictionary donor test (app-map FIXTURES.dictionaryDonorTest);
    // fall back to a minimal pair so the PUT still satisfies the dictionary-options requirement.
    const donor = await apiCall(page, `/tests/${FIXTURES.dictionaryDonorTest}/sample-results`, 'GET');
    const donorOpts = donor.body?.components?.[0]?.options ?? [];
    options = (donorOpts.length ? donorOpts.slice(0, 3) : [{ value: '1', valueName: 'Positive' }, { value: '2', valueName: 'Negative' }])
      .map((o: any, i: number) => ({ value: o.value, valueName: o.valueName, resultType: comp.resultType, sortOrder: i + 1, normal: !!o.normal }));
  }
  const put = await apiCall(page, `/tests/${id}/sample-results`, 'PUT', {
    testId: id,
    components: [{
      id: pid, code: comp.code, label: comp.label, displayOrder: 0, resultType: comp.resultType,
      isPrimary: true, showOnReport: true, allowMultipleReadings: false, reportingDecimalPlaces: comp.significantDigits ?? 1,
      interpretations: [], options,
    }],
  });
  expect(put.status, `set component (${comp.resultType}) -> 200`).toBe(200);
  const after = await apiCall(page, `/tests/${id}/sample-results`, 'GET');
  return String(after.body?.components?.[0]?.id ?? '');
}

/**
 * Set a Normal + Critical range on the test's primary component via REST (PUT /tests/{id}/ranges).
 * The ranges DTO is the same RangesResponse shape as GET; each range references a componentId. The UI
 * ranges dialog drifted with the OGC-1142 rework, so specs set ranges through this endpoint instead.
 */
export async function setNormalCriticalRangeViaRest(
  page: Page,
  id: string,
  r: { lowNormal: number; highNormal: number; lowCritical: number; highCritical: number },
): Promise<void> {
  const sr = await apiCall(page, `/tests/${id}/sample-results`, 'GET');
  const componentId = sr.body?.components?.[0]?.id;
  const put = await apiCall(page, `/tests/${id}/ranges`, 'PUT', {
    testId: id,
    ranges: [{
      componentId, gender: ' ', minAge: 0, maxAge: null,   // null = unbounded top band; activation 409s on any age gap to Infinity
      lowNormal: r.lowNormal, highNormal: r.highNormal,
      lowCritical: r.lowCritical, highCritical: r.highCritical,
      lowValid: 0, highValid: r.highCritical * 2,
    }],
  });
  expect(put.status, 'set ranges -> 200').toBe(200);
}

/**
 * Place a clinical order carrying the test or panel `name` on one `sampleType` sample, and return
 * its lab number. The order is resultable at once.
 *
 * HISTORY. This drove the legacy Add Order wizard (/SamplePatientEntry), because the unified
 * /order/enter once dropped the sample's tests (OGC-1132). Add Order was retired by #5457
 * (OGC-1239, develop bd6c7194, 9 Dec 2026): /SamplePatientEntry now redirects to Enter Order, so
 * every caller timed out on #subjectNumber (CI run 358 onwards). The callers test result entry,
 * not order entry, so the order is now placed through the endpoint both screens save to,
 * POST /rest/SamplePatientEntry, with the sample and its tests in sampleXML (seedOrder in
 * helpers/data-factory.ts). Order entry itself is covered by tests/order-entry-v4-*.spec.ts.
 *
 * The name is matched against the sample type's tests first (exact, then starts-with), then its
 * panels, as the legacy page matched a label.
 */
export async function placeLegacyOrder(page: Page, name: string, sampleType = 'Serum'): Promise<string> {
  if (!page.url().startsWith(new URL(BASE).origin)) await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!localStorage.getItem('CSRF'), null, { timeout: 30_000 }).catch(() => {});
  const found = await page.evaluate(async ({ name, sampleType }) => {
    const j = async (p: string) => {
      const r = await fetch('/api/OpenELIS-Global/rest/' + p, { headers: { Accept: 'application/json' } });
      return r.ok ? r.json().catch(() => null) : null;
    };
    const fold = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const types: { id: string; value: string }[] = (await j('user-sample-types')) || [];
    const t = types.find((x) => fold(x.value) === fold(sampleType));
    if (!t) return { err: `sample type "${sampleType}" is not offered to this user` };
    const st = (await j(`sample-type-tests?sampleType=${encodeURIComponent(t.id)}`)) || {};
    const tests: { id: string; name: string }[] = st.tests || [];
    const panels: { id: string; name: string; testIds: string }[] = st.panels || [];
    const want = fold(name);
    const test = tests.find((x) => fold(x.name) === want) || tests.find((x) => fold(x.name).startsWith(want));
    if (test) return { sampleTypeId: String(t.id), testIds: [String(test.id)], panelIds: [] as string[] };
    const panel = panels.find((x) => fold(x.name) === want) || panels.find((x) => fold(x.name).startsWith(want));
    if (panel) return { sampleTypeId: String(t.id), testIds: String(panel.testIds).split(',').filter(Boolean), panelIds: [String(panel.id)] };
    return { err: `no test or panel "${name}" under ${sampleType} (${tests.length} tests, ${panels.length} panels offered)` };
  }, { name, sampleType });
  if ('err' in found) throw new Error(`placeLegacyOrder: ${found.err}`);
  // A test activated seconds ago can take a moment to be offered for ordering; seedOrder throws
  // with the server's reason if the save is refused.
  const { accession } = await seedOrder(page, 'LO', { testIds: found.testIds, sampleTypeId: found.sampleTypeId, panelIds: found.panelIds });
  expect(accession, 'the order got a lab number').toMatch(/\w{6,}/);
  return accession;
}

/** Back-compat wrapper: place a Serum order (see placeLegacyOrder). */
export const placeLegacySerumOrder = (page: Page, name: string): Promise<string> => placeLegacyOrder(page, name, 'Serum');

/**
 * Open result entry for `accession`, flag-aware. When RESULTS_ENTRY_UNIFIED_ROUTE is on, legacy
 * /result redirects to the unified /Results worklist (a different search UI), so branch on the flag
 * (see app-map unified-results). Leaves the page showing the loaded result rows for the accession.
 */
export async function openResultEntryByAccession(page: Page, accession: string, _labUnitLabel = 'Biochemistry'): Promise<void> {
  // The RESULTS_ENTRY_UNIFIED_ROUTE property is gone from configuration-properties (Nov 2026), and
  // /result now lands on the unified /Results worklist on every stack. Search that worklist by lab
  // number with no Lab Unit (the unit picker narrows to nothing when the test sits elsewhere), and
  // retry: a fresh order can take a few seconds to reach the worklist.
  for (let attempt = 0; attempt < 4; attempt++) {
    await page.goto(`${BASE}/Results`, { waitUntil: 'domcontentloaded' });
    const box = page.locator('#unifiedResultsSearch').or(page.getByPlaceholder(/search by lab number/i)).first();
    await box.waitFor({ state: 'visible', timeout: 30_000 });
    await box.fill(accession);
    await box.press('Enter');
    const row = page.locator('tbody tr').filter({ hasText: accession }).first();
    if (await row.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false)) return;
    await page.waitForTimeout(3_000);
  }
}
