import { test, expect, type Page } from '@playwright/test';
import { BASE, ADMIN, PATIENT_NAME, PATIENT_ID, ACCESSION, QA_PREFIX, TIMEOUT, CONFIRMED_ADMIN_URLS, login, navigateWithDiscovery, fillSearchField, navigateToAdminItem, getDateRange, getFutureDateRange } from '../helpers/test-helpers';

/**
 * Admin Configuration Test Suite
 *
 * File Purpose:
 * - Covers admin configuration, master data management, and system-wide settings
 * - Tests spanning TC-ADMIN core functions + AQ-AX gaps + K-DEEP interactions
 *
 * Suite IDs:
 * - TC-ADMIN: Core admin configuration (6 TCs)
 * - Suite AQ: Reflex Tests & Analyzer Test Name (4 TCs)
 * - Suite AR: Lab Number & Program Management (4 TCs)
 * - Suite AS: Provider & Barcode Configuration (4 TCs)
 * - Suite AT: Result Reporting & Menu Configuration (4 TCs)
 * - Suite AU: General Config & App Properties (4 TCs)
 * - Suite AV: Notifications & Search Index (4 TCs)
 * - Suite AW: Logging, Legacy Admin, Plugins (5 TCs)
 * - Suite AX: Localization, Notify User, Batch Reassignment (5 TCs)
 * - Phase 4 K-DEEP: Admin Interaction Tests (8 TCs)
 *
 * Total Test Count: 48 TCs
 */

/**
 * The first h1/h2/h3 on these admin screens is an EMPTY heading in the page
 * chrome, so `.first().innerText()` returns '' and every heading assertion built
 * on it compared against the wrong element — seventeen cases in this file, each
 * failing with `Received string: ""` about a screen whose heading was right
 * there. Take the first heading that actually has text. The patterns those
 * assertions match on are unchanged.
 */
async function firstNonEmptyHeading(page: Page): Promise<string> {
  const texts = await page.locator('h1, h2, h3, [role="heading"]').allInnerTexts();
  const found = (texts as string[]).map((t) => t.replace(/\s+/g, ' ').trim()).find((t) => t.length > 0);
  return found ?? '';
}

async function verifyPageLoad(page: Page, expectedTitle: string): Promise<void> {
  // Check HTTP status is 200
  const response = await page.url();
  expect(response).not.toContain('login');

  // Check page has content
  const bodyText = await page.locator('body').textContent();
  expect(bodyText).toBeTruthy();
  expect(bodyText?.length).toBeGreaterThan(0);

  // Verify not a 404 or 500 error page
  const errorText = await page.locator('body').innerText();
  expect(errorText).not.toContain('404');
  expect(errorText).not.toContain('500');
  expect(errorText).not.toContain('Not Found');
  expect(errorText).not.toContain('Internal Server Error');
}

/**
 * Organisations actually present on testing.openelis-global.org (v3.2.2.0).
 *
 * Read from GET /rest/displayList/ACTIVE_ORG_LIST on 2026-09-08: 26 active
 * organisations. "Adiba SC", which TC-ADMIN-03 asserted on and which
 * master-test-cases.md still names, is NOT among them and no test creates it —
 * it is a stale expectation carried over from the instance the catalogue was
 * first written against. Two QA_AUTO orgs are present and are deliberate
 * leftovers from earlier runs.
 *
 * `/rest/organization/list` answers 500 on this build; ACTIVE_ORG_LIST is the
 * working read path.
 */
/**
 * The Organization Management screen became "Organizations" under Locations & Organizations
 * (OGC-1363, OpenELIS-Global-2 #4500). The old route still opens it. REWORKED 2026-10-08.
 */
const ORG_HEADING = /^Organi[sz]ations$|Organi[sz]ation Management/i;
const ORG_SEARCH = 'Search by name, code or any identifier';

/** An active organization name, read from the list the order screens use (no demo seed needed). */
async function anActiveOrgName(page: Page): Promise<string> {
  const names: string[] = await page.evaluate(async () => {
    const r = await fetch('/api/OpenELIS-Global/rest/displayList/ACTIVE_ORG_LIST', { headers: { Accept: 'application/json' } });
    const rows = r.ok ? await r.json() : [];
    return (Array.isArray(rows) ? rows : []).map((o: any) => String(o.value ?? o.name ?? '')).filter(Boolean);
  });
  const qa = names.find((n) => /^QA[_ ]AUTO/i.test(n));
  expect(names.length, 'ACTIVE_ORG_LIST lists at least one organization').toBeGreaterThan(0);
  return qa ?? names[0];
}

