import { test, expect, type Page } from '@playwright/test';
import { BASE, ADMIN, login } from '../helpers/test-helpers';
import { seedOrder } from '../helpers/data-factory';
import {
  MAX_PAGE, chooseFilter, filterBox, openWorkplan, pending, pendingRaw, rows, type PendingPage, type Query,
} from '../helpers/batch-workplan';

/**
 * tests/workplan.spec.ts: Batch Workplan, the only workplan page.
 *
 * REWRITTEN 2027-01-02. By Test, By Panel, By Unit and By Priority were retired into Batch Workplan
 * (OGC-1807, develop #5253, #5914, #6005): the pages redirect to /Workplan and their
 * /rest/WorkPlanBy* endpoints answer 404. Each case keeps its id and asks the same question of the
 * filters on Pending Tests that it used to ask of a page of its own:
 *
 *   By Test -> testId    By Panel -> panelId    By Unit -> testSectionId    By Priority -> priority
 *
 * One difference to know when reading a failure: the old selectors listed the whole catalogue, the
 * filters list what is pending. So "offers every test" became "drops no test that has work waiting".
 *
 * Cases that need work in the queue seed an order instead of skipping.
 */

const LEGACY = [
  { address: '/WorkPlanByTest', filter: 'testId', value: '3' },
  { address: '/WorkPlanByPanel', filter: 'panelId', value: '1' },
  { address: '/WorkPlanByTestSection', filter: 'testSectionId', value: '56' },
  { address: '/WorkPlanByPriority', filter: 'priority', value: 'ROUTINE' },
] as const;

/** The test seedOrder orders (Glucose by default). */
const SEED_TEST = process.env.QA_TEST_ID || '3';

/** Every pending row the query matches, read page by page up to `cap` rows. */
async function allRows(page: Page, query: Query = {}, cap = 2_000) {
  const first = await pending(page, query);
  const items = [...first.items];
  for (let p = 2; items.length < Math.min(first.total, cap); p++) items.push(...(await pending(page, { ...query, page: p })).items);
  return { first, items };
}

/** A panel with pending work, or a stated skip: a small instance may have no panel order waiting. */
function somePanel(all: PendingPage) {
  test.skip(all.panels.length === 0, 'no panel has pending work on this instance');
  return all.panels[0];
}

test.describe('Workplan and Sample Tracking (TC-WP)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-WP-01: the menu offers Batch Workplan alone, and the four retired addresses open it', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const r = await page.request.get('/api/OpenELIS-Global/rest/menu');
    const urls: string[] = [];
    const walk = (nodes: any[]) => (nodes ?? []).forEach((n) => {
      if (n.menu?.isActive && /workplan/i.test(n.menu.actionURL ?? '')) urls.push(n.menu.actionURL);
      walk(n.childMenus);
    });
    walk(await r.json());
    // The admin's Workplan Configuration is not a workplan.
    expect(urls.filter((u) => !/Configuration|MasterLists/i.test(u)), 'workplan entries in the menu').toEqual(['/Workplan']);
    for (const { address } of LEGACY) {
      await openWorkplan(page, address);
      await expect(page, `${address} opens Batch Workplan`).toHaveURL(/\/Workplan$/);
    }
  });

  test('TC-WP-02: each filter offers what the server says is pending', async ({ page }) => {
    await seedOrder(page, 'WP02');
    await openWorkplan(page);
    const all = await pending(page);
    for (const [filter, want] of [['test', all.tests.length], ['panel', all.panels.length], ['unit', all.units.length], ['priority', all.priorities.length]] as const) {
      const box = filterBox(page, filter);
      await box.click();
      if (want > 0) await expect(box).toHaveAttribute('aria-controls', /.+/);
      const menu = await box.getAttribute('aria-controls');
      await expect(page.locator(`[id="${menu}"] [role="option"]`), `the ${filter} filter`).toHaveCount(want);
      await page.keyboard.press('Escape');
    }
    expect(all.tests.length, 'the seeded test is waiting, so the test filter cannot be empty').toBeGreaterThan(0);
  });

  test('TC-WP-03: a seeded order appears on Pending Tests, found by its lab number', async ({ page }) => {
    const { accession } = await seedOrder(page, 'WP03');
    await openWorkplan(page);
    const searched = page.waitForResponse((r) => r.url().includes('/pending-tests/page') && r.url().includes(`search=${accession}`));
    await page.locator('#batch-filter-search').fill(accession);
    await searched;
    await expect(rows(page), 'one order, one test').toHaveCount(1);
    await expect(rows(page).first()).toContainText('Not started');
    const byTest = await pending(page, { testId: SEED_TEST, search: accession });
    expect(byTest.items.map((i) => i.accessionNumber), 'and the test filter keeps it').toEqual([accession]);
  });

  test('TC-WP-04: a filter scopes the queue to the selection, not the whole lab', async ({ page }) => {
    await seedOrder(page, 'WP04');
    const all = await pending(page);
    const mine = await allRows(page, { testId: SEED_TEST });
    expect(mine.first.total, 'the seeded test has work waiting').toBeGreaterThan(0);
    expect([...new Set(mine.items.map((i) => i.testId))], 'only the chosen test').toEqual([SEED_TEST]);
    const other = all.tests.find((t) => t.id !== SEED_TEST);
    if (other) {
      const both = await pending(page, { testId: other.id });
      expect(both.items.some((i) => i.testId === SEED_TEST), 'another test does not bring this one along').toBe(false);
      expect(mine.first.total, 'less than the whole lab').toBeLessThan(all.total);
    }
  });

  test('TC-WP-05: sample reception is reachable and offers a receive action', async ({ page }) => {
    // Reception is not a workplan screen; it lives on the Generic Sample order page.
    await page.goto(`${BASE}/GenericSample/Order`);
    await expect(page.locator('body'), 'the Generic Sample order screen must offer sample reception')
      .toContainText(/Receive Sample/i, { timeout: 20_000 });
    await expect(page.locator('#labNo'), 'reception must offer a lab number field').toBeAttached({ timeout: 15_000 });
  });

  test('TC-WP-06: every lab unit filters to its own tests', async ({ page }) => {
    await seedOrder(page, 'WP06');
    const all = await pending(page);
    expect(all.units.length, 'the seeded test belongs to a unit').toBeGreaterThan(0);
    for (const unit of all.units) {
      const { first, items } = await allRows(page, { testSectionId: unit.id }, 300);
      expect(first.total, `${unit.name} is offered, so it has work`).toBeGreaterThan(0);
      expect([...new Set(items.map((i) => i.testSectionId))], unit.name).toEqual([unit.id]);
    }
  });
});

