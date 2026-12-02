/**
 * tests/analyzer-coded-fallback.spec.ts
 *
 * OGC-1740: an analyzer call that matches none of a coded test's answers, on a code bound with
 * no answer mappings, is stored as the test's first answer. The shipped GeneXpert default
 * mapping binds MTB to Xpert MTB/RIF that way, so "MTB NOT DETECTED" is saved as
 * "MTB DETECTED". Found 2026-12-02 on testing (develop 3f1f0dc6, 18a90f51); catalogue
 * uncovered-workflows-catalogue.md, TC-ANCF.
 *
 * Fixture (needs the Bridge, so not on CI): an Xpert MTB/RIF order on Sputum, then
 *   scripts/analyzer-sim/send-genexpert-astm.py <host> 12000 <accession> "MTB NOT DETECTED" <last> <first>
 * run on the server (testing: ssh ubuntu@testing 'python3 - 127.0.0.1 12000 ...' < script),
 * then Save the row on Analyzers > Cepheid GeneXpert (ASTM Mode). Pass the accessions in
 * ANCF_ACCESSIONS (comma separated). Each one without an analyzer-saved Xpert MTB/RIF result
 * waiting in Validation is skipped, so the spec is safe on other instances.
 *
 *   TC-ANCF-01 (tripwire, test.fail): the result waiting in Validation is NOT DETECTED.
 *     Goes red when OGC-1740 is fixed (the call is stored as sent, or held for mapping and so
 *     absent from Validation: then rewrite this case to check the hold).
 */
import { test, expect } from '@playwright/test';

const ACCESSIONS = (process.env.ANCF_ACCESSIONS ?? '2600043P').split(',').map(s => s.trim()).filter(Boolean);

for (const accession of ACCESSIONS) {
  test(`TC-ANCF-01: GeneXpert "MTB NOT DETECTED" is stored as sent (${accession}, OGC-1740)`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('/validation', { waitUntil: 'domcontentloaded' });
    const search = page.locator('main').getByRole('searchbox').first();
    await expect(search).toBeVisible({ timeout: 30_000 });
    await search.fill(accession);
    await page.locator('main').getByRole('button', { name: /^Load results$/ }).click();
    const row = page.getByRole('row').filter({ hasText: /Xpert MTB\/RIF/ }).first();
    const present = await row.waitFor({ timeout: 30_000 }).then(() => true, () => false);
    test.skip(!present, `no Xpert MTB/RIF result for ${accession} waiting in Validation`);
    const text = await row.innerText();
    test.fail(true, 'OGC-1740: the call falls back to the first answer, MTB DETECTED');
    expect(text, 'the stored answer').toMatch(/NOT DETECTED/);
  });
}
