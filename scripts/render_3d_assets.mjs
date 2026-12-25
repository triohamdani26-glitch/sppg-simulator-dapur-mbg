import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'assets_master');

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(ROOT, cleanUrl === '/' ? 'scripts/studio/studio.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function saveDataUrl(dataUrl, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(destPath, Buffer.from(base64, 'base64'));
}

async function main() {
  const { server, port } = await startServer();
  const chromiumPath = [
    '/opt/ms-playwright/chromium-1255/chrome-linux64/chrome',
    '/opt/ms-playwright/chromium-1255/chrome-linux/chrome',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].find((p) => fs.existsSync(p));

  const browser = await chromium.launch({
    executablePath: chromiumPath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 768 } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[STUDIO ERROR]', msg.text());
    });
    page.on('pageerror', (err) => console.error('[PAGE ERROR]', err));

    await page.goto(`http://127.0.0.1:${port}/scripts/studio/studio.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__STUDIO_READY__ === true, null, { timeout: 20000 });

    const assetKeys = await page.evaluate(() => window.__STUDIO__.getAssetKeys());
    console.log(`Rendering ${assetKeys.length} 3D PBR environment, object, vehicle & UI backdrop assets...`);
    for (const key of assetKeys) {
      const dataUrl = await page.evaluate((k) => window.__STUDIO__.renderAsset(k), key);
      const dest = path.join(OUT_DIR, `${key}.png`);
      saveDataUrl(dataUrl, dest);
      console.log(`  [OK] ${key}.png`);
    }

    const chars = await page.evaluate(() => window.__STUDIO__.getCharacters());
    console.log(`Rendering ${chars.length} 3D characters (4-frame animation sheets + bust portraits)...`);
    for (const ch of chars) {
      const sheetUrl = await page.evaluate((id) => window.__STUDIO__.renderCharacterSheet(id), ch.id);
      saveDataUrl(sheetUrl, path.join(OUT_DIR, 'characters', `char_${ch.id}_sheet.png`));

      const portraitUrl = await page.evaluate((id) => window.__STUDIO__.renderCharacterPortrait(id), ch.id);
      saveDataUrl(portraitUrl, path.join(OUT_DIR, 'ui', 'portraits', `portrait_${ch.id}.png`));
      console.log(`  [OK] char_${ch.id}_sheet.png + portrait_${ch.id}.png`);
    }

    console.log('All 3D PBR master assets rendered successfully!');
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
