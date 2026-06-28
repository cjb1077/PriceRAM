const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const mockups = [
  { file: 'mockup-a-dashboard.html', out: 'mockup-a-dashboard.png', width: 1280, height: 900 },
  { file: 'mockup-b-category.html',  out: 'mockup-b-category.png',  width: 1280, height: 700 },
  { file: 'mockup-c-detail.html',    out: 'mockup-c-detail.png',    width: 1280, height: 900 },
  { file: 'mockup-d-auth.html',      out: 'mockup-d-auth.png',      width: 1280, height: 700 },
  { file: 'mockup-e-watchlist.html', out: 'mockup-e-watchlist.png', width: 1280, height: 800 },
  { file: 'mockup-f-mobile.html',    out: 'mockup-f-mobile.png',    width: 390,  height: 844 },
];

const dir = __dirname;
const outDir = path.join(dir, 'screenshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });

  for (const m of mockups) {
    const page = await browser.newPage();
    await page.setViewport({ width: m.width, height: m.height, deviceScaleFactor: 2 });
    const url = 'file:///' + path.join(dir, m.file).replace(/\\/g, '/');
    await page.goto(url, { waitUntil: 'networkidle0' });
    // Wait for fonts / paint
    await new Promise(r => setTimeout(r, 400));
    const outPath = path.join(outDir, m.out);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log('Saved:', outPath);
    await page.close();
  }

  await browser.close();
  console.log('\nAll screenshots done.');
})();
