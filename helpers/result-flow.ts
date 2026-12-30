/**
 * helpers/result-flow.ts
 *
 * One order from entry to release, for cases about what a result sets off: alerts, notices,
 * notes, signatures. Everything is seeded per run (test, patient, site, provider), so nothing
 * depends on the instance's own catalog and no rule or note of another run can match.
 *
 * Two server differences are handled here, because each one made a correct product look broken
 * on testing (30 Dec 2026):
 *  - Electronic signatures are on there and off in CI. `saveAndSign` signs only when asked,
 *    including the first-time certification a new user gets.
 *  - Lab numbers are alphanumeric there and SHOWN with dashes (2600080T reads 26-000-80T).
 *    Compare with `sameLab` / `labPattern`, never with the raw number.
 */
import { randomInt } from 'node:crypto';
import { expect, type Browser, type Locator, type Page, type Response } from '@playwright/test';
import { api, labUnitId, ready, sampleTypeId } from './ci-fixtures';
import { ADMIN, BASE } from './test-helpers';

export const RUN = Date.now().toString(36);
const SLOW = 60_000;
/** Who signs on a page `unitUser` opened; every other page signs as the admin. */
const signers = new WeakMap<Page, string>();

export const letters = (n: number) =>
  Array.from({ length: n }, () => String.fromCharCode(65 + randomInt(26))).join('');

/** Matches a lab number with or without the display dashes. */
export const labPattern = (labNo: string) => new RegExp([...labNo.replace(/-/g, '')].join('-?'));
export const sameLab = (text: string, labNo: string) => labPattern(labNo).test(text);

export async function ok(page: Page, method: string, path: string, body?: unknown, want = [200, 201]) {
  const r = await api(page, method, path, body);
  expect(want, `${method} ${path}: ${r.status} ${r.text}`).toContain(r.status);
  return r.body;
}

// ── seeding ─────────────────────────────────────────────────────────────────

export type SeededTest = { id: string; name: string; unitId: string };

/** An active numeric Serum test: normal 20 to 80, critical below 10 or above 90, valid 0 to 100. */
export async function seedRangedTest(page: Page, label: string): Promise<SeededTest> {
  await ready(page);
  const name = `QA ${label} ${RUN}${letters(2)}`;
  const unitId = await labUnitId(page);
  const serum = await sampleTypeId(page);
  const made = await ok(page, 'POST', '/test-catalog/tests', {
    name, reportingName: name, code: `Q${name.replace(/\W/g, '').slice(-10)}`, description: name,
    domain: 'CLINICAL', labUnitId: unitId, sampleTypeIds: [serum], orderable: true,
  });
  const id = String(made.testId);
  const parts = await ok(page, 'PUT', `/test-catalog/tests/${id}/sample-results`, {
    testId: id,
    components: [{
      code: 'PRIMARY', label: name, displayOrder: 0, resultType: 'N', isPrimary: true,
      showOnReport: true, interpretations: [], options: [],
    }],
  });
  await ok(page, 'PUT', `/test-catalog/tests/${id}/ranges`, {
    testId: id,
    ranges: [{
      componentId: parts.components[0].id, gender: null, minAge: 0, maxAge: null,
      lowNormal: 20, highNormal: 80, lowCritical: 10, highCritical: 90, lowValid: 0, highValid: 100,
    }],
  });
  await ok(page, 'POST', `/test-catalog/tests/${id}/activate`, {});
  return { id, name, unitId: String(unitId) };
}

/** LIMS rule: deactivate, never delete. Turns the test's alert rules off too. */
export async function retireTest(page: Page, test: SeededTest | undefined) {
  if (!test) return;
  for (const rule of (await api(page, 'GET', `/test-catalog/${test.id}/alerts`)).body ?? []) {
    if (rule.enabled) await setRule(page, test.id, rule.id, { enabled: false });
  }
  const info = (await api(page, 'GET', `/test-catalog/tests/${test.id}/basic-info`)).body;
  if (info) await api(page, 'PUT', `/test-catalog/tests/${test.id}/basic-info`, { ...info, active: false, orderable: false });
}

