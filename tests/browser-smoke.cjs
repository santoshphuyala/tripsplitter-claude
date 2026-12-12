// Optional real-browser smoke test: CHROMIUM_PATH=/path/to/chromium npm run test:browser
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
(async () => {
  if (!process.env.CHROMIUM_PATH) throw new Error('Set CHROMIUM_PATH to a Chromium executable');
  const server = http.createServer(async (req,res) => {
    const file = path.resolve(root,'.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try { const actual = file === root + path.sep ? path.join(root,'index.html') : file; const data = await fs.readFile(actual); const ext = path.extname(actual); res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'}[ext] || 'application/octet-stream')); res.end(data); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({timezoneId:'Asia/Kathmandu',acceptDownloads:true});
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.waitForFunction(() => document.querySelector('#idb-status').textContent.includes('Saved'));
    await page.click('[data-modal="modal-new-trip"]'); await page.fill('#new-trip-name','Test <Trip>'); await page.fill('#new-trip-members','Alice, Bob'); await page.selectOption('#new-trip-currency','USD'); await page.click('[data-action="createTrip"]');
    await page.click('[data-action="selectTrip"]'); await page.click('[data-modal="modal-add-expense"]');
    await page.fill('#exp-desc','Tea & coffee'); await page.fill('#exp-amount','0.02'); await page.click('#modal-add-expense [data-split="custom"]');
    const fields = page.locator('#custom-split-inputs input'); await fields.nth(0).fill('0'); await fields.nth(1).fill('100'); await page.click('[data-action="saveExpense"]');
    await page.click('.expense-item[data-action="detail"]'); await page.click('[data-action="editExpense"]');
    assert.equal(await page.locator('#custom-split-inputs input').nth(0).inputValue(),'0'); await page.click('[data-action="saveExpense"]');
    await page.click('[data-action="tab"][data-tab="settle"]'); await page.click('[data-action="settle"]');
    await page.fill('.payment-amount','0.03'); await page.click('[data-action="confirmSettleModal"]');
    await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('exceeds'));
    await page.fill('.payment-amount','0.02'); await page.click('[data-action="confirmSettleModal"]');
    await page.waitForSelector('#settlement-list :text("All settled up")');
    await page.click('[data-action="tab"][data-tab="trips"]'); assert.match(await page.locator('#trips-list').innerText(),/USD 0\.02 · 2 records/);
    await page.reload(); await page.waitForFunction(() => document.querySelector('#idb-status').textContent.includes('Saved')); assert.match(await page.locator('#trips-list').innerText(),/USD 0\.02 · 2 records/);
    await page.click('[data-modal="modal-backup"]');
    const pending = page.waitForEvent('download'); await page.click('[data-action="backupData"]'); const backup = await pending;
    await page.setInputFiles('#restore-file',await backup.path()); await page.click('[data-action="restoreData"]'); await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Backup restored'));
    const pendingExcel = page.waitForEvent('download'); await page.click('[data-action="exportToExcel"]'); const excel = await pendingExcel;
    await page.click('[data-modal="modal-backup"]'); await page.setInputFiles('#import-excel-file',await excel.path()); await page.click('[data-action="importFromExcel"]');
    await page.waitForSelector('#import-preview:not([hidden])'); assert.match(await page.locator('#import-counts').innerText(),/0 valid · 2 duplicates/);
    assert.deepEqual(errors,[]); console.log('Browser smoke test passed');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
