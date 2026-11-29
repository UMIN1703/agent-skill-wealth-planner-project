import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// หน้าสาธารณะ/เดโม (ไม่ redirect ไป login) — WCAG 2.2 AA
const PAGES = ['/login', '/privacy', '/terms', '/', '/assets', '/activity', '/rebalance', '/add', '/import'];

for (const path of PAGES) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200); // ให้ client hydrate

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const bad = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    if (bad.length) {
      console.log(`\n⚠️  ${path} — ${bad.length} serious/critical:`);
      for (const v of bad) {
        console.log(`   • ${v.id} (${v.impact}) ×${v.nodes.length} — ${v.help}`);
        console.log(`     ${v.nodes[0]?.target?.join(' ')}`);
      }
    } else {
      console.log(`✅ ${path} — ไม่มี serious/critical`);
    }
    expect(bad.map((v) => v.id).join(', ')).toBe('');
  });
}
