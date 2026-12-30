/**
 * tests/results-save-all-and-notes.spec.ts  (OGC-1766, OGC-1684)
 *
 * Save all on the Results page, and phrases from the phrase library in the result note.
 * Each save is read back from a freshly opened page, not from the row that was just typed in.
 * Catalogue: release-3.4-feature-cases.md (TC-SAVEALL, TC-RPHR).
 */
import { test, expect, type Page } from '@playwright/test';
import { SiteInformationPage } from '../helpers/dev-vendor/esig-admin';
import { api, ready } from '../helpers/ci-fixtures';
import {
  RUN, enterResult, isResultSave, ok, openResults, openReview, resultField, resultRow, retireProvider, retireSite, retireTest,
  saveAndSign, seedOrder, seedPatient, seedProvider, seedRangedTest, seedSite, signOnce,
  type Provider, type SeededTest, type Site,
} from '../helpers/result-flow';

const esigOn = async (page: Page) => Boolean((await api(page, 'GET', '/esig/enabled')).body?.enabled);
async function setEsig(page: Page, on: boolean) {
  const settings = new SiteInformationPage(page);
  await settings.goto();
  await settings.setBooleanSetting('electronicSignatureEnabled', on);
}
const analysisIds = async (page: Page, labNo: string): Promise<string[]> =>
  (await ok(page, 'GET', `/LogbookResults?labNumber=${encodeURIComponent(labNo)}`)).testResult.map((r: { analysisId: string }) => r.analysisId);
const authored = async (page: Page, id: string) =>
  (await ok(page, 'GET', `/esig/signatures?recordType=RESULT&recordId=${id}`)).filter((s: { signatureMeaning: string }) => s.signatureMeaning === 'AUTHORED').length;
const edit = (page: Page, t: SeededTest) => resultRow(page, t).getByRole('button', { name: 'Edit', exact: true });

