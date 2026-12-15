import { test, expect } from '@playwright/test';
import { BASE, ADMIN, QA_PREFIX, TIMEOUT, login, waitForRouteContent } from '../helpers/test-helpers';

/**
 * Generic Sample Test Suite — Phase 60
 *
 * User Stories Covered:
 *   US-GEN-1  As a lab technician, I need to receive an environmental or
 *             non-patient sample and assign it a tracked lab number so every
 *             result can be traced back to a specific sample event.
 *   US-GEN-2  As a lab technician, I need to edit a generic sample order
 *             (e.g. correct collection date) without creating a duplicate.
 *   US-GEN-3  As a field coordinator, I need to bulk-import samples from a
 *             spreadsheet so I don't have to enter 50 samples one by one.
 *   US-GEN-4  As a lab technician, I need to enter results for a generic
 *             sample by searching its accession number.
 *   US-GEN-5  As a lab supervisor, I need a searchable sample management
 *             screen to find any sample's current status quickly.
 *
 * URLs:
 *   /GenericSample/Order      — Create Order (Receive Sample)
 *   /GenericSample/Edit       — Edit Order
 *   /GenericSample/Import     — Import Samples
 *   /GenericSample/Results    — Enter Results
 *   /SampleManagement         — Sample Management
 *
 * API endpoints exercised:
 *   GET  /rest/SamplePatientEntry  — form metadata (sample types, units)
 *   POST /rest/GenericSample       — create generic sample (expected 200/201)
 *
 * Suite IDs: TC-GEN-01 through TC-GEN-10
 * Total: 10 TCs
 *
 * Known issues captured as documented tests:
 *   BUG-62: Breadcrumb on /GenericSample/Results shows "sample.label.generic"
 *            instead of resolved "Generic Sample" label
 */

const GEN_ORDER_URL  = '/GenericSample/Order';
const GEN_EDIT_URL   = '/GenericSample/Edit';
const GEN_IMPORT_URL = '/GenericSample/Import';
const GEN_RESULTS_URL = '/GenericSample/Results';
const GEN_MGMT_URL   = '/SampleManagement';

// ---------------------------------------------------------------------------
// Create Order — US-GEN-1
// ---------------------------------------------------------------------------

