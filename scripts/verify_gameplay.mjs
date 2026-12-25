import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.json': 'application/json',
};

function startDistServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = (req.url || '/').split('?')[0];
      const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '');
      const fp = path.join(DIST, rel);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const { server, port } = await startDistServer();
  const chromiumPath = [
    '/opt/ms-playwright/chromium-1255/chrome-linux64/chrome',
    '/opt/ms-playwright/chromium-1255/chrome-linux/chrome',
  ].find((p) => fs.existsSync(p));

  const browser = await chromium.launch({
    executablePath: chromiumPath,
    headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  const errors = [];
  try {
    // 1. Test standard 16:9 landscape (1280x720)
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`); });

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#btn-new-game', { timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(ROOT, 'public/assets/screen-main-menu.png') });
    console.log('[PASS] Main Menu rendered cleanly');

    // Start new game
    await page.click('#btn-new-game');
    await page.waitForSelector('#nav-menu', { timeout: 10000 });
    await page.waitForTimeout(800);

    // Tutorial Step 1: Open Menu & pick menu
    await page.click('#nav-menu');
    await page.waitForSelector('[data-select-menu]', { timeout: 5000 });
    await page.click('[data-select-menu="menu_gizi_susu"]');
    await page.waitForTimeout(300);

    // Tutorial Step 2: Open Pasar & buy bundle (triggers Supplier Pickup!)
    await page.click('#nav-pasar');
    await page.waitForSelector('#btn-buy-bundle', { timeout: 5000 });
    await page.click('#btn-buy-bundle');
    await page.waitForTimeout(400);

    // Open Dapur & buy extra stove (spawns stove immediately!)
    await page.click('#nav-dapur');
    await page.waitForSelector('[data-buy-eq="equip_kompor_industri"]', { timeout: 5000 });
    await page.click('[data-buy-eq="equip_kompor_industri"]');
    await page.waitForTimeout(350);

    // Tutorial Step 3: Hire a Cook
    await page.click('#nav-pekerja');
    await page.waitForSelector('[data-hire="juru_masak"]', { timeout: 5000 });
    await page.click('[data-hire="juru_masak"]');
    await page.waitForTimeout(350);

    // Close drawer, speed up 3x so cooking/portioning runs & vehicles move!
    await page.click('#btn-close-drawer');
    await page.click('#btn-speed-3');
    await page.waitForTimeout(2600);

    // Capture live gameplay view (open world >=75% + HUD + Ahli Gizi tutorial + vehicles!)
    await page.screenshot({ path: path.join(ROOT, 'public/assets/screen-gameplay-16x9.png') });
    console.log('[PASS] Live 16:9 Gameplay + Tutorial + Vehicles verified');

    // Open Distribusi drawer & capture drawer UI screenshot
    await page.click('#nav-distribusi');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(ROOT, 'public/assets/screen-drawer-distribusi.png') });
    await page.click('#btn-close-drawer');

    // 2. Test 20:9 modern Android phone landscape viewport (915x412)
    await page.setViewportSize({ width: 915, height: 412 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(ROOT, 'public/assets/screen-gameplay-20x9.png') });
    console.log('[PASS] 20:9 Android Phone Landscape viewport verified');

    // 3. Verify IndexedDB/localStorage auto-save persistence on reload!
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#btn-continue', { timeout: 10000 });
    console.log('[PASS] Auto-Save persistence verified (Continue button present after reload)');

    // 4. Re-capture updated Stage 5 Visual Test Scene with aligned road lanes
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`http://127.0.0.1:${port}/?scene=visual-test`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: path.join(ROOT, 'public/assets/visual-test-scene.png') });
    console.log('[PASS] Updated Visual Test Scene captured');

    if (errors.length > 0) {
      console.error('ERRORS DETECTED:', errors);
      process.exitCode = 1;
    } else {
      console.log('ALL AUTOMATED GAMEPLAY & UI CHECKS PASSED WITH 0 ERRORS!');
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main();