test.describe('Suite AI: Workplan by panel and by priority', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-WPP-01: a bookmark to a retired page opens with that page\'s filter set', async ({ page }) => {
    for (const { address, filter, value } of LEGACY) {
      const sent = page.waitForRequest((r) => r.url().includes('/pending-tests/page'));
      await openWorkplan(page, `${address}?${filter}=${value}`);
      await expect(page).toHaveURL(new RegExp(`/Workplan\\?${filter}=${value}$`));
      expect(new URL((await sent).url()).searchParams.get(filter), `${address} asks for its ${filter}`).toBe(value);
    }
  });

  test('TC-WPP-02: the panel filter offers exactly the panels the server lists, by name', async ({ page }) => {
    const all = await pending(page);
    somePanel(all);
    await openWorkplan(page);
    const box = filterBox(page, 'panel');
    await box.click();
    const menu = await box.getAttribute('aria-controls');
    const options = page.locator(`[id="${menu}"] [role="option"]`);
    await expect(options).toHaveCount(all.panels.length);
    expect((await options.allInnerTexts()).map((t) => t.trim()).sort()).toEqual(all.panels.map((p) => p.name.trim()).sort());
  });

  test('TC-WPP-03: a panel filters to that panel\'s tests', async ({ page }) => {
    const panel = somePanel(await pending(page));
    const { first, items } = await allRows(page, { panelId: panel.id }, 300);
    expect(first.total, `${panel.name} is offered, so it has work`).toBeGreaterThan(0);
    expect([...new Set(items.map((i) => i.panelId))], panel.name).toEqual([panel.id]);
  });

  test('TC-WPP-04: choosing a priority on screen asks for it', async ({ page }) => {
    await seedOrder(page, 'WPP04');
    await openWorkplan(page);
    const asked = await chooseFilter(page, 'priority', 'priority', { id: 'ROUTINE', name: 'Routine' });
    expect(asked.searchParams.getAll('priority')).toEqual(['ROUTINE']);
    await expect(rows(page).filter({ hasText: 'Routine' })).toHaveCount((await pending(page, { priority: 'ROUTINE', pageSize: 20 })).items.length);
  });

  test('TC-WPP-05: every priority level can be asked for, and answers only itself', async ({ page }) => {
    for (const priority of ['ROUTINE', 'ASAP', 'STAT', 'TIMED', 'FUTURE_STAT']) {
      const { items } = await allRows(page, { priority }, 300);
      expect(items.every((i) => i.priority === priority), `${priority} answers only ${priority}`).toBe(true);
    }
    const bad = await pendingRaw(page, { priority: 'NOPE' });
    expect(bad.status(), 'an unknown priority is refused, not ignored').toBe(400);
  });

  test('TC-WPP-08: the priority filter shows distinct names, not codes', async ({ page }) => {
    await seedOrder(page, 'WPP08');
    await openWorkplan(page);
    const box = filterBox(page, 'priority');
    await box.click();
    const menu = await box.getAttribute('aria-controls');
    const options = page.locator(`[id="${menu}"] [role="option"]`);
    await expect(options.filter({ hasText: /^\s*Routine\s*$/ }), 'the seeded order is Routine').toHaveCount(1);
    const labels = (await options.allInnerTexts()).map((t) => t.trim());
    expect(new Set(labels).size, labels.join(', ')).toBe(labels.length);
    expect(labels.filter((l) => /_|sample\.priority/.test(l)), 'no raw code or key').toEqual([]);
  });
});

