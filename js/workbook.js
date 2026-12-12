// Spreadsheet reports and a non-mutating, reviewable import plan. JSON is the full backup format.
const TripWorkbook = (() => {
  'use strict';
  const ledger = typeof module === 'undefined' ? Ledger : require('./ledger.js');
  const data = typeof module === 'undefined' ? TripData : require('./data.js');
  const MAX_ROWS = 10000;

  function sheetJS() {
    const library = typeof module === 'undefined' ? globalThis.XLSX : require('../vendor/sheetjs/xlsx.full.min.js');
    if (!library) throw new Error('Excel support is unavailable. Use JSON backup or reload TripSplit.');
    return library;
  }

  function cellDate(value, date1904 = false) {
    if (value instanceof Date) return data.localDate(value);
    const text = String(value ?? '').trim();
    if (typeof value === 'number' || /^\d{4,6}(?:\.\d+)?$/.test(text)) {
      const parsed = sheetJS().SSF.parse_date_code(Number(value), {date1904});
      if (!parsed || parsed.y < 1900) throw new Error('Invalid Excel date');
      return data.calendarDate(parsed.y, parsed.m, parsed.d);
    }
    const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)?)?$/);
    if (iso) return data.calendarDate(+iso[1], +iso[2], +iso[3]);
    const parts = text.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})$/);
    if (!parts) throw new Error('Missing or invalid date (use YYYY-MM-DD)');
    let [, day, month, year] = parts.map(Number);
    if (year < 100) year += year < 70 ? 2000 : 1900;
    if (month > 12 && day <= 12) [month, day] = [day, month]; // ambiguous dates are day first
    return data.calendarDate(year, month, day);
  }

  function create(trip) {
    const x = sheetJS();
    const wb = x.utils.book_new();
    function append(name, rows, widths) {
      const sheet = x.utils.aoa_to_sheet(rows);
      if (widths) sheet['!cols'] = widths.map(wch => ({wch}));
      x.utils.book_append_sheet(wb, sheet, name);
    }
    const bc = trip.baseCurrency;
    const names = new Map(trip.members.map(m => [m.id, m.name]));
    const participants = e => {
      const list = (e.splitMethod === 'payer' ? [e.paidBy] : e.splitBetween).map(id => names.get(id));
      return list.some(n => n.includes(',') || n.startsWith('[')) ? JSON.stringify(list) : list.join(', ');
    };
    const weights = e => e.splitMethod === 'custom' ? JSON.stringify(e.splitBetween.map(id => e.customSplits[id])) : '';
    const rate = e => ledger.rateFor(e.currency, trip);
    const base = e => ledger.toBase(e.amount, e.currency, trip);
    const records = [...trip.expenses].sort((a,b) => a.date.localeCompare(b.date) || (a.createdAt || '').localeCompare(b.createdAt || ''));
    const expenses = records.filter(ledger.isSpend);
    const balances = ledger.calcBalances(trip);
    const rateHeader = `Exchange Rate (1 unit=? ${bc})`;

    append('Expenses', [
      ['Date','Description','Category','Amount','Currency',rateHeader,`Base Amount (${bc})`,'Paid By','Split Method','Split Between','Notes','Custom Split (%)','Transaction ID'],
      ...expenses.map(e => [e.date,e.description,e.category,e.amount,e.currency,rate(e),base(e),names.get(e.paidBy),
        e.splitMethod,participants(e),e.notes || '',weights(e),e.id])
    ], [14,30,14,12,10,28,20,16,15,32,22,22,40]);
    append('Lending', [
      ['Date','Lender','Amount','Currency',`Base Amount (${bc})`,'Borrower(s)','Split Method','Notes','Custom Split (%)','Transaction ID','Description',rateHeader],
      ...records.filter(e => e.category === 'lend').map(e => [e.date,names.get(e.paidBy),e.amount,e.currency,
        base(e),participants(e),e.splitMethod,e.notes || '',weights(e),e.id,e.description,rate(e)])
    ], [14,16,12,10,20,32,15,22,22,40,30,28]);
    append('Settlement', [
      ['Member',`Paid (${bc})`,'Owed','Net'], ...balances.map(b => [b.name,b.paid,b.owed,b.net]),
      [], ['Net includes shared expenses, lending and recorded settlements.'],
      [], ['Outstanding Settlements Needed'], ['From','To',`Amount (${bc})`],
      ...ledger.calcSettlements(balances, bc).map(s => [s.from,s.to,s.amount]),
      [], ['Completed Settlements'], ['Date','From','To',`Amount (${bc})`,'Original Amount','Currency',rateHeader,'Transaction ID','Description','Notes'],
      ...records.filter(e => e.category === 'settlement').map(e => [e.date,names.get(e.paidBy),names.get(e.splitBetween[0]),
        base(e),e.amount,e.currency,rate(e),e.id,e.description,e.notes || ''])
    ], [22,18,18,18,18,12,28,40]);

    const days = new Map();
    for (const e of expenses) {
      if (!days.has(e.date)) days.set(e.date, []);
      days.get(e.date).push(e);
    }
    const categories = Object.keys(ledger.CAT_LABELS).filter(category => ledger.isSpend({category}));
    append('Daily Summary', [['Date',`Total (${bc})`,...categories], ...Array.from(days, ([date, entries]) =>
      [date, ledger.totalSpent(trip, entries), ...categories.map(c => ledger.totalSpent(trip, entries.filter(e => e.category === c)))])]);
    const meta = ledger.allCurrencyMeta(trip);
    const enabled = ledger.getEnabledCurrencies(trip);
    append('Rates & Members', [['Currency','Name',`Rate (1 unit=? ${bc})`,'Source','Enabled'],
      ...Object.entries(trip.rates).map(([c,r]) => [c,meta[c]?.n || '',r,trip.ratesSource,enabled.includes(c) ? 'Yes' : 'No']),
      [],['Members'],['Name','Email'], ...trip.members.map(m => [m.name,m.email || ''])]);
    return wb;
  }

  function download(trip) {
    const safeName = trip.name.replace(/[\s/\\:*?"<>|]+/g, '_');
    sheetJS().writeFile(create(trip), `TripSplit-${safeName}-${data.localDate()}.xlsx`);
  }

  // Participant order is significant: it breaks ties when allocating minor units.
  function signature(e) {
    const ids = e.splitMethod === 'payer' ? [e.paidBy] : e.splitBetween;
    const split = ids.map(id => [id, e.splitMethod === 'custom' ? e.customSplits?.[id] : null]);
    return JSON.stringify([e.date, e.description.trim(), e.amount, e.currency, e.paidBy, e.category,
      e.splitMethod || 'equal', split, (e.notes || '').trim()]);
  }

  function numberCell(value, label) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value !== 'string' || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())) {
      throw new Error(`Invalid ${label}`);
    }
    return Number(value);
  }

  function listCell(value, label) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error(`Missing ${label}`);
    if (!text.startsWith('[')) return text.split(',').map(s => s.trim());
    try {
      const list = JSON.parse(text);
      if (Array.isArray(list) && list.length) return list;
    } catch { /* Report the field, not the JSON parser's implementation-specific message. */ }
    throw new Error(`Invalid ${label}`);
  }

  function read(buffer) {
    return sheetJS().read(buffer, {type: 'array', cellDates: false, sheetRows: MAX_ROWS + 1});
  }

  // Does not touch the trip or storage. Mapping is supplied by the review UI for unknown/ambiguous names.
  function preview(wb, trip, mapping = new Map(), includePossible = new Set()) {
    const records = [], errors = [], possibleDuplicates = [];
    const unmatched = new Set();
    const ids = new Map(trip.expenses.map(e => [e.id, signature(e)]));
    const seen = new Set(ids.values());
    let duplicates = 0;
    const date1904 = !!wb.Workbook?.WBProps?.date1904;
    const names = new Map();
    for (const member of trip.members) {
      const key = member.name.trim().toLowerCase();
      names.set(key, names.has(key) ? null : member.id);
    }
    function memberId(value) {
      const name = String(value ?? '').trim();
      if (!name) throw new Error('Missing member name');
      const id = mapping.get(name) || names.get(name.toLowerCase());
      if (!id) {
        unmatched.add(name);
        throw new Error(`Choose a member for “${name}”`);
      }
      return id;
    }
    function consider(record, suppliedId, source) {
      const key = signature(record);
      if (ids.has(record.id) && ids.get(record.id) !== key) throw new Error('Transaction ID already has different details');
      if (ids.has(record.id)) { duplicates++; return; }
      const possible = !suppliedId && seen.has(key);
      if (possible) possibleDuplicates.push({key:source, label:`${source}: ${record.description} — ${record.date} — ${ledger.fmt(record.amount,record.currency)}`});
      // Even an excluded row counts when identifying further identical rows in the file.
      seen.add(key);
      if (possible && !includePossible.has(source)) return;
      ids.set(record.id, key);
      records.push(record);
    }
    function parse(row, lending, source) {
      const paidBy = memberId(row[lending ? 'Lender' : 'Paid By']);
      const splitMethod = String(row['Split Method'] ?? 'equal').trim().toLowerCase();
      const splitBetween = splitMethod === 'payer' ? [paidBy] :
        listCell(row[lending ? 'Borrower(s)' : 'Split Between'], 'split participants').map(memberId);
      let customSplits = {};
      if (splitMethod === 'custom') {
        const weights = listCell(row['Custom Split (%)'], 'custom split percentages');
        if (weights.length !== splitBetween.length) throw new Error('Provide a percentage for each participant');
        customSplits = Object.fromEntries(splitBetween.map((id,i) => [id, numberCell(weights[i], 'percentage')]));
      }
      const notes = String(row.Notes ?? '').trim();
      const suppliedId = String(row['Transaction ID'] ?? '').trim();
      const currency = String(row.Currency ?? '').trim().toUpperCase();
      const record = {
        id: suppliedId || data.genId(), date: cellDate(row.Date, date1904),
        description: String(row.Description ?? '').trim() || (lending ? notes || 'Lend / Borrow' : ''),
        category: lending ? 'lend' : String(row.Category ?? 'misc').trim().toLowerCase(),
        amount: numberCell(row.Amount, 'amount'), currency, paidBy, splitMethod, splitBetween, customSplits,
        notes, createdAt: new Date().toISOString()
      };
      if (!lending && !ledger.isSpend(record)) throw new Error('Not a spending category');
      data.checkRecord(record, trip, false, true);
      consider(record, suppliedId, source);
    }

    const settlementSheet = wb.Sheets.Settlement;
    if (settlementSheet) {
      const utils = sheetJS().utils;
      const ref = settlementSheet['!fullref'] || settlementSheet['!ref'];
      if (ref) {
        const {e} = utils.decode_range(ref);
        if (e.r > MAX_ROWS || e.c >= 100) throw new Error('Settlement sheet is too large.');
      }
      const rows = utils.sheet_to_json(settlementSheet, {header: 1, raw: true, defval: null});
      const marker = rows.findIndex(row => row[0] === 'Completed Settlements');
      const legacyMarker = rows.findIndex(row => String(row[0] ?? '').trim().startsWith('Completed Settlements ('));
      if (legacyMarker >= 0 && rows.slice(legacyMarker + 2).some(row => row.some(value => value != null && value !== ''))) {
        errors.push('Older settlement exports omit the original currency. Restore a JSON backup to recover these payments.');
      }
      if (marker >= 0) {
        const headers = rows[marker + 1] || [];
        for (let i = marker + 2; i < rows.length; i++) {
          const row = rows[i];
          if (!row.some(value => value != null && value !== '')) continue;
          try {
            const fields = Object.fromEntries(headers.map((header, index) => [header, row[index]]));
            const suppliedId = String(fields['Transaction ID'] ?? '').trim();
            const currency = String(fields.Currency ?? '').trim().toUpperCase();
            const record = {id: suppliedId || data.genId(), date: cellDate(fields.Date, date1904),
              description: String(fields.Description ?? 'Settlement'), category: 'settlement', amount: numberCell(fields['Original Amount'], 'amount'),
              currency, paidBy: memberId(fields.From), splitBetween: [memberId(fields.To)], splitMethod: 'equal',
              customSplits: {}, notes: String(fields.Notes ?? ''), createdAt: new Date().toISOString()};
            data.checkRecord(record, trip);
            consider(record, suppliedId, `Settlement row ${i + 1}`);
          } catch (error) { errors.push(`Settlement row ${i + 1}: ${error.message}`); }
        }
      }
    }
    if (!wb.Sheets.Expenses && !wb.Sheets.Lending && !settlementSheet) throw new Error('No Expenses, Lending or Settlement sheet found');
    for (const name of ['Expenses', 'Lending']) {
      const sheet = wb.Sheets[name];
      if (!sheet) continue;
      const utils = sheetJS().utils;
      const ref = sheet['!fullref'] || sheet['!ref'];
      if (ref) {
        const {e} = utils.decode_range(ref);
        if (e.r > MAX_ROWS || e.c >= 100) throw new Error(`${name} sheet is too large. Split it into smaller files.`);
      }
      for (const row of utils.sheet_to_json(sheet, {raw: true, defval: null})) {
        try { parse(row, name === 'Lending', `${name} row ${row.__rowNum__ + 1}`); }
        catch (error) { errors.push(`${name} row ${row.__rowNum__ + 1}: ${error.message}`); }
      }
    }
    return {records, errors, unmatched, duplicates, possibleDuplicates};
  }

  return {cellDate, create, download, read, preview};
})();
if (typeof module !== 'undefined') module.exports = TripWorkbook;
