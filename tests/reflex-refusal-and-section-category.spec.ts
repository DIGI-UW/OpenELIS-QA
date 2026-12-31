/**
 * tests/reflex-refusal-and-section-category.spec.ts
 *
 * Two small 3.4 changes that had no QA: a reflex rule the server refuses (PR 5642), and the lab
 * unit carried on each FHIR Observation (PR 5488).
 * Catalogue: release-3.4-feature-cases.md (TC-RFXV, TC-FSEC).
 */
import { test, expect } from '@playwright/test';
import { api, ready } from '../helpers/ci-fixtures';
import { requiresCommit } from '../helpers/build';
import { RUN, ok, retireTest, seedRangedTest, type SeededTest } from '../helpers/result-flow';

test.describe('Reflex rule refusals (TC-RFXV)', () => {
  test.describe.configure({ timeout: 180_000 });
  let trigger: SeededTest;
  let added: SeededTest;
  const ruleName = `QA refusal ${RUN}`;
  const rules = async (page: Parameters<typeof api>[0]) =>
    (await ok(page, 'GET', '/reflexrules')).filter((r: { ruleName: string }) => r.ruleName.startsWith(ruleName));

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(120_000);
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    trigger = await seedRangedTest(page, 'Trigger');
    added = await seedRangedTest(page, 'Added');
    await page.close();
  });
  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    await ready(page);
    for (const r of await rules(page)) if (r.active) await api(page, 'POST', `/deactivate-reflexrule/${r.id}`, {});
    await retireTest(page, trigger);
    await retireTest(page, added);
    await page.close();
  });
  const rule = (over: Record<string, unknown> = {}) => ({
    ruleName, overall: 'ANY', toggled: true, active: true, analyteId: null,
    conditions: [{ sampleId: '2', testName: trigger.name, testId: trigger.id, relation: 'EQUALS', value: '47', value2: '0' }],
    actions: [{ reflexTestName: added.name, reflexTestId: added.id, sampleId: '2', internalNote: '', externalNote: '', addNotification: 'Y' }],
    ...over,
  });

  test('TC-RFXV-01: an incomplete reflex rule is refused with the reason, and nothing is stored', async ({ page }) => {
    await ready(page);
    const base = rule().conditions[0];
    const refused: [string, Record<string, unknown>, string][] = [
      ['no name', { ruleName: ' ' }, 'reflex.error.nameRequired'],
      ['no condition', { conditions: [] }, 'reflex.error.conditionsRequired'],
      ['no relation', { conditions: [{ ...base, relation: '' }] }, 'reflex.error.conditionIncomplete'],
      ['no value', { conditions: [{ ...base, value: '' }] }, 'reflex.error.conditionIncomplete'],
      ['no action', { actions: [] }, 'reflex.error.actionsRequired'],
    ];
    for (const [what, over, key] of refused) {
      const r = await api(page, 'POST', '/reflexrule', rule(over));
      expect(r.status, what).toBe(400);
      expect(r.body?.messageKey, what).toBe(key);
    }
    expect(await rules(page), 'no refused rule was stored').toEqual([]);
  });

  test('TC-RFXV-02: the reflex editor shows the reason a rule was refused', async ({ page }) => {
    // Fixed with OGC-1821 (72b42ca41). Until then every refusal read "Duplicate Calculation Name
    // or Error while saving". The same change added the search box this case finds its rule with.
    await requiresCommit('72b42ca41', 'the editor shows the reason the server gives (OGC-1821)');
    await ready(page);
    await ok(page, 'POST', '/reflexrule', rule());
    const id = (await rules(page))[0].id;
    await page.goto('/MasterListsPage/reflex');
    const search = page.getByRole('searchbox', { name: 'Search reflex rules' });
    await expect(search).toBeVisible({ timeout: 60_000 });
    await search.fill(ruleName);
    const name = page.getByRole('textbox', { name: 'Rule Name' });
    await expect(name, 'the search leaves only this rule').toHaveCount(1, { timeout: 60_000 });
    await expect(name).toHaveValue(ruleName);
    await name.fill('   ');
    await page.getByText('View Rule').click();
    const answered = page.waitForResponse((r) => r.url().endsWith('/rest/reflexrule') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    expect((await answered).status()).toBe(400);
    await expect(page.locator('.cds--toast-notification, .cds--inline-notification').first()).toContainText('Give the rule a name');
    expect((await rules(page))[0].id, 'the stored rule keeps its name').toBe(id);
  });
});

test('TC-FSEC-01: every FHIR Observation names a lab unit this lab has', async ({ page }) => {
  await ready(page);
  const units: { id: string; name?: string; value?: string }[] = await ok(page, 'GET', '/test-catalog/lab-units');
  const bundle = await page.evaluate(async () =>
    (await fetch('/api/OpenELIS-Global/fhir/Observation?_count=20', { headers: { Accept: 'application/fhir+json' } })).json());
  const found = (bundle.entry ?? []).map((e: { resource: { id: string; category?: { text?: string; coding?: { system: string; code: string }[] }[] } }) => e.resource);
  expect(found.length, 'the server has Observations').toBeGreaterThan(0);
  const known = new Set(units.map((u) => String(u.id)));
  for (const o of found) {
    const coding = (o.category ?? []).flatMap((c: { coding?: { system: string; code: string }[] }) => c.coding ?? [])
      .find((c: { system: string }) => c.system.endsWith('/test_section'));
    expect(coding, `Observation ${o.id} has a lab unit category`).toBeTruthy();
    expect(known.has(coding.code), `lab unit ${coding.code} exists`).toBe(true);
  }
});
