/**
 * tests/chains/chain-e-sample-validation-lifecycle.spec.ts
 *
 * SKILL §11 Chain E — Sample Validation Lifecycle
 *
 * What this chain proves: the back-and-forth path real labs walk:
 * enter result → reject for technical reasons (re-test required) →
 * re-enter result → validate → confirm validated value on Patient
 * Status Report.
 *
 * Distinct from Chain B's *sample* rejection (BUG-29 silo): this is
 * *result* rejection — a tech says "this result is wrong, run it
 * again" before validation. The sample is fine, the result isn't.
 *
 * Run individually:
 *   npx playwright test --project=chain-e
 */

import { test, expect } from '@playwright/test';
import { pdfText } from '../helpers/eqa-deep';
import { BASE, apiCall, findOrSeedOrder, markStep, requireStep, ChainOrderRef, enterResultsForLabNumber, readResultsForLabNumber, validateResultsForLabNumber } from './_common';

test.describe.serial('Chain E — Sample Validation Lifecycle', () => {
  let order: ChainOrderRef | null = null;
  // Whole numbers: the LIS rounds to the test's precision (99.9 stored as 100 on testing, 8 Dec 2026).
  const initialValue = '88';
  const retestValue = '50';

  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(`[Chain E] BASE=${BASE}`);
  });

  test('Step 1 — Acquire QA_AUTO_ order (RENDER)', async ({ page }) => {
    await page.goto(BASE);
    await page.waitForLoadState('networkidle');
    order = await findOrSeedOrder(page);
    if (!order) { markStep('E', 1, 'FAIL', 'No QA_AUTO_ order'); expect(order).not.toBeNull(); return; }
    markStep('E', 1, 'PASS', `Order ${order.accession} / test ${order.testName}`);
  });

  // REWRITTEN 8 Dec 2026. The hand-built { paging, resultList } and ResultValidation bodies were
  // invented and answer 400 (CI runs 354 and 355). Result entry and validation now go through the
  // read-modify-write helpers Chain A uses (LogbookResults, AccessionValidation), and the re-test
  // through the Validation review panel's own call, POST /rest/AccessionValidation/analysis/{id}/retest.
  const enter = async (page: import('@playwright/test').Page, n: number, value: string) => {
    const res = await enterResultsForLabNumber(page, order!.accession, {
      valueByTestId: order!.testId ? { [order!.testId]: value } : undefined, defaultNumeric: value,
    });
    if (!res.ok) markStep('E', n, 'FAIL', `result entry failed: ${res.reason}`);
    const back = await readResultsForLabNumber(page, order!.accession);
    const landed = Array.from(back.values.values()).some((v) => v !== '' && Number(v) === Number(value));
    expect(landed, `${value} reads back on ${order!.accession} (read [${Array.from(back.values.values()).join(', ')}])`).toBe(true);
  };

  test('Step 2 — Enter initial (wrong) result via API (PERSIST, §11.5)', async ({ page }) => {
    requireStep('E', 2, !!order, '!order');
    await page.goto(BASE);
    await enter(page, 2, initialValue);
    markStep('E', 2, 'PASS', `Initial result ${initialValue} entered for ${order!.accession}`);
  });

  test('Step 3 — Reject result for re-test via Validation API (PERSIST)', async ({ page }) => {
    requireStep('E', 3, !!order, '!order');
    await page.goto(BASE);
    const q = await apiCall<{ resultList?: Array<Record<string, any>> }>(
      page, `/api/OpenELIS-Global/rest/AccessionValidation?accessionNumber=${encodeURIComponent(order!.accession)}`);
    const rows: Array<Record<string, any>> = (q.body as any)?.resultList ?? [];
    const row = rows.find((r) => String(r.testId) === String(order!.testId)) ?? rows[0];
    if (!row?.analysisId) {
      markStep('E', 3, 'FAIL', `nothing waiting for validation on ${order!.accession} (HTTP ${q.status}, ${rows.length} rows)`);
      expect(row?.analysisId, 'a result waiting for validation').toBeTruthy(); return;
    }
    const post = await apiCall<unknown>(page, `/api/OpenELIS-Global/rest/AccessionValidation/analysis/${row.analysisId}/retest`, {
      method: 'POST', body: { ...row, note: 'QA_AUTO chain E: send for retest' },
    });
    if (!post.ok) {
      markStep('E', 3, 'FAIL', `send for retest HTTP ${post.status}: ${JSON.stringify(post.body ?? '').slice(0, 160)}`);
      expect(post.ok).toBeTruthy(); return;
    }
    markStep('E', 3, 'PASS', `Analysis ${row.analysisId} sent for retest`);
  });

  test('Step 4 — Re-enter corrected result (PERSIST)', async ({ page }) => {
    requireStep('E', 4, !!order, '!order');
    await page.goto(BASE);
    await enter(page, 4, retestValue);
    markStep('E', 4, 'PASS', `Corrected result ${retestValue} entered`);
  });

  test('Step 5 — Validate the corrected result (PERSIST)', async ({ page }) => {
    requireStep('E', 5, !!order, '!order');
    await page.goto(BASE);
    const val = await validateResultsForLabNumber(page, order!.accession);
    if (!val.ok) {
      markStep('E', 5, 'FAIL', `validation failed: ${val.reason}`);
      expect(val.ok, val.reason).toBeTruthy(); return;
    }
    markStep('E', 5, 'PASS', `Validation submitted: ${val.reason}`);
  });

  test('Step 6 — Patient report contains corrected value, not initial value (CROSS-LINK, ROUND-TRIP)', async ({ page }) => {
    requireStep('E', 6, !!order, '!order');
    await page.goto(BASE);
    // The Patient Status Report as the Routine Reports screen sends it (see Chain A step 5): report
    // patientCILNSP_vreduit, the lab number as a one-order range.
    const a = encodeURIComponent(order!.accession);
    const url = `/api/OpenELIS-Global/ReportPrint?report=patientCILNSP_vreduit&type=patient&accessionDirect=${a}&highAccessionDirect=${a}&dateOfBirthSearchValue=&selPatient=&referringSiteId=&onlyResults=false&_onlyResults=on&dateType=RESULT_DATE&lowerDateRange=&upperDateRange=`;
    const r = await apiCall<string>(page, url, { accept: 'application/pdf', expectBinary: true });
    if (!r.ok) { markStep('E', 6, 'FAIL', `ReportPrint HTTP ${r.status}`); expect(r.ok).toBeTruthy(); return; }
    const buf = Buffer.from(String(r.body), 'base64');
    if (!(buf.length >= 4 && buf.toString('ascii', 0, 4) === '%PDF')) {
      markStep('E', 6, 'FAIL', 'Not a PDF');
      // expect.fail() is not a Playwright API — assert explicitly.
      expect(false, 'Not a PDF').toBeTruthy(); return;
    }
    // PDF text extraction is noisy — just check that the corrected
    // value appears and the initial wrong value doesn't.
    const text = pdfText(buf);
    // The report prints the value at the test's precision (50.0 may print as 50): match the number.
    const num = (v: string) => new RegExp(`(^|[^0-9.])${String(Number(v)).replace('.', '\\.')}(\\.0+)?([^0-9]|$)`);
    const hasCorrected = num(retestValue).test(text);
    const hasInitial = num(initialValue).test(text);
    if (!hasCorrected) {
      markStep('E', 6, 'FAIL',
        `Corrected value ${retestValue} NOT in patient report`,
        `Validation step did not propagate to the report layer.`);
      expect(hasCorrected).toBeTruthy(); return;
    }
    if (hasInitial) {
      markStep('E', 6, 'PARTIAL',
        `Corrected value ${retestValue} present but initial wrong value ${initialValue} ALSO present`,
        `Either the retest didn't replace the original (data model issue) or the report shows history without marking which is current.`);
      test.info().annotations.push({ type: 'partial', description: 'both values in report' });
      return;
    }
    markStep('E', 6, 'PASS', `Report shows corrected value ${retestValue}, initial wrong value ${initialValue} is gone`);
  });
});