export type Provider = { shownAs: string; email: string; fhirUuid: string; lastName: string };
export async function seedProvider(page: Page): Promise<Provider> {
  await ready(page);
  const lastName = `Qaprov${letters(6)}`;
  const email = `dr.${lastName.toLowerCase()}@example.org`;
  const saved = await ok(page, 'POST', '/Provider/FhirUuid?fhirUuid=', {
    person: { lastName, firstName: 'Daniel', email, workPhone: '' }, active: true,
  });
  return { shownAs: `${lastName}, Daniel`, email, fhirUuid: saved.fhirUuid, lastName };
}
export async function retireProvider(page: Page, p: Provider | undefined) {
  if (!p) return;
  await api(page, 'POST', `/Provider/FhirUuid?fhirUuid=${p.fhirUuid}`, {
    fhirUuid: p.fhirUuid, person: { lastName: p.lastName, firstName: 'Daniel', email: p.email, workPhone: '' }, active: false,
  });
}

export type Site = { id: string; name: string; wardId: string; wardName: string; generalEmail: string };
/** A referring clinic with one ward, as Locations and Organizations adds them. */
export async function seedSite(page: Page): Promise<Site> {
  await ready(page);
  const lists = await ok(page, 'GET', '/locations/lists');
  const type = lists.facilityTypes.find((t: { name: string }) => /^referring clinic$/i.test(t.name));
  expect(type, 'the referring clinic facility type').toBeTruthy();
  const tag = `${RUN}${letters(3)}`;
  const name = `QA Site ${tag}`;
  const generalEmail = `general.${tag.toLowerCase()}@example.org`;
  const made = await ok(page, 'POST', '/locations/organizations', {
    kind: 'facility', name, typeIds: [type.id], email: generalEmail, identifiers: [],
  });
  const id = String(made.detail.row.id);
  const wardName = `QA Ward ${tag}`;
  const ward = await ok(page, 'POST', `/locations/organizations/${id}/wards`, {
    name: wardName, serviceType: lists.serviceTypes[0].id,
  });
  return { id, name, wardId: String(ward.id), wardName, generalEmail };
}
export async function retireSite(page: Page, site: Site | undefined) {
  if (site) await api(page, 'POST', '/locations/organizations/active', { ids: [site.id], active: false, includeChildren: true });
}

export type Patient = Record<'patientPK' | 'firstName' | 'lastName' | 'nationalId' | 'gender' | 'birthDate', string>;
export async function seedPatient(page: Page, email?: string): Promise<Patient> {
  await ready(page);
  // Random letters: names reject digits, and the name search is fuzzy, so no shared stem.
  const p = {
    firstName: letters(10), lastName: letters(12), nationalId: `QARF${Date.now()}${letters(3)}`,
    gender: 'F', birthDate: '05/05/1985', // day equals month, so it reads the same in every locale
  };
  const saved = await ok(page, 'POST', '/PatientManagement', {
    patientPK: '', patientUpdateStatus: 'ADD', firstName: p.firstName, lastName: p.lastName,
    nationalId: p.nationalId, subjectNumber: '', gender: p.gender, birthDateForDisplay: p.birthDate,
    ...(email ? { email } : {}), idDocuments: [],
    patientContact: { person: { firstName: '', lastName: '', primaryPhone: '', email: '' } },
  });
  return { ...p, patientPK: String(saved.patientId) };
}

