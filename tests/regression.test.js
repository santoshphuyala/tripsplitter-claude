const {test} = require('node:test');
const assert = require('node:assert/strict');
const {IDBFactory} = require('fake-indexeddb');
const L = require('../js/ledger');
const D = require('../js/data');
const S = require('../js/storage');
const W = require('../js/workbook');
const XLSX = require('../vendor/sheetjs/xlsx.full.min.js');
const unversion = trip => { const {_revision,...rest} = trip; return rest; };
const fixture = () => ({id:'trip1',name:'Bali',baseCurrency:'USD',start:'',end:'',destination:'',createdAt:'',
  rates:{NPR:0.0074,CU:50},ratesSource:'Custom',ratesCustom:true,enabledCurrencies:['USD','NPR','CU'],customCurrencyMeta:{CU:{n:'Custom',f:'CU'}},
  members:[{id:'a',name:'Alice',email:''},{id:'b',name:'Bob',email:''},{id:'c',name:'Carol',email:''}],expenses:[]});
const expense = (props = {}) => ({id:'e1',description:'Tea & coffee',amount:0.02,currency:'USD',date:'2026-06-20',category:'food',paidBy:'a',splitMethod:'equal',splitBetween:['a','b'],customSplits:{},notes:'',createdAt:'',...props});

test('minor units conserve every cent, show signs and distinguish precision', () => {
  const t=fixture(); t.expenses=[expense()];
  const b=L.calcBalances(t);
  assert.deepEqual(b.map(x=>x.net),[0.01,-0.01,0]);
  assert.equal(L.calcSettlements(b,'USD')[0].amount,0.01);
  assert.equal(L.fmt(-19.94,'USD'),'-USD 19.94');
  assert.equal(L.fmt(10000.49,'USD'),'USD 10,000.49');
  assert.equal(L.toUnits(1.005,'USD'),101);
  assert.equal(L.toUnits(1,'JPY'),1);
  assert.deepEqual(Object.values(L.calcExpenseShares(expense({amount:0.05,splitBetween:['a','b','c']}),t)),[0.02,0.02,0.01]);
});

test('custom splits preserve zero and reject negative and incomplete weights', () => {
  const t=fixture(), e=expense({amount:1,splitMethod:'custom',customSplits:{a:0,b:100}});
  D.checkRecord(e,t); assert.deepEqual(L.calcExpenseShares(e,t),{a:0,b:1,c:0});
  assert.throws(()=>D.checkRecord({...e,customSplits:{a:-10,b:110}},t),/between/);
  assert.throws(()=>D.checkRecord({...e,customSplits:{a:100,c:0}},t),/mismatched/);
  assert.throws(()=>D.checkRecord({...e,amount:0},t),/positive/);
});

test('payments calculate every currency and reject unknown rates', () => {
  const t=fixture();
  assert.deepEqual(L.pricePayment([{amount:50,currency:'USD'},{amount:1,currency:'CU'}],100,t),{total:100,remaining:0});
  assert.equal(L.pricePayment([{amount:101,currency:'USD'}],100,t).remaining,-1);
  assert.throws(()=>L.toBase(10,'ZZZ',t),/No exchange rate/);
  assert.throws(()=>L.pricePayment([{amount:0,currency:'USD'}],100,t),/positive/);
});

test('deleting a member or currency cannot reassign or erase a loan', () => {
  const t=fixture(); t.expenses=[expense({category:'lend',amount:100,splitBetween:['b']})];
  assert.throws(()=>L.withoutMember(t,'b'),/lending/);
  t.expenses=[expense({currency:'CU',amount:1})]; assert.throws(()=>L.removeCurrency(t,'CU'),/in use/);
});

test('calendar dates remain calendar dates and reject rollovers', () => {
  assert.equal(W.cellDate(46193),'2026-06-20'); assert.equal(W.cellDate(46193-1462,true),'2026-06-20');
  assert.equal(W.cellDate('20/06/2026'),'2026-06-20');
  assert.throws(()=>W.cellDate('2026-02-31'),/Invalid calendar/);
});

test('JSON validation rejects invalid references and unsafe IDs without mutating input', () => {
  const t=fixture(); t.expenses=[expense()];
  const input={version:2,trips:[t],activeTrip:t.id}, copy=JSON.stringify(input);
  assert.equal(D.readBackup(input).trips[0].expenses[0].description,'Tea & coffee');
  assert.equal(JSON.stringify(input),copy);
  assert.throws(()=>D.readBackup({...input,trips:[{...t,id:'x" onclick="bad'}]}),/ID/);
  assert.throws(()=>D.readBackup({...input,trips:[{...t,expenses:[expense({paidBy:'missing'})]}]}),/payer/);
  assert.throws(()=>D.readBackup({...input,trips:[{...t,rates:{CU:0}}]}),/rate/);
  assert.equal(D.readBackup({version:2,trips:[],activeTrip:null}).trips.length,0);
});

