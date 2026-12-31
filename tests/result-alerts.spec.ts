/**
 * tests/result-alerts.spec.ts  (OGC-1506, OGC-1503)
 *
 * What a released result sends, to whom, and when. Every case goes from the order to the
 * Sent Messages record, because a rule that saves proves nothing about who is told.
 * Catalogue: release-3.4-feature-cases.md (TC-RALERT).
 *
 * The delivery channels are never changed: the cases read who a message was FOR, which is
 * recorded whether or not the site can send email.
 */
import { test, expect, type Page } from '@playwright/test';
import {
  RUN, addRule, enterResult, expectSent, labPattern, notificationsOf, ok, openQueue, release, releaseShown,
  retireProvider, retireSite, retireTest, sameLab, seedOrder, seedPatient, seedProvider, seedRangedTest, seedSite,
  sentFor, setRule, unitUser, type Provider, type SeededTest, type Site,
} from '../helpers/result-flow';
import { api, ready } from '../helpers/ci-fixtures';

const LISTS = '/notification/distribution-lists';
const alertsPage = (id: string) => `/MasterListsPage/TestCatalogEditor/${id}/alerts`;

test.describe('Alerts and notices a released result sends (TC-RALERT)', () => {
  test.describe.configure({ timeout: 300_000 });
  let subject: SeededTest;
  let site: Site;
  let provider: Provider;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(180_000);
    const page = await browser.newPage({ storageState: '.auth/user.json', ignoreHTTPSErrors: true });
    subject = await seedRangedTest(page, 'Alert');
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
  // One case's rules must not answer for the next one.
  test.afterEach(async ({ page }) => {
    await ready(page);
    for (const rule of (await api(page, 'GET', `/test-catalog/${subject.id}/alerts`)).body ?? []) {
      if (rule.enabled) await setRule(page, subject.id, rule.id, { enabled: false });
    }
  });

  const order = async (page: Page, over: Partial<Parameters<typeof seedOrder>[1]> = {}) =>
    seedOrder(page, { patient: await seedPatient(page), tests: [subject], site, provider, ...over });

  test('TC-RALERT-01: a rule turned off in the editor is kept, hidden and sends nothing; turned on again it sends', async ({ page }) => {
    await ready(page);
    const name = `QA off ${RUN}`;
    const ruleId = await addRule(page, subject.id, { name, notifyCustomEmail: `off.${RUN}@example.org` });
    const row = page.getByTestId(`alert-row-${ruleId}`);
    await page.goto(alertsPage(subject.id));
    await expect(row).toContainText(name, { timeout: 60_000 });
    await expect(page.getByTestId('alerts-section').getByRole('button', { name: /delete/i }), 'no Delete is offered').toHaveCount(0);
    await row.getByRole('button', { name: 'Turn off rule' }).click();
    await expect(row, 'an off rule is hidden').toHaveCount(0);

    const quiet = await order(page);
    await enterResult(page, quiet, subject, '50');
    await release(page, quiet, subject);

    await page.goto(alertsPage(subject.id));
    await page.locator('#alerts-show-inactive_label').click();
    await row.getByRole('button', { name: 'Turn on rule' }).click();
    await expect(row.getByRole('button', { name: 'Turn off rule' })).toBeVisible();

    const loud = await order(page);
    await enterResult(page, loud, subject, '50');
    await release(page, loud, subject);
    const sent = await expectSent(page, loud, 'ALERT', 1);
    expect(sent[0].ruleName).toBe(name);
    // Read last: the later order has been answered, so silence here is not just slowness.
    expect(await sentFor(page, quiet, 'ALERT'), 'the rule sent nothing while it was off').toEqual([]);
  });

  test('TC-RALERT-02: a rule naming two distribution lists tells each active member once, and never an inactive one', async ({ page }) => {
    await ready(page);
    const shared = `shared.${RUN}@example.org`;
    const second = `second.${RUN}@example.org`;
    const gone = `gone.${RUN}@example.org`;
    const listIds: string[] = [];
    try {
      for (const [label, emails] of [['A', [shared, gone]], ['B', [shared, second]]] as const) {
        const id = String((await ok(page, 'POST', LISTS, { name: `QA list ${label} ${RUN}`, description: '', mayReceiveIdentifiers: false })).id);
        listIds.push(id);
        for (const email of emails) await ok(page, 'POST', `${LISTS}/${id}/members`, { name: `Officer ${email.split('.')[0]}`, email });
      }
      // The member is deactivated on the page, the way an administrator does it.
      const listName = `QA list A ${RUN}`;
      await page.goto('/MasterListsPage/notificationTriggerConfig/lists');
      const listRow = page.getByTestId(`list-row-${listIds[0]}`);
      await expect(listRow).toContainText('2 members', { timeout: 60_000 });
      await page.getByRole('button', { name: `Show the members of ${listName}` }).click();
      const member = page.locator('[data-testid^="member-row-"]').filter({ hasText: gone });
      await member.getByRole('button', { name: 'Deactivate' }).click();
      await expect(member, 'an inactive member is hidden').toHaveCount(0);
      await expect(listRow).toContainText('1 member');

      await addRule(page, subject.id, { name: `QA lists ${RUN}`, distributionListIds: listIds });
      const labNo = await order(page);
      await enterResult(page, labNo, subject, '51');
      expect(await sentFor(page, labNo, 'ALERT'), 'nothing goes out before validation').toEqual([]);
      await release(page, labNo, subject);
      const sent = await expectSent(page, labNo, 'ALERT', 2);
      expect(sent.map((s) => s.recipientEmail).sort()).toEqual([second, shared].sort());
    } finally {
      for (const id of listIds) {
        const l = (await api(page, 'GET', `${LISTS}/${id}`)).body;
        await api(page, 'PUT', `${LISTS}/${id}`, { version: l.version, name: l.name, description: l.description, mayReceiveIdentifiers: l.mayReceiveIdentifiers, active: false });
      }
    }
  });

  test('TC-RALERT-03: the ordering clinician is alerted by email, and the channel with no address says so in Sent Messages', async ({ page }) => {
    await ready(page);
    await addRule(page, subject.id, { name: `QA clinician ${RUN}`, notifyOrderingPhysician: true, notifySms: true });
    const labNo = await order(page);
    await enterResult(page, labNo, subject, '52');
    await release(page, labNo, subject);
    const sent = await expectSent(page, labNo, 'ALERT', 2);
    expect(sent.every((s) => s.recipientType === 'ORDERING_PROVIDER' && s.recipientDisplayName === provider.shownAs)).toBe(true);
    expect(sent.map((s) => s.recipientEmail).filter(Boolean)).toEqual([provider.email]);

    await page.goto(`/SentMessages?product=alert&labNo=${encodeURIComponent(labNo)}`);
    const rows = page.locator('[data-testid^="sent-row-"]').filter({ hasText: provider.shownAs });
    await expect(rows).toHaveCount(2, { timeout: 60_000 });
    await expect(rows.filter({ hasText: 'No SMS address' })).toContainText('Skipped');
  });

  test('TC-RALERT-04: a facility alert goes to the report addresses of the site and its ward, never the general email', async ({ page }) => {
    await ready(page);
    const siteAddress = `results.${RUN}@example.org`;
    const wardAddress = `ward.${RUN}@example.org`;
    await page.goto(`/MasterListsPage/locations?id=${site.id}`);
    const form = page.getByTestId(`locations-form-${site.id}`);
    await expect(form).toBeVisible({ timeout: 60_000 });
    await form.getByRole('button', { name: `Edit ${site.wardName}`, exact: true }).click();
    const wardField = form.locator(`#ward-reportEmails-${site.wardId}`);
    await wardField.fill(wardAddress);
    await form.getByRole('row').filter({ has: page.locator(`#ward-reportEmails-${site.wardId}`) }).getByRole('button', { name: 'Save', exact: true }).click();
    await expect(form.getByTestId(`locations-ward-report-${site.wardId}`)).toHaveText(wardAddress);
    await form.locator(`#report-email-${site.id}`).fill(siteAddress);
    await form.getByTestId('locations-report-email-add').click();
    await expect(form.getByTestId('locations-report-emails')).toContainText(siteAddress);
    await form.getByTestId('locations-save').click();
    await expect.poll(async () => (await api(page, 'GET', `/locations/organizations/${site.id}`)).body?.reportEmails).toEqual([siteAddress]);

    await addRule(page, subject.id, { name: `QA facility ${RUN}`, notifyReferringFacility: true });
    const labNo = await order(page, { ward: true });
    await enterResult(page, labNo, subject, '53');
    await release(page, labNo, subject);
    const sent = await expectSent(page, labNo, 'ALERT', 2);
    expect(sent.map((s) => s.recipientEmail).sort(), `not ${site.generalEmail}`).toEqual([siteAddress, wardAddress].sort());
    expect(new Set(sent.map((s) => s.recipientDisplayName))).toEqual(new Set([site.name]));
  });

  test('TC-RALERT-05: a result a rule will send outside alerts its own unit and leads the queue until corrected or released', async ({ page, browser }) => {
    await ready(page);
    const units = await ok(page, 'GET', '/test-catalog/lab-units');
    const otherUnit = units.map((u: { id: string }) => String(u.id)).find((id: string) => id !== subject.unitId);
    const validator = await unitUser(page, browser, subject.unitId, 'Validation');
    const outsider = await unitUser(page, browser, otherUnit, 'Validation');
    try {
      await addRule(page, subject.id, { name: `QA priority ${RUN}`, triggerType: 'SPECIFIC_VALUE', triggerValue: '47', notifyCustomEmail: `officer.${RUN}@example.org` });
      const plain = await order(page);
      const priority = await order(page);
      await enterResult(page, plain, subject, '30');
      await enterResult(page, priority, subject, '47');

      const told = async (p: Page, labNo: string) => (await notificationsOf(p))
        .filter((m) => m.startsWith('Priority result waiting for validation') && sameLab(m, labNo)).length;
      await expect.poll(() => told(validator.page, priority), { timeout: 60_000 }).toBe(1);
      expect(await told(validator.page, plain), 'an ordinary result raises no priority alert').toBe(0);
      expect(await told(outsider.page, priority), 'a validator of another unit is not told').toBe(0);
      expect(await sentFor(page, priority, 'ALERT'), 'nothing leaves the lab before validation').toEqual([]);

      const labNos = validator.page.getByTestId('LabNo');
      const tag = (labNo: string) => validator.page.getByRole('main').getByRole('row')
        .filter({ has: labNos.filter({ hasText: labPattern(labNo) }) }).getByTestId('priority-alert-tag');
      const range = `${plain}..${priority}`;
      await openQueue(validator.page, range);
      await expect(labNos.first(), 'the priority result is first').toContainText(labPattern(priority));
      await expect(tag(priority)).toHaveText('Priority alert');
      await expect(tag(plain)).toHaveCount(0);

      await enterResult(page, priority, subject, '30');
      await openQueue(validator.page, range);
      await expect(labNos.first(), 'corrected, it loses its place').toContainText(labPattern(plain));
      await expect(tag(priority)).toHaveCount(0);

      await enterResult(page, priority, subject, '47');
      await openQueue(validator.page, range);
      await expect(tag(priority)).toBeVisible();
      await releaseShown(validator.page, priority, subject);
      await expectSent(page, priority, 'ALERT', 1);
    } finally {
      await validator.close();
      await outsider.close();
    }
  });

  test("TC-RALERT-06: a test's Patient messages setting saves at once and survives a reload", async ({ page }) => {
    await page.goto(alertsPage(subject.id));
    const setting = page.locator('#test-patient-messages');
    await expect(setting, 'a new test starts on request').toHaveValue('ON_REQUEST', { timeout: 60_000 });
    for (const [value, label] of [['NOTICE_ONLY', 'Ready notice only'], ['BY_DEFAULT', 'Result by default'], ['ON_REQUEST', 'Result when the order asks for it']]) {
      await setting.selectOption({ label });
      await expect.poll(async () => (await api(page, 'GET', `/test-catalog/${subject.id}/patient-messages`)).body?.patientMessages).toBe(value);
      await page.reload();
      await expect(setting).toHaveValue(value, { timeout: 60_000 });
    }
  });

  test('TC-RALERT-07: a patient gets one ready notice, after the last test is released; one with no email is recorded as Skipped', async ({ page }) => {
    const second = await seedRangedTest(page, 'Notice');
    try {
      for (const t of [subject, second]) {
        await page.goto(`/MasterListsPage/testNotificationConfig?testId=${t.id}`);
        const box = page.getByRole('checkbox', { name: 'Patient Email', exact: true });
        await expect(box).toBeVisible({ timeout: 60_000 });
        await page.locator('label[for="patientEmail"]').click();
        await expect(box).toBeChecked();
        const saved = page.waitForResponse((r) => r.url().endsWith('/rest/TestNotificationConfig') && r.request().method() === 'POST');
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        expect((await saved).status()).toBe(200);
      }
      const email = `patient.${RUN}@example.org`;
      const labNo = await order(page, { patient: await seedPatient(page, email), tests: [subject, second] });
      const unreachable = await seedPatient(page);
      const noEmail = await order(page, { patient: unreachable });
      await enterResult(page, labNo, subject, '40');
      await enterResult(page, labNo, second, '41');
      await enterResult(page, noEmail, subject, '42');

      await release(page, labNo, subject);
      await release(page, noEmail, subject);
      // The second order is answered first, so an early notice on the first would be here by now.
      const skipped = await expectSent(page, noEmail, 'NOTICE', 1);
      expect(skipped[0].channels[0]).toMatchObject({ status: 'SKIPPED', errorMessage: 'No Email address' });
      expect(await sentFor(page, labNo, 'NOTICE'), 'one test is still open').toEqual([]);

      await release(page, labNo, second);
      const sent = await expectSent(page, labNo, 'NOTICE', 1);
      expect(sent[0]).toMatchObject({ recipientType: 'PATIENT', recipientEmail: email });

      await page.goto(`/SentMessages?product=notice&labNo=${encodeURIComponent(noEmail)}`);
      const row = page.locator('[data-testid^="sent-row-"]').filter({ hasText: unreachable.lastName });
      await expect(row).toContainText('Skipped', { timeout: 60_000 });
      await expect(row).toContainText('No Email address');
    } finally {
      await retireTest(page, second);
    }
  });

  test("TC-RALERT-08: a STAT order tells its own unit's Results users, and its first result tells the validators once", async ({ page, browser }) => {
    await ready(page);
    const bench = await unitUser(page, browser, subject.unitId, 'Results');
    const validator = await unitUser(page, browser, subject.unitId, 'Validation');
    try {
      const labNo = await order(page, { priority: 'STAT' });
      const stat = async (p: Page, kind: 'Order' | 'Test Results') => (await notificationsOf(p))
        .filter((m) => m.startsWith(`STAT priority ${kind}`) && sameLab(m, labNo)).length;
      await expect.poll(() => stat(bench.page, 'Order'), { timeout: 60_000 }).toBe(1);
      expect(await stat(validator.page, 'Test Results'), 'no result yet').toBe(0);
      await enterResult(page, labNo, subject, '30');
      await expect.poll(() => stat(validator.page, 'Test Results'), { timeout: 60_000 }).toBe(1);
      await enterResult(page, labNo, subject, '31');
      expect(await stat(validator.page, 'Test Results'), 'a correction is not a new result').toBe(1);
    } finally {
      await bench.close();
      await validator.close();
    }
  });
});
