/**
 * tests/reports-openpdf.spec.ts
 *
 * Every report reachable from the Reports menu, generated from its own screen and
 * read back page by page, after the reports moved from JasperReports to OpenPDF
 * (OpenELIS-Global-2 #4531 to #4552 and the review remediation #4649, merged to
 * develop 2026-10-08). Catalogue: reports-openpdf-test-cases.md.
 *
 * The data the reports are checked against is seeded once per worker by
 * helpers/report-pdf.ts `seedReportData`: one QA patient ("Rptqa, Thérèse",
 * national id QARPT...) with six orders, complete, partial, multi-page, waiting for
 * validation, rejected and not started.
 *
 * A screen's Generate control opens ReportPrint in a new window. The cases take the
 * URL the screen requested and read the PDF it answers, so a case fails on what a user
 * would get: a 500, an HTML page, or an error-notice PDF where a report was expected.
 *
 * Kind (see the catalogue): Guard passes today and protects it. Tripwire asserts the
 * intended behaviour and carries test.fail() while develop differs; it goes red
 * ("Expected to fail, but passed") the day it is fixed, and the marker comes off.
 *
 * Written 2026-10-08 against local develop images of 2026-10-08 18:53 UTC (includes
 * 1156e683a, #4649).
 */
import { test, expect, Page } from '@playwright/test';
import { pickId } from '../helpers/searchable';
import fs from 'fs';
import path from 'path';
import {
  API, ERROR_NOTICE, PdfDoc, ReportSeed, SERUM, TEST_IDS, enterResults, fetchReport, generateUrl, placeOrder,
  seedReportData, setDate, validateAll,
} from '../helpers/report-pdf';
import { ensureInactiveLabUnitWithTest, findTest, api, NAMES } from '../helpers/ci-fixtures';

// Not serial: one red case must not skip the rest (a cascade-skip hides everything behind it).
// The seed runs again in a fresh worker after a failure, which is cheap.
test.setTimeout(240_000);

let seed: ReportSeed;

test.beforeAll(async ({ browser }, testInfo) => {
  test.setTimeout(600_000);
  // RPTPDF_SEED=<report-seed.json from an earlier run> reuses that run's orders instead of seeding
  // again. Seeding saves results, which needs e-signatures off on a server that has them on.
  if (process.env.RPTPDF_SEED) {
    seed = JSON.parse(fs.readFileSync(process.env.RPTPDF_SEED, 'utf8'));
    return;
  }
  const ctx = await browser.newContext({ ...(testInfo.project.use as any) });
  const page = await ctx.newPage();
  seed = await seedReportData(page);
  fs.mkdirSync(testInfo.project.outputDir, { recursive: true });
  fs.writeFileSync(path.join(testInfo.project.outputDir, 'report-seed.json'), JSON.stringify(seed, null, 1));
  await ctx.close();
});

// The V1 patient report (Dec 2026) prints one order per block: a "Results: final report" or
// "Results: partial report" title, the details box with "Lab Number 26-000-6XV" (the accession
// with dashes added), the results table, "End of report", the legend and a footer
// "Version n · Issued <date> <lab number> · <patient id> Page n of N".
const bare = (s: string) => s.replace(/[\s-]/g, '');
const NOTICE = /^Results: (final|partial) report$/;
const LEGEND = /Legend: ↑ H above normal ↓ L below normal/;

/** Index of the details line that carries this order's lab number. */
function labLineAt(lines: string[], lab: string): number {
  return lines.findIndex((l) => {
    const m = l.match(/Lab Number (\S+)/);
    return !!m && bare(m[1]) === bare(lab);
  });
}

/** Lines of the patient report that belong to one order, from its lab number line to "End of report". */
function orderBlock(doc: PdfDoc, lab: string): string[] {
  const all = doc.pages.flatMap((p) => p.lines);
  const start = labLineAt(all, lab);
  if (start < 0) return [];
  const rest = all.slice(start + 1);
  const end = rest.findIndex((l) => l === 'End of report' || NOTICE.test(l));
  return [all[start], ...(end < 0 ? rest : rest.slice(0, end))];
}