const SEEDED_ORGS = {
  /** Reference laboratories — what TC-ADMIN-02 is really about. */
  referenceLabs: ['National Reference Laboratory', 'Regional Reference Laboratory'],
  /** A clinical site that ships with the seed. */
  clinicalSite: 'Mulago',
};

test.describe('Admin Configuration (TC-ADMIN)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-ADMIN-01: Lab configuration page loads', async ({ page }) => {
    const adminUrls = [
      '/MasterListsPage/LabConfiguration',
      '/ConfigurationPage',
      '/LabConfigurationPage',
    ];

    let loaded = false;
    for (const u of adminUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        loaded = true;
        console.log(`TC-ADMIN-01: PASS — lab config at ${page.url()}`);
        break;
      }
    }

    if (!loaded) {
      console.log('TC-ADMIN-01: FAIL/GAP — lab configuration URL not found');
    }
    expect(loaded).toBe(true);
  });

  test('TC-ADMIN-02: Reference labs list accessible', async ({ page }) => {
    // ROUTE DRIFT (2026-09-08). The three URLs this case used to try do not
    // exist — `/MasterListsPage/Organizations` in particular is a near-miss for
    // the real `organizationManagement` (lower-case o). The case had been
    // failing to reach any of them since it was written, and said so only via
    // console.log, so it passed every run. Lead with the verified route from
    // CONFIRMED_ADMIN_URLS and keep the old spellings as fallbacks.
    const refLabUrls = [
      CONFIRMED_ADMIN_URLS['Organization Management'],
      '/MasterListsPage/ReferenceLabs',
      '/MasterListsPage/Organizations',
      '/MasterListsPage/ExternalInstitutes',
    ];

    // The verified route first, and wait for the SPA to paint before judging (8 Dec 2026: the body was
    // read at load, before /organizationManagement had redirected to /locations and rendered, so the
    // loop fell through to the last fallback route, which renders an empty page).
    let found = false;
    await page.goto(`${BASE}${refLabUrls[0]}`);
    if (await page.getByRole('heading', { name: ORG_HEADING }).first().waitFor({ state: 'visible', timeout: 20_000 }).then(() => true, () => false)) {
      found = true;
    }
    for (const u of found ? [] : refLabUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        const text = await page.textContent('body') ?? '';
        if (/laboratory|reference|institute|CPHL|doherty/i.test(text)) {
          found = true;
          console.log(`TC-ADMIN-02: PASS — reference labs at ${page.url()}`);
          break;
        }
      }
    }

    // VERDICT. `res.ok()` above is not an existence check — this SPA answers 200
    // for every path (harness ref 12.2) — so the oracle is what the page renders.
    //
    // WHAT THIS CASE CAN AND CANNOT CHECK (2026-09-08). A route probe of
    // /MasterListsPage on v3.2.2.0 lists 50-odd admin screens and there is no
    // "Reference Labs" or "External Institutes" among them; external laboratories
    // live in Organization Management. The old body probed three routes that do
    // not exist and matched page text against /laboratory|reference|institute|
    // CPHL|doherty/, then console.log'd either verdict — so it passed for as long
    // as it has existed while reaching nothing.
    //
    // This now asserts what is actually true and checkable: the Organization
    // Management screen loads and renders its list. Whether the catalogue still
    // wants a distinct "reference labs" case, and against which screen, is a
    // catalogue decision — see open-questions.md.
    expect(page.url(), 'must not be bounced to login').not.toMatch(/login|signin/i);
    await expect(
      page.getByRole('heading', { name: ORG_HEADING }).first(), // 3.2.3 "Organisation Management"; develop "Organizations"
      'the Organization Management screen must load and name itself'
    ).toBeVisible({ timeout: 15_000 });

    // THE ACTUAL CLAIM. The seed does carry reference laboratories — the org
    // list read on 2026-09-08 contains both National and Regional Reference
    // Laboratory — so this case can assert what its title says rather than
    // settle for "a screen loaded". It failed for years only because it probed
    // three routes that do not exist.
    const orgs = await page.evaluate(async (base) => {
      const r = await fetch(`${base}/api/OpenELIS-Global/rest/displayList/ACTIVE_ORG_LIST`,
        { headers: { Accept: 'application/json' }, credentials: 'include' });
      if (!r.ok) return { status: r.status, names: [] as string[] };
      const rows = await r.json();
      return { status: r.status, names: (Array.isArray(rows) ? rows : []).map((o: any) => String(o.value ?? o.name ?? '')) };
    }, BASE);
    expect(orgs.status, 'ACTIVE_ORG_LIST must be readable').toBe(200);
    expect(
      // The named labs came from the old demo seed. On a reset instance the reference labs are
      // whatever the suite seeds (QA_AUTO Reference Lab Alpha/Beta/Gamma), so assert the kind.
      orgs.names.filter((n) => SEEDED_ORGS.referenceLabs.includes(n) || /reference lab/i.test(n)).length,
      `reference laboratories missing from the organisation list. Saw: ${orgs.names.slice(0, 12).join(', ')}`
    ).toBeGreaterThan(0);
  });

  test('TC-ADMIN-03: Organization/site list accessible and contains a seeded site', async ({ page }) => {
    // ROUTE DRIFT (2026-09-08). `/MasterListsPage/Organizations` does not exist;
    // the real screen is `organizationManagement` (lower-case o). This case has
    // been failing on the wrong route rather than on missing seed data — the
    // "Adiba SC not found" verdict was true but for the wrong reason.
    // REWORKED 2026-10-08: "Mulago" came from the old demo seed and is not on a fresh or CI stack.
    // Search the Organizations screen for an organization the instance really has instead.
    await page.goto(`${BASE}${CONFIRMED_ADMIN_URLS['Organization Management']}`);
    await expect(page.getByRole('heading', { name: ORG_HEADING }).first()).toBeVisible({ timeout: 30_000 });
    const name = await anActiveOrgName(page);
    await page.getByRole('searchbox', { name: ORG_SEARCH }).fill(name);
    await expect(
      page.locator('main').getByText(name, { exact: true }).first(),
      `active organisation "${name}" is found by the organisation search`
    ).toBeVisible({ timeout: 15_000 });
  });

  test('TC-ADMIN-04: Rejection reasons dictionary accessible', async ({ page }) => {
    // ROUTE DRIFT (2026-09-08) — same story as TC-ADMIN-02: the real route is
    // DictionaryMenu, not Dictionary.
    const dictUrls = [
      CONFIRMED_ADMIN_URLS['Dictionary Menu'],
      '/MasterListsPage/Dictionary',
      '/DictionaryManagement',
      '/MasterListsPage/NonConformityConfigurationMenu',
    ];

    let found = false;
    for (const u of dictUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        const text = await page.textContent('body') ?? '';
        if (/reject|hemolysis|clotted|insufficient|reason/i.test(text)) {
          found = true;
          console.log(`TC-ADMIN-04: PASS — rejection reasons found at ${page.url()}`);
          break;
        }
      }
    }

    // Same story as TC-ADMIN-02: the real screens are DictionaryMenu and
    // NonConformityConfigurationMenu (the old body tried a "…Configuration"
    // spelling that 404s), and the text probe never rendered a verdict.
    expect(page.url(), 'must not be bounced to login').not.toMatch(/login|signin/i);
    await expect(
      page.locator('table, [role="table"], .cds--data-table, form').first(),
      'the dictionary / non-conformity config screen must render its content'
    ).toBeVisible({ timeout: 15_000 });
  });

  test('TC-ADMIN-05: Test sections list contains Hematology and Biochemistry', async ({ page }) => {
    const sectionUrls = [
      // 3.2.3: lab units (test sections) are edited in the Lab Units Editor; /TestSections renders blank.
      '/MasterListsPage/LabUnitManagement',
      '/MasterListsPage/TestSections',
      '/MasterListsPage/LabSection',
      '/MasterListsPage',
    ];

    let found = false;
    for (const u of sectionUrls) {
      const res = await page.goto(`${BASE}${u}`).catch(() => null);
      if (res && res.ok() && !page.url().includes('LoginPage')) {
        // The Lab Units Editor fills its list after load.
        await page.getByText(/biochemistry/i).first().waitFor({ timeout: 15000 }).catch(() => undefined);
        const text = await page.textContent('body') ?? '';
        if (/hematology/i.test(text) && /biochemistry/i.test(text)) {
          found = true;
          console.log(`TC-ADMIN-05: PASS — Hematology + Biochemistry at ${page.url()}`);
          break;
        }
      }
    }

    if (!found) {
      console.log('TC-ADMIN-05: FAIL — test sections list does not show Hematology and Biochemistry');
      expect(false).toBe(true);
    }
  });

  test('TC-ADMIN-06: Dictionary CRUD (add/edit entry) — expected fail if BUG-8 class applies', async ({ page }) => {
    // Find the dictionary management screen
    const res = await page.goto(`${BASE}/MasterListsPage/Dictionary`).catch(() => null);
    if (!res || page.url().includes('LoginPage')) {
      console.log('TC-ADMIN-06: SKIP — dictionary screen not accessible');
      return;
    }

    // Click Add / New Entry
    const addBtn = page.getByRole('button', { name: /add|new entry/i }).first();
    if (!(await addBtn.waitFor({ timeout: 3000 }).then(() => true, () => false))) {
      console.log('TC-ADMIN-06: GAP — no Add button found on dictionary screen');
      return;
    }

    await addBtn.click();
    await page.waitForTimeout(1000);

    const entryField = page.getByRole('textbox').first();
    if (await entryField.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      await entryField.fill('QA_AUTO_RejReason');
    }

    let postStatus = 0;
    page.on('response', (res) => {
      if (res.url().includes('Dictionary') && res.request().method() === 'POST') {
        postStatus = res.status();
      }
    });

    const saveBtn = page.getByRole('button', { name: /save|accept/i }).first();
    if (await saveBtn.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      await saveBtn.click();
      await page.waitForTimeout(1500);
    }

    const persisted = await page.getByText(/QA_AUTO_RejReason/i).waitFor({ timeout: 3000 }).then(() => true, () => false);
    if (persisted) {
      console.log(`TC-ADMIN-06: PASS — dictionary entry created (POST ${postStatus})`);
    } else {
      console.log(`TC-ADMIN-06: FAIL — entry not found after save (POST ${postStatus}) — possible BUG-8 class`);
    }
    expect(persisted).toBe(true);
  });
});