test('IndexedDB restore validates first and commits trips, rates and active selection together', async () => {
  const db=await S.open(new IDBFactory()), t=fixture(); t.expenses=[expense()];
  await S.saveTrip(db,t); await S.setPreference(db,'activeTrip',t.id);
  const before=await S.load(db);
  await assert.rejects(S.restore(db,{trips:[{name:'broken'}]},()=>true),/ID/);
  assert.deepEqual(await S.load(db),before);
  assert.equal(await S.restore(db,{version:2,trips:[],activeTrip:null},()=>false),null);
  assert.deepEqual(await S.load(db),before);
  const newTrip={...fixture(),id:'trip2',name:'New'};
  await S.restore(db,{version:2,trips:[newTrip],activeTrip:'trip2'},()=>true);
  const after=await S.load(db); assert.equal(after.activeTrip,'trip2'); assert.deepEqual(after.trips.map(unversion),[newTrip]);
  db.close();
});

test('Excel round trip preserves weighted expense, distinct loans and settlement', () => {
  const t=fixture(); t.expenses=[
    expense({amount:10,splitMethod:'custom',customSplits:{a:90,b:10}}),
    expense({id:'e2',description:'Loan',category:'lend',amount:5,splitBetween:['b']}),
    expense({id:'e3',description:'Loan',category:'lend',amount:5,splitBetween:['c']}),
    expense({id:'e4',description:'Settlement: Bob to Alice',category:'settlement',amount:1,paidBy:'b',splitBetween:['a'],notes:'Partial payment'})
  ];
  const bytes=XLSX.write(W.create(t),{type:'buffer',bookType:'xlsx'}), wb=W.read(bytes), dest={...t,expenses:[]};
  const preview=W.preview(wb,dest); assert.deepEqual(preview.errors,[]); assert.equal(preview.records.length,4);
  const byId=Object.fromEntries(preview.records.map(e=>[e.id,e]));
  for (const original of t.expenses) for (const field of ['description','category','amount','currency','paidBy','splitBetween','splitMethod','customSplits','notes','date']) assert.deepEqual(byId[original.id][field],original[field],`${original.id} ${field}`);
  assert.equal(W.preview(wb,t).duplicates,4);
});

test('Excel rejects invalid rows and does not guess unknown people or currencies', () => {
  const t=fixture(), wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Date','Description','Category','Amount','Currency','Paid By','Split Method','Split Between'],['2026-06-20','Tea','food',10,'ZZZ','Nobody','equal','Bob']]),'Expenses');
  const result=W.preview(wb,t); assert.equal(result.records.length,0); assert.ok(result.unmatched.has('Nobody'));
  const mapped=W.preview(wb,t,new Map([['Nobody','a']])); assert.match(mapped.errors[0],/exchange rate/);
});

test('failed restore transaction rolls back clears and queued writes', async () => {
  const db=await S.open(new IDBFactory()), old=fixture(); await S.saveTrip(db,old); await S.setPreference(db,'activeTrip',old.id);
  const failing = {transaction(names,mode) {
    const tx=db.transaction(names,mode);
    const objectStore=tx.objectStore.bind(tx);
    tx.objectStore = name => name === 'rates' ? new Proxy(objectStore(name), {
      get(target,key) { if (key === 'put') return () => { throw new Error('simulated write failure'); }; const v=target[key]; return typeof v === 'function' ? v.bind(target) : v; }
    }) : objectStore(name);
    return tx;
  }};
  await assert.rejects(S.restore(failing,{version:2,trips:[{...fixture(),id:'new'}],activeTrip:'new'},()=>true),/simulated/);
  const loaded=await S.load(db); assert.equal(loaded.activeTrip,old.id); assert.deepEqual(loaded.trips.map(unversion),[old]); db.close();
});

test('legacy zero and fractional amounts remain restorable but are not accepted for new records', () => {
  const t=fixture(); t.expenses=[expense({amount:0}),expense({id:'e2',amount:1.234})];
  assert.equal(D.readBackup({trips:[t],activeTrip:t.id}).trips[0].expenses.length,2);
  assert.throws(()=>D.checkRecord(t.expenses[0],t),/positive/);
  assert.throws(()=>D.checkRecord(t.expenses[1],t),/decimal/);
});

