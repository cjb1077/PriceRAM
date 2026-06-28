import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();

const logs = [];
const errors = [];

page.on('console', msg => logs.push(`[${msg.type()}] ${msg.text()}`));
page.on('pageerror', err => errors.push(`[PAGE ERROR] ${err.message}`));
page.on('requestfailed', req => errors.push(`[NET FAIL] ${req.url()}`));

await page.goto('http://localhost:5173', { waitUntil: 'networkidle2', timeout: 15000 });

// Get page body text
const bodyText = await page.evaluate(() => document.body.innerText);
const title = await page.title();

console.log('=== PAGE TITLE ===');
console.log(title);
console.log('\n=== BODY TEXT ===');
console.log(bodyText || '(empty)');
console.log('\n=== CONSOLE LOGS ===');
logs.forEach(l => console.log(l));
console.log('\n=== ERRORS ===');
errors.forEach(e => console.log(e));

await browser.close();