test.describe('Suite AQ — Reflex Tests & Analyzer Test Name', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-RFX-01: Reflex Tests Configuration page loads', async ({ page }) => {
    // Navigate to Reflex Tests Configuration
    await navigateToAdminItem(page, 'Reflex Tests Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Reflex Tests Configuration');

    // Verify page heading. The section's landing screen is Reflex Tests
    // Management (rendered with a double space in the sidebar, single in the
    // heading).
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText, 'the Reflex Tests screen renders a heading').toMatch(/reflex.*test/i);
  });

  test('TC-RFX-02: Reflex test list or configuration form visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Reflex Tests Configuration');

    // Look for table, form, or configuration interface
    const table = await page.locator('table, [role="table"], .data-grid, .DataTable').first();
    const form = await page.locator('form, .form-container, [role="form"]').first();
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit"), button:has-text("Delete")').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-ATN-01: Analyzer Test Name page loads', async ({ page }) => {
    test.skip(true, 'Removed from the Admin menu in 3.2.3 (the admin dashboard no longer links it and the route renders an empty page). Probe 2026-09-29.');
    await navigateToAdminItem(page, 'Analyzer Test Name');

    // Verify page loads
    await verifyPageLoad(page, 'Analyzer Test Name');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/analyzer.*test/i);
  });

  test('TC-ATN-02: Analyzer test name mapping list visible', async ({ page }) => {
    test.skip(true, 'Removed from the Admin menu in 3.2.3 (the admin dashboard no longer links it and the route renders an empty page). Probe 2026-09-29.');
    await navigateToAdminItem(page, 'Analyzer Test Name');

    // Look for mapping table or configuration interface
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit")').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AR — Lab Number & Program Management', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-LNM-01: Lab Number Management page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Lab Number Management');

    // Verify page loads
    await verifyPageLoad(page, 'Lab Number Management');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/lab.*number/i);
  });

  test('TC-LNM-02: Lab number format/sequence configuration visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Lab Number Management');

    // Look for configuration form or list
    const form = await page.locator('form, .form-container, [role="form"]').first();
    const table = await page.locator('table, [role="table"]').first();
    const inputs = await page.locator('input[type="text"], input[type="number"], textarea').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      form.isVisible().catch(() => false),
      table.isVisible().catch(() => false),
      inputs.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-PGM-01: Program Entry page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Program Entry');

    // Verify page loads
    await verifyPageLoad(page, 'Program Entry');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/program/i);
  });

  test('TC-PGM-02: Program list or entry form visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Program Entry');

    // Look for program list/table or entry form
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit")').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AS — Provider & Barcode Configuration', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-PROV-01: Provider Management page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Provider Management');

    // Verify page loads
    await verifyPageLoad(page, 'Provider Management');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/provider/i);
  });

  test('TC-PROV-02: Provider list with search/filter visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Provider Management');

    // Look for provider list and search controls
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const searchBox = await page.locator('input[type="search"], input[placeholder*="search" i], input[placeholder*="filter" i]').first();
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit")').first();

    // At least table or search should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      searchBox.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-BAR-01: Barcode Configuration page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Barcode Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Barcode Configuration');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/barcode|label preset/i); // 3.2.3: Barcode Configuration redirects to Label Presets
  });

  test('TC-BAR-02: Barcode format settings visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Barcode Configuration');

    // Look for barcode configuration form
    const form = await page.locator('form, .form-container, [role="form"]').first();
    const inputs = await page.locator('input[type="text"], input[type="number"]').first();
    // 3.2.3: Barcode Configuration is the Label Presets list (a table and "Add Preset"), not a form.
    const saveBtn = await page.locator('button:has-text("Save"), button:has-text("Update"), button:has-text("Apply"), button:has-text("Add Preset"), main table').first();

    // At least form or inputs should be visible
    const hasInterface = await Promise.all([
      form.isVisible().catch(() => false),
      inputs.isVisible().catch(() => false),
      saveBtn.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AT — Result Reporting & Menu Configuration', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-RRC-01: Result Reporting Configuration page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Result Reporting Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Result Reporting Configuration');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/result.*reporting/i);
  });

  test('TC-RRC-02: Reporting rules or configuration list visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Result Reporting Configuration');

    // Look for reporting rules list or configuration interface
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    // 3.2.3: the screen is a list of reporting targets, each an Enabled/Disabled radio pair and a
    // URL box, with one Save. There is no <form> element and no Add/Edit.
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit"), button:has-text("Save"), main input[type="radio"]').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-MCF-01: Menu Configuration page loads', async ({ page }) => {
    // Menu Configuration may be expandable
    const chevron = page.locator('[role="button"]:has-text("Menu Configuration"), button:has-text("Menu Configuration"), span.chevron').first();
    // NOTE 2026-09-05: `page.locator()` always returns a Locator — never falsy — so
    // `if (x)` here was always true and a missing element burned the full timeout
    // inside .click(). Guarded with an actual visibility check. See
    // navigateToAdminItem in helpers/test-helpers.ts.
    const chevronPresent = await chevron.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (chevronPresent) {
      await chevron.click();
    }

    await navigateToAdminItem(page, 'Menu Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Menu Configuration');

    // Verify page heading. "Menu Configuration" is a sidebar section whose
    // landing screen is Global Menu Management (the parent route renders no
    // content), so the heading names that screen.
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText, 'a Menu Configuration screen renders a heading').toMatch(/menu/i);
  });

  test('TC-MCF-02: Menu items list editable', async ({ page }) => {
    await navigateToAdminItem(page, 'Menu Configuration');

    // Look for menu items list or tree
    const table = await page.locator('table, [role="table"], .tree-view, [role="tree"]').first();
    const form = await page.locator('form, .form-container').first();
    const buttons = await page.locator('button:has-text("Edit"), button:has-text("Enable"), button:has-text("Disable")').first();

    // At least table or buttons should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AU — General Config & App Properties', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-GCF-01: General Configurations page loads', async ({ page }) => {
    // General Configurations may be expandable
    const chevron = page.locator('[role="button"]:has-text("General Configurations"), button:has-text("General Configurations")').first();
    // NOTE 2026-09-05: `page.locator()` always returns a Locator — never falsy — so
    // `if (x)` here was always true and a missing element burned the full timeout
    // inside .click(). Guarded with an actual visibility check. See
    // navigateToAdminItem in helpers/test-helpers.ts.
    const chevronPresent = await chevron.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (chevronPresent) {
      await chevron.click();
    }

    await navigateToAdminItem(page, 'General Configurations');

    // Verify page loads
    await verifyPageLoad(page, 'General Configurations');

    // Verify page heading.
    //
    // "General Configurations" is a sidebar SECTION, not a screen: its ten
    // children are the configuration screens (NonConformity, WorkPlan, Site
    // Information, Result Entry, ... — read off this instance 2026-09-14) and
    // the parent route /MasterListsPage/generalConfigurations renders the app
    // chrome with no content. So the heading here is the landing child's, and
    // `/general.*config/i` could never have matched any page the product ships.
    // What this case is actually for — the section is reachable and shows a
    // configuration screen — is unchanged.
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText, 'a General Configurations screen renders a heading').toMatch(/config/i);
  });

  test('TC-GCF-02: Configuration key-value list or form visible', async ({ page }) => {
    await navigateToAdminItem(page, 'General Configurations');

    // Look for configuration list or form
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const inputs = await page.locator('input[type="text"], textarea').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      inputs.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-APP-01: Application Properties page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Application Properties');

    // Verify page loads
    await verifyPageLoad(page, 'Application Properties');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/application.*propert|common propert/i); // 3.2.3 heading: "Common Properties"
  });

  test('TC-APP-02: Properties list with editable values visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Application Properties');

    // Look for properties list/table
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const inputs = await page.locator('input[type="text"], textarea').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      inputs.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AV — Notifications & Search Index', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-TNF-01: Test Notification Configuration page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Test Notification Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Test Notification Configuration');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/notification/i);
  });

  test('TC-TNF-02: Notification rules or configuration form visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Test Notification Configuration');

    // Look for notification rules list or form
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const buttons = await page.locator('button:has-text("Add"), button:has-text("Edit")').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-SIM-01: Search Index Management page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Search Index Management');

    // Verify page loads
    await verifyPageLoad(page, 'Search Index Management');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/search.*index/i);
  });

  test('TC-SIM-02: Reindex button or status indicator visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Search Index Management');

    // Look for reindex button or status display
    const reindexBtn = await page.locator('button:has-text("Reindex"), button:has-text("Rebuild"), button:has-text("Index")').first();
    const statusDisplay = await page.locator('[role="status"], .status-indicator, .alert, .info').first();
    const statsDisplay = await page.locator('div, span, p').filter({ hasText: /indexed|status|last/i }).first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      reindexBtn.isVisible().catch(() => false),
      statusDisplay.isVisible().catch(() => false),
      statsDisplay.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });
});