test.describe('Results page: Save all and phrases in notes', () => {
  test.describe.configure({ timeout: 300_000 });
  let first: SeededTest;
  let second: SeededTest;
  let site: Site;
  let provider: Provider;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(180_000);
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    first = await seedRangedTest(page, 'SaveA');
    second = await seedRangedTest(page, 'SaveB');
    site = await seedSite(page);
    provider = await seedProvider(page);
    await page.close();
  });
  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    await ready(page);
    await retireTest(page, first);
    await retireTest(page, second);
    await retireSite(page, site);
    await retireProvider(page, provider);
    await page.close();
  });
  const order = async (page: Page, tests = [first, second]) =>
    seedOrder(page, { patient: await seedPatient(page), tests, site, provider });

  test('TC-SAVEALL-01: Save all counts the changed rows and saves every one', async ({ page }) => {
    const labNo = await order(page);
    await openResults(page, labNo, first);
    const saveAll = page.getByTestId('save-all');
    await expect(saveAll).toHaveText('Save all (0)');
    await expect(saveAll).toBeDisabled();
    await resultField(page, first).fill('40');
    await resultField(page, second).fill('60');
    await expect(saveAll).toHaveText('Save all (2)');
    await saveAndSign(page, () => saveAll.click(), isResultSave);
    await expect(edit(page, first)).toBeVisible({ timeout: 60_000 });
    await expect(edit(page, second)).toBeVisible({ timeout: 60_000 });

    await openResults(page, labNo, first);
    await expect(edit(page, first)).toBeVisible();
    await expect(resultRow(page, first)).toContainText('40');
    await expect(resultRow(page, second)).toContainText('60');
    await expect(saveAll).toHaveText('Save all (0)');
  });

  test('TC-SAVEALL-02: a critical value sent back for correction stays unsaved while the other row saves', async ({ page }) => {
    const labNo = await order(page);
    await openResults(page, labNo, first);
    await resultField(page, first).fill('50');
    await resultField(page, second).fill('95');
    const modal = page.getByRole('dialog').filter({ has: page.getByTestId('result-alert-item') });
    await saveAndSign(page, async () => {
      await page.getByTestId('save-all').click();
      await expect(modal.getByTestId('result-alert-item')).toHaveCount(1);
      await expect(modal).toContainText(second.name);
      await modal.getByRole('button', { name: 'Correct the value' }).click();
    }, isResultSave);
    await expect(edit(page, first)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText('Not saved: correct this value, then save it.')).toBeVisible();
    await expect(resultField(page, second)).toHaveValue('95');
    await expect(page.getByTestId('save-all')).toHaveText('Save all (1)');

    const elsewhere = await page.context().newPage();
    await openResults(elsewhere, labNo, first);
    await expect(edit(elsewhere, first)).toBeVisible();
    await expect(resultField(elsewhere, second), 'the critical value was not stored').toHaveValue('');
    await elsewhere.close();
  });

  test('TC-SAVEALL-03: leaving with rows unsaved asks first, and staying keeps them', async ({ page }) => {
    const labNo = await order(page);
    await openResults(page, labNo, first);
    await resultField(page, first).fill('44');
    const asked: string[] = [];
    page.once('dialog', (d) => { asked.push(d.message()); void d.dismiss(); });
    await page.getByRole('link', { name: 'Home' }).first().click();
    await expect.poll(() => asked.length).toBe(1);
    expect(asked[0]).toContain('not saved (1)');
    await expect(page).toHaveURL(/\/Results/);
    await expect(resultField(page, first)).toHaveValue('44');
  });

  test('TC-SAVEALL-04: with signatures on, one ceremony gives each result a signature of its own', async ({ page }) => {
    await ready(page);
    const before = await esigOn(page);
    try {
      if (!before) await setEsig(page, true);
      const labNo = await order(page);
      const ids = await analysisIds(page, labNo);
      expect(ids).toHaveLength(2);
      await openResults(page, labNo, first);
      await resultField(page, first).fill('41');
      await resultField(page, second).fill('61');
      await page.getByTestId('save-all').click();
      const listed = page.getByTestId('esig-results').getByRole('listitem');
      // A user who never signed certifies first, so sign on until the rows to sign are listed.
      await expect(async () => {
        if (!(await listed.count())) await signOnce(page);
        expect(await listed.count(), 'both results are listed for signing').toBe(2);
      }).toPass({ timeout: 30_000 });
      await signOnce(page);
      await expect(edit(page, first)).toBeVisible({ timeout: 60_000 });
      await expect(edit(page, second)).toBeVisible({ timeout: 60_000 });
      for (const id of ids) expect(await authored(page, id), `analysis ${id} has one Authored signature`).toBe(1);
    } finally {
      if ((await esigOn(page)) !== before) await setEsig(page, before);
    }
  });

  test('TC-RPHR-01: a phrase added in the library goes into the result note as text and is there at validation', async ({ page }) => {
    const code = `.q${RUN.slice(-6)}`;
    const text = `Repeated and confirmed ${RUN}.`;
    await page.goto('/admin/MacroLibrary');
    await page.getByRole('main').getByRole('button', { name: 'Add phrase' }).click({ timeout: 60_000 });
    const dialog = page.getByRole('dialog', { name: 'Add phrase' });
    await dialog.getByLabel('Shortcut code').fill(code);
    await dialog.getByLabel('Category').selectOption('RESULT_NOTES');
    await dialog.getByLabel('Phrase text').fill(text);
    await dialog.getByRole('button', { name: 'Save phrase' }).click();
    await expect(dialog).toBeHidden();
    try {
      const labNo = await order(page, [first]);
      await openResults(page, labNo, first);
      const row = resultRow(page, first);
      await resultField(page, first).fill('50');
      await row.getByRole('button', { name: /expand row/i }).click();
      const note = page.locator('textarea[id^="note-text-"]');
      await expect(page.getByRole('main').getByText('Type . for phrases').first()).toBeVisible();
      await note.click();
      await note.pressSequentially(`${code} `);
      await expect(note, 'the code becomes the phrase').toHaveValue(new RegExp(text.replace('.', '\\.')));
      await saveAndSign(page, () => row.getByRole('button', { name: 'Save', exact: true }).click(), isResultSave);
      await expect(edit(page, first)).toBeVisible({ timeout: 60_000 });

      await openReview(page, labNo);
      const main = page.getByRole('main');
      await expect(main.getByText(text).first(), 'the validator reads the phrase').toBeVisible();
      await expect(main.getByText(code, { exact: true }), 'never the code').toHaveCount(0);
    } finally {
      const found = (await api(page, 'GET', `/text-macros/admin?q=${encodeURIComponent(RUN)}&status=ALL&pageSize=100`)).body?.items ?? [];
      if (found.length) await api(page, 'POST', '/text-macros/admin/bulk', { ids: found.map((i: { id: string }) => i.id), action: 'DELETE_LOCAL' });
    }
  });

  test('TC-RPHR-02: a result corrected after saving keeps the note saved with it', async ({ page }) => {
    const labNo = await order(page, [first]);
    const text = `Plain note ${RUN}`;
    await openResults(page, labNo, first);
    const row = resultRow(page, first);
    await resultField(page, first).fill('50');
    await row.getByRole('button', { name: /expand row/i }).click();
    await page.locator('textarea[id^="note-text-"]').fill(text);
    await saveAndSign(page, () => row.getByRole('button', { name: 'Save', exact: true }).click(), isResultSave);
    await expect(edit(page, first)).toBeVisible({ timeout: 60_000 });
    await enterResult(page, labNo, first, '55');
    await openReview(page, labNo);
    await expect(page.getByRole('main').getByText(text).first()).toBeVisible();
  });
});
