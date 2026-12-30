/**
 * tests/clinical-findings.spec.ts  (OGC-1686)
 *
 * Coded clinical findings on an order, from the lab's own list. The list is this run's own,
 * loaded through Catalog Import the way a lab loads it.
 * Catalogue: release-3.4-feature-cases.md (TC-CFIND).
 */
import { test, expect, type Page } from '@playwright/test';
import { ready } from '../helpers/ci-fixtures';
import {
  ok, retireProvider, retireSite, retireTest, seedOrder, seedPatient, seedProvider, seedRangedTest, seedSite,
  type Provider, type SeededTest, type Site,
} from '../helpers/result-flow';

const s = `${Date.now()}`.slice(-6);
const fever = { name: `QA Fever ${s}`, code: `93${s}1`, synonym: `Pyrexia${s}` };
const cough = { name: `QA Cough ${s}`, code: `93${s}2` };
const many = Array.from({ length: 22 }, (_, i) => ({ name: `QA Symptom ${s} ${String(i + 1).padStart(2, '0')}`, code: `94${s}${String(i + 1).padStart(2, '0')}` }));

async function importCsv(page: Page, name: string, lines: string[]) {
  const csrf = await page.evaluate(() => localStorage.getItem('CSRF') ?? '');
  const r = await page.request.post('/api/OpenELIS-Global/rest/configuration/import/apply', {
    headers: { 'X-CSRF-Token': csrf },
    multipart: { files: { name, mimeType: 'text/csv', buffer: Buffer.from(`${lines.join('\n')}\n`) } },
  });
  expect(r.status(), `import ${name}`).toBe(200);
  expect((await r.json()).files.filter((f: { error?: string }) => f.error)).toEqual([]);
}

test.describe('Coded clinical findings on an order (TC-CFIND)', () => {
  test.describe.configure({ timeout: 240_000 });
  let subject: SeededTest;
  let site: Site;
  let provider: Provider;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(180_000);
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    await ready(page);
    const all = [fever, cough, ...many];
    await importCsv(page, `dictionaries-qa1686-${s}.csv`, [
      'category,dictEntry,localAbbreviation,isActive,sortOrder,loincCode,localization:en,localization:fr',
      ...all.map((f, i) => `clinicalFindings,${f.name},,Y,${i + 1},,${f.name},${f.name} FR`),
    ]);
    await importCsv(page, `answer-terminology-qa1686-${s}.csv`, [
      'category,dictEntry,source,code,relationship,displayName',
      `clinicalFindings,${fever.name},SNOMED,${fever.code},,${fever.synonym}`,
      ...all.slice(1).map((f) => `clinicalFindings,${f.name},SNOMED,${f.code},,`),
    ]);
    subject = await seedRangedTest(page, 'Findings');
    site = await seedSite(page);
    provider = await seedProvider(page);
    await page.close();
  });
  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    await ready(page);
    await retireTest(page, subject);
    await retireSite(page, site);
    await retireProvider(page, provider);
    await page.close();
  });

  const field = (page: Page) => page.getByRole('combobox', { name: 'Clinical findings' });
  const shown = (page: Page, f: { name: string; code: string }) => page.getByText(`${f.name} (SNOMED CT ${f.code})`);
  const openEnter = async (page: Page, labNo: string) => {
    await page.goto(`/order/clinical/enter?labNumber=${encodeURIComponent(labNo)}`);
    await expect(page.locator('#labNumber')).toHaveValue(labNo, { timeout: 60_000 });
    await expect(field(page)).toBeVisible({ timeout: 60_000 });
  };
  const save = async (page: Page) => {
    await page.getByRole('button', { name: 'Save and exit' }).click();
    await expect(page).toHaveURL(/\/order\/clinical\?highlight=/, { timeout: 60_000 });
  };
  const stored = async (page: Page, labNo: string) =>
    (await ok(page, 'GET', `/order/search?labNumber=${encodeURIComponent(labNo)}`)).sampleOrderItems.clinicalFindings
      .map((f: { code: string; system: string; display: string }) => `${f.display}|${f.system}|${f.code}`);
  const coded = (f: { name: string; code: string }) => `${f.name}|http://snomed.info/sct|${f.code}`;
  const order = async (page: Page) => seedOrder(page, { patient: await seedPatient(page), tests: [subject], site, provider });

  test('TC-CFIND-01: a finding found by synonym or by code is stored with its SNOMED code and read back', async ({ page }) => {
    const labNo = await order(page);
    await openEnter(page, labNo);
    await field(page).fill(fever.synonym);
    const option = page.getByRole('option', { name: new RegExp(fever.name) });
    await expect(option).toContainText(`Also called ${fever.synonym}`);
    await option.click();
    await expect(shown(page, fever)).toBeVisible();
    await field(page).fill(cough.code);
    await expect(page.getByRole('option', { name: new RegExp(cough.name) })).toBeVisible();
    await field(page).press('ArrowDown');
    await field(page).press('Enter');
    await expect(shown(page, cough)).toBeVisible();
    await save(page);
    expect(await stored(page, labNo)).toEqual([coded(fever), coded(cough)]);
    await openEnter(page, labNo);
    await expect(shown(page, fever)).toBeVisible();
    await expect(shown(page, cough)).toBeVisible();
  });

  test('TC-CFIND-02: removing a finding takes only that one off the order', async ({ page }) => {
    const labNo = await order(page);
    await openEnter(page, labNo);
    for (const f of [fever, cough]) {
      await field(page).fill(f.code);
      await page.getByRole('option', { name: new RegExp(f.name) }).click();
      await expect(shown(page, f)).toBeVisible();
    }
    await save(page);
    await openEnter(page, labNo);
    await page.getByRole('button', { name: `Remove ${cough.name}` }).click();
    await save(page);
    expect(await stored(page, labNo)).toEqual([coded(fever)]);
  });

  test('TC-CFIND-03: more than 20 matches lead to Search all, which adds every ticked finding', async ({ page }) => {
    const labNo = await order(page);
    await openEnter(page, labNo);
    await field(page).fill(`${s} symptom`);
    await page.getByRole('option').filter({ hasText: `Search all ${many.length} matches` }).click();
    const dialog = page.getByRole('dialog', { name: 'Search clinical findings' });
    await expect(dialog.getByText(`${many.length} of ${many.length} matches`)).toBeVisible();
    const last = many[many.length - 1];
    for (const f of [many[0], last]) {
      const row = dialog.getByRole('row').filter({ hasText: f.name });
      await row.locator('label').first().click();
      await expect(row.getByRole('checkbox')).toBeChecked();
    }
    await dialog.getByRole('button', { name: 'Add 2' }).click();
    await expect(dialog).toBeHidden();
    await save(page);
    expect(await stored(page, labNo)).toEqual([coded(many[0]), coded(last)]);
  });
});