/** The title printed above an order's details: "Results: final report" or "Results: partial report". */
function noticeFor(doc: PdfDoc, lab: string): string {
  const all = doc.pages.flatMap((p) => p.lines);
  for (let i = labLineAt(all, lab); i >= 0; i--) if (NOTICE.test(all[i])) return all[i];
  return '';
}

async function patientReport(page: Page, from: string, to: string): Promise<PdfDoc> {
  await page.goto('/Report?type=patient&report=patientCILNSP_vreduit');
  await page.getByRole('button', { name: 'Report By Lab Number' }).click();
  // #from and #to are hidden inputs since the V1 report form (Dec 2026); fill the labelled boxes.
  await page.getByRole('textbox', { name: 'From' }).fill(from);
  await page.getByRole('textbox', { name: 'To' }).fill(to);
  const url = await generateUrl(page);
  const r = await fetchReport(page, url);
  expect(r.status, `Patient Status Report answers 200 (${url})`).toBe(200);
  expect(r.pdf, `Patient Status Report is a PDF, not ${r.contentType}`).not.toBeNull();
  expect(r.pdf!.text, 'a report, not the error notice').not.toMatch(ERROR_NOTICE);
  return r.pdf!;
}

/** The list a report's Search By loads (ReportByDate.jsx), by report. */
function reportListFor(route: string): string {
  if (/activityReportByTestSection/i.test(route)) return '/rest/user-test-sections/ALL';
  if (/activityReportByPanel/i.test(route)) return '/rest/displayList/PANELS';
  return '/rest/test-list';
}

async function dateReport(page: Page, route: string, from: string, to: string, select?: string): Promise<{ url: string; r: Awaited<ReturnType<typeof fetchReport>> }> {
  await page.goto(route);
  await setDate(page, 'startDate', from);
  await setDate(page, 'endDate', to);
  // Search By is a searchable list since OGC-1515 (#4922) (input#type); pick the fixture id by
  // the label the report's own list gives it.
  if (select !== undefined) await pickId(page.locator('#type'), select, reportListFor(route));
  const url = await generateUrl(page);
  return { url, r: await fetchReport(page, url) };
}