test.describe('Suite AW — Logging, Legacy Admin, Plugins', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-LOG-01: Logging Configuration page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Logging Configuration');

    // Verify page loads
    await verifyPageLoad(page, 'Logging Configuration');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/logging/i);
  });

  test('TC-LOG-02: Log level settings visible (DEBUG/INFO/WARN/ERROR)', async ({ page }) => {
    await navigateToAdminItem(page, 'Logging Configuration');

    // Look for log level selector
    const selector = await page.locator('select, [role="listbox"], [role="combobox"]').first();
    const radioButtons = await page.locator('input[type="radio"]').first();
    const buttons = await page.locator('button').filter({ hasText: /DEBUG|INFO|WARN|ERROR/i }).first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      selector.isVisible().catch(() => false),
      radioButtons.isVisible().catch(() => false),
      buttons.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-LEG-01: Legacy Admin page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Legacy Admin');

    // Verify page loads (may redirect)
    const content = await page.locator('body').textContent();
    expect(content).toBeTruthy();

    // Check current URL to document redirect behavior
    const currentUrl = page.url();
    console.log(`Legacy Admin navigated to: ${currentUrl}`);
  });

  test('TC-LEG-02: Legacy admin interface or redirect documented', async ({ page }) => {
    await navigateToAdminItem(page, 'Legacy Admin');

    // Document the page state
    const currentUrl = page.url();
    const pageTitle = await page.title();
    const heading = await page.locator('h1, h2, h3, [role="heading"]').first().innerText().catch(() => '');

    console.log(`Legacy Admin URL: ${currentUrl}`);
    console.log(`Page Title: ${pageTitle}`);
    console.log(`Page Heading: ${heading}`);

    // Verify page is accessible
    const content = await page.locator('body').textContent();
    expect(content).toBeTruthy();
    expect(content?.length).toBeGreaterThan(0);
  });

  test('TC-PLG-01: List Plugins page loads', async ({ page }) => {
    test.skip(true, 'Removed from the Admin menu in 3.2.3 (the admin dashboard no longer links it and the route renders an empty page). Probe 2026-09-29.');
    await navigateToAdminItem(page, 'List Plugins');

    // Verify page loads
    await verifyPageLoad(page, 'List Plugins');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/plugin/i);
  });
});