export async function seedOrder(
  page: Page,
  o: { patient: Patient; tests: SeededTest[]; site: Site; provider: Provider; ward?: boolean; priority?: 'ROUTINE' | 'STAT' },
): Promise<string> {
  await ready(page);
  const form = await ok(page, 'GET', '/SamplePatientEntry');
  const provider = form.sampleOrderItems.providersList.find((p: { value: string }) => p.value === o.provider.shownAs);
  expect(provider, `Add Order lists the provider ${o.provider.shownAs}`).toBeTruthy();
  const labNo = String((await ok(page, 'GET', '/SampleEntryGenerateScanProvider')).body ?? '');
  expect(labNo, 'a generated lab number').not.toBe('');
  const serum = await sampleTypeId(page);
  await ok(page, 'POST', '/SamplePatientEntry', {
    rememberSiteAndRequester: false, currentDate: form.currentDate, patientUpdateStatus: 'NO_ACTION',
    referralItems: [], warning: false, useReferral: false,
    sampleXML: `<?xml version="1.0" encoding="utf-8"?><samples><sample sampleID='${serum}' date='' time='' collector='' quantity='' uom='' `
      + `tests='${o.tests.map((t) => t.id).join(',')}' testSectionMap='' testSampleTypeMap='' panels='' rejected='false' rejectReasonId='' `
      + `initialConditionIds='' storageLocationId='' storageLocationType='' storagePositionCoordinate='' gpsLatitude='' gpsLongitude='' `
      + `gpsAccuracy='' gpsCaptureMethod='' numOrderLabels='1' numSpecimenLabels='1'/></samples>`,
    patientProperties: {
      patientPK: o.patient.patientPK, patientUpdateStatus: 'NO_ACTION', firstName: o.patient.firstName,
      lastName: o.patient.lastName, nationalId: o.patient.nationalId, gender: o.patient.gender,
      birthDateForDisplay: o.patient.birthDate,
    },
    sampleOrderItems: {
      labNo, requestDate: form.currentDate, receivedDateForDisplay: form.currentDate, receivedTime: '09:00',
      nextVisitDate: '', priority: o.priority ?? 'ROUTINE', referringSiteId: o.site.id,
      referringSiteDepartmentId: o.ward ? o.site.wardId : '', providerId: provider.id,
      providerPersonId: provider.id, programId: '', modified: true, sampleId: '',
    },
    initialSampleConditionList: [], testSectionList: [],
  });
  const saved = await ok(page, 'GET', `/order/search?labNumber=${encodeURIComponent(labNo)}`);
  expect(saved.patientProperties?.patientPK, `order ${labNo} is saved on its patient`).toBe(o.patient.patientPK);
  return labNo;
}

/** An active non-admin user with one lab-unit role in one unit, logged in on a page of its own. */
export async function unitUser(page: Page, browser: Browser, unitId: string, role: 'Results' | 'Validation') {
  await ready(page);
  const form = await ok(page, 'GET', '/UnifiedSystemUser');
  const roleId = form.labUnitRoles.find((r: { roleName: string }) => r.roleName === role)?.roleId;
  expect(roleId, `the ${role} lab unit role`).toBeTruthy();
  const login = `qa${role.toLowerCase()}${letters(8)}`;
  await ok(page, 'POST', '/UnifiedSystemUser', {
    userLoginName: login, userPassword: ADMIN.pass, confirmPassword: ADMIN.pass, userFirstName: role,
    userLastName: login, expirationDate: form.expirationDate, timeout: form.timeout, accountActive: 'Y',
    accountDisabled: 'N', accountLocked: 'N', allowCopyUserRoles: 'N', selectedRoles: [],
    selectedTestSectionLabUnits: { [unitId]: [roleId] },
  });
  const context = await browser.newContext({ baseURL: BASE, ignoreHTTPSErrors: true, storageState: { cookies: [], origins: [] } });
  const own = await context.newPage();
  signers.set(own, login);
  await own.goto('/login');
  await own.locator('#loginName').fill(login);
  await own.locator('#password').fill(ADMIN.pass);
  await own.locator('[data-cy="loginButton"]').click();
  await expect(own).toHaveURL(/\/$/, { timeout: SLOW });
  await ready(own);
  return { page: own, login, close: () => context.close() };
}