// ------------------------------------------------------------ patient status report
test.describe('Patient Status Report (PatientResultsPdf)', () => {
  test('TC-RPTPDF-01 by lab number range: one OpenPDF document on the site paper, the patient, every order', async ({ page }) => {
    const doc = await patientReport(page, seed.complete, seed.ordered);
    expect(doc.producer, 'built by OpenPDF, not the retired Jasper path').toMatch(/OpenPDF/);
    expect(doc.pages.length, 'six orders, 30 result rows: more than one page').toBeGreaterThan(1);
    for (const p of doc.pages) expect([p.width, p.height], 'A4 portrait, the default reportPaperSize').toEqual([595, 842]);
    expect(doc.text, 'patient name with its accent, as entered').toContain(seed.patientName);
    expect(doc.text, 'national id').toContain(seed.nationalId);
    for (const lab of [seed.complete, seed.partial, seed.large, seed.awaiting, seed.rejected, seed.ordered]) {
      expect(orderBlock(doc, lab).length, `order ${lab} has its results block`).toBeGreaterThan(1);
    }
  });

  test('TC-RPTPDF-02 results, flags, ranges and units print as stored; Complete vs Partial per order', async ({ page }) => {
    const doc = await patientReport(page, seed.complete, seed.partial);
    const a = orderBlock(doc, seed.complete);
    const row = (name: string) => a.find((l) => l.startsWith(name)) ?? '';
    // Value, flag, range and unit as stored; the decimals and unit follow the site's catalog.
    expect(row('Creatinine'), 'Creatinine 4 below 6-13: value, flag L, range, unit').toMatch(/ 4(\.00)? ↓ L 6(\.00)?-13(\.00)? mg\/d?l /i);
    expect(row('Amylase'), 'Amylase 600 above 1-486: flag H').toMatch(/ 600 ↑ H 1-486 U[Il]\/[lL] /);
    expect(row('GPT/ALAT'), 'GPT 25 in 7-40: no flag').toMatch(/ 25 7-40 U[Il]\/[lL] /);
    expect(noticeFor(doc, seed.complete), 'every test validated').toBe('Results: final report');
    expect(noticeFor(doc, seed.partial), 'one test never resulted').toBe('Results: partial report');
    expect(orderBlock(doc, seed.partial).join('\n'), 'the unresulted test is listed In progress').toMatch(/HDL cholesterol.*In progress/i);
    expect(doc.pages.at(-1)!.lines.join('\n'), 'legend at the foot').toMatch(LEGEND);
    expect(a.join('\n'), 'validated and released by').toMatch(/VALIDATED AND RELEASED BY/);
  });

  test('TC-RPTPDF-03 unvalidated results are not printed; a rejected sample says so', async ({ page }) => {
    const doc = await patientReport(page, seed.awaiting, seed.rejected);
    const w = orderBlock(doc, seed.awaiting).join('\n');
    expect(w, 'awaiting validation is shown as such').toMatch(/Amylase \(Serum\).*Awaiting validation/);
    expect(w, 'the entered value 30 is not released on the report').not.toMatch(/Amylase \(Serum\)( †)? 1 30\b/);
    expect(orderBlock(doc, seed.rejected).join('\n'), 'rejected sample').toMatch(/Sample rejected/);
  });

  test('TC-RPTPDF-04 every page names the patient and order it belongs to', async ({ page }) => {
    const doc = await patientReport(page, seed.complete, seed.ordered);
    doc.pages.forEach((p, i) => {
      const foot = p.lines.find((l) => /Page \d+ of \d+$/.test(l)) ?? '';
      // The footer prints the patient's Patient ID (the seed's subject number, QARPTS<stamp>).
      expect(foot, `page ${i + 1} footer names the patient`).toContain(seed.nationalId.replace(/\D/g, ''));
      // ... and the order: "<lab number> · <patient id> Page n of N".
      expect(foot, `page ${i + 1} footer names its order`).toMatch(/\S+ · \S+ Page \d+ of \d+$/);
      expect(p.lines.join('\n'), `page ${i + 1} carries the legend`).toMatch(LEGEND);
    });
  });

  test('TC-RPTPDF-05 the lab number prints whole in the order details box on A4', async ({ page }) => {
    // Guard since the V1 report (16 Dec 2026). Before it (2026-10-08) the A4 details box wrapped a
    // 20-character accession as "DEV0126000000000210" / "5"; the V1 box prints it on one line.
    const doc = await patientReport(page, seed.complete, seed.complete);
    expect(labLineAt(doc.pages[0].lines, seed.complete),
      `the details row reads "Lab Number ${seed.complete}" (with dashes) on one line`).not.toBe(-1);
  });
});

