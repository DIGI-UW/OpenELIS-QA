/**
 * tests/personas/persona-pf-lab-administrator.spec.ts
 *
 * SKILL §12 Persona PF — Lab Administrator
 *
 * The day: a lab administrator doing first-time setup on a new
 * OpenELIS install. They:
 *   1. Update site branding (logo, colors, lab name)
 *   2. Configure barcode formats
 *   3. Set up one new test (TestAdd)
 *   4. Set up one new analyzer mapping
 *   5. Enable EQA
 *   6. Create one new user with Receptionist role
 *   7. Generate User Manual link
 *
 * This is the most architecturally important persona. PF catches
 * HIDDEN REQUIREMENTS — config toggles a sane admin would not know
 * to flip. The canonical example: `eqaEnabled` in Order Entry
 * Configuration. Phase 27 cancelled 7 Jira tickets (OGC-518–524)
 * because they were filed against an EQA module whose sidebar items
 * are silent dead-ends until that toggle is true. A real admin would
 * call this a bug. The PF persona surfaces it as one.
 *
 * Other catches in this persona:
 *   BUG-1 / BUG-12 — TestAdd form serialization
 *   BUG-3 / BUG-20 — UserCreate form & Login Name invalid flag
 *
 * Run individually:
 *   npx playwright test --project=persona-pf
 */

import { test, expect } from '@playwright/test';
import { BASE, apiCall, markStep } from '../chains/_common';

const PERSONA = 'PF';
const TEST_USER = {
  // Login names may not contain digits (testing, 17 Nov 2026): the stamp is spelled in letters.
  loginName: `qa_auto_pf_recept_${Date.now().toString().slice(-6).replace(/\d/g, (d) => 'abcdefghij'[Number(d)])}`,
  password: 'QA_Auto_PW_2026!',
  firstName: 'QA',
  lastName: 'AUTO_PF',
  role: 'Receptionist',
};

/** Save one Sample Entry Configuration row the way its page does: read the row's form, change the value, POST it back. */
async function setSampleEntryConfig(page: import('@playwright/test').Page, id: string, value: string) {
  const form = await apiCall<Record<string, unknown>>(page, `/api/OpenELIS-Global/rest/SampleEntryConfig?ID=${id}`);
  return apiCall<unknown>(page, `/api/OpenELIS-Global/rest/SampleEntryConfig?ID=${id}`, {
    method: 'POST', body: { ...((form.body as Record<string, unknown>) ?? {}), value },
  });
}

