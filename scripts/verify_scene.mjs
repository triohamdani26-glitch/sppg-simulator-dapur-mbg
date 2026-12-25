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
  '.svg': 'image/svg+xml',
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
      const ext = path.extname(fp);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const sceneParam = process.argv[2] || 'visual-test';
  const outPng = process.argv[3] || path.join(ROOT, 'public/assets/visual-test-scene.png');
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
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    const url = sceneParam === 'game'
      ? `http://127.0.0.1:${port}/`
      : `http://127.0.0.1:${port}/?scene=${sceneParam}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2400);
    await page.screenshot({ path: outPng });
    console.log(`Captured screenshot: ${outPng}`);
    if (errors.length) {
      console.error('Console/Page errors:', errors);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main();