// ------------------------------------------------------------ management reports
test.describe('Activity, rejection and referral reports (ManagementReportPdf, ReferredOutReport)', () => {
  test('TC-RPTPDF-10 Activity Report by unit lists the order with its results', async ({ page }) => {
    const { url, r } = await dateReport(page, '/Report?type=indicator&report=activityReportByTestSection', seed.date, seed.date, '56');
    expect(r.status, url).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    const t = r.pdf!.text;
    expect(t).not.toMatch(ERROR_NOTICE);
    expect(t).toMatch(/Activity Report/);
    expect(t).toMatch(/Unit: Biochemistry/);
    expect(t, 'the complete order and its Creatinine result').toMatch(new RegExp(`${seed.complete} Creatinine .*4\\.00 mg/dl`));
    // every page that carries rows also carries the column headings (a last page may hold only the sign-off line)
    for (const p of r.pdf!.pages.slice(1).filter((pg) => pg.lines.some((l) => /^DEV\d+/.test(l)))) {
      expect(p.lines.join('\n'), 'column headings repeat on a continuation page').toMatch(/Lab No/);
    }
  });

  test('TC-RPTPDF-11 Activity Report by test produces the report (not a 500)', async ({ page }) => {
    // FIXED (OGC-1446 item 1), flipped 2026-11-17: passes in develop-stack CI run 293 (develop
    // a2e66aed). Was FLIP-WHEN-FIXED. Regression from #4538, observed 2026-10-08: every valid request
    // answers 500. ActivityReport.initializeReport no longer calls createReportParameters(),
    // so ActivityReportByTest.buildReportContent NPEs on reportParameters.put("underlineResults", false).
    const { url, r } = await dateReport(page, '/Report?type=indicator&report=activityReportByTest', seed.date, seed.date, TEST_IDS.Creatinine);
    expect(r.status, `Activity Report by test answers 200 (${url})`).toBe(200);
    expect(r.pdf?.text ?? '', 'lists the complete order').toContain(seed.complete);
  });

  test('TC-RPTPDF-12 Rejection Report (CSV) lists the rejected sample with its reason', async ({ page }) => {
    const { url, r } = await dateReport(page, '/Report?type=indicator&report=sampleRejectionReport', seed.date, seed.date);
    expect(r.status, url).toBe(200);
    const csv = r.buf.toString('utf8');
    const line = csv.split(/\r?\n/).find((l) => l.startsWith(seed.rejected)) ?? '';
    expect(line, 'a row for the rejected sample').not.toBe('');
    expect(line, 'with the reason chosen at entry').toContain(seed.rejectReason.slice(0, 30));
  });

  test('TC-RPTPDF-13 Referred Out Tests Report lists the seeded referrals and names the destination on every page', async ({ page }) => {
    await page.goto('/Report?type=patient&report=referredOut');
    // The laboratory list loads after the screen: wait for it before reading it.
    await expect(page.locator('select#locationcode option', { hasText: /QA_AUTO Reference Lab Alpha/ })).toHaveCount(1, { timeout: 30_000 });
    const options = await page.locator('select#locationcode option').evaluateAll((os) => os.map((o: any) => ({ v: o.value, t: o.textContent })));
    // hasText above matches on normalised whitespace; textContent keeps the raw spacing (CI run
    // 43961492669 found the option by locator and then not by this test), so normalise it too.
    const lab = options.find((o) => /QA_AUTO Reference Lab Alpha/.test(String(o.t).replace(/\s+/g, ' ')));
    expect(lab, 'the referral seed laboratory is offered (modules.config runs referral-seed.setup first)').toBeTruthy();
    await setDate(page, 'startDate', `01/01/${seed.date.slice(6)}`);
    await setDate(page, 'endDate', seed.date);
    await page.locator('select#locationcode').selectOption(lab!.v);
    const url = await generateUrl(page);
    const r = await fetchReport(page, url);
    expect(r.status, url).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    expect(r.pdf!.text, 'the seeded referrals are listed, not the "nothing to print" notice').not.toMatch(ERROR_NOTICE);
    r.pdf!.pages.forEach((p, i) => expect(p.lines.join('\n'), `page ${i + 1} names the destination`).toMatch(/External Referrals Report: QA_AUTO Reference Lab Alpha/));
    expect(r.pdf!.text).toMatch(/DEV\d+-\d+/);
  });

  test('TC-RPTPDF-14 a report with nothing to print is the readable notice PDF, not an error', async ({ page }) => {
    const { url, r } = await dateReport(page, '/Report?type=patient&report=haitiNonConformityByDate', '01/01/2020', '02/01/2020');
    expect(r.status, url).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    expect(r.pdf!.text).toMatch(ERROR_NOTICE);
    expect(r.pdf!.text).toMatch(/No reports met printing criteria/);
  });
});

// ------------------------------------------------------------ indicators and statistics
/**
 * The Delayed Validation menu entry is a direct link (menu_reports_validation_backlog,
 * /ReportPrint?type=indicator&report=validationBacklog). Its button on /RoutineReports
 * sits under the pinned side nav (R3, OGC-1373) and cannot be clicked there, so the case
 * opens the link the menu carries, read from /rest/menu.
 */
async function backlogUrl(page: Page): Promise<string> {
  await page.goto('/');
  const menu = await page.evaluate(async (api) => (await fetch(`${api}/menu`)).json(), API);
  const flat: any[] = [];
  const walk = (n: any) => { if (n) { flat.push(n.menu ?? n); (n.childMenus ?? []).forEach(walk); } };
  (Array.isArray(menu) ? menu : [menu]).forEach(walk);
  const item = flat.find((m) => m?.elementId === 'menu_reports_validation_backlog');
  const action = String(item?.actionURL ?? '/ReportPrint?type=indicator&report=validationBacklog');
  return `/api/OpenELIS-Global${action}`;
}

