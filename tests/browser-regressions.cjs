// End-to-end checks for concurrent writes, split order, import review, and mobile layout.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const XLSX = require('../vendor/sheetjs/xlsx.full.min.js');
const root = path.resolve(__dirname,'..');
(async () => {
  if (!process.env.CHROMIUM_PATH) throw new Error('Set CHROMIUM_PATH to a Chromium executable');
  const server = http.createServer(async (req,res) => {
    const file = path.resolve(root,'.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    try { const data = await fs.readFile(file); res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(file)] || 'application/octet-stream')); res.end(data); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const context = await browser.newContext({viewport:{width:320,height:780}});
  const errors = [];
  async function page() { const p=await context.newPage(); p.on('pageerror',e=>errors.push(e.message)); p.on('dialog',d=>d.accept()); await p.goto(url); await p.waitForFunction(()=>document.querySelector('#idb-status').textContent.includes('Saved')); return p; }
  async function add(p,description) {
    await p.click('[data-modal="modal-add-expense"]'); await p.waitForSelector('#modal-add-expense.open'); await p.fill('#exp-desc',description); await p.fill('#exp-amount','10'); await p.click('[data-action="saveExpense"]');
  }
  try {
    const a=await page();
    await a.click('[data-modal="modal-new-trip"]');
    await a.fill('#new-trip-name','LongUnbrokenTripName'.repeat(8)); await a.fill('#new-trip-members','Alice, Bob, Carol'); await a.selectOption('#new-trip-currency','USD');
    await a.click('[data-action="createTrip"]'); await a.waitForSelector('#modal-new-trip:not(.open)'); await a.click('[data-action="selectTrip"]'); await a.waitForSelector('#screen-expenses.active');
    await a.waitForFunction(()=>document.querySelector('#active-trip-name').textContent.length>1);
    const nav = await a.evaluate(()=>[...document.querySelectorAll('.nav-actions button, .nav-actions select')].map(x=>({left:x.getBoundingClientRect().left,right:x.getBoundingClientRect().right})));
    assert.ok(nav.every(r=>r.left>=0 && r.right<=320), 'mobile navigation must fit');
    const b=await page(); await b.click('[data-tab="expenses"]'); await b.waitForSelector('#screen-expenses.active');
    await add(a,'First'); await a.waitForFunction(()=>document.querySelector('#toast').textContent==='Saved');
    await add(b,'Second'); await b.waitForFunction(()=>document.querySelector('#toast').textContent.includes('changed in another tab'));
    assert.equal(await b.locator('#exp-desc').inputValue(),'Second', 'failed update keeps the form draft');
    await a.reload(); await a.waitForFunction(()=>document.querySelector('#idb-status').textContent.includes('Saved')); await a.click('[data-tab="expenses"]');
    assert.match(await a.locator('#expenses-list').innerText(),/First/); assert.doesNotMatch(await a.locator('#expenses-list').innerText(),/Second/);

    // Install a v3 legacy record with a deliberately reversed split and a legacy 33.3% split.
    await a.evaluate(()=>new Promise((resolve,reject)=>{
      const q=indexedDB.open('TripSplitDB',3);
      q.onsuccess=()=>{ const tx=q.result.transaction(['trips','rates','appstate'],'readwrite');
        const members=[{id:'a',name:'Alice',email:''},{id:'b',name:'Bob',email:''},{id:'c',name:'Carol',email:''}];
        const records=[{id:'e1',date:'2026-06-20',description:'Tea',category:'food',amount:0.01,currency:'USD',paidBy:'a',splitMethod:'equal',splitBetween:['b','a'],customSplits:{},notes:'',createdAt:''},
          {id:'e2',date:'2026-06-21',description:'Dinner',category:'food',amount:3,currency:'USD',paidBy:'a',splitMethod:'custom',splitBetween:['a','b','c'],customSplits:{a:33.3,b:33.3,c:33.3},notes:'',createdAt:''}];
        tx.objectStore('trips').clear(); tx.objectStore('rates').clear();
        tx.objectStore('trips').put({id:'t1',name:'Legacy',baseCurrency:'USD',members,expenses:records});
        tx.objectStore('rates').put({tripId:'t1',rates:{},source:'Custom',custom:false,enabledCurrencies:null,customCurrencyMeta:{}});
        tx.objectStore('appstate').put({key:'activeTrip',value:'t1'}); tx.oncomplete=resolve; tx.onabort=()=>reject(tx.error);
      };
    }));
    await a.reload(); await a.waitForFunction(()=>document.querySelector('#idb-status').textContent.includes('Saved')); await a.click('[data-tab="expenses"]');
    const tea = a.locator('.expense-item[data-action="detail"]').filter({hasText:'Tea'}); await tea.click(); await a.click('[data-action="editExpense"]'); await a.waitForSelector('#modal-add-expense.open'); await a.click('[data-action="saveExpense"]');
    await a.waitForSelector('#modal-add-expense:not(.open)');
    const dinner = a.locator('.expense-item[data-action="detail"]').filter({hasText:'Dinner'}); await dinner.click(); await a.click('[data-action="editExpense"]'); await a.waitForSelector('#modal-add-expense.open'); await a.click('[data-action="saveExpense"]');
    await a.waitForSelector('#modal-add-expense:not(.open)');
    const saved = await a.evaluate(()=>new Promise(resolve=>{const q=indexedDB.open('TripSplitDB',3); q.onsuccess=()=>{const req=q.result.transaction('trips').objectStore('trips').get('t1');req.onsuccess=()=>resolve(req.result);};}));
    assert.deepEqual(saved.expenses[0].splitBetween,['b','a']); assert.deepEqual(saved.expenses[1].customSplits,{a:33.3,b:33.3,c:33.3});

    // A missing exchange rate must not display the previous trip's records or amounts.
    await a.evaluate(()=>new Promise(resolve=>{const q=indexedDB.open('TripSplitDB',3);q.onsuccess=()=>{const tx=q.result.transaction(['trips','rates'],'readwrite');tx.objectStore('trips').put({id:'t2',name:'Missing Rate',baseCurrency:'USD',members:[{id:'a',name:'Alice'},{id:'b',name:'Bob'}],expenses:[{id:'e3',date:'2026-06-20',description:'Dinner abroad',category:'food',amount:10,currency:'NPR',paidBy:'a',splitMethod:'equal',splitBetween:['a','b'],customSplits:{},notes:'',createdAt:''}]});tx.objectStore('rates').put({tripId:'t2',rates:{},source:'Custom',custom:false,enabledCurrencies:null,customCurrencyMeta:{}});tx.oncomplete=resolve;};}));
    await a.reload(); await a.waitForFunction(()=>document.querySelector('#idb-status').textContent.includes('Saved')); await a.click('[data-tab="expenses"]');
    assert.match(await a.locator('#expenses-list').innerText(),/Tea/); await a.click('[data-tab="trips"]');
    await a.locator('.trip-card').filter({hasText:'Missing Rate'}).locator('[data-action="selectTrip"]').click();
    await a.waitForFunction(()=>!document.querySelector('#expense-warning').hidden);
    assert.equal(await a.locator('#expenses-list').innerText(),''); assert.equal(await a.locator('#stat-total').innerText(),'—');

    // Review repeated no-ID rows and inspect the effects of imported payments.
    await a.click('[data-tab="trips"]'); await a.locator('.trip-card').filter({hasText:'Legacy'}).locator('[data-action="selectTrip"]').click();
    const wb=XLSX.utils.book_new(), row=['2026-06-22','Snack','food',1,'USD','Alice','equal','Alice, Bob'];
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Date','Description','Category','Amount','Currency','Paid By','Split Method','Split Between'],row,row]),'Expenses');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Completed Settlements'],['Date','From','To','Original Amount','Currency','Transaction ID'],['2026-06-23','Bob','Alice',100,'USD','payment1']]),'Settlement');
    const data=XLSX.write(wb,{type:'buffer',bookType:'xlsx'});
    await a.click('[data-modal="modal-backup"]'); await a.setInputFiles('#import-excel-file',{name:'import.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(data)});
    await a.click('[data-action="importFromExcel"]'); await a.waitForSelector('#import-preview:not([hidden])');
    assert.equal(await a.locator('.import-possible-choice').count(),1); assert.match(await a.locator('#import-counts').innerText(),/2 valid/);
    assert.match(await a.locator('#import-balances').innerText(),/Net after import/i);
    await a.locator('.import-possible-choice').check(); await a.waitForFunction(()=>document.querySelector('#import-counts').textContent.includes('3 valid'));
    assert.deepEqual(errors,[]); console.log('Browser regression tests passed');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
