/**
 * helpers/batch-workplan.ts
 *
 * Batch Workplan (/Workplan) is the only workplan page since 31 Dec 2026 (OGC-1807, develop #5253,
 * #5914, #6005). The pages By Test, By Panel, By Unit and By Priority, and their /rest/WorkPlanBy*
 * endpoints (404 now), are gone; their jobs are the filters on the Pending Tests tab, all served by
 * GET /rest/batch-workplans/pending-tests/page.
 */
import { expect, type Page } from '@playwright/test';

export const PENDING_PATH = '/api/OpenELIS-Global/rest/batch-workplans/pending-tests/page';
/** The server refuses a larger page. */
export const MAX_PAGE = 100;

export type PendingRow = {
  analysisId: string; accessionNumber: string; testId: string; testName: string;
  testSectionId: string; testSectionName: string; panelId?: string; priority?: string;
};
export type Option = { id: string; name: string };
export type PendingPage = {
  items: PendingRow[]; total: number; tests: Option[]; panels: Option[]; units: Option[]; priorities: string[];
};
export type Query = Record<string, string | number>;

const qs = (q: Query) => new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)])).toString();

/** The endpoint's answer as it comes, for cases about refusals. */
export async function pendingRaw(page: Page, query: Query) {
  return page.request.get(`${PENDING_PATH}?${qs({ page: 1, pageSize: MAX_PAGE, ...query })}`);
}

/** One page of pending tests; fails on anything but 200. */
export async function pending(page: Page, query: Query = {}): Promise<PendingPage> {
  const r = await pendingRaw(page, query);
  expect(r.status(), `pending tests for ${qs(query) || 'no filter'}`).toBe(200);
  return r.json();
}

/** Open a workplan address and prove Batch Workplan rendered, not the SPA shell. */
export async function openWorkplan(page: Page, address = '/Workplan'): Promise<void> {
  const first = page.waitForResponse((r) => r.url().includes('/pending-tests/page'), { timeout: 60_000 });
  await page.goto(address, { waitUntil: 'domcontentloaded' });
  await first;
  await expect(page.getByRole('main').getByRole('heading', { name: 'Batch Workplan' })).toBeVisible({ timeout: 30_000 });
}

/** The data rows on screen (the empty state is a row too, but it has no checkbox). */
export const rows = (page: Page) => page.getByRole('main').locator('tbody tr').filter({ has: page.locator('input[id^="batch-workplan-"]') });

export type Filter = 'test' | 'panel' | 'unit' | 'priority';
export const filterBox = (page: Page, filter: Filter) => page.locator(`#batch-filter-${filter}-input, input#batch-filter-${filter}`).first();

/** Tick `label` in a filter, and return the address of the query that choice sent. */
export async function chooseFilter(page: Page, filter: Filter, param: string, option: Option): Promise<URL> {
  const box = filterBox(page, filter);
  await expect(box).toBeVisible({ timeout: 30_000 });
  const sent = page.waitForResponse((r) => r.url().includes('/pending-tests/page')
    && new URL(r.url()).searchParams.getAll(param).includes(option.id), { timeout: 30_000 });
  await box.click();
  await box.fill(option.name);
  const menu = await box.getAttribute('aria-controls');
  const exact = new RegExp(`^\\s*${option.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
  await page.locator(`[id="${menu}"] [role="option"]`).filter({ hasText: exact }).first().click();
  const r = await sent;
  await page.keyboard.press('Escape');
  return new URL(r.url());
}
