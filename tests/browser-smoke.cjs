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
    await page.waitForSelector('#modal-new-trip:not(.open)');
    await page.click('[data-action="selectTrip"]'); await page.waitForSelector('#screen-expenses.active'); await page.click('[data-modal="modal-add-expense"]'); await page.waitForSelector('#modal-add-expense.open');
    await page.fill('#exp-desc','Tea & coffee'); await page.fill('#exp-amount','0.02'); await page.click('#modal-add-expense [data-split="custom"]');
    const fields = page.locator('#custom-split-inputs input'); await fields.nth(0).fill('0'); await fields.nth(1).fill('100'); await page.click('[data-action="saveExpense"]');
    await page.waitForSelector('#modal-add-expense:not(.open)'); await page.click('.expense-item[data-action="detail"]'); await page.click('[data-action="editExpense"]');
    assert.equal(await page.locator('#custom-split-inputs input').nth(0).inputValue(),'0'); await page.click('[data-action="saveExpense"]');
    await page.waitForSelector('#modal-add-expense:not(.open)'); await page.click('[data-action="tab"][data-tab="settle"]'); await page.click('[data-action="settle"]');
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
    // Exercise visible BS calendars in all date-bearing forms, conversion and persistence.
    const bsContext = await browser.newContext({timezoneId:'Asia/Kathmandu',acceptDownloads:true,viewport:{width:360,height:780}});
    const bs = await bsContext.newPage(); bs.on('pageerror', e => errors.push(e.message)); bs.on('dialog', d => d.accept());
    await bs.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await bs.waitForFunction(() => document.querySelector('#idb-status').textContent.includes('Saved'));
    await bs.selectOption('#calendar-mode','BS');
    await bs.waitForFunction(() => document.querySelector('#calendar-mode').value === 'BS');
    async function pick(id, year, month, day) {
      const root = bs.locator('.date-picker').filter({has:bs.locator(`#${id}`)});
      await root.locator('.bs-date-trigger').click();
      await root.locator('[data-bs-part=year]').selectOption(String(year));
      await root.locator('[data-bs-part=month]').selectOption(String(month));
      await root.locator(`[data-bs-day="${day}"]`).click();
    }
    await bs.click('[data-modal="modal-new-trip"]');
    const startRoot = bs.locator('.date-picker').filter({has:bs.locator('#new-trip-start')});
    const endRoot = bs.locator('.date-picker').filter({has:bs.locator('#new-trip-end')});
    assert.equal(await startRoot.locator('.bs-date-trigger').isVisible(),true);
    assert.equal(await endRoot.locator('.bs-date-trigger').isVisible(),true);
    await startRoot.locator('.bs-date-trigger').click();
    const panelBox = await startRoot.locator('.bs-calendar').boundingBox(), modalBox = await bs.locator('#modal-new-trip .modal').boundingBox();
    assert.ok(panelBox.width > 200 && panelBox.x >= modalBox.x && panelBox.x + panelBox.width <= modalBox.x + modalBox.width, 'BS calendar fits the mobile dialog');
    await startRoot.locator('.bs-date-trigger').click();
    await bs.fill('#new-trip-name','BS trip'); await bs.fill('#new-trip-members','Alice, Bob'); await bs.selectOption('#new-trip-currency','USD');
    await pick('new-trip-start',2083,3,6); await pick('new-trip-end',2083,3,7);
    assert.equal(await bs.locator('#new-trip-start').inputValue(),'2026-06-20');
    // The in-dialog toggle preserves the selected day in both calendars.
    const tripPicker = bs.locator('.date-picker').filter({has:bs.locator('#new-trip-start')});
    await tripPicker.locator('[data-calendar-mode]').selectOption('AD');
    await bs.waitForFunction(() => !document.querySelector('#new-trip-start').hidden);
    assert.equal(await bs.locator('#new-trip-start').inputValue(),'2026-06-20');
    await tripPicker.locator('[data-calendar-mode]').selectOption('BS');
    await bs.waitForFunction(() => document.querySelector('#new-trip-start').hidden);
    await bs.click('[data-action="createTrip"]');
    await bs.waitForSelector('[data-action="selectTrip"]'); assert.match(await bs.locator('#trips-list').innerText(),/2083-03-06 BS/);
    await bs.click('[data-action="selectTrip"]'); await bs.click('[data-modal="modal-add-expense"]');
    await bs.fill('#exp-desc','BS expense'); await bs.fill('#exp-amount','10'); await pick('exp-date',2083,3,6);
    await bs.click('[data-action="saveExpense"]'); await bs.waitForSelector('.expense-item[data-action="detail"]');
    assert.match(await bs.locator('#expenses-list').innerText(),/2083-03-06 BS/);
    await bs.click('.expense-item[data-action="detail"]'); await bs.click('[data-action="editExpense"]');
    const expensePicker = bs.locator('.date-picker').filter({has:bs.locator('#exp-date')});
    await expensePicker.locator('.bs-date-trigger').click();
    assert.equal(await expensePicker.locator('[data-bs-part=year]').inputValue(),'2083');
    assert.equal(await expensePicker.locator('[data-bs-part=month]').inputValue(),'3');
    assert.equal(await expensePicker.locator('[data-bs-day="6"]').getAttribute('aria-pressed'),'true');
    await expensePicker.locator('.bs-calendar-controls button').last().click();
    assert.equal(await expensePicker.locator('[data-bs-part=month]').inputValue(),'4');
    await expensePicker.locator('.bs-calendar-controls button').first().click();
    assert.equal(await expensePicker.locator('[data-bs-part=month]').inputValue(),'3');
    assert.equal(await bs.locator('#exp-date').inputValue(),'2026-06-20');
    await expensePicker.locator('.bs-date-trigger').click();
    await bs.click('[data-action="saveExpense"]');
    await bs.click('[data-action="openLendModal"]'); await bs.fill('#lend-amount','2'); await pick('lend-date',2083,3,7); await bs.click('[data-action="saveLend"]');
    await bs.click('[data-action="tab"][data-tab="settle"]'); await bs.click('[data-action="settle"]'); await pick('settle-date',2083,3,8); await bs.click('[data-action="confirmSettleModal"]');
    await bs.waitForSelector('#settlement-list :text("All settled up")');
    await bs.reload(); await bs.waitForFunction(() => document.querySelector('#idb-status').textContent.includes('Saved'));
    assert.equal(await bs.locator('#calendar-mode').inputValue(),'BS');
    await bs.click('[data-action="tab"][data-tab="expenses"]'); assert.match(await bs.locator('#expenses-list').innerText(),/2083-03-06 BS/);
    const stored = await bs.evaluate(() => new Promise((resolve,reject) => { const request = indexedDB.open('TripSplitDB',3); request.onsuccess = () => { const tx = request.result.transaction('trips'); const get = tx.objectStore('trips').getAll(); get.onsuccess = () => resolve(get.result[0]); get.onerror = () => reject(get.error); }; request.onerror = () => reject(request.error); }));
    assert.equal(stored.start,'2026-06-20'); assert.equal(stored.end,'2026-06-21');
    assert.deepEqual(stored.expenses.map(e=>e.date),['2026-06-20','2026-06-21','2026-06-22']);
    // Excel and JSON keep canonical AD dates even while the UI is in BS mode.
    const bsExcelPending = bs.waitForEvent('download'); await bs.click('[data-action="exportToExcel"]');
    const bsExcel = await bsExcelPending, XLSX = require('../vendor/sheetjs/xlsx.full.min.js');
    const sheet = XLSX.read(await fs.readFile(await bsExcel.path()),{type:'buffer'});
    assert.equal(XLSX.utils.sheet_to_json(sheet.Sheets.Expenses)[0].Date,'2026-06-20');
    await bs.click('[data-modal="modal-backup"]');
    const bsBackupPending = bs.waitForEvent('download'); await bs.click('[data-action="backupData"]');
    const bsBackup = await bsBackupPending, backupData = JSON.parse(await fs.readFile(await bsBackup.path(),'utf8'));
    assert.equal(backupData.trips[0].expenses[0].date,'2026-06-20');
    await bs.click('#modal-backup [data-action="close"]');

    // Browsing a month does not silently change a selected date.
    await bs.click('[data-action="tab"][data-tab="trips"]');
    await bs.click('[data-modal="modal-new-trip"]');
    const dateField = bs.locator('.date-picker').filter({has:bs.locator('#new-trip-start')});
    await pick('new-trip-start',2083,3,6);
    await dateField.locator('.bs-date-trigger').click();
    await dateField.locator('[data-bs-part=month]').selectOption('4');
    assert.equal(await bs.locator('#new-trip-start').inputValue(),'2026-06-20');
    await dateField.locator('[data-calendar-mode]').selectOption('AD');
    await bs.waitForFunction(() => !document.querySelector('#new-trip-start').hidden);
    assert.equal(await bs.locator('#new-trip-start').inputValue(),'2026-06-20');
    await bs.fill('#new-trip-start','1900-01-01'); await dateField.locator('[data-calendar-mode]').selectOption('BS');
    await bs.waitForFunction(() => document.querySelector('.date-hint:not([hidden])')?.textContent.includes('outside'));
    assert.equal(await bs.locator('#new-trip-start').inputValue(),'1900-01-01');
    await bsContext.close();
    assert.deepEqual(errors,[]); console.log('Browser smoke test passed');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
