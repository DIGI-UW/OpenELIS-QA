// Stand-in for OpenELIS-Global-2 frontend/playwright/helpers/app-messages.ts (settingLabel only).
// The dev helper reads frontend/src/languages/en.json, which this repo does not have, so the
// siteInformation.name.* entries are copied into setting-labels.json (en.json at develop 7a6d5b11,
// 15 Dec 2026). Refresh the copy when a settings menu shows a name this map does not know.
import * as fs from 'fs';
import * as path from 'path';

const LABELS = JSON.parse(fs.readFileSync(path.join(__dirname, 'setting-labels.json'), 'utf8')) as Record<string, string>;

/**
 * The name the admin settings menus show for a stored setting: its English under
 * siteInformation.name.<setting>, or the stored name when it has none.
 */
export function settingLabel(setting: string): string {
  return LABELS[setting] ?? setting;
}