test('loads the original v3 IndexedDB schema without rewriting it', async () => {
  const db=await S.open(new IDBFactory()), t=fixture(), {rates,ratesSource,ratesCustom,enabledCurrencies,customCurrencyMeta,...originalRow}=t;
  await new Promise((resolve,reject)=>{
    const tx=db.transaction(['trips','rates','appstate'],'readwrite');
    tx.objectStore('trips').put(originalRow);
    tx.objectStore('rates').put({tripId:t.id,rates,source:ratesSource,custom:ratesCustom,enabledCurrencies,customCurrencyMeta});
    tx.objectStore('appstate').put({key:'activeTrip',value:t.id});
    tx.oncomplete=resolve; tx.onabort=()=>reject(tx.error);
  });
  const loaded=await S.load(db); assert.deepEqual(loaded.trips.map(unversion),[t]); assert.equal(loaded.activeTrip,t.id);
  const legacy=JSON.parse(D.serializeBackup(loaded)); delete legacy.version;
  assert.equal(D.readBackup(legacy).trips[0].id,t.id);
  db.close();
});


test('stale updates and deletes cannot overwrite newer or restored trips', async () => {
  const db = await S.open(new IDBFactory()), t = fixture();
  await S.saveTrip(db,t);
  const first = (await S.load(db)).trips[0], stale = structuredClone(first);
  const revision = await S.saveTrip(db,{...first,expenses:[expense()]});
  await assert.rejects(S.saveTrip(db,{...stale,name:'stale'}),/changed in another tab/);
  await assert.rejects(S.deleteTrip(db,t.id,stale._revision),/changed in another tab/);
  const updated = (await S.load(db)).trips[0];
  assert.equal(updated._revision,revision); assert.equal(updated.expenses.length,1);
  assert.equal(JSON.parse(D.serializeBackup({trips:[updated],activeTrip:t.id})).trips[0]._revision,undefined);
  await S.restore(db,{version:2,trips:[t],activeTrip:t.id},()=>true);
  await assert.rejects(S.saveTrip(db,updated),/changed in another tab/);
  const restored = (await S.load(db)).trips[0];
  await S.deleteTrip(db,t.id,restored._revision);
  await assert.rejects(S.saveTrip(db,restored),/changed in another tab/);
  assert.equal((await S.load(db)).trips.length,0); db.close();
});

test('old built-in custom currency metadata is migrated without losing rates', () => {
  const t = fixture(); t.customCurrencyMeta.USD = {n:'Custom dollar',f:'USD'}; t.rates.USD = 1.7;
  t.customCurrencyMeta.NPR = {n:'Rupee',f:'NPR'}; t.rates.NPR = 0.008;
  const restored = D.readBackup({trips:[t],activeTrip:t.id}).trips[0];
  assert.equal(restored.rates.NPR,0.008); assert.equal(restored.rates.USD,undefined);
  assert.equal(restored.customCurrencyMeta.NPR,undefined); assert.equal(restored.customCurrencyMeta.USD,undefined);
  assert.equal(restored.customCurrencyMeta.CU.n,'Custom');
});

test('no-ID spreadsheet duplicates are reviewable and participant order is significant', () => {
  const t=fixture(), wb=XLSX.utils.book_new();
  const row=['2026-06-20','Tea','food',0.01,'USD','Alice','equal','Alice, Bob'];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Date','Description','Category','Amount','Currency','Paid By','Split Method','Split Between'],row,row,[...row.slice(0,7),'Bob, Alice']]),'Expenses');
  const first=W.preview(wb,t); assert.equal(first.records.length,2); assert.equal(first.possibleDuplicates.length,1);
  const all=W.preview(wb,t,new Map(),new Set(first.possibleDuplicates.map(e=>e.key)));
  assert.equal(all.records.length,3);
  assert.deepEqual(L.calcExpenseShares(all.records[0],t),{a:0.01,b:0,c:0});
  assert.deepEqual(L.calcExpenseShares(all.records[2],t),{a:0,b:0.01,c:0});
});

test('historical 33.3 percent splits survive spreadsheet export and import', () => {
  const t=fixture(), e=expense({amount:3,splitMethod:'custom',splitBetween:['a','b','c'],customSplits:{a:33.3,b:33.3,c:33.3}});
  const p=W.preview(W.create({...t,expenses:[e]}),t);
  assert.deepEqual(p.errors,[]); assert.deepEqual(p.records[0].customSplits,e.customSplits);
});

test('restore rejects changes made in another tab after its snapshot', async () => {
  const db=await S.open(new IDBFactory()), t=fixture(); await S.saveTrip(db,t);
  const stale=(await S.load(db)).trips;
  await S.saveTrip(db,{...stale[0],expenses:[expense()]});
  await assert.rejects(S.restore(db,{version:2,trips:[],activeTrip:null},()=>true,stale),/changed in another tab/);
  assert.equal((await S.load(db)).trips[0].expenses.length,1); db.close();
});