test.describe('Aggregate reports (IndicatorReport, StatisticsReport, ValidationBacklogReport)', () => {
  test('TC-RPTPDF-20 Statistics Report counts this month\'s validated tests, on the next paper size up', async ({ page }) => {
    await page.goto('/Report?type=indicator&report=statisticsReport');
    // Before the lab units load, "All" shows as ticked (0 of 0 selected) and a click unticks it,
    // so Generate sends no lab unit and the server answers 500 (seen 13 Oct). Wait for the list.
    await expect(page.locator('#select-all-lab-units'), 'the lab units have loaded').not.toBeChecked({ timeout: 30_000 });
    for (const id of ['select-all-lab-units', 'select-all-priorities', 'select-all-time-frames']) {
      await page.locator(`label[for="${id}"]`).click();
      await expect(page.locator(`#${id}`), `${id} is ticked`).toBeChecked();
    }
    const url = await generateUrl(page);
    const r = await fetchReport(page, url);
    expect(r.status, url).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    const [w, h] = [r.pdf!.pages[0].width, r.pdf!.pages[0].height].sort((x, y) => x - y);
    expect([w, h], 'A3 (A4 + 1) for an A4 site').toEqual([842, 1191]);
    const month = Number(seed.date.slice(3, 5));
    const row = r.pdf!.text.split('\n').find((l) => /^Creatinine( \d+){24}$/.test(l)) ?? '';
    expect(row, 'a Creatinine row with 24 month columns').not.toBe('');
    const n = row.split(' ').slice(1).map(Number);
    expect(n[(month - 1) * 2], 'this month: at least the two seeded validated Creatinine tests').toBeGreaterThanOrEqual(2);
  });

  test('TC-RPTPDF-21 Summary of All Tests lists the unit\'s tests for a past range', async ({ page }) => {
    const { url, r } = await dateReport(page, '/Report?type=indicator&report=indicatorHaitiLNSPAllTests', `01/01/${seed.date.slice(6)}`, seed.date);
    expect(r.status, url).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    expect(r.pdf!.text).toMatch(/Summary of All Tests/);
    expect(r.pdf!.text).toMatch(/Not Started In Progress \* Completed Total/);
  });

  test('TC-RPTPDF-22 Summary of All Tests ending today counts today\'s validated tests', async ({ page }) => {
    // FLIP-WHEN-FIXED (not from the port; IndicatorReport.setDateRange is unchanged).
    // Observed 2026-10-08: the upper date becomes midnight at its start, and
    // getAnalysisStartedOrCompletedInDateRange uses BETWEEN, so tests started after
    // 00:00 on the end date are left out. The screen refuses a future end date, so a
    // user cannot include today's work at all.
    test.fail();
    const { url, r } = await dateReport(page, '/Report?type=indicator&report=indicatorHaitiLNSPAllTests', seed.date, seed.date);
    expect(r.status, url).toBe(200);
    const row = (r.pdf?.text ?? '').split('\n').find((l) => /^Creatinine \d+ \d+ \d+ \d+$/.test(l)) ?? 'Creatinine 0 0 0 0';
    expect(Number(row.split(' ')[3]), 'Completed includes the two Creatinine tests validated today').toBeGreaterThanOrEqual(2);
  });

  test('TC-RPTPDF-23 Delayed Validation lists the units with results waiting', async ({ page }) => {
    const url = await backlogUrl(page);
    const r = await fetchReport(page, url);
    // A result waiting in an inactive lab unit anywhere on the stack makes the report a 500 for
    // everyone (TC-RPTPDF-24, OGC-1446). Other suites leave such results behind on a shared stack.
    test.skip(r.status === 500, `Delayed Validation is a 500 on this stack (${url}): a result waits in an inactive lab unit (TC-RPTPDF-24, OGC-1446)`);
    expect(r.status, `Delayed Validation answers 200 (${url})`).toBe(200);
    expect(r.pdf, 'a PDF').not.toBeNull();
    const row = r.pdf!.text.split('\n').find((l) => /^Biochemistry \d+$/.test(l)) ?? 'Biochemistry 0';
    expect(Number(row.split(' ')[1]), 'the seeded Amylase and Triglycerides wait in Biochemistry').toBeGreaterThanOrEqual(2);
  });

  test('TC-RPTPDF-24 Delayed Validation survives a waiting result in an inactive lab unit', async ({ page }) => {
    // FLIP-WHEN-FIXED (not from the port; ValidationBacklogReport.loadBuckets is unchanged).
    // Observed 2026-10-08: the buckets are built for active units only, so a result
    // waiting in a unit that was deactivated afterwards finds no bucket and the report
    // answers 500 for everyone. This case creates that state, then validates it away.
    test.fail();
    await page.goto('/');
    await page.waitForFunction(() => !!localStorage.getItem('CSRF'), null, { timeout: 60_000 });
    // The fixture returns the UNIT id; until 17 Nov 2026 this case ordered that number as a test id,
    // so once the fixture worked (CI 44049333844) it ordered an unrelated test and "passed".
    await ensureInactiveLabUnitWithTest(page, []);
    const fixtureTest = await findTest(page, NAMES.inactiveUnitTest);
    expect(fixtureTest, `the fixture test "${NAMES.inactiveUnitTest}"`).toBeTruthy();
    const testId = fixtureTest!.id;
    const ctx = { date: seed.date, siteId: seed.siteId, patient: { patientPK: seed.patientPK, nationalId: seed.nationalId, subjectNumber: '', lastName: 'Rptqa', firstName: 'Thérèse', gender: 'F', birthDateForDisplay: '15/03/1985' } };
    const lab = await placeOrder(page, ctx, [{ type: SERUM, tests: [testId] }]);
    try {
      await enterResults(page, lab, { [testId]: '50' });
      const waiting = await api(page, 'GET', `/AccessionValidation?accessionNumber=${lab}`);
      expect((waiting.body?.resultList ?? []).length, `precondition: ${lab} has a result waiting for validation`).toBeGreaterThan(0);
      const url = await backlogUrl(page);
      const r = await fetchReport(page, url);
      expect(r.status, `Delayed Validation answers 200 with a result waiting in an inactive unit (${url})`).toBe(200);
    } finally {
      await validateAll(page, lab).catch(() => 0);
    }
  });
});