export const notificationsOf = async (page: Page): Promise<string[]> =>
  (await ok(page, 'GET', '/notifications')).map((n: { message: string }) => n.message);

// ── alert rules and what was sent ───────────────────────────────────────────

const RULE = {
  name: '', enabled: true, triggerType: 'ALL', triggerValue: null, componentId: null, sampleTypeId: null,
  notifySms: false, notifyEmail: true, notifyOrderingPhysician: false, notifyPatient: false,
  notifyReferringFacility: false, notifyCustomPhone: null, notifyCustomEmail: null, notifyRoleId: null,
  acknowledgmentRequired: false, distributionListIds: [] as string[],
};
export async function addRule(page: Page, testId: string, over: Partial<Record<keyof typeof RULE, unknown>>): Promise<string> {
  return String((await ok(page, 'POST', `/test-catalog/${testId}/alerts`, { ...RULE, ...over })).id);
}
export async function setRule(page: Page, testId: string, ruleId: string, over: Record<string, unknown>) {
  const stored = (await ok(page, 'GET', `/test-catalog/${testId}/alerts`)).find((r: { id: string }) => r.id === ruleId);
  expect(stored, `rule ${ruleId} is still stored`).toBeTruthy();
  const body = Object.fromEntries(Object.keys(RULE).map((k) => [k, stored[k]]));
  await ok(page, 'PUT', `/test-catalog/${testId}/alerts/${ruleId}`, { ...body, version: stored.version, ...over });
}

export type Sent = {
  ruleName: string; recipientType: string; recipientDisplayName: string;
  recipientEmail: string | null; recipientPhone: string | null;
  channels: { channel: string; status: string; errorMessage: string | null }[];
};
export async function sentFor(page: Page, labNo: string, product: 'ALERT' | 'NOTICE'): Promise<Sent[]> {
  return (await ok(page, 'GET', `/delivery/messages?product=${product}&labNo=${encodeURIComponent(labNo)}&page=1&pageSize=50`)).rows;
}
/** Waits for `count` messages, then checks no extra one follows. */
export async function expectSent(page: Page, labNo: string, product: 'ALERT' | 'NOTICE', count: number): Promise<Sent[]> {
  await expect.poll(async () => (await sentFor(page, labNo, product)).length, { timeout: SLOW, message: `${product} messages for ${labNo}` }).toBe(count);
  await page.waitForTimeout(3_000);
  const rows = await sentFor(page, labNo, product);
  expect(rows, `no further ${product} message for ${labNo}`).toHaveLength(count);
  return rows;
}

// ── screens ─────────────────────────────────────────────────────────────────

/** Clicks, signs if a signature dialog opens (certifying first if asked), returns the save's response. */
export async function saveAndSign(page: Page, click: () => Promise<void>, isSave: (r: Response) => boolean): Promise<Response> {
  let saved: Response | undefined;
  const heard = page.waitForResponse(isSave, { timeout: SLOW }).then((r) => (saved = r));
  heard.catch(() => undefined);
  await click();
  await expect(async () => {
    if (saved) return;
    await signOnce(page);
    expect(saved, 'the save was sent').toBeTruthy();
  }).toPass({ timeout: SLOW, intervals: [300] });
  return heard;
}

/** One pass over an open signature dialog. Does nothing when none is open. */
export async function signOnce(page: Page) {
  const dialog = page.getByRole('dialog').filter({ has: page.locator('input[type="password"]:visible') }).first();
  const pw = dialog.locator('input[type="password"]:visible').first();
  if (!(await pw.isVisible())) return;
  const certify = dialog.locator('label[for="certification-acknowledgement"]');
  if (await certify.isVisible()) {
    if (!(await dialog.getByRole('checkbox').first().isChecked())) await certify.click();
    await pw.fill(ADMIN.pass);
    await dialog.getByRole('button', { name: /certify/i }).click({ timeout: 5_000 });
    return;
  }
  const user = dialog.locator('#signature-username');
  if (await user.isVisible() && await user.isEditable()) await user.fill(signers.get(page) ?? ADMIN.user);
  if (!(await pw.inputValue())) await pw.fill(ADMIN.pass);
  const sign = dialog.getByRole('button', { name: 'Sign', exact: true });
  if (await sign.isEnabled()) await sign.click({ timeout: 5_000 });
}