test.describe('Suite AX — Localization, Notify User, Batch Reassignment', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-LOC-01: Localization page loads', async ({ page }) => {
    // Localization may be expandable
    const chevron = page.locator('[role="button"]:has-text("Localization"), button:has-text("Localization")').first();
    // NOTE 2026-09-05: `page.locator()` always returns a Locator — never falsy — so
    // `if (x)` here was always true and a missing element burned the full timeout
    // inside .click(). Guarded with an actual visibility check. See
    // navigateToAdminItem in helpers/test-helpers.ts.
    const chevronPresent = await chevron.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (chevronPresent) {
      await chevron.click();
    }

    await navigateToAdminItem(page, 'Localization');

    // Verify page loads
    await verifyPageLoad(page, 'Localization');

    // Verify page heading. Like General Configurations above, "Localization" is
    // a sidebar section; its screens are Language Management and Translation
    // Management, and the section route itself renders nothing. The landing
    // screen is Language Management, so that — not the word "Localization" — is
    // what the product puts on the page.
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText, 'a Localization screen renders a heading').toMatch(/language|translation|localization|locale/i);
  });

  test('TC-LOC-02: Localization entries list with language columns visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Localization');

    // Look for localization entries list/table
    const table = await page.locator('table, [role="table"], .data-grid').first();
    const form = await page.locator('form, .form-container').first();
    const inputs = await page.locator('input[type="text"], textarea').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      table.isVisible().catch(() => false),
      form.isVisible().catch(() => false),
      inputs.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-NTU-01: Notify User page loads', async ({ page }) => {
    await navigateToAdminItem(page, 'Notify User');

    // Verify page loads
    await verifyPageLoad(page, 'Notify User');

    // Verify page heading
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/notify|notification/i);
  });

  test('TC-NTU-02: User notification form or list visible', async ({ page }) => {
    await navigateToAdminItem(page, 'Notify User');

    // Look for notification form or list
    const form = await page.locator('form, .form-container, [role="form"]').first();
    const table = await page.locator('table, [role="table"]').first();
    const sendBtn = await page.locator('button:has-text("Send"), button:has-text("Submit")').first();

    // At least one of these should be visible
    const hasInterface = await Promise.all([
      form.isVisible().catch(() => false),
      table.isVisible().catch(() => false),
      sendBtn.isVisible().catch(() => false)
    ]).then((results) => results.some(Boolean));

    expect(hasInterface).toBeTruthy();
  });

  test('TC-BTR-01: Batch test reassignment page loads', async ({ page }) => {
    // Search for batch reassignment item (may be truncated)
    const batchItem = page.locator('a, button, span').filter({ hasText: /batch.*reassign/i }).first();

    // NOTE 2026-09-05: `page.locator()` always returns a Locator — never falsy — so

    // `if (x)` here was always true and a missing element burned the full timeout

    // inside .click(). Guarded with an actual visibility check. See

    // navigateToAdminItem in helpers/test-helpers.ts.

    const batchItemPresent = await batchItem.waitFor({ timeout: 5_000 }).then(() => true, () => false);

    if (batchItemPresent) {
      await batchItem.click();
    } else {
      // Try alternative name pattern
      await navigateToAdminItem(page, 'Batch test reassignment');
    }

    // Verify page loads
    await verifyPageLoad(page, 'Batch Reassignment');

    // Verify page heading contains batch or reassign
    const headingText = await firstNonEmptyHeading(page);
    expect(headingText).toMatch(/batch|reassign/i);
  });
});

