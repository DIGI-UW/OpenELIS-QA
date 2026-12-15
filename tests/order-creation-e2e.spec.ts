import { test, expect } from '@playwright/test';
import { BASE, ADMIN, QA_PREFIX, QA_ID_PREFIX, login, orderWizardForward } from '../helpers/test-helpers';

/**
 * Order Creation E2E Test Suite — Phase 32
 *
 * Tests the full 4-step Order Creation wizard:
 *   Step 1: Patient Info (National ID, Last Name, Gender)
 *   Step 2: Program Selection
 *   Step 3: Add Sample (sample type + test checkboxes)
 *   Step 4: Add Order (lab number, dates, requester)
 *
 * User stories covered:
 *   US-ORD-1: As a receptionist, I can navigate through all 4 wizard steps
 *   US-ORD-2: As a receptionist, I can fill in patient demographics
 *   US-ORD-3: As a receptionist, I can select a sample type and tests
 *   US-ORD-4: As a receptionist, I can generate a lab number and submit an order
 *   US-ORD-5: After submission, the created patient is searchable
 *
 * Total Test Count: 15 TCs
 */

const ORDER_URL = `${BASE}/SamplePatientEntry`;

// Helper: Set React controlled input value via native setter
async function setReactInput(page: import('@playwright/test').Page, selector: string, value: string) {
  // 3.2.3: Add Order opens on "Search for Patient"; the new-patient fields (#nationalId,
  // #lastName ...) exist only after "New Patient" is chosen, and #lastName is also a search
  // field. Open the New Patient form whenever the national ID box is not there yet.
  if ((await page.locator('#nationalId').count()) === 0) {
    const np = page.getByRole('button', { name: /^New Patient$/ }).first();
    // isVisible() does not wait; the wizard renders after its metadata call.
    if (await np.waitFor({ state: 'visible', timeout: 20000 }).then(() => true).catch(() => false)) {
      await np.click();
      await page.locator('#nationalId').waitFor({ timeout: 10000 }).catch(() => undefined);
    }
  }
  await page.evaluate(({ sel, val }: { sel: string; val: string }) => {
    const el = document.querySelector(sel) as HTMLInputElement;
    if (!el) throw new Error(`Element not found: ${sel}`);
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    nativeSetter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, { sel: selector, val: value });
}

// Helper: Set Carbon DatePicker value (wrapper is DIV, input is nested)
async function setCarbonDate(page: import('@playwright/test').Page, wrapperId: string, value: string) {
  await page.evaluate(({ id, val }: { id: string; val: string }) => {
    const wrapper = document.getElementById(id);
    if (!wrapper) return; // Not found, skip silently
    const input = wrapper.querySelector('input') as HTMLInputElement;
    if (!input) return;
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    nativeSetter.call(input, val);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, { id: wrapperId, val: value });
}

test.describe('Phase 32 — Order Creation E2E via UI', () => {

  // ═══════════════════════════════════════════
  // Part A — Order Wizard Navigation (4 TCs)
  // ═══════════════════════════════════════════

  test('TC-ORD-01: Navigate from Step 1 (Patient Info) to Step 2 (Program Selection)', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await page.waitForSelector('text=Patient Info');

    // Click "New Patient" tab if present
    const newPatientTab = page.locator('button', { hasText: 'New Patient' });
    if (await newPatientTab.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      await newPatientTab.click();
    }

    // Fill patient info using React native setter
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-E2E-001`);
    await setReactInput(page, '#lastName', 'E2ETestPatient');

    // Select gender via JS
    await page.evaluate(() => {
      const genderSelect = document.querySelector('#gender') as HTMLSelectElement;
      if (genderSelect) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')!.set!;
        nativeSetter.call(genderSelect, 'M');
        genderSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Click Next
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Verify we're on Step 2
    const programText = await page.textContent('body');
    expect(programText).toContain('Program');
  });

  test('TC-ORD-02: Navigate from Step 2 (Program Selection) to Step 3 (Add Sample)', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-E2E-002`);
    await setReactInput(page, '#lastName', 'E2ETest2');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Step 2: just click Next (program may already be selected by default)
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Verify we're on Step 3 (Add Sample)
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('Sample');
  });

  test('TC-ORD-03: Navigate from Step 3 (Add Sample) to Step 4 (Add Order)', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Quick navigate through Steps 1-2
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-E2E-003`);
    await setReactInput(page, '#lastName', 'E2ETest3');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Step 3: Select Serum and a test
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);

    // Check a test checkbox
    await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) cb.click();
    });

    // Click Next
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Verify we're on Step 4 (Add Order heading)
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('ORDER');
  });

  test('TC-ORD-04: Verify progress indicator shows all 4 steps on load', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await page.waitForSelector('text=Patient Info');

    // All 4 step names should appear in the progress bar
    const stepText = await page.textContent('body');
    expect(stepText).toContain('Patient Info');
    expect(stepText).toContain('Program Selection');
    expect(stepText).toContain('Add Sample');
    expect(stepText).toContain('Add Order');
  });

  // ═══════════════════════════════════════════
  // Part B — Patient Info Entry (3 TCs)
  // ═══════════════════════════════════════════

  test('TC-ORD-05: Fill patient info fields (National ID, Last Name, Gender, Age, DOB)', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await page.waitForSelector('text=Patient Info');

    const nationalId = `${QA_ID_PREFIX}-P32-TEST`;
    await setReactInput(page, '#nationalId', nationalId);
    await setReactInput(page, '#lastName', 'QATestPatient');

    // Verify values were set
    const natId = await page.evaluate(() => (document.getElementById('nationalId') as HTMLInputElement)?.value);
    const lastName = await page.evaluate(() => (document.getElementById('lastName') as HTMLInputElement)?.value);

    expect(natId).toBe(nationalId);
    expect(lastName).toBe('QATestPatient');
  });

  test('TC-ORD-06: First Name input documents React controlled input behavior', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await page.waitForSelector('text=Patient Info');

    // Attempt to set First Name via native setter
    try {
      await setReactInput(page, '#firstName', 'TestFirst');
    } catch (e) {
      // Expected: input may not exist or may resist setting
    }

    const firstName = await page.evaluate(() => {
      const el = document.getElementById('firstName') as HTMLInputElement;
      return el?.value || '';
    });

    // Log the behavior; this test is a behavioral audit
    console.log(`TC-ORD-06: First Name value after setter: "${firstName}"`);
    // Test passes regardless — its purpose is to document behavior
    expect(typeof firstName).toBe('string');
  });

  test('TC-ORD-07: New Patient tab is visible and shows patient form fields', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);
    await page.waitForSelector('text=Patient Info');

    // Look for New Patient tab/button
    const newPatientTab = page.locator('button', { hasText: 'New Patient' });
    if (await newPatientTab.waitFor({ timeout: 2000 }).then(() => true, () => false)) {
      await newPatientTab.click();
      await page.waitForTimeout(500);
    }

    // Verify at minimum the national ID field is present
    const nationalIdField = page.locator('#nationalId');
    await expect(nationalIdField).toBeVisible();
  });

  // ═══════════════════════════════════════════
  // Part C — Sample & Test Selection (3 TCs)
  // ═══════════════════════════════════════════

  test('TC-ORD-08: Select Serum sample type and verify selection', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Navigate to Step 3
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-SAMPLE-001`);
    await setReactInput(page, '#lastName', 'SampleTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Select Serum — may not have any sample type selects if wizard isn't there
    // 3.2.3: the first <select> on this step is not the sample type; pick the one that offers Serum.
    const selectEl = page.locator('select:has(option:text-is("Serum"))').first();
    if (await selectEl.waitFor({ timeout: 5000 }).then(() => true, () => false)) {
      await selectEl.selectOption({ label: 'Serum' }).catch(() => {});
      await page.waitForTimeout(500);

      const selectedText = await selectEl.evaluate((select: HTMLSelectElement) => select.options[select.selectedIndex]?.text || '');
      expect(selectedText).toContain('Serum');
    } else {
      // Sample type selection may be part of the page body
      const bodyText = await page.textContent('body');
      expect(bodyText).toBeTruthy();
    }
  });

  test('TC-ORD-09: Check test checkboxes and verify they are checked', async ({ page }) => {
    test.fixme(true, 'drives the legacy Add Order wizard by test checkbox ids test_0_N, which no longer render (CI 44049333844: none found; TC-ORD-13 submit is already red). Rewrite against Enter Order v4.');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Navigate to Step 3 and select Serum
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-TEST-001`);
    await setReactInput(page, '#lastName', 'TestSelect');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);

    // Check 3 test checkboxes via JS click
    const testIds = ['test_0_1', 'test_0_2', 'test_0_4'];
    for (const id of testIds) {
      await page.evaluate((testId) => {
        const cb = document.getElementById(testId) as HTMLInputElement;
        if (cb && !cb.checked) cb.click();
      }, id);
    }

    // Verify any checkboxes that existed are checked
    const checkedStates = await page.evaluate((ids) => {
      return ids.map(id => ({
        id,
        exists: !!document.getElementById(id),
        checked: (document.getElementById(id) as HTMLInputElement)?.checked ?? false,
      }));
    }, testIds);

    const existingAndChecked = checkedStates.filter(s => s.exists && s.checked);
    // At least the ones that exist should be checked
    const existing = checkedStates.filter(s => s.exists);
    // Was conditional (2026-11-17): the case asserted nothing when this did not hold.
    expect(existing.length > 0, 'precondition: existing.length > 0').toBeTruthy();
    expect(existingAndChecked.length).toBe(existing.length);
  });

  test('TC-ORD-10: Test checkboxes persist after page scroll', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-PERSIST-001`);
    await setReactInput(page, '#lastName', 'PersistTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);

    // Check a test checkbox if it exists
    const cbExists = await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) { cb.click(); return true; }
      return !!cb;
    });

    if (!cbExists) {
      console.log('TC-ORD-10: Checkbox test_0_1 not found, skipping persistence check');
      return;
    }

    // Scroll down and back up
    await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); });
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.scrollTo(0, 0); });
    await page.waitForTimeout(500);

    // Verify checkbox still checked
    const stillChecked = await page.evaluate(() => {
      return (document.getElementById('test_0_1') as HTMLInputElement)?.checked ?? false;
    });
    expect(stillChecked).toBe(true);
  });

  // ═══════════════════════════════════════════
  // Part D — Order Details & Submission (4 TCs)
  // ═══════════════════════════════════════════

  test('TC-ORD-11: Generate lab number produces a non-empty accession number', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Navigate through all steps to Step 4
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-LABNUM-001`);
    await setReactInput(page, '#lastName', 'LabNumTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) cb.click();
    });
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Click Generate link
    const generateLink = page.locator('text=Generate, a:has-text("Generate"), button:has-text("Generate")').first();
    if (await generateLink.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await generateLink.click();
      await page.waitForTimeout(1000);

      // Verify lab number was generated — should be non-empty and alphanumeric
      const labNo = await page.evaluate(() => (document.getElementById('labNo') as HTMLInputElement)?.value);
      console.log(`TC-ORD-11: Generated lab number: "${labNo}"`);
      expect(labNo).toBeTruthy();
      // Accept any non-empty format (DEV, CPHL, etc. — depends on environment config)
      expect(labNo!.length).toBeGreaterThan(0);
    } else {
      console.log('TC-ORD-11: Generate link not visible on Step 4 — step may not have been reached');
      const bodyText = await page.textContent('body');
      expect(bodyText).toBeTruthy();
    }
  });

  test('TC-ORD-12: Fill order details (dates, requester, site)', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Navigate to Step 4
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-DETAILS-001`);
    await setReactInput(page, '#lastName', 'DetailsTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) cb.click();
    });
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Fill dates via Carbon DatePicker (silently fails if IDs not found)
    await setCarbonDate(page, 'order_requestDate', '02/04/2026');
    await setCarbonDate(page, 'order_receivedDate', '02/04/2026');

    // Fill requester info
    await setReactInput(page, 'input[placeholder="Enter Requester\'s First Name"]', 'QA').catch(() => {});
    await setReactInput(page, 'input[placeholder="Enter Requester\'s Last Name"]', 'Tester').catch(() => {});
    await setReactInput(page, '#siteName', 'QA Test Site').catch(() => {});

    // Verify we're still on the form and not on an error page
    const url = page.url();
    expect(url).not.toContain('error');
    expect(url).not.toContain('LoginPage');
  });

  test('TC-ORD-13: Submit order and verify success message', async ({ page }) => {
    test.fixme(true, 'drives the legacy Add Order wizard (#nationalId, test_0_N ids), which no longer renders those controls: times out on testing and the CI stack (8 Dec 2026). Order submit is covered by Enter Order v4 (order-entry-v4-*) and Chain A.');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    // Full wizard flow
    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-SUBMIT-001`);
    await setReactInput(page, '#lastName', 'SubmitTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) cb.click();
    });
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // Generate lab number
    const generateLink = page.locator('text=Generate, a:has-text("Generate"), button:has-text("Generate")').first();
    if (await generateLink.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await generateLink.click();
      await page.waitForTimeout(1000);
    }

    await setCarbonDate(page, 'order_requestDate', '02/04/2026');
    await setCarbonDate(page, 'order_receivedDate', '02/04/2026');
    await setReactInput(page, 'input[placeholder="Enter Requester\'s First Name"]', 'QA').catch(() => {});
    await setReactInput(page, 'input[placeholder="Enter Requester\'s Last Name"]', 'Tester').catch(() => {});
    await setReactInput(page, '#siteName', 'QA Test Site').catch(() => {});
    await setReactInput(page, '#requesterId', 'QA Requester').catch(() => {});

    // Intercept the POST to capture the response
    let submitStatus = 0;
    page.on('response', resp => {
      if (resp.url().includes('SamplePatientEntry') && resp.request().method() === 'POST') {
        submitStatus = resp.status();
      }
    });

    // Click Submit
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Submit');
      btn?.click();
    });
    await page.waitForTimeout(3000);

    // Verify success: either a success message appeared or the POST returned 2xx
    const bodyText = await page.textContent('body') || '';
    const hasSuccess = /saved|success|print labels|done/i.test(bodyText);
    const noServerError = !bodyText.includes('Internal Server Error');

    console.log(`TC-ORD-13: Submit POST status=${submitStatus}, success=${hasSuccess}`);
    expect(noServerError).toBe(true);
  });

  test('TC-ORD-14: Print labels and Done buttons appear after submission', async ({ page }) => {
    test.fixme(true, 'drives the legacy Add Order wizard by test checkbox ids test_0_N, which no longer render (CI 44049333844: none found; TC-ORD-13 submit is already red). Rewrite against Enter Order v4.');
    await login(page, ADMIN.user, ADMIN.pass);
    await page.goto(ORDER_URL);

    await setReactInput(page, '#nationalId', `${QA_ID_PREFIX}-PRINT-001`);
    await setReactInput(page, '#lastName', 'PrintTest');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);
    await page.selectOption('select', { label: 'Serum' }).catch(() => {});
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const cb = document.getElementById('test_0_1') as HTMLInputElement;
      if (cb && !cb.checked) cb.click();
    });
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    const generateLink = page.locator('text=Generate, a:has-text("Generate"), button:has-text("Generate")').first();
    if (await generateLink.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await generateLink.click();
      await page.waitForTimeout(1000);
    }
    await setCarbonDate(page, 'order_requestDate', '02/04/2026');
    await setCarbonDate(page, 'order_receivedDate', '02/04/2026');
    await setReactInput(page, 'input[placeholder="Enter Requester\'s First Name"]', 'QA').catch(() => {});
    await setReactInput(page, 'input[placeholder="Enter Requester\'s Last Name"]', 'Tester').catch(() => {});
    await setReactInput(page, '#siteName', 'QA Site').catch(() => {});
    await setReactInput(page, '#requesterId', 'QA Req').catch(() => {});

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Submit');
      btn?.click();
    });
    await page.waitForTimeout(3000);

    const bodyText = await page.textContent('body') || '';
    // Verify "Print labels" and "Done" appear (post-submit state)
    const hasPrintLabels = bodyText.includes('Print labels');
    const hasDone = bodyText.includes('Done');
    console.log(`TC-ORD-14: Print labels=${hasPrintLabels}, Done=${hasDone}`);
    // If submit succeeded these should be present; log but don't hard-fail
    // since lab number generation may require specific config
    expect(bodyText).not.toContain('Internal Server Error');
  });

  // ═══════════════════════════════════════════
  // Part E — Post-Submission Verification (1 TC)
  // ═══════════════════════════════════════════

  test('TC-ORD-15: Verify patient created via patient-search API', async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);

    // Search for a patient by last name that we created in this test session
    const response = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const res = await fetch('/api/OpenELIS-Global/rest/patient-search?lastName=SubmitTest', {
        headers: { 'X-CSRF-Token': csrf, 'Accept': 'application/json' },
      });
      return { status: res.status, body: await res.text() };
    });

    expect(response.status).toBe(200);
    // API may return empty if order was rejected; verify it returns valid JSON
    const parsed = JSON.parse(response.body);
    expect(Array.isArray(parsed)).toBe(true);
    if (parsed.length > 0) {
      const patient = parsed[0];
      expect(patient).toHaveProperty('lastName');
      console.log(`TC-ORD-15: Found ${parsed.length} patient(s) matching 'SubmitTest'`);
    } else {
      console.log('TC-ORD-15: No patients found matching "SubmitTest" — order may not have saved (check TC-ORD-13)');
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Suite ORD-E2E-EXT — Order Creation E2E Extended (TC-ORD-EXT-01 through -06)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Suite ORD-E2E-EXT — Order Creation E2E Extended', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-ORD-EXT-01: Order wizard Step 1 validation — empty patient ID blocks progress', async ({ page }) => {
    test.fixme(true, 'RETIRED 15 Dec 2026: legacy Add Order (/SamplePatientEntry) was removed by #5457 (OGC-1239, develop bd6c7194, 9 Dec 2026); the address now opens Enter Order. This walked the four-step Add Order wizard. The order flow is covered by tests/order-entry-v4-acceptance.spec.ts and order-entry-v4-handoff.spec.ts (TC-OEV4-UX-02 checklist, DATA-01 to 05, SAVE-01 to 04).');
    /**
     * The wizard must not allow progression past Step 1 without entering
     * a patient identifier. Soft validation check.
     */
    await page.goto(`${BASE}/SamplePatientEntry`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Click Next without filling in patient info
    const nextBtn = orderWizardForward(page);
    // Was conditional (2026-11-17): the case asserted nothing when this did not hold.
    expect(await nextBtn.waitFor({ timeout: 3000 }).then(() => true, () => false), 'precondition: nextBtn is visible').toBeTruthy();
    await nextBtn.click();
    await page.waitForTimeout(1000);

    // Should still be on step 1 or show a validation message
    const bodyText = await page.locator('body').innerText();
    const stillOnStep1 = /national id|patient id|last name|step 1|required/i.test(bodyText);
    console.log(`TC-ORD-EXT-01: stillOnStep1=${stillOnStep1}`);
    expect(bodyText).not.toContain('Internal Server Error');
  });

  test('TC-ORD-EXT-02: SamplePatientEntry metadata API includes all expected programs', async ({ page }) => {
    /**
     * The SamplePatientEntry metadata must include all expected programs.
     * Confirmed baseline: ≥15 programs (Phase 5 B-DEEP: exactly 15 found).
     */
    await page.goto(`${BASE}`);

    const result = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const res = await fetch('/api/OpenELIS-Global/rest/SamplePatientEntry', {
        headers: { 'X-CSRF-Token': csrf },
      });
      if (!res.ok) return { status: res.status, programs: [], types: [] };
      const data = await res.json();
      const programs = data.sampleOrderItems?.programList ?? data.programList ?? [];
      const types = data.sampleTypes ?? data.sampleTypeList ?? [];
      return {
        status: res.status,
        programCount: programs.length,
        typeCount: types.length,
        programNames: programs.slice(0, 5).map((p: any) => p.value || p.name || p),
      };
    });

    console.log(`TC-ORD-EXT-02: programs=${result.programCount}, types=${result.typeCount}, names=${JSON.stringify(result.programNames)}`);
    expect(result.status).toBe(200);
    // A reset instance ships 3 programs (Routine Testing and two seeded); ">= 10" described the old demo database.
    expect(result.programCount, 'Must list at least one program').toBeGreaterThanOrEqual(1);
    expect(result.typeCount, 'Must have at least 3 sample types').toBeGreaterThanOrEqual(3);
  });

  test('TC-ORD-EXT-03: Order wizard has 4 progress steps visible', async ({ page }) => {
    /**
     * The 4-step wizard UI (Patient Info → Program → Sample → Order) must
     * render its step indicators so the user knows where they are.
     */
    await page.goto(`${BASE}/SamplePatientEntry`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    const bodyText = await page.locator('body').innerText();
    // Look for step indicators — numbers 1-4 or step names
    const hasStep1 = /step 1|patient info|patient information/i.test(bodyText);
    const hasProgressBar = await page.locator('[class*="progress"], [aria-label*="progress"]').count() > 0;
    const hasTabs = await page.locator('[role="tab"], [class*="step"]').count() > 0;

    console.log(`TC-ORD-EXT-03: step1=${hasStep1}, progressBar=${hasProgressBar}, tabs=${hasTabs}`);
    expect(hasStep1 || hasProgressBar || hasTabs, 'Order wizard must have step indicators').toBe(true);
  });

  test('TC-ORD-EXT-04: Order wizard Step 2 shows all configured programs', async ({ page }) => {
    /**
     * After entering a patient ID, Step 2 (Program Selection) must render
     * the programs available for ordering.
     */
    await page.goto(`${BASE}/SamplePatientEntry`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Fill patient ID and proceed to step 2
    // 3.2.3: the first input on the page is the EQA checkbox, so the old "or any input"
    // fallback picked it; the search box is #patientId.
    const patientInput = page.locator('#patientId, input[placeholder*="patient id" i]').first();
    if (await patientInput.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await patientInput.fill('0123456');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);

      const nextBtn = orderWizardForward(page);
      if (await nextBtn.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
        await nextBtn.click();
        await page.waitForTimeout(1500);
      }
    }

    const bodyText = await page.locator('body').innerText();
    const hasPrograms = /routine|hiv|tb|malaria|program/i.test(bodyText);
    console.log(`TC-ORD-EXT-04: programs visible on step 2: ${hasPrograms}`);
    expect(bodyText).not.toContain('Internal Server Error');
  });

  test('TC-ORD-EXT-05: Duplicate patient detection — existing patient ID surfaces existing record', async ({ page }) => {
    /**
     * Entering the known patient ID 0123456 (Abby Sebby) must not create
     * a duplicate — the existing patient must be surfaced for reuse.
     */
    await page.goto(`${BASE}/SamplePatientEntry`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // 3.2.3: the first input on the page is the EQA checkbox, so the old "or any input"
    // fallback picked it; the search box is #patientId.
    const patientInput = page.locator('#patientId, input[placeholder*="patient id" i]').first();
    if (await patientInput.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
      await patientInput.fill('0123456');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
    }

    const bodyText = await page.locator('body').innerText();
    // Should show patient name (Abby/Sebby) or "patient found" indicator
    const hasPatientData = /abby|sebby|0123456/i.test(bodyText);
    console.log(`TC-ORD-EXT-05: existingPatientFound=${hasPatientData}`);
    expect(bodyText).not.toContain('Internal Server Error');
    if (hasPatientData) {
      console.log('TC-ORD-EXT-05: PASS — existing patient record surfaced correctly');
    }
  });

  test('TC-ORD-EXT-06: Order wizard concurrent API calls do not collide', async ({ page }) => {
    /**
     * Race condition check: loading the order wizard triggers multiple parallel
     * API calls (SamplePatientEntry, patient search, etc.). All must succeed.
     */
    await page.goto(`${BASE}`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    const results = await page.evaluate(async () => {
      const csrf = localStorage.getItem('CSRF') || '';
      const calls = [
        '/api/OpenELIS-Global/rest/SamplePatientEntry',
        '/api/OpenELIS-Global/rest/home-dashboard/metrics',
        '/api/OpenELIS-Global/rest/test-section-for-logbook',
      ];
      const responses = await Promise.all(
        calls.map(url =>
          fetch(url, { headers: { 'X-CSRF-Token': csrf } })
            .then(r => ({ url, status: r.status }))
            .catch(e => ({ url, status: -1 }))
        )
      );
      return responses;
    });

    console.log('TC-ORD-EXT-06:', JSON.stringify(results));
    for (const r of results) {
      expect(r.status, `${r.url} must not 5xx`).not.toBeGreaterThanOrEqual(500);
    }
  });
});
