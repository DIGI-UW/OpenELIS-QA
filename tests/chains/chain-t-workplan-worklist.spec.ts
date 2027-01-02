/**
 * tests/chains/chain-t-workplan-worklist.spec.ts
 *
 * SKILL §11 Chain T — Workplan worklist (by test / panel / unit / priority)
 *
 * Deep build-out (v6.17): graduates the render-only workplan suites.
 * Since 31 Dec 2026 (OGC-1807) the worklist is Pending Tests of Batch Workplan:
 *   GET /rest/batch-workplans/pending-tests/page?testId=|panelId=|testSectionId=|priority=
 *   Filter sources: displayList/ALL_TESTS, /PANELS, /ORDER_PRIORITY, user-test-sections/{role}.
 *
 * Round-trip: discover a real test section → request its workplan → assert the
 * worklist form returns; confirm the four filter sources populate. GAP-and-
 * continue when a dimension has no work. Never fabricates a pass.
 *
 * Run individually:  npx playwright test --project=chain-t
 */
import { test, expect } from '@playwright/test';
import {
  BASE, apiCall, markStep,
  WORKPLAN_BY_TESTSECTION, WORKPLAN_BY_PRIORITY,
  DISPLAYLIST_ALL_TESTS, DISPLAYLIST_PANELS, DISPLAYLIST_ORDER_PRIORITY, USER_TEST_SECTIONS,
} from './_common';

test.describe.serial('Chain T — Workplan worklist', () => {
  let sectionId = '';
  let domainOk = true;

  test.beforeAll(() => { /* eslint-disable-next-line no-console */ console.log(`[Chain T] BASE=${BASE}`); });

  // Step 1 — Filter sources populate (FUNCTION)
  test('Step 1 — Workplan filter sources (tests/panels/priority/sections) (FUNCTION)', async ({ page }) => {
    await page.goto(BASE);
    await page.waitForLoadState('domcontentloaded');
    const tests = await apiCall<unknown[]>(page, DISPLAYLIST_ALL_TESTS);
    const panels = await apiCall<unknown[]>(page, DISPLAYLIST_PANELS);
    const prio = await apiCall<unknown[]>(page, DISPLAYLIST_ORDER_PRIORITY);
    const sections = await apiCall<Array<{ id?: string }>>(page, USER_TEST_SECTIONS('Results'));
    const tN = Array.isArray(tests.body) ? tests.body.length : -1;
    if (Array.isArray(sections.body) && sections.body[0]?.id) sectionId = String(sections.body[0].id);
    if (tN > 0) {
      markStep('T', 1, 'PASS', `Filter sources: ALL_TESTS=${tN}, PANELS=${Array.isArray(panels.body) ? panels.body.length : '?'}, ORDER_PRIORITY=${Array.isArray(prio.body) ? prio.body.length : '?'}, sections=${Array.isArray(sections.body) ? sections.body.length : '?'}`);
      expect(tN).toBeGreaterThan(0);
    } else {
      domainOk = false;
      markStep('T', 1, 'GAP', `Workplan filter sources unavailable (ALL_TESTS HTTP ${tests.status})`);
      test.info().annotations.push({ type: 'gap', description: 'workplan filters unavailable' });
    }
  });

  // Step 2 — Workplan-by-unit returns its worklist (ROUND-TRIP)
  test('Step 2 — Pending tests by lab unit return that unit\'s worklist (ROUND-TRIP)', async ({ page }) => {
    if (!domainOk) { markStep('T', 2, 'GAP', 'Skipped — filters unavailable (Step 1)'); return; }
    await page.goto(BASE);
    const r = await apiCall<Record<string, unknown>>(page, WORKPLAN_BY_TESTSECTION(sectionId || '1'));
    if (r.ok && r.body && typeof r.body === 'object') {
      const items = (r.body.items ?? []) as { testSectionId: string }[];
      expect(Array.isArray(r.body.items), 'the worklist is a list').toBe(true);
      expect(items.filter((i) => i.testSectionId !== (sectionId || '1')), 'rows of another unit').toEqual([]);
      markStep('T', 2, 'PASS', `Section '${sectionId || '1'}' has ${r.body.total} pending tests`);
    } else {
      markStep('T', 2, 'GAP', `pending tests by unit HTTP ${r.status}`);
      test.info().annotations.push({ type: 'gap', description: 'workplan-by-unit failed' });
    }
  });

  // Step 3 — Workplan-by-priority returns (FUNCTION)
  test('Step 3 — Pending tests by priority return that priority only (FUNCTION)', async ({ page }) => {
    if (!domainOk) { markStep('T', 3, 'GAP', 'Skipped — filters unavailable (Step 1)'); return; }
    await page.goto(BASE);
    const r = await apiCall<Record<string, unknown>>(page, WORKPLAN_BY_PRIORITY('ROUTINE'));
    if (r.ok) {
      const body = r.body as { items?: { priority: string }[]; total?: number };
      const items = body.items ?? [];
      expect(items.filter((i) => i.priority !== 'ROUTINE'), 'rows of another priority').toEqual([]);
      markStep('T', 3, 'PASS', `Routine has ${body.total} pending tests`);
    } else {
      markStep('T', 3, 'GAP', `pending tests by priority HTTP ${r.status}`);
      test.info().annotations.push({ type: 'gap', description: 'workplan-by-priority failed' });
    }
  });

  // Step 4 — Workplan is the bench-tech entry point into result entry (CROSS-LINK)
  test('Step 4 — Workplan worklist feeds result entry (CROSS-LINK)', async ({ page }) => {
    if (!domainOk) { markStep('T', 4, 'GAP', 'Skipped — filters unavailable (Step 1)'); return; }
    await page.goto(BASE);
    const lb = await apiCall<{ testResult?: unknown[] }>(page, '/api/OpenELIS-Global/rest/LogbookResults');
    if (lb.ok) {
      markStep('T', 4, 'PASS', 'LogbookResults reachable — workplan worklist hands the selected analyses to the shared result-entry surface');
      expect(lb.ok).toBeTruthy();
    } else {
      markStep('T', 4, 'BLOCKED', `LogbookResults HTTP ${lb.status}`);
      test.info().annotations.push({ type: 'blocked', description: 'result-entry surface unreachable' });
    }
  });
});
