// Pure calculation functions; amounts in saved records are still in their original currency.
const Ledger = (() => {
  'use strict';
  const RATE_SOURCE = 'NRB 2026-06-26'; // Built-in snapshot, not live quotes.
  const NRB_RATES_NPR = {
    USD:135.45, EUR:147.82, GBP:172.56, INR:1.60,
    IDR:0.00820, THB:3.97, JPY:0.858,  AUD:87.54,
    SGD:101.22,  MYR:30.61, CNY:18.68, KRW:0.0981,
    CHF:156.62,  CAD:99.28, HKD:17.35, AED:36.87,
    QAR:37.20,   SAR:36.12, SEK:13.25, DKK:19.81,
  };
  const CURRENCY_META = {
    NPR:{n:'Nepali Rupee',f:'NPR'},       USD:{n:'US Dollar',f:'USD'},
    EUR:{n:'Euro',f:'EUR'},               GBP:{n:'British Pound',f:'GBP'},
    INR:{n:'Indian Rupee',f:'INR'},       IDR:{n:'Indonesian Rupiah',f:'IDR'},
    THB:{n:'Thai Baht',f:'THB'},          JPY:{n:'Japanese Yen',f:'JPY'},
    AUD:{n:'Australian Dollar',f:'AUD'}, SGD:{n:'Singapore Dollar',f:'SGD'},
    MYR:{n:'Malaysian Ringgit',f:'MYR'}, CNY:{n:'Chinese Yuan',f:'CNY'},
    KRW:{n:'South Korean Won',f:'KRW'},  CHF:{n:'Swiss Franc',f:'CHF'},
    CAD:{n:'Canadian Dollar',f:'CAD'},   HKD:{n:'Hong Kong Dollar',f:'HKD'},
    AED:{n:'UAE Dirham',f:'AED'},        QAR:{n:'Qatari Riyal',f:'QAR'},
    SAR:{n:'Saudi Riyal',f:'SAR'},       SEK:{n:'Swedish Krona',f:'SEK'},
    DKK:{n:'Danish Krone',f:'DKK'},
  };
  const CAT_LABELS = {food:'Food',transport:'Transport',lodging:'Lodging',activity:'Activity',shopping:'Shopping',health:'Health',drinks:'Drinks',misc:'Misc',lend:'Lend/Borrow',settlement:'Settlement'};
  const NON_SPEND_CATEGORIES = ['lend','settlement'];
  const isSpend = record => !NON_SPEND_CATEGORIES.includes(record.category);
  const validCode = code => typeof code === 'string' && /^[A-Z0-9]{2,6}$/.test(code);
  const validRate = rate => Number.isFinite(rate) && rate > 0;

  function buildDefaultRates(base) {
    if (base === 'NPR') return {...NRB_RATES_NPR};
    if (!Object.hasOwn(NRB_RATES_NPR, base)) throw new Error('Unsupported base currency');
    const result = {};
    for (const [code, rate] of Object.entries({NPR: 1, ...NRB_RATES_NPR})) {
      if (code !== base) result[code] = Number((rate / NRB_RATES_NPR[base]).toFixed(8));
    }
    return result;
  }

  function allCurrencyMeta(trip) {
    return {...CURRENCY_META, ...trip.customCurrencyMeta};
  }

  function getEnabledCurrencies(trip) {
    const codes = trip.enabledCurrencies || Object.keys(allCurrencyMeta(trip));
    return [...new Set([trip.baseCurrency, ...codes])];
  }

  function rateFor(currency, trip) {
    if (currency === trip.baseCurrency) return 1;
    const rate = trip.rates?.[currency];
    if (!validCode(currency) || !validRate(rate)) {
      throw new Error(`No exchange rate for ${currency || 'this record'}. Set a rate in Members.`);
    }
    return rate;
  }

  function removeCurrency(trip, code) {
    if (code === trip.baseCurrency || !Object.hasOwn(trip.customCurrencyMeta, code)) {
      throw new Error('Only custom currencies can be removed');
    }
    if (trip.expenses.some(e => e.currency === code)) {
      throw new Error(`${code} is in use. Untick it to hide it without losing its rate.`);
    }
    const customCurrencyMeta = {...trip.customCurrencyMeta};
    const rates = {...trip.rates};
    delete customCurrencyMeta[code];
    delete rates[code];
    return {...trip, rates, customCurrencyMeta,
      enabledCurrencies: getEnabledCurrencies(trip).filter(c => c !== code)};
  }

  function digits(currency) {
    if (['IDR','KRW','JPY','CLP','VND','ISK','XAF','XOF','XPF','BIF','DJF','GNF','KMF','PYG','RWF','UGX','VUV'].includes(currency)) return 0;
    if (['BHD','IQD','JOD','KWD','LYD','OMR','TND'].includes(currency)) return 3;
    return 2;
  }

  // Read the decimal representation rather than rounding a binary float product (e.g. 1.005).
  // BigInt is only used during conversion/allocation, never stored in IndexedDB or JSON.
  function decimal(value) {
    if (!Number.isFinite(value)) throw new Error('Enter a finite number');
    const [mantissa, exponent = '0'] = Math.abs(value).toString().split('e');
    const [whole, fraction = ''] = mantissa.split('.');
    return {value: BigInt(whole + fraction), power: Number(exponent) - fraction.length};
  }

  function safeUnits(count) {
    if (!Number.isSafeInteger(count)) throw new Error('Amount too large to split accurately');
    return count;
  }

  // Round once to the base currency's minor unit, half away from zero.
  function toUnits(amount, currency, rate = 1) {
    const a = decimal(amount), r = decimal(rate);
    const power = a.power + r.power + digits(currency);
    const factor = 10n ** BigInt(Math.abs(power));
    const value = a.value * r.value;
    const rounded = power >= 0 ? value * factor : (value + factor / 2n) / factor;
    return safeUnits(Number(rounded) * Math.sign(amount));
  }

  const fromUnits = (units, currency) => safeUnits(units) / (10 ** digits(currency));
  const baseUnits = (amount, currency, trip) => toUnits(amount, trip.baseCurrency, rateFor(currency, trip));
  const toBase = (amount, currency, trip) => fromUnits(baseUnits(amount, currency, trip), trip.baseCurrency);
  const effectiveRate = (currency, trip, display = trip.baseCurrency) => rateFor(currency, trip) / rateFor(display, trip);

  function toDisplay(amount, currency, trip, display = trip.baseCurrency) {
    return toBase(amount, currency, trip) / rateFor(display, trip);
  }

  function totalSpent(trip, records = trip.expenses) {
    const total = records.filter(isSpend).reduce((sum, e) => sum + baseUnits(e.amount, e.currency, trip), 0);
    return fromUnits(total, trip.baseCurrency);
  }

  const formatters = new Map();
  function fmt(amount, currency) {
    const precision = digits(currency);
    if (!formatters.has(precision)) {
      formatters.set(precision, new Intl.NumberFormat('en', {
        minimumFractionDigits: precision, maximumFractionDigits: precision
      }));
    }
    const code = validCode(currency) ? currency : '?';
    return `${amount < 0 ? '-' : ''}${code} ${formatters.get(precision).format(Math.abs(amount))}`;
  }

  function checkAmount(amount, currency) {
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a positive amount');
    if (amount !== fromUnits(toUnits(amount, currency), currency)) {
      throw new Error(`${currency} amounts support ${digits(currency)} decimal places`);
    }
  }

  function checkPercentages(values, tolerance = 1e-7) {
    if (values.some(v => !Number.isFinite(v) || v < 0 || v > 100)) {
      throw new Error('Each percentage must be between 0 and 100');
    }
    // Older versions used one decimal place for an even split (e.g. 33.3 x 3).
    if (Math.abs(values.reduce((sum, v) => sum + v, 0) - 100) > tolerance) {
      throw new Error('Custom split must total 100%');
    }
  }

  // Largest remainders, with ties settled in participant order. No cent is lost or created.
  function allocate(total, weights) {
    if (!weights.length) throw new Error('Select at least one participant');
    const parts = weights.map(decimal);
    const minPower = parts.reduce((min, p) => Math.min(min, p.power), 0);
    const integers = parts.map(p => p.value * (10n ** BigInt(p.power - minPower)));
    const sum = integers.reduce((a, b) => a + b, 0n);
    if (!sum) throw new Error('At least one share must be positive');
    const numerators = integers.map(w => BigInt(total) * w);
    const amounts = numerators.map(n => Number(n / sum));
    const left = total - amounts.reduce((a, b) => a + b, 0);
    const ranked = numerators.map((n, i) => ({i, remainder: n % sum}))
      .sort((a, b) => Number(b.remainder - a.remainder));
    for (let i = 0; i < left; i++) amounts[ranked[i].i]++;
    return amounts;
  }

  function percentages(ids, weights = ids.map(() => 1)) {
    const points = allocate(10000, weights);
    return Object.fromEntries(ids.map((id, i) => [id, points[i] / 100]));
  }

  function splitUnits(record, trip, amount) {
    const ids = record.splitMethod === 'payer' ? [record.paidBy] : record.splitBetween;
    if (!ids?.length || new Set(ids).size !== ids.length || ids.some(id => !trip.members.some(m => m.id === id))) {
      throw new Error('Check the split participants for ' + record.description);
    }
    const custom = record.splitMethod === 'custom';
    const weights = ids.map(id => custom ? record.customSplits?.[id] : 1);
    if (custom) checkPercentages(weights, 0.5);
    const amounts = allocate(amount, weights);
    return Object.fromEntries(ids.map((id, i) => [id, amounts[i]]));
  }

  function calcExpenseShares(record, trip) {
    const shares = splitUnits(record, trip, baseUnits(record.amount, record.currency, trip));
    return Object.fromEntries(trip.members.map(m => [m.id, fromUnits(shares[m.id] ?? 0, trip.baseCurrency)]));
  }

  function calcBalances(trip) {
    const balances = new Map(trip.members.map(m => [m.id, {paid: 0, owed: 0}]));
    for (const record of trip.expenses) {
      const payer = balances.get(record.paidBy);
      if (!payer) throw new Error('Missing payer for ' + record.description);
      const amount = baseUnits(record.amount, record.currency, trip);
      if (amount < 0) throw new Error('Negative amount for ' + record.description);
      payer.paid += amount;
      for (const [id, units] of Object.entries(splitUnits(record, trip, amount))) {
        balances.get(id).owed += units;
      }
    }
    return trip.members.map(member => {
      const {paid, owed} = balances.get(member.id);
      return {...member, paid: fromUnits(paid, trip.baseCurrency), owed: fromUnits(owed, trip.baseCurrency),
        net: fromUnits(paid - owed, trip.baseCurrency)};
    });
  }

  function calcSettlements(balances, currency) {
    const entries = balances.map(b => ({...b, units: toUnits(b.net, currency)}));
    const creditors = entries.filter(b => b.units > 0).sort((a, b) => b.units - a.units);
    const debtors = entries.filter(b => b.units < 0).sort((a, b) => a.units - b.units);
    const result = [];
    let i = 0, j = 0;
    while (i < creditors.length && j < debtors.length) {
      const c = creditors[i], d = debtors[j];
      const amount = Math.min(c.units, -d.units);
      result.push({fromId: d.id, toId: c.id, from: d.name, to: c.name, amount: fromUnits(amount, currency)});
      c.units -= amount;
      d.units += amount;
      if (c.units === 0) i++;
      if (d.units === 0) j++;
    }
    return result;
  }

  // Used both for the live preview and for the committed payment, including multi-row payments.
  function pricePayment(rows, outstanding, trip) {
    if (!rows.length) throw new Error('Enter at least one payment');
    let total = 0;
    for (const {amount, currency} of rows) {
      checkAmount(amount, currency);
      const units = baseUnits(amount, currency, trip);
      if (units === 0) throw new Error('Payment is too small in the base currency');
      total += units;
    }
    const remaining = toUnits(outstanding, trip.baseCurrency) - total;
    return {total: fromUnits(total, trip.baseCurrency), remaining: fromUnits(remaining, trip.baseCurrency)};
  }

  // Never reassign a loan, repayment or a sole participant's share to unrelated people.
  function withoutMember(trip, id) {
    const expenses = trip.expenses.map(e => {
      if (e.paidBy === id) throw new Error('Reassign or delete records paid by this member first.');
      if (!e.splitBetween.includes(id)) return e;
      if (!isSpend(e)) throw new Error('Resolve this member’s lending and settlement records before removing them.');
      if (e.splitMethod === 'payer') return {...e, splitBetween: [e.paidBy]};
      const splitBetween = e.splitBetween.filter(mid => mid !== id);
      if (!splitBetween.length) throw new Error('Reassign this member’s individual expenses first.');
      if (e.splitMethod !== 'custom') return {...e, splitBetween};
      const customSplits = percentages(splitBetween, splitBetween.map(mid => e.customSplits[mid]));
      return {...e, splitBetween, customSplits};
    });
    return {...trip, members: trip.members.filter(m => m.id !== id), expenses};
  }

  return {RATE_SOURCE, NRB_RATES_NPR, CURRENCY_META, CAT_LABELS, NON_SPEND_CATEGORIES, isSpend,
    validCode, validRate, buildDefaultRates, allCurrencyMeta, getEnabledCurrencies, rateFor, removeCurrency,
    digits, toUnits, fromUnits, baseUnits, toBase, toDisplay, effectiveRate, totalSpent, fmt,
    checkAmount, checkPercentages, percentages, calcExpenseShares, calcBalances, calcSettlements,
    pricePayment, withoutMember};
})();
if (typeof module !== 'undefined') module.exports = Ledger;