export const resultField = (page: Page, test: SeededTest): Locator =>
  resultRow(page, test).locator('input[id^="unifiedResultValue-"]');
export const resultRow = (page: Page, test: SeededTest): Locator =>
  page.getByRole('main').getByRole('row').filter({ hasText: test.name }).first();

export async function openResults(page: Page, labNo: string, test: SeededTest) {
  await page.goto(`/Results?accessionNumber=${encodeURIComponent(labNo)}`, { waitUntil: 'domcontentloaded' });
  await expect(resultRow(page, test), `the Results page lists ${test.name}`).toBeVisible({ timeout: SLOW });
}

export const isResultSave = (r: Response) =>
  /\/rest\/results-entry\/analysis\/[^/]+\/result/.test(r.url()) && r.request().method() === 'POST';

/** Enters a result on the Results page, or corrects one already saved. */
export async function enterResult(page: Page, labNo: string, test: SeededTest, value: string) {
  await openResults(page, labNo, test);
  const row = resultRow(page, test);
  const field = resultField(page, test);
  const edit = row.getByRole('button', { name: 'Edit', exact: true });
  await expect(field.or(edit).first()).toBeVisible({ timeout: SLOW });
  if (!(await field.isVisible()) || (await edit.isVisible())) await edit.click();
  await field.fill(value);
  const saved = await saveAndSign(page, () => row.getByRole('button', { name: 'Save', exact: true }).click(), isResultSave);
  expect(saved.status(), 'the result is saved').toBeLessThan(300);
}

/** Opens the validation queue for one order, or for a range written `from..to`. */
export async function openQueue(page: Page, search: string) {
  await page.goto('/validation?type=order', { waitUntil: 'domcontentloaded' });
  const box = page.locator('#validationSearch');
  await expect(box).toBeVisible({ timeout: SLOW });
  await box.fill(search);
  const read = page.waitForResponse((r) => r.url().includes('/rest/AccessionValidation?'), { timeout: SLOW });
  await page.getByTestId('validation-load').click();
  await read;
  await expect(page.getByTestId('LabNo').first()).toBeVisible({ timeout: SLOW });
}

/** Validates and releases one order's result of one test through its review panel. */
export async function release(page: Page, labNo: string, test: SeededTest) {
  await openQueue(page, labNo);
  await releaseShown(page, labNo, test);
}
export async function releaseShown(page: Page, labNo: string, test: SeededTest) {
  await page.getByRole('main').getByRole('row')
    .filter({ has: page.getByTestId('LabNo').filter({ hasText: labPattern(labNo) }) })
    .filter({ hasText: test.name })
    .getByRole('button', { name: /expand row/i }).first().click();
  const button = page.getByRole('button', { name: 'Validate & release' }).first();
  await expect(button).toBeVisible();
  await saveAndSign(page, () => button.click(),
    (r) => /\/AccessionValidation\/analysis\/[^/]+\/release/.test(r.url()) && r.request().method() === 'POST')
    .then((r) => expect(r.status(), 'the release is accepted').toBeLessThan(300));
}

/** Opens the review panel of one order's first waiting result. */
export async function openReview(page: Page, labNo: string) {
  await openQueue(page, labNo);
  await page.getByRole('main').getByRole('button', { name: /expand row/i }).first().click();
  await expect(page.getByRole('button', { name: 'Validate & release' }).first()).toBeVisible();
}