// ------------------------------------------------------------ workplans
test.describe('Printed workplans (WorkplanPdf)', () => {
  async function printWorkplan(page: Page, route: string, value: string): Promise<PdfDoc & { sentLabs: string[] }> {
    await page.goto(route);
    // By Test and By Unit are searchable lists since OGC-1515 (#4922) (#workplan-test, #workplan-unit).
    const unitScreen = /ByTestSection/i.test(route);
    await pickId(page.locator(unitScreen ? '#workplan-unit' : '#workplan-test'), value,
      unitScreen ? '/rest/user-test-sections/Results' : '/rest/test-list');
    const print = page.locator('#print-top');
    await expect(print, 'the workplan lists tests and offers Print').toBeVisible({ timeout: 60_000 });
    const resp = page.waitForResponse((x) => x.url().includes('PrintWorkplanReport'), { timeout: 120_000 });
    await print.click();
    const sent = await resp;
    // The page reads the PDF as a blob, so Playwright reports an empty body: send the same POST again.
    const again = await page.evaluate(async ({ url, data }) => {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': localStorage.getItem('CSRF') || '' }, body: data });
      const b = new Uint8Array(await res.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      return { status: res.status, b64: btoa(s) };
    }, { url: sent.url(), data: sent.request().postData() || '' });
    expect(again.status, 'PrintWorkplanReport answers 200').toBe(200);
    const { readPdf, isPdf } = await import('../helpers/report-pdf.js');
    const buf = Buffer.from(again.b64, 'base64');
    expect(isPdf(buf), 'a PDF').toBe(true);
    for (const p of page.context().pages()) if (p !== page) await p.close().catch(() => {});
    const sentLabs = ((JSON.parse(sent.request().postData() || '{}').workplanTests ?? []) as any[])
      .filter((t) => !t.notIncludedInWorkplan).map((t) => String(t.accessionNumber));
    return { ...(await readPdf(buf)), sentLabs };
  }

  test('TC-RPTPDF-30 Workplan by unit prints the unit and every row the screen listed', async ({ page }) => {
    const doc = await printWorkplan(page, '/WorkPlanByTestSection?type=', '56');
    expect(doc.pages[0].lines[0], 'title').toBe('Work plan: Biochemistry');
    expect(doc.sentLabs.length, 'the screen listed tests to print').toBeGreaterThan(0);
    const missing = [...new Set(doc.sentLabs)].filter((lab) => !doc.text.includes(lab));
    expect(missing, 'every lab number the screen listed is on the printed sheet').toEqual([]);
    for (const p of doc.pages.slice(1)) expect(p.lines.join('\n'), 'title repeats on every page').toMatch(/Work plan: Biochemistry/);
  });

  test('TC-RPTPDF-31 Workplan by test prints which test it is for', async ({ page }) => {
    // FLIP-WHEN-FIXED (not from the port). Observed 2026-10-08: the title is "Work plan:"
    // with nothing after it, and the by-test sheet has no test column, so the printout
    // does not say which test it is. The screen sends the test id as testSectionId and
    // an empty testTypeID; PrintWorkplanReportRestController names the plan from testTypeID.
    test.fail();
    const doc = await printWorkplan(page, '/WorkPlanByTest?type=test', TEST_IDS.Glucose);
    expect(doc.pages[0].lines[0], 'title names the test').toMatch(/^Work plan: \S+/);
  });
});

// ------------------------------------------------------------ cold storage
test.describe('Cold storage temperature log (FreezerTemperatureReportPdf)', () => {
  async function freezerReport(page: Page, type: 'Daily Log' | 'Weekly Log' | 'Monthly Log'): Promise<{ sent: string; doc: PdfDoc }> {
    await page.goto('/FreezerMonitoring?tab=3');
    await page.getByRole('tab', { name: 'Reports' }).click().catch(() => page.getByRole('button', { name: 'Reports' }).click());
    // Carbon Dropdown: its toggle button carries the current value
    await page.getByRole('combobox', { name: 'Report Type' }).click();
    await page.getByRole('option', { name: type }).click();
    const reqP = page.waitForRequest((r) => r.url().includes('/rest/coldstorage/reports/generate') && r.method() === 'POST', { timeout: 60_000 });
    await page.getByRole('button', { name: 'Generate Report' }).click();
    const req = await reqP;
    const sent = String(JSON.parse(req.postData() || '{}').reportType ?? '');
    const again = await page.evaluate(async ({ url, data }) => {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': localStorage.getItem('CSRF') || '' }, body: data });
      const b = new Uint8Array(await res.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      return { status: res.status, b64: btoa(s) };
    }, { url: req.url(), data: req.postData() || '' });
    expect(again.status, 'the report generates').toBe(200);
    const { readPdf } = await import('../helpers/report-pdf.js');
    return { sent, doc: await readPdf(Buffer.from(again.b64, 'base64')) };
  }

  test('TC-RPTPDF-40 Daily Log: title, period and the compliance statement', async ({ page }) => {
    const { doc } = await freezerReport(page, 'Daily Log');
    expect(doc.text).toMatch(/Freezer Temperature Monitoring Report/);
    expect(doc.text).toMatch(/DAILY LOG/);
    expect(doc.text, 'the compliance wording restored in #4649').toMatch(/This report complies with CAP, CLIA, FDA, and WHO guidelines/);
    expect(doc.text).toMatch(/Period: \d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2}/);
  });

  test('TC-RPTPDF-41 Weekly Log on the screen produces the weekly log', async ({ page }) => {
    // FIXED by #4343 (cold storage reports, 11 Nov 2026), flipped 2026-11-17: passes in develop-stack
    // CI run 293. Was FLIP-WHEN-FIXED (not from the port). Observed 2026-10-08: the screen maps Daily,
    // Weekly and Monthly Log all to reportType "freezerDailyLogReport"
    // (coldStorage/Reports.jsx REPORT_TYPE_MAP), so Weekly and Monthly print the daily
    // log. The server already answers "weekly" and "monthly".
    const { sent, doc } = await freezerReport(page, 'Weekly Log');
    expect(sent, 'the screen asks for the weekly log').toMatch(/weekly/i);
    expect(doc.text).toMatch(/WEEKLY LOG/);
  });
});

// ------------------------------------------------------------ site settings
test.describe('Printed Reports Configuration: paper size and page numbers', () => {
  async function setConfig(page: Page, name: 'reportPaperSize' | 'reportPageNumbers', value: string) {
    await page.goto('/MasterListsPage/PrintedReportsConfigurationMenu', { waitUntil: 'domcontentloaded' });
    // The table shows each setting's label, not its key, since #5481 (Dec 2026).
    const label = { reportPaperSize: /paper size/i, reportPageNumbers: /page numbers on reports/i }[name];
    const row = page.locator('tr').filter({ has: page.getByRole('cell', { name: label }) }).first();
    await expect(row, `${name} is listed`).toBeVisible({ timeout: 30_000 });
    const modify = page.getByRole('button', { name: /Modify/i }).first();
    const save = page.getByRole('button', { name: /^Save$/i }).first();
    // same two-stage form as ci-fixtures ensureEqaEnabled: the row radio is a hidden input
    await expect(async () => {
      await row.locator('input[type=radio]').first().evaluate((el) => (el as HTMLInputElement).click());
      await expect(modify).toBeEnabled({ timeout: 3_000 });
      await modify.click({ timeout: 5_000 });
      await expect(save).toBeVisible({ timeout: 5_000 });
    }, `Modify on ${name} opens its form`).toPass({ timeout: 45_000 });
    if (name === 'reportPaperSize') {
      // Carbon Dropdown toggle (downshift); its text is the current value
      await page.locator('main button[id$="-toggle-button"]').first().click();
      await page.getByRole('option', { name: value }).click();
    } else {
      await page.locator(`input[type=radio][value="${value}"]`).first().check({ force: true });
    }
    const resp = page.waitForResponse((x) => x.url().includes('PrintedReportsConfiguration') && x.request().method() === 'POST', { timeout: 20_000 });
    await save.click();
    expect((await resp).status(), `${name}=${value} saves`).toBeLessThan(300);
    const list = await page.evaluate(async (api) => (await fetch(`${api}/PrintedReportsConfigurationMenu`)).json(), API);
    expect((list.menuList ?? []).find((x: any) => x.name === name)?.value, `${name} reads back`).toBe(value);
  }

  test('TC-RPTPDF-50 Letter with page numbers: the reports follow the setting, then the saved settings come back', async ({ page }) => {
    test.setTimeout(420_000);
    await page.goto('/');
    const before = await page.evaluate(async (api) => (await fetch(`${api}/PrintedReportsConfigurationMenu`)).json(), API);
    const was = (n: string) => String((before.menuList ?? []).find((x: any) => x.name === n)?.value ?? '');
    const paper = was('reportPaperSize') || 'A4';
    const numbers = was('reportPageNumbers') || 'false';
    await setConfig(page, 'reportPaperSize', 'Letter');
    try {
      await setConfig(page, 'reportPageNumbers', 'true');
      const doc = await patientReport(page, seed.complete, seed.ordered);
      // The V1 report numbers each order's pages on their own ("Page 1 of 1" per order).
      doc.pages.forEach((p, i) => expect(p.lines.join('\n'), `patient report page ${i + 1} is numbered`).toMatch(/Page \d+ of \d+/));
      expect(labLineAt(doc.pages[0].lines, seed.complete), 'on Letter the lab number fits on one line').not.toBe(-1);
      const act = await dateReport(page, '/Report?type=indicator&report=activityReportByTestSection', seed.date, seed.date, '56');
      const ap = act.r.pdf!.pages;
      expect([ap[0].width, ap[0].height].sort((a, b) => a - b), 'activity report on Letter (landscape)').toEqual([612, 792]);
      expect(ap.at(-1)!.lines.join('\n'), 'last page reads Page N of N').toMatch(new RegExp(`Page ${ap.length} of ${ap.length}`));
      // Last, so the checks above still run: on testing a362f638 (16 Dec 2026) the V1 patient report
      // stays A4 with reportPaperSize=Letter (lead in ci-known-reds.json).
      for (const p of doc.pages) expect([p.width, p.height], 'patient report on Letter portrait').toEqual([612, 792]);
    } finally {
      await setConfig(page, 'reportPageNumbers', numbers).catch(() => {});
      await setConfig(page, 'reportPaperSize', paper);
    }
  });
});
