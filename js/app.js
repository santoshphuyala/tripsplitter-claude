(() => {
  'use strict';
  const { $, esc, html, text, show, button, option, table } = Views;
  let db, state = {trips: [], activeTrip: null}, displayCurrency, category = 'all', expenseTable = false, settleTable = false;
  let formCategory = 'food', expenseSplit = 'equal', lendSplit = 'equal', detailId, payment, importPlan, previousFocus;
  const active = () => state.trips.find(t => t.id === state.activeTrip);
  const val = id => DatePickers.get(id) ?? $(id).value;
  const set = (id, value) => { if (!DatePickers.set(id,value)) $(id).value = value ?? ''; };
  const dateText = value => DatePickers.format(value);
  const today = () => TripData.localDate();
  const currencyOptions = (trip, current) => [...new Set([...Ledger.getEnabledCurrencies(trip), ...(current ? [current] : [])])]
    .filter(code => code === trip.baseCurrency || code === current || Ledger.validRate(trip.rates[code]))
    .map(code => option(code, code + (code === trip.baseCurrency ? ' (base)' : !Ledger.validRate(trip.rates[code]) ? ' (rate missing)' : ''), code === current)).join('');
  const memberOptions = (trip, current) => trip.members.map(m => option(m.id, m.name, m.id === current)).join('');
  const name = (trip, id) => trip.members.find(m => m.id === id)?.name || '(missing member)';
  const originalAmount = e => Ledger.fmt(e.amount, e.currency);
  const display = (amount, trip) => Ledger.fmt(amount / Ledger.rateFor(displayCurrency || trip.baseCurrency, trip), displayCurrency || trip.baseCurrency);
  function toast(message) { text('toast', message); $('toast').classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => $('toast').classList.remove('show'), 5500); }
  async function commit(trip) {
    const revision = await TripStore.saveTrip(db, trip);
    trip = {...trip, _revision: revision};
    const i = state.trips.findIndex(t => t.id === trip.id);
    if (i < 0) state.trips.unshift(trip); else state.trips[i] = trip;
    render();
  }
  function requireTrip() { const trip = active(); if (!trip) throw new Error('Select a trip first'); return trip; }
  function tab(id) {
    document.querySelectorAll('.screen').forEach(el => el.classList.toggle('active', el.id === `screen-${id}`));
    document.querySelectorAll('.tab-item').forEach(el => el.classList.toggle('active', el.dataset.tab === id));
    render();
  }
  function close() {
    const modal = document.querySelector('.modal-overlay.open');
    if (!modal) return;
    DatePickers.resetDrafts(modal); modal.classList.remove('open'); modal.inert = true;
    document.querySelector('main').inert = false;
    document.querySelectorAll('nav').forEach(n => n.inert = false);
    if (previousFocus?.isConnected) previousFocus.focus();
  }
  function open(id, prepare = true) {
    if (id !== 'modal-new-trip' && id !== 'modal-backup') requireTrip();
    if (prepare && id === 'modal-add-expense') setupExpense();
    if (prepare && id === 'modal-lend') setupLend();
    if (id === 'modal-rates') renderRateInputs();
    if (id === 'modal-manage-currencies') renderCurrencies();
    close(); previousFocus = document.activeElement;
    const modal = $(id); modal.inert = false; modal.classList.add('open');
    document.querySelector('main').inert = true; document.querySelectorAll('nav').forEach(n => n.inert = true);
    const title = modal.querySelector('.modal-title');
    if (title) { if (!title.id) title.id = id + '-title'; modal.setAttribute('aria-labelledby', title.id); }
    setTimeout(() => [...modal.querySelectorAll('input:not([type=hidden]),select,button,textarea')].find(el => el.getClientRects().length)?.focus(), 30);
  }
  function warning(id, error) { $(id).hidden = !error; if (error) text(id, error.message); }
  function render() {
    const trip = active(); text('active-trip-name', trip ? `— ${trip.name}` : '');
    html('trips-list', state.trips.length ? state.trips.map(t => {
      let total; try { total = Ledger.fmt(Ledger.totalSpent(t), t.baseCurrency); } catch { total = 'Rate needed'; }
      return `<div class="trip-card ${t.id === state.activeTrip ? 'selected' : ''}"><h3>${esc(t.name)}</h3><p>${esc(t.destination || '')} ${esc(dateText(t.start))}${t.end ? ` – ${esc(dateText(t.end))}` : ''}</p><p>${esc(total)} · ${t.expenses.length} records · ${t.members.length} members</p><div style="display:flex;gap:8px;margin-top:8px">${button('Open', 'selectTrip', `data-id="${esc(t.id)}"`, 'btn btn-primary btn-sm')}${button('Delete', 'deleteTrip', `data-id="${esc(t.id)}"`, 'btn btn-danger btn-sm')}</div></div>`;
    }).join('') : '<div class="empty-state">No trips yet. Create one to get started.</div>');
    for (const [content, empty] of [['expenses-content','no-trip-msg'],['settle-content','no-trip-settle'],['members-content','no-trip-members']]) { show(content, !!trip); show(empty, !trip); }
    if (!trip) { warning('settle-warning', null); return; }
    if (!Ledger.getEnabledCurrencies(trip).includes(displayCurrency) || (displayCurrency !== trip.baseCurrency && !Ledger.validRate(trip.rates[displayCurrency]))) displayCurrency = trip.baseCurrency;
    ['exp-display-currency','settle-display-currency'].forEach(id => html(id, currencyOptions(trip, displayCurrency)));
    renderMembers(trip);
    try { renderExpenses(trip); warning('expense-warning', null); }
    catch (e) {
      // Do not leave another trip's totals or records visible if this trip cannot be calculated.
      ['stat-total','stat-pp'].forEach(id => text(id,'—'));
      text('stat-cur',trip.baseCurrency); text('stat-mem',`${trip.members.length} members`);
      ['expenses-list','expenses-table-wrap','cat-filter-tabs'].forEach(id => html(id,''));
      warning('expense-warning', e);
    }
    try { renderSettlement(trip); warning('settle-warning', null); show('settle-content', true); } catch (e) { warning('settle-warning', e); show('settle-content', false); }
  }
  function renderExpenses(t) {
    const total = Ledger.totalSpent(t);
    text('stat-total', display(total,t)); text('stat-cur', displayCurrency); text('stat-pp', display(t.members.length ? total/t.members.length : 0,t)); text('stat-mem', `${t.members.length} members`);
    html('cat-filter-tabs', ['all',...Object.keys(Ledger.CAT_LABELS)].map(c => `<button class="scroll-tab ${c === category ? 'active' : ''}" data-action="filter" data-cat="${c}">${esc(c === 'all' ? 'All' : Ledger.CAT_LABELS[c])}</button>`).join(''));
    const query = val('expense-search').trim().toLowerCase();
    const records = [...t.expenses].reverse().filter(e => (category === 'all' || e.category === category) && `${e.description} ${e.notes} ${name(t,e.paidBy)}`.toLowerCase().includes(query));
    const cells = e => [dateText(e.date), e.description, Ledger.CAT_LABELS[e.category] || e.category, name(t,e.paidBy), originalAmount(e)];
    html('expenses-list', records.length ? `<div class="card">${records.map(e => `<div class="expense-item" data-action="detail" data-id="${esc(e.id)}" role="button" tabindex="0"><div style="flex:1;min-width:0"><strong>${esc(e.description)}</strong><div style="font-size:12px;color:var(--tx2)">${esc(dateText(e.date))} · ${esc(name(t,e.paidBy))} · ${esc(Ledger.CAT_LABELS[e.category])}</div></div><strong>${esc(originalAmount(e))}</strong></div>`).join('')}</div>` : '<div class="empty-state">No matching records.</div>');
    html('expenses-table-wrap', table(['Date','Description','Category','Paid by','Amount'], records.map(cells)) + '<p>Use the list view to edit a record.</p>');
    show('expenses-list', !expenseTable); show('expenses-table-wrap', expenseTable); text('exp-view-toggle', expenseTable ? 'List' : 'Table');
  }
  function renderMembers(t) {
    let balances = []; try { balances = Ledger.calcBalances(t); } catch { /* Rates can be repaired below. */ }
    html('members-list', t.members.length ? t.members.map(m => `<div class="expense-item"><div style="flex:1"><strong>${esc(m.name)}</strong><div>${esc(m.email || '')}</div><small>${esc(balances.length ? Ledger.fmt(balances.find(b => b.id === m.id).net,t.baseCurrency) : 'Rate needed')}</small></div>${button('Remove','removeMember',`data-id="${esc(m.id)}"`,'btn btn-danger btn-sm')}</div>`).join('') : '<div class="card-body">Add a member to start.</div>');
    text('base-currency-label',t.baseCurrency); text('rates-date-label',t.ratesSource || Ledger.RATE_SOURCE); show('rates-mod-badge',t.ratesCustom);
    const meta = Ledger.allCurrencyMeta(t);
    html('rates-display', Object.entries(t.rates).map(([c,r]) => `<div class="rate-row"><div class="rate-lbl"><div class="rate-code">${esc(c)} — ${esc(meta[c]?.n || '')}</div></div><span>${esc(r)}</span></div>`).join(''));
  }
  function renderSettlement(t) {
    const balances = Ledger.calcBalances(t), settlements = Ledger.calcSettlements(balances,t.baseCurrency);
    const spend = t.expenses.filter(Ledger.isSpend);
    html('expense-breakdown-table', table(['Date','Expense','Paid by',...t.members.map(m => m.name)], spend.map(e => {
      const shares = Ledger.calcExpenseShares(e,t);
      return [dateText(e.date),e.description,name(t,e.paidBy),...t.members.map(m => display(shares[m.id],t))];
    })));
    text('settle-total-expense',display(Ledger.totalSpent(t),t)); text('settle-total-expense-base',displayCurrency === t.baseCurrency ? '' : Ledger.fmt(Ledger.totalSpent(t),t.baseCurrency));
    html('balance-table', table(['Member','Paid (includes transfers)','Owed (includes transfers)','Net'], balances.map(b => [b.name,display(b.paid,t),display(b.owed,t),display(b.net,t)])));
    html('settlement-list', settlements.length ? settlements.map(s => `<div class="settle-item"><div class="settle-text">${esc(s.from)} → ${esc(s.to)}<br><strong>${esc(display(s.amount,t))}</strong>${displayCurrency !== t.baseCurrency ? ` <small>(${esc(Ledger.fmt(s.amount,t.baseCurrency))})</small>` : ''}</div>${button('Record payment','settle',`data-from="${esc(s.fromId)}" data-to="${esc(s.toId)}"`)}</div>`).join('') : '<div class="card-body">All settled up.</div>');
    html('settlement-table-wrap', table(['From','To','Amount'], settlements.map(s => [s.from,s.to,display(s.amount,t)])) + '<p>Use list view to record a payment.</p>');
    show('settlement-list', !settleTable); show('settlement-table-wrap', settleTable); text('settle-view-toggle',settleTable ? 'List' : 'Table');
    const summary = records => records.length ? table(['Date','Description','From','To','Amount'], records.map(e => [dateText(e.date),e.description,name(t,e.paidBy),e.splitBetween.map(id => name(t,id)).join(', '),originalAmount(e)])) : '<div class="card-body">None yet.</div>';
    html('lending-summary', summary(t.expenses.filter(e => e.category === 'lend')));
    html('settlements-made-summary', summary(t.expenses.filter(e => e.category === 'settlement')));
    const days = [...new Set(spend.map(e => e.date))].sort();
    html('daily-summary', table(['Date','Spent'],days.map(day => [dateText(day),display(Ledger.totalSpent(t,spend.filter(e => e.date === day)),t)])));
  }
  function chips(id, trip, selected, exclude) {
    html(id, trip.members.filter(m => m.id !== exclude).map(m => `<button class="member-chip ${selected.includes(m.id) ? 'selected' : ''}" data-action="chip" data-id="${esc(m.id)}" aria-pressed="${selected.includes(m.id)}">${esc(m.name)}</button>`).join(''));
  }
  function selected(id) { return [...$(id).querySelectorAll('.member-chip.selected')].map(el => el.dataset.id); }
  function customInputs(lending, saved = {}) {
    const trip = requireTrip(), ids = selected(lending ? 'lend-chips' : 'split-chips');
    const target = lending ? 'lend-custom-split-inputs' : 'custom-split-inputs';
    const old = Object.fromEntries([...$(target).querySelectorAll('input')].map(i => [i.dataset.id, i.value]));
    const defaults = ids.length ? Ledger.percentages(ids) : {};
    html(target, ids.map(id => `<label class="rate-row"><span class="rate-lbl">${esc(name(trip,id))}</span><input class="rate-inp" type="number" min="0" max="100" step="any" data-id="${esc(id)}" value="${esc(saved[id] ?? old[id] ?? defaults[id])}"> %</label>`).join(''));
  }
  function splitChoice(lending, method, saved) {
    if (lending) lendSplit = method; else expenseSplit = method;
    const modal = $(lending ? 'modal-lend' : 'modal-add-expense');
    modal.querySelectorAll('.split-opt').forEach(b => b.classList.toggle('active', b.dataset.split === method));
    show(lending ? 'lend-custom-split-section' : 'custom-split-section', method === 'custom');
    if (method === 'custom') customInputs(lending, saved);
  }
  function setupExpense(e) {
    const t = requireTrip(); if (!t.members.length) throw new Error('Add members first');
    text('expense-modal-title',e ? 'Edit Expense' : 'Add Expense'); set('edit-expense-id',e?.id || '');
    for (const [id,v] of Object.entries({'exp-desc':e?.description,'exp-amount':e?.amount,'exp-date':e?.date || today(),'exp-notes':e?.notes})) set(id,v);
    html('exp-currency',currencyOptions(t,e?.currency || t.baseCurrency)); html('exp-paidby',memberOptions(t,e?.paidBy || t.members[0].id));
    formCategory = e?.category || 'food'; $('cat-picker').querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active',b.dataset.cat === formCategory));
    chips('split-chips',t,e?.splitBetween || t.members.map(m=>m.id)); html('custom-split-inputs',''); splitChoice(false,e?.splitMethod || 'equal',e?.customSplits);
    conversion(false);
  }
  function setupLend(e) {
    const t = requireTrip(); if (t.members.length < 2) throw new Error('Add at least two members first');
    text('lend-modal-title',e ? 'Edit Lending' : 'Lend / Borrow'); set('edit-lend-id',e?.id || '');
    html('lend-lender',memberOptions(t,e?.paidBy || t.members[0].id)); html('lend-currency',currencyOptions(t,e?.currency || t.baseCurrency));
    set('lend-amount',e?.amount); set('lend-date',e?.date || today()); set('lend-notes',e?.notes);
    chips('lend-chips',t,e?.splitBetween || t.members.filter(m=>m.id !== val('lend-lender')).map(m=>m.id),val('lend-lender'));
    html('lend-custom-split-inputs',''); splitChoice(true,e?.splitMethod || 'equal',e?.customSplits); conversion(true);
  }
  function conversion(lending) {
    const t = active(); if (!t) return;
    const id = lending ? 'lend-conv-preview' : 'conv-preview', amount = Number(val(lending ? 'lend-amount':'exp-amount')), cur = val(lending ? 'lend-currency':'exp-currency');
    $(id).hidden = !(amount > 0 && cur && cur !== t.baseCurrency);
    if (!$(id).hidden) text(id, `≈ ${Ledger.fmt(Ledger.toBase(amount,cur,t),t.baseCurrency)}`);
  }
  function splits(id) { return Object.fromEntries([...$(id).querySelectorAll('input')].map(i => [i.dataset.id, i.value.trim() === '' ? NaN : Number(i.value)])); }
  async function saveRecord(lending) {
    const t = requireTrip(), oldId = val(lending ? 'edit-lend-id':'edit-expense-id');
    const old = t.expenses.find(e => e.id === oldId);
    const paidBy = val(lending ? 'lend-lender':'exp-paidby'), method = lending ? lendSplit : expenseSplit;
    const chosen = method === 'payer' ? [paidBy] : selected(lending ? 'lend-chips':'split-chips');
    // Existing order determines deterministic remainder cents. Preserve it on edit.
    const ordered = old && method !== 'payer'
      ? [...old.splitBetween.filter(id => chosen.includes(id)), ...chosen.filter(id => !old.splitBetween.includes(id))]
      : chosen;
    const record = {id:oldId || TripData.genId(), category:lending ? 'lend' : formCategory,
      description:lending ? (old?.description || val('lend-notes').trim() || 'Lend / Borrow') : val('exp-desc').trim(),
      amount:Number(val(lending ? 'lend-amount':'exp-amount')),currency:val(lending ? 'lend-currency':'exp-currency'),
      date:val(lending ? 'lend-date':'exp-date'),paidBy, splitMethod:method,
      splitBetween:ordered,
      customSplits:method === 'custom' ? splits(lending ? 'lend-custom-split-inputs':'custom-split-inputs') : {},
      notes:val(lending ? 'lend-notes':'exp-notes').trim(),createdAt:old?.createdAt || new Date().toISOString()};
    const legacySplitUnchanged = old?.splitMethod === 'custom' && method === 'custom' &&
      ordered.length === old.splitBetween.length && ordered.every(id => old.splitBetween.includes(id) && record.customSplits[id] === old.customSplits?.[id]);
    TripData.checkRecord(record,t,false,legacySplitUnchanged);
    const expenses = old ? t.expenses.map(e => e.id === old.id ? record : e) : [...t.expenses,record];
    await commit({...t, expenses}); close(); toast('Saved');
  }
  function detail(id) {
    const t = requireTrip(), e = t.expenses.find(e => e.id === id); if (!e) throw new Error('Record not found');
    detailId = id;
    html('expense-detail-content', `<div class="modal-title">${esc(e.description)}</div><p>${esc(dateText(e.date))} · ${esc(Ledger.CAT_LABELS[e.category])}</p><p><strong>${esc(originalAmount(e))}</strong></p><p>Paid by ${esc(name(t,e.paidBy))}</p><p>Split: ${esc(e.splitMethod)} — ${esc(e.splitBetween.map(id => name(t,id)).join(', '))}</p><p>${esc(e.notes)}</p>${e.category === 'settlement' ? '<p>To correct a settlement, delete it and record the payment again.</p>' : ''}`);
    show('detail-edit-btn',e.category !== 'settlement'); open('modal-expense-detail',false);
  }
  function renderRateInputs() {
    const t = requireTrip(), meta = Ledger.allCurrencyMeta(t); text('modal-base-label',t.baseCurrency);
    const codes = [...new Set([...Ledger.getEnabledCurrencies(t), ...t.expenses.map(e => e.currency)])].filter(c => c !== t.baseCurrency);
    html('rate-inputs',codes.map(c => `<label class="rate-row"><span class="rate-lbl">${esc(c)} — ${esc(meta[c]?.n || 'Unknown currency')}</span><input class="rate-inp" data-code="${esc(c)}" type="number" min="0" step="any" value="${esc(t.rates[c] ?? '')}"></label>`).join(''));
  }
  function renderCurrencies() {
    const t = requireTrip(), meta = Ledger.allCurrencyMeta(t), enabled = Ledger.getEnabledCurrencies(t); text('new-cur-base-label',t.baseCurrency);
    html('currency-manage-list',Object.entries(meta).map(([c,m]) => `<div class="rate-row"><label class="rate-lbl"><input type="checkbox" data-currency="${esc(c)}" ${enabled.includes(c) ? 'checked' : ''} ${c === t.baseCurrency ? 'disabled' : ''}> ${esc(c)} — ${esc(m.n)}</label>${Object.hasOwn(t.customCurrencyMeta || {}, c) ? button('Remove','removeCurrency',`data-code="${esc(c)}"`,'btn btn-danger btn-sm') : ''}</div>`).join(''));
  }
  function addPaymentRow(amount = '', currency) {
    const t = requireTrip(), row = document.createElement('div'); row.className = 'rate-row payment-row';
    row.innerHTML = `<input class="form-input payment-amount" type="number" min="0" step="any" aria-label="Payment amount" value="${esc(amount)}"><select class="form-select payment-currency" aria-label="Payment currency">${currencyOptions(t,currency || t.baseCurrency)}</select>${button('Remove','removePaymentRow')}`;
    $('settle-currency-rows').append(row); paymentPreview();
  }
  function paymentRows() { return [...$('settle-currency-rows').querySelectorAll('.payment-row')].map(row => ({amount:Number(row.querySelector('.payment-amount').value),currency:row.querySelector('.payment-currency').value})); }
  function paymentPreview() {
    if (!payment) return;
    try { const result = Ledger.pricePayment(paymentRows(),payment.amount,requireTrip()); text('settle-modal-total',`Total ${Ledger.fmt(result.total,active().baseCurrency)} · Remaining ${Ledger.fmt(result.remaining,active().baseCurrency)}${result.remaining < 0 ? ' (overpayment not allowed)' : ''}`); }
    catch (e) { text('settle-modal-total',e.message); }
  }
  function startPayment(from,to) {
    const t = requireTrip(), found = Ledger.calcSettlements(Ledger.calcBalances(t),t.baseCurrency).find(s => s.fromId === from && s.toId === to);
    if (!found) throw new Error('Balance changed. Please refresh.'); payment = found;
    text('settle-modal-title',`${found.from} pays ${found.to}`); text('settle-modal-remaining',`Outstanding: ${Ledger.fmt(found.amount,t.baseCurrency)}`); set('settle-date',today()); html('settle-currency-rows',''); addPaymentRow(found.amount,t.baseCurrency); open('modal-settle',false);
  }
  async function recordPayment() {
    const t = requireTrip(), found = Ledger.calcSettlements(Ledger.calcBalances(t),t.baseCurrency).find(s => s.fromId === payment?.fromId && s.toId === payment?.toId);
    if (!found) throw new Error('Balance changed. Please reopen payment.');
    const rows = paymentRows(), result = Ledger.pricePayment(rows,found.amount,t); if (result.remaining < 0) throw new Error('Payment exceeds the outstanding amount');
    TripData.checkDate(val('settle-date'));
    const records = rows.map(({amount,currency}) => ({id:TripData.genId(),description:'Settlement',category:'settlement',amount,currency,date:val('settle-date'),paidBy:found.fromId,splitBetween:[found.toId],splitMethod:'equal',customSplits:{},notes:result.remaining === 0 ? 'Full payment' : 'Partial payment',createdAt:new Date().toISOString()}));
    records.forEach(e => TripData.checkRecord(e,t)); await commit({...t,expenses:[...t.expenses,...records]}); close(); toast(result.remaining === 0 ? 'Payment recorded in full' : 'Partial payment recorded');
  }
  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content],{type})), link = document.createElement('a'); link.href = url; link.download = filename; link.hidden = true; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url),4000);
  }
  function reviewImport() {
    const t = requireTrip(); if (!importPlan || t.id !== importPlan.tripId) throw new Error('Select the trip again and review the file');
    const result = TripWorkbook.preview(importPlan.workbook,t,importPlan.mapping,importPlan.includePossible); importPlan.result = result;
    text('import-target',`Import into ${t.name}`); text('import-counts',`${result.records.length} valid · ${result.duplicates} duplicates skipped · ${result.errors.length} invalid`);
    html('import-errors',result.errors.slice(0,50).map(e => `<li>${esc(e)}</li>`).join(''));
    $('import-possible').hidden = !result.possibleDuplicates.length;
    html('import-possible', result.possibleDuplicates.length ? '<p>Possible duplicates without transaction IDs are excluded by default. Select any real transactions you want to import:</p>' + result.possibleDuplicates.map(row => `<label><input type="checkbox" class="import-possible-choice" data-key="${esc(row.key)}" ${importPlan.includePossible.has(row.key) ? 'checked' : ''}> ${esc(row.label)}</label>`).join('') : '');
    const payments = result.records.filter(e => e.category === 'settlement');
    $('import-balances').hidden = !payments.length;
    if (payments.length) {
      const before = Ledger.calcBalances(t);
      const after = Ledger.calcBalances({...t,expenses:[...t.expenses,...result.records]});
      html('import-balances', '<p><strong>Recorded settlements can reverse balances. Review the net changes before importing:</strong></p>' + table(['Member','Current net','Net after import'],before.map((b,i) => [b.name,Ledger.fmt(b.net,t.baseCurrency),Ledger.fmt(after[i].net,t.baseCurrency)])));
    } else html('import-balances','');
    html('import-mapping',[...result.unmatched].map(n => `<label>${esc(n)} <select class="form-select import-map" data-name="${esc(n)}">${option('','Select a member',true)}${memberOptions(t,importPlan.mapping.get(n))}</select></label>`).join(''));
    $('import-confirm').disabled = !result.records.length || result.unmatched.size > 0; $('import-preview').hidden = false;
  }
  const actions = {
    open: el => open(el.dataset.modal), close,
    tab: el => tab(el.dataset.tab),
    toggleDarkMode: async () => { const dark = !document.body.classList.contains('dark-mode'); await TripStore.setPreference(db,'darkMode',dark); document.body.classList.toggle('dark-mode',dark); },
    createTrip: async () => {
      const trip = {id:TripData.genId(),name:val('new-trip-name').trim(),start:val('new-trip-start'),end:val('new-trip-end'),destination:val('new-trip-dest').trim(),baseCurrency:val('new-trip-currency'),members:val('new-trip-members').split(',').map(n => n.trim()).filter(Boolean).map(name => ({id:TripData.genId(),name,email:''})),expenses:[],createdAt:new Date().toISOString(),rates:Ledger.buildDefaultRates(val('new-trip-currency')),ratesSource:Ledger.RATE_SOURCE,ratesCustom:false,enabledCurrencies:null,customCurrencyMeta:{}};
      if (new Set(trip.members.map(m => m.name.toLowerCase())).size !== trip.members.length) throw new Error('Member names must be unique');
      TripData.readBackup({version:2,trips:[trip],activeTrip:null}); await commit(trip); close(); ['new-trip-name','new-trip-members','new-trip-dest','new-trip-start','new-trip-end'].forEach(id => set(id,'')); toast('Trip created');
    },
    selectTrip: async el => { await TripStore.setPreference(db,'activeTrip',el.dataset.id); state.activeTrip = el.dataset.id; displayCurrency = null; category = 'all'; set('expense-search',''); importPlan = null; $('import-preview').hidden = true; tab('expenses'); },
    deleteTrip: async el => { if (!confirm('Delete this trip and all its records?')) return; await TripStore.deleteTrip(db,el.dataset.id,state.trips.find(t => t.id === el.dataset.id)?._revision); state.trips = state.trips.filter(t => t.id !== el.dataset.id); if (state.activeTrip === el.dataset.id) state.activeTrip = null; render(); },
    addMember: async () => { const t = requireTrip(), name = val('new-member-name').trim(); if (!name) throw new Error('Enter a name'); if (t.members.some(m => m.name.trim().toLowerCase() === name.toLowerCase())) throw new Error('Member name already exists'); await commit({...t,members:[...t.members,{id:TripData.genId(),name,email:val('new-member-email').trim()}]}); close(); set('new-member-name',''); set('new-member-email',''); },
    removeMember: async el => { const t = requireTrip(); if (!confirm('Remove this member? Shared expenses will be redistributed among their remaining participants.')) return; await commit(Ledger.withoutMember(t,el.dataset.id)); },
    selectCat: el => { formCategory = el.dataset.cat; $('cat-picker').querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active',b === el)); },
    selectSplit: el => splitChoice(false,el.dataset.split), selectLendSplit: el => splitChoice(true,el.dataset.split),
    chip: el => { el.classList.toggle('selected'); el.setAttribute('aria-pressed',el.classList.contains('selected')); const lending = !!el.closest('#lend-chips'); if ((lending ? lendSplit : expenseSplit) === 'custom') customInputs(lending); },
    toggleAllChips: () => toggleChips(false), toggleAllLendChips: () => toggleChips(true),
    saveExpense: () => saveRecord(false), saveLend: () => saveRecord(true), openLendModal: () => open('modal-lend'),
    detail: el => detail(el.dataset.id),
    editExpense: () => { const e = requireTrip().expenses.find(e => e.id === detailId); if (!e || e.category === 'settlement') throw new Error('Delete and re-record settlements instead'); if (e.category === 'lend') { setupLend(e); open('modal-lend',false); } else { setupExpense(e); open('modal-add-expense',false); } },
    deleteExpense: async () => { const t = requireTrip(); if (!confirm('Delete this record?')) return; await commit({...t,expenses:t.expenses.filter(e => e.id !== detailId)}); close(); },
    duplicateLastTransaction: () => { const e = requireTrip().expenses.at(-1); if (!e || e.category === 'settlement') throw new Error('No expense or loan available to duplicate'); const copy = {...e,id:'',date:today()}; if (e.category === 'lend') { setupLend(copy); open('modal-lend',false); } else { setupExpense(copy); open('modal-add-expense',false); } },
    filter: el => { category = el.dataset.cat; render(); }, clearExpenseSearch: () => { set('expense-search',''); render(); },
    toggleExpenseView: () => { expenseTable = !expenseTable; render(); }, toggleSettleView: () => { settleTable = !settleTable; render(); },
    settle: el => startPayment(el.dataset.from,el.dataset.to), addSettleCurrencyRow: () => addPaymentRow(), removePaymentRow: el => { el.closest('.payment-row').remove(); paymentPreview(); }, confirmSettleModal: recordPayment,
    openManageCurrencies: () => open('modal-manage-currencies'),
    addCustomCurrency: async () => { const t = requireTrip(), code = val('new-cur-code').trim().toUpperCase(), n = val('new-cur-name').trim(), rate = Number(val('new-cur-rate')); if (!Ledger.validCode(code) || Object.hasOwn(Ledger.allCurrencyMeta(t),code)) throw new Error('Use a new currency code (2–6 letters or digits)'); if (!n || !Ledger.validRate(rate)) throw new Error('Enter a name and positive rate'); await commit({...t,customCurrencyMeta:{...t.customCurrencyMeta,[code]:{n,f:code}},rates:{...t.rates,[code]:rate},enabledCurrencies:[...Ledger.getEnabledCurrencies(t),code]}); renderCurrencies(); ['new-cur-code','new-cur-name','new-cur-rate'].forEach(id => set(id,'')); },
    removeCurrency: async el => { const t = requireTrip(); if (!confirm(`Remove ${el.dataset.code}?`)) return; await commit(Ledger.removeCurrency(t,el.dataset.code)); renderCurrencies(); },
    saveRates: async () => { const t = requireTrip(), rates = {...t.rates}; $('rate-inputs').querySelectorAll('input').forEach(i => { const rate = Number(i.value); if (!Ledger.validRate(rate)) throw new Error(`Enter a positive rate for ${i.dataset.code}`); rates[i.dataset.code] = rate; }); if (!confirm('Changing rates recalculates all past transactions and payments. Continue?')) return; const updated = {...t,rates,ratesCustom:true,ratesSource:'Custom (edited)'}; Ledger.calcBalances(updated); await commit(updated); close(); },
    resetToNRB: async () => { const t = requireTrip(); if (!confirm('Reset standard rates? This recalculates past transactions and payments.')) return; const updated = {...t,rates:{...t.rates,...Ledger.buildDefaultRates(t.baseCurrency)},ratesCustom:false,ratesSource:Ledger.RATE_SOURCE}; Ledger.calcBalances(updated); await commit(updated); renderRateInputs(); },
    backupData: async () => download(`TripSplit-backup-${today()}.json`,TripData.serializeBackup(await TripStore.load(db)),'application/json'),
    manualBackup: async () => { $('manual-backup-area').hidden = false; set('manual-json',TripData.serializeBackup(await TripStore.load(db))); $('manual-json').select(); },
    copyBackup: async () => { await navigator.clipboard.writeText(val('manual-json')); toast('Copied'); },
    restoreData: async () => { const file = $('restore-file').files[0]; if (!file) throw new Error('Choose a JSON backup'); if (file.size > 20 * 1024 * 1024) throw new Error('Backup exceeds 20 MB'); const replacement = await TripStore.restore(db,JSON.parse(await file.text()),r => confirm(`Replace all current trips with ${r.trips.length} trip(s) from this backup?`),state.trips); if (!replacement) return; state = replacement; displayCurrency = null; importPlan = null; $('import-preview').hidden = true; close(); render(); toast('Backup restored'); },
    importFromExcel: async () => { const t = requireTrip(), file = $('import-excel-file').files[0]; if (!file) throw new Error('Choose an Excel file'); if (file.size > 10 * 1024 * 1024) throw new Error('Spreadsheet exceeds 10 MB'); importPlan = {tripId:t.id,workbook:TripWorkbook.read(await file.arrayBuffer()),mapping:new Map(),includePossible:new Set()}; reviewImport(); },
    confirmImport: async () => { const t = requireTrip(); reviewImport(); if (importPlan.result.unmatched.size) throw new Error('Map all members first'); if (!importPlan.result.records.length) throw new Error('No valid records to import'); if (!confirm(`Import ${importPlan.result.records.length} valid records into ${t.name}?${importPlan.result.records.some(e => e.category === 'settlement') ? ' This includes settlements; review the balance changes shown before confirming.' : ''}`)) return; await commit({...t,expenses:[...t.expenses,...importPlan.result.records]}); importPlan = null; $('import-preview').hidden = true; close(); toast('Import complete'); },
    cancelImport: () => { importPlan = null; $('import-preview').hidden = true; },
    exportToExcel: () => TripWorkbook.download(requireTrip()),
    deleteAllRecords: async () => { const t = requireTrip(); if (!confirm(`Delete every record in ${t.name}?`)) return; await commit({...t,expenses:[]}); close(); }
  };
  function toggleChips(lending) { const root = $(lending ? 'lend-chips':'split-chips'), chips = [...root.querySelectorAll('.member-chip')], select = chips.some(c => !c.classList.contains('selected')); chips.forEach(c => { c.classList.toggle('selected',select); c.setAttribute('aria-pressed',select); }); if ((lending ? lendSplit : expenseSplit) === 'custom') customInputs(lending); }
  let busy = false;
  async function run(fn) { if (busy) return; busy = true; try { if (!db) throw new Error('Storage unavailable. Reload after enabling IndexedDB.'); await fn(); } catch (error) { console.error(error); toast(error.message || 'Something went wrong'); } finally { busy = false; } }
  document.addEventListener('click', event => { const el = event.target.closest('[data-action]'); if (el && actions[el.dataset.action]) { event.preventDefault(); run(() => actions[el.dataset.action](el)); } });
  document.addEventListener('keydown', event => {
    const modal = document.querySelector('.modal-overlay.open');
    if (modal && event.key === 'Escape') { close(); event.preventDefault(); return; }
    if (modal && event.key === 'Tab') { const elements = [...modal.querySelectorAll('button:not([disabled]),input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea:not([disabled])')].filter(e => e.getClientRects().length); if (!elements.length) return; const i = elements.indexOf(document.activeElement); if (event.shiftKey && i <= 0) { elements.at(-1).focus(); event.preventDefault(); } else if (!event.shiftKey && i === elements.length - 1) { elements[0].focus(); event.preventDefault(); } }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[role=button][data-action]')) { event.preventDefault(); event.target.click(); }
  });
  document.addEventListener('input', event => { const id = event.target.id; run(() => { if (id === 'expense-search') render(); if (id === 'exp-amount' || id === 'exp-currency') conversion(false); if (id === 'lend-amount' || id === 'lend-currency') conversion(true); if (event.target.closest('.payment-row')) paymentPreview(); }); });
  document.addEventListener('change', event => run(async () => {
    const el = event.target, t = active();
    if (el.id === 'exp-display-currency' || el.id === 'settle-display-currency') { displayCurrency = el.value; render(); }
    if (el.id === 'exp-currency') conversion(false); if (el.id === 'lend-currency') conversion(true);
    if (el.id === 'lend-lender') { chips('lend-chips',t,selected('lend-chips').filter(id => id !== el.value),el.value); if (lendSplit === 'custom') customInputs(true); }
    if (el.dataset.currency) { const enabled = new Set(Ledger.getEnabledCurrencies(t)); if (el.checked) { if (!Ledger.validRate(t.rates[el.dataset.currency])) throw new Error('Set a positive exchange rate first'); enabled.add(el.dataset.currency); } else enabled.delete(el.dataset.currency); await commit({...t,enabledCurrencies:[...enabled]}); renderCurrencies(); }
    if (el.classList.contains('import-possible-choice')) { if (el.checked) importPlan.includePossible.add(el.dataset.key); else importPlan.includePossible.delete(el.dataset.key); reviewImport(); }
    if (el.classList.contains('import-map')) { if (el.value) importPlan.mapping.set(el.dataset.name,el.value); else importPlan.mapping.delete(el.dataset.name); reviewImport(); }
    if (el.closest('.payment-row')) paymentPreview();
  }));
  (async () => { try { db = await TripStore.open(); const loaded = await TripStore.load(db); state = loaded; DatePickers.init(loaded.calendarMode, async (next,error) => { if (error) { toast(error.message); return; } await TripStore.setPreference(db,'calendarMode',next); }, render); document.body.classList.toggle('dark-mode',loaded.darkMode); text('idb-status','Saved locally on this device'); render(); } catch (error) { console.error(error); text('idb-status',`Storage unavailable: ${error.message}. Check browser permissions and reload.`); } })();
})();