test.describe('Workplan interaction (J-DEEP, N-DEEP)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  test('TC-J-DEEP-01: choosing a test sends its id, and the list shows that test alone', async ({ page }) => {
    await seedOrder(page, 'JD01');
    await openWorkplan(page);
    const option = (await pending(page)).tests.find((t) => t.id === SEED_TEST);
    expect(option, 'the seeded test is offered').toBeTruthy();
    const asked = await chooseFilter(page, 'test', 'testId', option!);
    expect(asked.searchParams.getAll('testId')).toEqual([option!.id]);
    const answer = await pending(page, { testId: option!.id, pageSize: 20 });
    await expect(rows(page)).toHaveCount(answer.items.length);
    await expect(rows(page).filter({ hasText: option!.name })).toHaveCount(answer.items.length);
  });

  test('TC-J-DEEP-02: choosing a panel sends its id', async ({ page }) => {
    const panel = somePanel(await pending(page));
    await openWorkplan(page);
    const asked = await chooseFilter(page, 'panel', 'panelId', panel);
    expect(asked.searchParams.getAll('panelId')).toEqual([panel.id]);
  });

  test('TC-N-DEEP-01: the test filter drops no test that has work waiting', async ({ page }) => {
    await seedOrder(page, 'ND01');
    const { first, items } = await allRows(page, {}, 10_000);
    const offered = new Set(first.tests.map((t) => t.id));
    expect([...new Set(items.filter((i) => !offered.has(i.testId)).map((i) => `${i.testName} (${i.testId})`))],
      'tests on the list that the filter does not offer').toEqual([]);
  });

  test('TC-N-DEEP-02: a filter nothing matches says so, and Clear filters brings the list back', async ({ page }) => {
    await seedOrder(page, 'ND02');
    await openWorkplan(page, '/Workplan?testId=99999999');
    await expect(page.getByText('No pending tests found')).toBeVisible();
    await expect(rows(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(rows(page).first()).toBeVisible({ timeout: 30_000 });
  });
});

/** OGC-1647 asked that paging lose nothing on paper; the same question of the new page and list. */
test.describe('Workplan paging, total and print (OGC-1647, OGC-1807)', () => {
  const PAGE = 20;

  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN.user, ADMIN.pass);
  });

  /** A test filter whose answer spans more than one page and is still quick to print. */
  async function longList(page: Page) {
    for (const t of (await pending(page)).tests) {
      const { total } = await pending(page, { testId: t.id, pageSize: 1 });
      if (total > PAGE && total <= 3 * MAX_PAGE) return { test: t, total };
    }
    return null;
  }

  test('TC-WPP-09: a list longer than one page says how many tests it holds', async ({ page }) => {
    const list = await longList(page);
    test.skip(!list, `no test on this instance has between ${PAGE + 1} and ${3 * MAX_PAGE} pending`);
    await openWorkplan(page, `/Workplan?testId=${list!.test.id}`);
    await expect(rows(page), 'a full first page').toHaveCount(PAGE);
    await expect(page.getByRole('button', { name: `Print list (${list!.total})`, exact: true })).toBeEnabled();
  });

  test('TC-WPP-10: Print list prints every page of the filter, with no batch', async ({ page }) => {
    const list = await longList(page);
    test.skip(!list, `no test on this instance has between ${PAGE + 1} and ${3 * MAX_PAGE} pending`);
    const { items } = await allRows(page, { testId: list!.test.id });
    await openWorkplan(page, `/Workplan?testId=${list!.test.id}`);
    await page.getByRole('button', { name: `Print list (${list!.total})`, exact: true }).click();
    await expect(page).toHaveURL(/\/Workplan\/print\?/);
    const printed = page.locator('[data-testid^="workplan-print-row-"]');
    await expect(printed, 'every pending test of the filter').toHaveCount(list!.total, { timeout: 60_000 });
    const ids = await printed.evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!.replace('workplan-print-row-', '')));
    expect(ids.sort()).toEqual(items.map((i) => i.analysisId).sort());
  });
});
