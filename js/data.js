// Validate at the file/form boundary. Keep text as plain text; escape only when rendering.
const TripData = (() => {
  'use strict';
  const ledger = typeof module === 'undefined' ? Ledger : require('./ledger.js');
  const BACKUP_VERSION = 2;
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const validId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id) && !Object.hasOwn(Object.prototype, id);

  function genId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  }

  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  // These are calendar days, not timestamps. Do not turn local midnight into UTC.
  function calendarDate(year, month, day) {
    const d = new Date(Date.UTC(year, month - 1, day));
    check(year >= 1900 && year <= 9999 && d.getUTCFullYear() === year &&
      d.getUTCMonth() === month - 1 && d.getUTCDate() === day, 'Invalid calendar date');
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function localDate(date = new Date()) {
    return calendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }

  function checkDate(value) {
    check(typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value), 'Expected a YYYY-MM-DD date');
    return calendarDate(...value.split('-').map(Number));
  }

  function checkNamedRows(rows, kind) {
    check(Array.isArray(rows), `Missing ${kind} list`);
    const ids = new Set();
    for (const row of rows) {
      check(isObject(row) && validId(row.id) && !ids.has(row.id), `Invalid or duplicate ${kind} ID`);
      check(typeof row.name === 'string' && row.name.trim(), `Missing ${kind} name`);
      ids.add(row.id);
    }
    return ids;
  }

  function text(value, label) {
    check(value === undefined || typeof value === 'string', `Invalid ${label}`);
    return value ?? '';
  }

  function checkRecord(e, trip, historical = false, allowLegacySplits = false) {
    check(isObject(e) && validId(e.id), 'Invalid transaction ID');
    check(typeof e.description === 'string' && e.description.trim(), 'Missing description');
    check(typeof e.category === 'string' && Object.hasOwn(ledger.CAT_LABELS, e.category), 'Unknown category');
    checkDate(e.date);
    check(ledger.validCode(e.currency), 'Missing or invalid currency');
    ledger.rateFor(e.currency, trip);
    if (historical) {
      check(Number.isFinite(e.amount) && e.amount >= 0, 'Invalid historical amount');
    } else {
      ledger.checkAmount(e.amount, e.currency);
    }
    const converted = ledger.baseUnits(e.amount, e.currency, trip);
    if (!historical) check(converted > 0, 'Amount is too small in the base currency');
    const member = id => trip.members.some(m => m.id === id);
    check(member(e.paidBy), 'Select a valid payer');
    const ids = e.splitBetween;
    check(Array.isArray(ids) && ids.length && ids.every(member) && new Set(ids).size === ids.length,
      'Select valid, distinct participants');
    check(['equal','custom','payer'].includes(e.splitMethod), 'Unknown split method');
    if (!ledger.isSpend(e)) {
      check(e.splitMethod !== 'payer' && !ids.includes(e.paidBy), 'A transfer must be to another member');
    }
    if (e.category === 'settlement') {
      check(ids.length === 1 && e.splitMethod === 'equal', 'A settlement must have one recipient');
    }
    if (e.splitMethod === 'custom') {
      check(isObject(e.customSplits) && Object.keys(e.customSplits).length === ids.length &&
        ids.every(id => Object.hasOwn(e.customSplits, id)), 'Missing or mismatched custom percentages');
      ledger.checkPercentages(ids.map(id => e.customSplits[id]), historical || allowLegacySplits ? 0.5 : undefined);
    }
    text(e.notes, 'notes');
    text(e.createdAt, 'transaction timestamp');
  }

  function readTrip(input, legacy) {
    checkNamedRows(input.members, 'member');
    const {baseCurrency} = input;
    check(ledger.validCode(baseCurrency) && Object.hasOwn(ledger.CURRENCY_META, baseCurrency), 'Invalid base currency');
    const customCurrencyMeta = {};
    const custom = input.customCurrencyMeta ?? {};
    check(isObject(custom), 'Invalid currency metadata');
    for (const [code, info] of Object.entries(custom)) {
      check(ledger.validCode(code) && isObject(info) && typeof info.n === 'string' && info.n.trim(), 'Invalid custom currency');
      // Older releases allowed built-in currency codes as custom. Keep their rate,
      // but use the built-in metadata so new backups remain valid and safe to manage.
      if (!Object.hasOwn(ledger.CURRENCY_META, code)) customCurrencyMeta[code] = {n: info.n, f: code};
    }
    const knownCode = code => ledger.validCode(code) &&
      (Object.hasOwn(ledger.CURRENCY_META, code) || Object.hasOwn(customCurrencyMeta, code));
    const rawRates = legacy && input.rates === undefined ? ledger.buildDefaultRates(baseCurrency) : input.rates;
    check(isObject(rawRates), 'Missing exchange rates');
    const rates = {...rawRates};
    // A base-to-base rate was ignored by the old app even when custom overwritten.
    if (Object.hasOwn(custom, baseCurrency) && Object.hasOwn(ledger.CURRENCY_META, baseCurrency)) delete rates[baseCurrency];
    for (const [code, rate] of Object.entries(rates)) {
      check(knownCode(code) && ledger.validRate(rate) && (code !== baseCurrency || rate === 1), 'Invalid exchange rate');
    }
    check(Object.keys(customCurrencyMeta).every(code => ledger.validRate(rates[code])), 'Missing custom rate');
    const enabled = input.enabledCurrencies;
    check(enabled == null || (Array.isArray(enabled) && enabled.every(knownCode)), 'Invalid enabled currencies');
    check(input.ratesCustom === undefined || typeof input.ratesCustom === 'boolean', 'Invalid rate settings');
    const trip = {
      id: input.id, name: input.name, baseCurrency, rates: {...rates}, customCurrencyMeta,
      enabledCurrencies: enabled ? [...new Set([baseCurrency, ...enabled])] : null,
      ratesSource: text(input.ratesSource, 'rate source') || ledger.RATE_SOURCE,
      ratesCustom: !!input.ratesCustom,
      start: text(input.start, 'start date'), end: text(input.end, 'end date'),
      destination: text(input.destination, 'destination'), createdAt: text(input.createdAt, 'trip timestamp'),
      members: input.members.map(m => ({id: m.id, name: m.name, email: text(m.email, 'email')}))
    };
    if (trip.start) checkDate(trip.start);
    if (trip.end) checkDate(trip.end);
    check(Array.isArray(input.expenses), 'Missing transaction list');
    const recordIds = new Set();
    trip.expenses = input.expenses.map(e => {
      checkRecord(e, trip, true);
      check(!recordIds.has(e.id), 'Duplicate transaction ID');
      recordIds.add(e.id);
      return {id: e.id, description: e.description, amount: e.amount, currency: e.currency, date: e.date,
        category: e.category, paidBy: e.paidBy, splitMethod: e.splitMethod, splitBetween: [...e.splitBetween],
        customSplits: e.splitMethod === 'custom' ? {...e.customSplits} : {},
        notes: e.notes ?? '', createdAt: e.createdAt ?? ''};
    });
    const last = input.lastUsed;
    if (isObject(last) && typeof last.category === 'string' && Object.hasOwn(ledger.CAT_LABELS, last.category) &&
        ledger.isSpend(last) && knownCode(last.currency) && trip.members.some(m => m.id === last.paidBy)) {
      trip.lastUsed = {category: last.category, currency: last.currency, paidBy: last.paidBy};
    }
    ledger.calcBalances(trip);
    ledger.totalSpent(trip);
    return trip;
  }

  function readBackup(input) {
    check(isObject(input), 'Invalid backup file');
    const legacy = input.version === undefined || input.version === 1;
    check(legacy || input.version === BACKUP_VERSION, 'Unsupported backup version');
    const ids = checkNamedRows(input.trips, 'trip');
    check(input.activeTrip == null || ids.has(input.activeTrip), 'Unknown active trip');
    return {activeTrip: input.activeTrip ?? null, trips: input.trips.map(t => readTrip(t, legacy))};
  }

  function serializeBackup({trips, activeTrip}) {
    return JSON.stringify({version: BACKUP_VERSION, trips: trips.map(({_revision, ...trip}) => trip), activeTrip, exportedAt: new Date().toISOString()}, null, 2);
  }

  return {genId, validId, calendarDate, localDate, checkDate, checkRecord, readBackup, serializeBackup};
})();
if (typeof module !== 'undefined') module.exports = TripData;