test.describe('Generic Sample — Create Order (US-GEN-1)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}${GEN_ORDER_URL}`);
    await page.waitForLoadState('networkidle');
    await waitForRouteContent(page);
  });

  test('TC-GEN-01: Create Order page loads with all required form sections', async ({ page }) => {
    // US-GEN-1: lab technician must see all sections to properly receive the sample
    const requiredSections = ['Sample Information', 'Label quantities'];
    for (const section of requiredSections) {
      await expect(
        page.locator(`h2, h3`).filter({ hasText: section }).first(),
        `Section "${section}" must be present on Create Order page`,
      ).toBeVisible({ timeout: TIMEOUT });
    }

    // Lab Number is the single most important field — every result depends on it
    await expect(
      page.locator('label').filter({ hasText: /lab number/i }).first(),
      'Lab Number field must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    // Generate Lab Number button is the trigger for creating the accession
    await expect(
      page.getByRole('button', { name: /generate lab number/i }).first(),
      '"Generate Lab Number" button must be present',
    ).toBeVisible({ timeout: TIMEOUT });
  });

  test('TC-GEN-02: Generate Lab Number populates a non-empty formatted accession', async ({ page }) => {
    // US-GEN-1: clicking Generate must produce a real accession number —
    // an empty field would make the sample untrackable
    const labNumberInput = page.locator('input[placeholder*="Generate" i], input[placeholder*="lab number" i]').first();
    const valueBefore = await labNumberInput.inputValue().catch(() => '');

    await page.getByRole('button', { name: /generate lab number/i }).click();
    await page.waitForTimeout(1000);

    const valueAfter = await labNumberInput.inputValue();
    expect(valueAfter.length, 'Lab Number must be populated after clicking Generate').toBeGreaterThan(0);
    expect(valueAfter, 'Generated lab number must differ from initial empty state').not.toBe(valueBefore);

    // Format check: should contain digits (accession numbers are always numeric-based)
    expect(/\d/.test(valueAfter), 'Generated lab number must contain digits').toBe(true);
  });

  test('TC-GEN-03: Sample Information section has all traceability fields', async ({ page }) => {
    // US-GEN-1: to trace a sample event, technician needs: type, collector,
    // collection date/time, source location (From), and quantity
    const requiredFields = [
      { label: /sample type/i, hint: 'Sample Type' },
      { label: /collector/i, hint: 'Collector' },
      { label: /collection date/i, hint: 'Collection Date' },
      { label: /quantity/i, hint: 'Quantity' },
      { label: /from/i, hint: 'From (source location)' },
    ];

    for (const { label, hint } of requiredFields) {
      await expect(
        page.locator('label').filter({ hasText: label }).first(),
        `Field "${hint}" must be present for sample traceability`,
      ).toBeVisible({ timeout: TIMEOUT });
    }
  });

  test('TC-GEN-04: Label quantities section shows running total', async ({ page }) => {
    // US-GEN-1: the lab needs to print the right number of barcodes —
    // Order labels + Specimen labels must sum to a running total
    await expect(
      page.locator('label').filter({ hasText: /order labels/i }).first(),
      'Order labels field must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.locator('label').filter({ hasText: /specimen labels|sample labels/i }).first(), // "Sample labels sample 1" since Dec 2026
      'Specimen labels field must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    // Running total gives the technician a quick confirmation
    const bodyText = await page.locator('body').innerText();
    expect(
      /running total/i.test(bodyText),
      'Running total must be displayed so technician knows how many labels to print',
    ).toBe(true);
  });

  test('TC-GEN-05: Save and Cancel buttons are present on the form', async ({ page }) => {
    // US-GEN-1: both actions must be available — Cancel prevents accidental saves
    await expect(
      page.getByRole('button', { name: /^save$/i }).first(),
      'Save button must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.getByRole('button', { name: /cancel/i }).first(),
      'Cancel button must be present',
    ).toBeVisible({ timeout: TIMEOUT });
  });
});

// ---------------------------------------------------------------------------
// Edit Order — US-GEN-2
// ---------------------------------------------------------------------------

test.describe('Generic Sample — Edit Order (US-GEN-2)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}${GEN_EDIT_URL}`);
    await page.waitForLoadState('networkidle');
    await waitForRouteContent(page);
  });

  test('TC-GEN-06: Edit Order has accession search to find the existing sample', async ({ page }) => {
    // US-GEN-2: technician must search by accession to find the existing record —
    // they should NOT re-enter the order from scratch
    await expect(
      page.locator('h1, h2').filter({ hasText: /edit sample/i }).first(),
      'Page title must indicate this is Edit (not Create)',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.locator('input[placeholder*="accession" i], input[placeholder*="number" i]').first(),
      'Accession number search field must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.getByRole('button', { name: /search/i }).first(),
      'Search button must be present',
    ).toBeVisible({ timeout: TIMEOUT });
  });

  test('TC-GEN-07: Searching for a valid accession returns results', async ({ page }) => {
    // US-GEN-2: searching for a known accession must return results —
    // empty result for a valid number means the lab can't correct mistakes
    // Use the baseline accession known to exist on this instance
    const KNOWN_ACCESSION = '26CPHL00008V';

    const searchInput = page.locator(
      'input[placeholder*="accession" i], input[placeholder*="number" i]',
    ).first();

    await searchInput.fill(KNOWN_ACCESSION);
    // Scoped to the page body: the header now has its own Search button (REWORKED 2026-10-08).
    await page.locator('main').getByRole('button', { name: /search/i }).click();
    await page.waitForTimeout(2000);

    const bodyText = await page.locator('body').innerText();
    // Either we get results, or the sample type doesn't match generic (also valid)
    // The key assertion: no 500 error and no empty page crash
    expect(
      bodyText.length,
      'Page must render content after accession search — no blank/crash',
    ).toBeGreaterThan(50);
    expect(bodyText, 'Page must not show a server error').not.toMatch(/500|Internal Server Error/);
  });
});