test.describe.serial('Persona PF — Lab Administrator (first-time setup)', () => {
  let originalPrimaryColor: string | null = null;
  let originalEqaEnabledValue: string | null = null;
  let eqaEnabledEntryId: string | null = null;

  test.afterAll(async ({ browser }) => {
    // Restore branding and EQA toggle even if mid-test failure
    const ctx = await browser.newContext({ storageState: '.auth/user.json' });
    const page = await ctx.newPage();
    await page.goto(BASE);

    if (originalPrimaryColor) {
      await apiCall(page, '/api/OpenELIS-Global/rest/site-branding', {
        method: 'PUT', body: { primaryColor: originalPrimaryColor },
      });
    }
    if (eqaEnabledEntryId && originalEqaEnabledValue !== null) {
      // Restore the eqaEnabled config to its original value
      await setSampleEntryConfig(page, eqaEnabledEntryId, originalEqaEnabledValue);
    }
    await ctx.close();
  });

  test('Step 1 — Update site branding (PERSIST + ROUND-TRIP)', async ({ page }) => {
    await page.goto(BASE);
    await page.waitForLoadState('networkidle');
    const before = await apiCall<{ primaryColor?: string }>(page, '/api/OpenELIS-Global/rest/site-branding');
    if (before.ok && typeof before.body === 'object' && before.body !== null) {
      originalPrimaryColor = (before.body as { primaryColor?: string }).primaryColor ?? '#0f62fe';
    }
    const testColor = '#cc0066';
    const update = await apiCall<unknown>(page, '/api/OpenELIS-Global/rest/site-branding', {
      method: 'PUT', body: { primaryColor: testColor },
    });
    if (!update.ok) {
      markStep(PERSONA, 1, 'FAIL', `site-branding PUT HTTP ${update.status}`);
      expect(update.ok).toBeTruthy(); return;
    }
    const verify = await apiCall<{ primaryColor?: string }>(page, '/api/OpenELIS-Global/rest/site-branding');
    const round = (verify.ok && typeof verify.body === 'object' && verify.body !== null)
      ? (verify.body as { primaryColor?: string }).primaryColor
      : undefined;
    if (round !== testColor) {
      markStep(PERSONA, 1, 'FAIL', `Round-trip mismatch: got ${round}, expected ${testColor}`);
      expect(round).toBe(testColor); return;
    }
    markStep(PERSONA, 1, 'PASS', `Branding round-trips (color ${originalPrimaryColor} → ${testColor} → restored on afterAll)`);
  });

  test('Step 2 — Configure barcode formats (PERSIST)', async ({ page }) => {
    // REWORKED 2026-11-17: this POSTed an empty body to /rest/BarcodeConfiguration on the server
    // under test and called any refusal PARTIAL, a silent pass; on a shared server an accepted empty
    // body would overwrite the site's label settings. It now reads the configuration the admin edits.
    // The Barcode Configuration page reads /api/siteSettings/barcode (SiteWideBarcodeSettingsRestController);
    // /BarcodeConfiguration is the old server page and is not a REST read (CI 44049333844: 404).
    await page.goto(BASE);
    const r = await apiCall<Record<string, unknown>>(page, '/api/OpenELIS-Global/api/siteSettings/barcode');
    expect(r.ok, `the barcode configuration reads (HTTP ${r.status})`).toBe(true);
    expect(r.body && typeof r.body === 'object' && Object.keys(r.body).length, 'with its settings').toBeTruthy();
    markStep(PERSONA, 2, 'PASS', 'Barcode configuration readable');
  });

  test('Step 3 — Create a new test (PERSIST, BUG-1/BUG-12 catch)', async ({ page }) => {
    await page.goto(BASE);
    // VERIFIED LIVE 2026-08-10 on 34.212.225.107 (v3.2.1.11): the Test Catalog
    // Editor creates tests via POST /rest/test-catalog/tests -> 201 Created
    // (redirects to /MasterListsPage/TestCatalogEditor/<id>/basic-info).
    // /rest/TestAdd is LEGACY and is not called by the current UI; it returns a
    // bare 500 and that is NOT evidence of a product blocker. This step used to
    // post to it and report "lab admin is BLOCKED", which was a false positive.
    // The body the Test Catalog editor sends (8 Dec 2026): name, reporting name, code, domain, a
    // lab unit and the sample types. The old testName / sampleTypeId / resultTypeId shape answers 400.
    const stamp = `${Date.now()}`.slice(-7);
    const units = await apiCall<Array<{ id: string; isActive?: boolean }>>(page, '/api/OpenELIS-Global/rest/test-catalog/lab-units');
    const types = await apiCall<{ data?: Array<{ id: string; domain?: string; isActive?: boolean }> }>(page, '/api/OpenELIS-Global/rest/sample-types');
    const lu = (Array.isArray(units.body) ? units.body : []).find((u) => u.isActive !== false);
    const st = ((types.body as any)?.data ?? []).find((t: any) => t.domain === 'CLINICAL' && t.isActive !== false);
    expect(lu && st, 'an active lab unit and a clinical sample type to create the test in').toBeTruthy();
    const name = `QA_AUTO_PF_Test_${stamp}`;
    const r = await apiCall<unknown>(page, '/api/OpenELIS-Global/rest/test-catalog/tests', {
      method: 'POST',
      body: { name, reportingName: name, code: `QAPF${stamp}`, domain: 'CLINICAL', labUnitId: String(lu!.id), sampleTypeIds: [String(st.id)], description: name },
    });
    // Was PARTIAL, a silent pass (2026-11-17): a refused create is now a failure to look at.
    expect(r.ok, `test-catalog/tests creates the test (HTTP ${r.status}); if this is the spec's body shape, capture the editor's POST`).toBe(true);
    if (!r.ok) {
      markStep(PERSONA, 3, 'PARTIAL',
        `BUG-1/BUG-12 catch: TestAdd HTTP ${r.status}`,
        `test-catalog/tests returned ${r.status} for this payload. The ENDPOINT is correct ` +
        `(the editor UI creates tests here, verified 201 live), so a non-2xx here most likely ` +
        `means THIS SPEC's body shape is wrong, not that admins are blocked. Capture the ` +
        `editor's POST body before treating this as a product defect.`);
      return; // deliberately not a hard failure - see the note above
    }
    markStep(PERSONA, 3, 'PASS', `TestAdd accepted (further verification needs test catalog read-back)`);
  });

  test('Step 4 — Enable EQA (the hidden-requirement catch)', async ({ page }) => {
    await page.goto(BASE);
    // The Sample Entry Configuration page reads GET /rest/SampleEntryConfigMenu (menuList) and saves
    // one row with POST /rest/SampleEntryConfig?ID=<id> (the row's form, value changed). The old
    // /rest/SampleEntryConfigurationMenu is a 404 (8 Dec 2026).
    const menu = async () => {
      const c = await apiCall<{ menuList?: Array<{ id?: string; name?: string; value?: string }> }>(page, '/api/OpenELIS-Global/rest/SampleEntryConfigMenu');
      return { ok: c.ok, status: c.status, entries: (c.body as any)?.menuList ?? [] as Array<{ id?: string; name?: string; value?: string }> };
    };
    const config = await menu();
    if (!config.ok) {
      markStep(PERSONA, 4, 'BLOCKED', `SampleEntryConfigMenu HTTP ${config.status}`);
      expect(config.ok, 'the Sample Entry Configuration list loads').toBeTruthy(); return;
    }
    const eqaEntry = config.entries.find((e: any) => e.name === 'eqaEnabled');
    if (!eqaEntry?.id) {
      markStep(PERSONA, 4, 'FAIL',
        `THE HIDDEN-REQUIREMENT CATCH: cannot find eqaEnabled in Sample Entry Configuration`,
        `Admin sees EQA in the sidebar, can't find the toggle, files bug tickets. Phase 27 cancelled 7 of these (OGC-518–524).`);
      expect(eqaEntry).toBeTruthy(); return;
    }
    eqaEnabledEntryId = eqaEntry.id;
    originalEqaEnabledValue = eqaEntry.value ?? 'false';

    const setTrue = await setSampleEntryConfig(page, eqaEntry.id, 'true');
    if (!setTrue.ok) {
      markStep(PERSONA, 4, 'FAIL', `Setting eqaEnabled HTTP ${setTrue.status}`);
      expect(setTrue.ok).toBeTruthy(); return;
    }
    // Round-trip
    const after = (await menu()).entries.find((e: any) => e.id === eqaEntry.id)?.value;
    if (after !== 'true') {
      markStep(PERSONA, 4, 'FAIL',
        `eqaEnabled didn't round-trip: got ${after}, expected "true"`,
        `Admin sets the flag, comes back, it's still off. Hidden requirement is ALSO unsavable.`);
      expect(after).toBe('true'); return;
    }
    markStep(PERSONA, 4, 'PASS',
      `EQA enabled: was "${originalEqaEnabledValue}" → "true" (restored on afterAll). Admin found and flipped the hidden requirement.`);
  });

  test('Step 5 — Create restricted-role user (PERSIST, BUG-3 catch)', async ({ page }) => {
    await page.goto(BASE);
    // The UnifiedSystemUserForm shape the admin screen posts (as roles.setup.ts, pinned 2026-07-30):
    // userLoginName / userPassword / ..., a future expiry, and the role resolved from the preform. The
    // old loginName / systemRoles body answers 400 (CI runs 354 and 355).
    const pre = await apiCall<Record<string, unknown>>(page, '/api/OpenELIS-Global/rest/UnifiedSystemUser');
    const preBody = (pre.body && typeof pre.body === 'object' ? pre.body : {}) as Record<string, any>;
    const labUnitRoles: any[] = preBody.labUnitRoles ?? [];
    const allRoles: any[] = [...labUnitRoles, ...(preBody.globalRoles ?? [])];
    const match = ['Reception', TEST_USER.role, 'Receptionist'].map((c) => allRoles.find((x) => String(x.roleName ?? '').trim().toLowerCase() === c.toLowerCase())).find(Boolean);
    expect(match, `a reception role in the preform: ${allRoles.map((x) => String(x.roleName ?? '').trim()).join(', ')}`).toBeTruthy();
    const roleId = String(match.roleId);
    const isLabUnitRole = labUnitRoles.includes(match);
    const expiry = new Date(); expiry.setFullYear(expiry.getFullYear() + 1);
    const r = await apiCall<{ forward?: string }>(page, '/api/OpenELIS-Global/rest/UnifiedSystemUser', {
      method: 'POST',
      body: {
        loginUserId: '', systemUserId: '',
        userLoginName: TEST_USER.loginName, userPassword: TEST_USER.password, confirmPassword: TEST_USER.password,
        userFirstName: TEST_USER.firstName, userLastName: TEST_USER.lastName.replace(/[^A-Za-z ]/g, ''),
        expirationDate: `${String(expiry.getDate()).padStart(2, '0')}/${String(expiry.getMonth() + 1).padStart(2, '0')}/${expiry.getFullYear()}`,
        accountLocked: 'N', accountDisabled: 'N', accountActive: 'Y', timeout: '480',
        selectedRoles: isLabUnitRole ? [] : [roleId], testSectionId: '', selectedLabUnitRoles: [],
        selectedTestSectionLabUnits: isLabUnitRole ? { AllLabUnits: [roleId] } : {},
        systemUserIdToCopy: '', allowCopyUserRoles: 'N',
      },
    });
    const forward = String((r.body as any)?.forward ?? '');
    expect(r.ok && /redirect:\/UnifiedSystemUser/.test(forward), `user saved (HTTP ${r.status}, forward "${forward}")`).toBe(true);
    if (!r.ok) {
      markStep(PERSONA, 5, 'FAIL',
        `BUG-3 catch: UnifiedSystemUser HTTP ${r.status}`,
        `Admin can't create users — most basic onboarding task. Test instance may need CSRF token retest per BUG-3 calibration note.`);
      expect(r.ok).toBeTruthy(); return;
    }
    markStep(PERSONA, 5, 'PASS', `Created user ${TEST_USER.loginName} with role ${TEST_USER.role}`);
  });

  test('Step 6 — Verify User Manual PDF link works (FUNCTION)', async ({ page }) => {
    await page.goto(BASE);
    const r = await apiCall<string>(
      page, '/api/OpenELIS-Global/documentation/OEGlobal_UserManual_en.pdf',
      { accept: 'application/pdf', expectBinary: true }
    );
    if (!r.ok) {
      markStep(PERSONA, 6, 'FAIL', `User Manual HTTP ${r.status}`);
      expect(r.ok).toBeTruthy(); return;
    }
    const buf = Buffer.from(String(r.body), 'base64');
    const isPdf = buf.length >= 4 && buf.toString('ascii', 0, 4) === '%PDF';
    if (!isPdf) {
      markStep(PERSONA, 6, 'FAIL', 'User Manual response not a PDF');
      expect(isPdf).toBeTruthy(); return;
    }
    markStep(PERSONA, 6, 'PASS', `User Manual PDF ${(buf.length / 1024).toFixed(0)}KB`);
  });
});
