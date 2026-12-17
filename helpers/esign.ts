import { expect, type Page } from '@playwright/test';

/**
 * Sign when a signature dialog opens (servers with electronic signatures on, such as testing);
 * a no-op where signatures are off (CI). Call it right after the click that saves.
 * Without it a save on testing never posts, and a tripwire around it "fails as expected" for the
 * wrong reason (TC-VMCA-02, 17 Dec 2026).
 */
export async function signIfAsked(page: Page, user: string, pass: string): Promise<void> {
  const pw = page.locator('input[type="password"]').locator('visible=true').first();
  if (!(await pw.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false))) return;
  const ack = page.getByRole('checkbox', { name: /I have read/i }).first();
  if (await ack.isVisible().catch(() => false)) await ack.check({ force: true });
  const name = page.getByPlaceholder(/username/i).locator('visible=true').first();
  if (await name.isVisible().catch(() => false)) await name.fill(user);
  await pw.fill(pass);
  await page.getByRole('button', { name: /^(certify|sign|confirm|continue|submit)/i }).locator('visible=true').last().click();
  await expect(pw, 'the signature dialog closes').toBeHidden({ timeout: 20_000 });
}