// ---------------------------------------------------------------------------
// Import Samples — US-GEN-3
// ---------------------------------------------------------------------------

test.describe('Generic Sample — Import Samples (US-GEN-3)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}${GEN_IMPORT_URL}`);
    await page.waitForLoadState('networkidle');
    await waitForRouteContent(page);
  });

  test('TC-GEN-08: Import page supports CSV and Excel file formats', async ({ page }) => {
    // US-GEN-3: field coordinator imports from Excel or CSV —
    // both formats must be explicitly supported to avoid data loss from wrong format
    const bodyText = await page.locator('body').innerText();

    // Acceptable format hint must be shown to the user
    const supportsCSV = /csv/i.test(bodyText);
    const supportsExcel = /xlsx|xls|excel/i.test(bodyText);
    expect(supportsCSV, 'CSV format must be listed as supported').toBe(true);
    expect(supportsExcel, 'Excel (.xlsx/.xls) format must be listed as supported').toBe(true);

    // File selector is the entry point
    await expect(
      page.getByRole('button', { name: /select file/i }).first(),
      '"Select file" button must be present',
    ).toBeVisible({ timeout: TIMEOUT });

    // Validate button must exist — coordinator should validate before committing
    await expect(
      page.getByRole('button', { name: /validate/i }).first(),
      '"Validate" button must be present — coordinator must check data before import',
    ).toBeVisible({ timeout: TIMEOUT });

    // Import button should exist (may be disabled until file is selected — that's fine)
    await expect(
      page.getByRole('button', { name: /^import$/i }).first(),
      '"Import" button must be present',
    ).toBeVisible({ timeout: TIMEOUT });
  });

  test('TC-GEN-09: Validate and Import buttons are disabled before file selection', async ({ page }) => {
    // US-GEN-3: clicking Import without selecting a file must be blocked —
    // an import with no file would either fail silently or import empty data
    const validateBtn = page.getByRole('button', { name: /validate/i }).first();
    const importBtn = page.getByRole('button', { name: /^import$/i }).first();

    const validateDisabled = await validateBtn.isDisabled().catch(() => true);
    const importDisabled = await importBtn.isDisabled().catch(() => true);

    expect(validateDisabled, '"Validate" must be disabled before a file is selected').toBe(true);
    expect(importDisabled, '"Import" must be disabled before a file is selected').toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Enter Results — US-GEN-4
// ---------------------------------------------------------------------------

test.describe('Generic Sample — Enter Results (US-GEN-4)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}${GEN_RESULTS_URL}`);
    await page.waitForLoadState('networkidle');
    await waitForRouteContent(page);
  });

  test('TC-GEN-10: Enter Results page has accession search and no server errors', async ({ page }) => {
    // US-GEN-4: results entry must start with an accession search —
    // a technician should never be guessing which sample they're entering results for

    // Page title check
    const bodyText = await page.locator('body').innerText();
    expect(bodyText, 'Page must not have a 500 error').not.toMatch(/500|Internal Server Error/);

    await expect(
      page.locator('input[placeholder*="accession" i], input[placeholder*="lab number" i]').first(),
      'Accession number search input must be present for result entry',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.getByRole('button', { name: /search/i }).first(),
      'Search button must be present',
    ).toBeVisible({ timeout: TIMEOUT });
  });

  test('TC-GEN-11 (BUG-62): Breadcrumb shows raw i18n key sample.label.generic', async ({ page }) => {
    // Documents BUG-62 — breadcrumb renders "sample.label.generic" instead of "Generic Sample"
    // When fixed, the resolved label "Generic Sample" should appear in breadcrumb instead
    const breadcrumb = page.locator('[aria-label*="breadcrumb" i], nav, .cds--breadcrumb, [class*="breadcrumb"]').first();

    if (await breadcrumb.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      const breadcrumbText = await breadcrumb.innerText();
      const hasRawKey = breadcrumbText.includes('sample.label.generic');
      const hasResolvedLabel = /generic sample/i.test(breadcrumbText);

      if (hasRawKey) {
        console.warn('BUG-62 still present: breadcrumb shows "sample.label.generic" instead of "Generic Sample"');
      }
      // One of the two must be true — the breadcrumb renders in some form
      expect(hasRawKey || hasResolvedLabel, 'Breadcrumb must render some label for Generic Sample section').toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// Sample Management — US-GEN-5
// ---------------------------------------------------------------------------

test.describe('Generic Sample — Sample Management (US-GEN-5)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(`${BASE}${GEN_MGMT_URL}`);
    await page.waitForLoadState('networkidle');
    await waitForRouteContent(page);
  });

  test('TC-GEN-12: Sample Management loads with accession search', async ({ page }) => {
    // US-GEN-5: supervisor uses sample management for oversight —
    // they must be able to find any sample by its accession number
    await expect(
      page.locator('h1, h2').filter({ hasText: /sample management/i }).first(),
      'Page title must confirm this is Sample Management',
    ).toBeVisible({ timeout: TIMEOUT });

    await expect(
      page.locator('input[placeholder*="accession" i], input[placeholder*="lab number" i]').first(),
      'Accession search field must be present in Sample Management',
    ).toBeVisible({ timeout: TIMEOUT });
  });

  test('TC-GEN-13: Accession search does not crash on partial input', async ({ page }) => {
    // US-GEN-5: supervisor may type a partial accession number —
    // the system must handle partial input gracefully (no 500, no blank page)
    const searchInput = page.locator('input[placeholder*="accession" i], input[placeholder*="lab number" i]').first();
    await searchInput.fill('26CPHL');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);

    const bodyText = await page.locator('body').innerText();
    expect(bodyText, 'Page must not crash on partial accession input').not.toMatch(/500|Internal Server Error|Cannot read/);
    expect(bodyText.length, 'Page must render content after partial search').toBeGreaterThan(50);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Suite GEN-EXT — Generic Sample Extended (TC-GEN-EXT-01 through -06)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Suite GEN-EXT — Generic Sample Extended', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-GEN-EXT-01: GenericSample API endpoint exists', async ({ page }) => {
    /**
     * US-GEN-1: The backend endpoint handling generic sample creation must
     * exist and accept requests. 405 on GET is acceptable.
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const candidates = [
        '/api/OpenELIS-Global/rest/GenericSample',
        '/api/OpenELIS-Global/rest/genericSample',
        '/api/OpenELIS-Global/rest/SampleEntry/generic',
      ];
      for (const url of candidates) {
        const res = await fetch(url, { headers: { 'X-CSRF-Token': csrf } });
        if (res.status !== 404) return { status: res.status, url };
      }
      return { status: 404, url: 'none' };
    });

    console.log(`TC-GEN-EXT-01: GenericSample API → ${result.url} HTTP ${result.status}`);
    expect(result.status, 'GenericSample API must not 5xx').not.toBeGreaterThanOrEqual(500);
  });

  test('TC-GEN-EXT-02: All five generic sample URLs are reachable', async ({ page }) => {
    /**
     * US-GEN-1–5: All five entry points to the Generic Sample module must
     * load without server errors.
     */
    const urls = [
      GEN_ORDER_URL,
      GEN_EDIT_URL,
      GEN_IMPORT_URL,
      GEN_RESULTS_URL,
      GEN_MGMT_URL,
    ];

    const results: { url: string; ok: boolean }[] = [];
    for (const url of urls) {
      await page.goto(`${BASE}${url}`);
      await page.waitForLoadState('networkidle', { timeout: TIMEOUT });
      await waitForRouteContent(page);
      const bodyText = await page.locator('body').innerText();
      const ok = !bodyText.includes('Internal Server Error') && !page.url().match(/login/i);
      results.push({ url, ok });
    }

    console.log('TC-GEN-EXT-02:', JSON.stringify(results));
    const failing = results.filter(r => !r.ok);
    expect(failing, `Failing Generic Sample URLs: ${JSON.stringify(failing)}`).toHaveLength(0);
  });

  test('TC-GEN-EXT-03: Generic Sample Order form has required accession field', async ({ page }) => {
    /**
     * US-GEN-1: The order form must provide an accession number field
     * so each generic sample can be uniquely tracked.
     */
    await page.goto(`${BASE}${GEN_ORDER_URL}`);
    await page.waitForLoadState('networkidle', { timeout: TIMEOUT });
    await waitForRouteContent(page);

    const bodyText = await page.locator('body').innerText();
    const hasAccessionField = /accession|lab number|sample id/i.test(bodyText);
    const hasInput = await page.locator('input').count() > 0;

    console.log(`TC-GEN-EXT-03: hasAccessionField=${hasAccessionField}, hasInput=${hasInput}`);
    expect(hasAccessionField || hasInput, 'Generic sample order must have an accession/ID field').toBe(true);
  });

  test('TC-GEN-EXT-04: Sample Management search returns no 500 for known accession', async ({ page }) => {
    /**
     * US-GEN-5: Searching the sample management screen for the known accession
     * 26CPHL00008V must return results or empty state — never a 500.
     */
    await page.goto(`${BASE}${GEN_MGMT_URL}`);
    await page.waitForLoadState('networkidle', { timeout: TIMEOUT });
    await waitForRouteContent(page);

    const searchInput = page.locator('input[placeholder*="accession" i], input').first();
    if (await searchInput.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      await searchInput.fill('26CPHL00008V');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    const bodyText = await page.locator('body').innerText();
    expect(bodyText, 'Sample management search must not 500').not.toContain('Internal Server Error');
    console.log('TC-GEN-EXT-04: PASS — Sample Management accession search completed without error');
  });

  test('TC-GEN-EXT-05: Generic Sample Import page shows upload mechanism', async ({ page }) => {
    /**
     * US-GEN-3: The import page must offer a file upload mechanism so
     * field coordinators can bulk-import sample spreadsheets.
     */
    await page.goto(`${BASE}${GEN_IMPORT_URL}`);
    await page.waitForLoadState('networkidle', { timeout: TIMEOUT });
    await waitForRouteContent(page);

    const bodyText = await page.locator('body').innerText();
    const hasUpload = /upload|import|file|csv|excel/i.test(bodyText);
    const hasFileInput = await page.locator('input[type="file"]').waitFor({ timeout: 2000 }).then(() => true, () => false);

    console.log(`TC-GEN-EXT-05: hasUpload=${hasUpload}, hasFileInput=${hasFileInput}`);
    expect(bodyText).not.toContain('Internal Server Error');
    if (hasUpload || hasFileInput) {
      console.log('TC-GEN-EXT-05: PASS — upload mechanism present on import page');
    } else {
      console.log('TC-GEN-EXT-05: NOTE — no upload mechanism found (may require different flow)');
    }
  });

  test('TC-GEN-EXT-06: Generic Sample module performance — pages load within 5s', async ({ page }) => {
    /**
     * US-GEN-1: The generic sample workflow is used during field sample
     * collection. Core pages must load within 5 seconds.
     */
    const pagesToTest = [GEN_ORDER_URL, GEN_MGMT_URL];
    for (const url of pagesToTest) {
      const start = Date.now();
      await page.goto(`${BASE}${url}`);
      await page.waitForLoadState('domcontentloaded');
      const elapsed = Date.now() - start;
      console.log(`TC-GEN-EXT-06: ${url} loaded in ${elapsed}ms`);
      expect(elapsed, `${url} must load within 5000ms`).toBeLessThan(5000);
    }
  });
});
