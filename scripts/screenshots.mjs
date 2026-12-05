// Capturas de verificación (1440×900 y 390×844) + revisión de consola.
// Uso: npm run dev  (en otra terminal)  →  npm run shots [-- --url http://localhost:5173/] [--solo portada]
// Los navegadores de Playwright viven dentro del repo (.cache/ms-playwright).
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.cache/ms-playwright');
const { chromium } = await import('playwright');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5173/');
const OUT = arg('--out', 'capturas');
const CAPITULOS = (arg('--capitulos', '') || '').split(',').filter(Boolean);
const OFFSET = {}; // desplazamiento extra por capítulo (px) si hace falta
mkdirSync(OUT, { recursive: true });

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'movil', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

const problems = [];
const browser = await chromium.launch();

for (const vp of viewports) {
  for (const reduced of [false, true]) {
    const tag = `${vp.name}${reduced ? '-reducido' : ''}`;
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor ?? 1, reducedMotion: reduced ? 'reduce' : 'no-preference', locale: 'es-CO' });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`[${tag}] console.${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`[${tag}] pageerror: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`[${tag}] requestfailed: ${r.url()} ${r.failure()?.errorText}`));

    await page.goto(URL, { waitUntil: 'domcontentloaded' });
    if (!reduced) {
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `${OUT}/${tag}-00-preloader.png` });
    }
    await page.locator('[data-entrar]').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(reduced ? 200 : 900);
    await page.screenshot({ path: `${OUT}/${tag}-01-edad.png` });
    await page.locator('[data-entrar]').click();
    await page.waitForTimeout(reduced ? 600 : 6500);
    await page.screenshot({ path: `${OUT}/${tag}-02-portada.png` });

    if (!reduced) {
      // Menú
      await page.locator('.boton-menu').click();
      await page.waitForTimeout(1400);
      await page.screenshot({ path: `${OUT}/${tag}-03-menu.png` });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(800);
      // Descenso: media pantalla
      await page.mouse.wheel(0, vp.height * 0.6);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${tag}-04-descenso.png` });
    }
    // Capítulos: se recorren con la rueda (como un visitante) hasta cada ancla
    for (const spec of CAPITULOS) {
      // «selector@desplazamiento»: p. ej. [data-punto=fruto]@-450 deja el elemento a 450 px del borde superior
      const [id, extra] = spec.split('@');
      const top = await page.evaluate((i) => document.querySelector(/^[.#\[]/.test(i) ? i : `#${i}`).getBoundingClientRect().top + window.scrollY, id);
      for (let k = 0; k < 40; k++) {
        const y = await page.evaluate(() => window.scrollY);
        const d = Math.max(0, top + (OFFSET[id] ?? 0) + Number(extra ?? 0)) - y;
        if (Math.abs(d) < 8) break;
        await page.mouse.wheel(0, Math.max(-600, Math.min(600, d)));
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(reduced ? 300 : 2600);
      await page.screenshot({ path: `${OUT}/${tag}-cap-${spec.replace(/[^a-z0-9-]+/gi, '_').replace(/^_+/, '')}.png` });
    }
    await ctx.close();
  }
}
await browser.close();

if (problems.length) {
  console.log(`\n⚠️  ${problems.length} problema(s) en consola/red:`);
  for (const p of [...new Set(problems)]) console.log('  ' + p);
  process.exitCode = 1;
} else {
  console.log('✓ Consola limpia en todos los viewports.');
}
console.log(`Capturas en ${OUT}/`);