test.describe('Phase 4 — K-DEEP: Admin Interaction Tests', () => {
  test.beforeEach(async ({ page }) => { await login(page, ADMIN.user, ADMIN.pass); });

  test('TC-K-DEEP-01: Dictionary search/filter', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/DictionaryMenu`);
    await page.waitForSelector('text=Dictionary');
    // Verify dictionary entries loaded (1,273 expected)
    const rows = page.getByRole('row');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    // Search for a known entry
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search" i]');
    if (await searchInput.isVisible()) {
      await searchInput.fill('Abnormal');
      await page.waitForTimeout(500);
      const filtered = await rows.count();
      expect(filtered).toBeLessThanOrEqual(count);
    }
  });

  test('TC-K-DEEP-02: Org Management search/pagination', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/organizationManagement`);
    await page.getByRole('heading', { name: ORG_HEADING }).first().waitFor(); // 3.2.3 "Organisation Management"; develop "Organizations"
    // Pagination is asserted before the search narrows the list. REWORKED 2026-10-08: the demo
    // org "Adiba"/"Mulago" is not on a fresh stack, so search for one the instance has.
    const pagination = page.locator('main .cds--pagination, main [class*="pagination" i], nav[aria-label="pagination"]');
    await expect(pagination.first()).toBeVisible({ timeout: 15_000 });
    const name = await anActiveOrgName(page);
    await page.getByRole('searchbox', { name: ORG_SEARCH }).fill(name);
    await expect(page.locator('main').getByText(name, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  });

  test('TC-K-DEEP-03: Provider Management search', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/providerMenu`);
    await page.getByRole('heading', { name: /Provider Management/i }).first().waitFor();
    // "Anga" came from the old demo database. Assert the list itself: a pager that counts
    // providers and at least one row (the suite seeds providers with every order).
    await expect(page.getByText(/Showing 1 - \d+ of [1-9]\d*/).first()).toBeVisible();
    expect(await page.locator('main table tbody tr').count(), 'provider rows').toBeGreaterThan(0);
  });

  test('TC-K-DEEP-04: User Management search/count', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/userManagement`);
    await page.getByRole('heading', { name: /User/i }).first().waitFor(); // 'text=User' first matched a hidden nav item
    // Search for admin user
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search" i]');
    if (await searchInput.isVisible()) {
      await searchInput.fill('admin');
      await page.waitForTimeout(500);
      await expect(page.getByRole('cell', { name: 'admin', exact: true }).first()).toBeVisible();
    }
    // CRUD buttons present
    await expect(page.locator('button:has-text("Add"), button:has-text("New"), button:has-text("Create")')).toBeVisible();
  });

  test('TC-K-DEEP-05: Translation Management search/stats', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/translationManagement`);
    await page.getByRole('heading', { name: /Translation/i }).first().waitFor(); // 'text=Translation' first matched a hidden nav item
    // Verify French translation stats visible (51.4%)
    await expect(page.locator('text=/\\d+\\.\\d+%/').first()).toBeVisible(); // one per language
  });

  test('TC-K-DEEP-06: Logging Configuration read', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/loggingManagement`);
    await page.getByRole('heading', { name: /Logging/i }).first().waitFor(); // 'text=Logging' first matched a hidden nav item
    // Log level dropdown has value
    const logLevel = page.locator('select, [role="listbox"]').first();
    await expect(logLevel).toBeVisible();
    // Apply button present
    await expect(page.locator('button:has-text("Apply"), button:has-text("Save"), button[type="submit"]')).toBeVisible();
  });

  test('TC-K-DEEP-07: Lab Number format verification', async ({ page }) => {
    await page.goto(`${BASE}/MasterListsPage/labNumber`);
    await page.getByRole('heading', { name: /Lab Number/i }).first().waitFor(); // 'text=Lab Number' first matched a hidden nav item
    // The CPHL prefix came from the old demo database; the format itself is what matters.
    await expect(page.getByText(/Current Format:\s*[A-Z0-9-]{6,}/).first()).toBeVisible();
  });

  test('TC-K-DEEP-08: EQA Program dashboard cards', async ({ page }) => {
    test.skip(true, 'Removed from the Admin menu in 3.2.3 (the admin dashboard no longer links it and the route renders an empty page). Probe 2026-09-29.');
    await page.goto(`${BASE}/MasterListsPage/eqaProgram`);
    await page.waitForSelector('text=EQA');
    // KPI cards present
    const cards = page.locator('[class*="card" i], [class*="tile" i]');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });
});
