// Calendar-day conversion only; no local time, time zone or timestamp arithmetic.
const BSCalendar = (() => {
  'use strict';
  const data = typeof module === 'undefined' ? BSCalendarData : require('./bs-calendar-data.js');
  const DAY = 86400000;
  const firstYear = 2000, lastYear = 2099;
  const anchor = Date.UTC(1943, 3, 14);
  const names = data.meta.month_names_en;
  const years = data.years;
  const starts = [];
  let total = 0;
  for (let year = firstYear; year <= lastYear; year++) {
    const row = years[year];
    if (!row || row.month_days.length !== 12 || row.month_days.some(n => !Number.isInteger(n) || n < 29 || n > 32)) throw new Error('Invalid BS calendar dataset');
    starts.push(total);
    total += row.month_days.reduce((a,b) => a + b,0);
  }
  const pad = n => String(n).padStart(2,'0');
  function dateString(timestamp) { return new Date(timestamp).toISOString().slice(0,10); }
  const minAD = dateString(anchor), maxAD = dateString(anchor + (total - 1) * DAY);
  function daysInMonth(year, month) {
    if (!Number.isInteger(year) || year < firstYear || year > lastYear || !Number.isInteger(month) || month < 1 || month > 12) throw new RangeError('BS date must be within 2000–2099');
    return years[year].month_days[month - 1];
  }
  function toAD(year, month, day) {
    const days = daysInMonth(year,month);
    if (!Number.isInteger(day) || day < 1 || day > days) throw new RangeError('Invalid BS day for this month');
    const offset = starts[year - firstYear] + years[year].month_days.slice(0,month - 1).reduce((a,b) => a + b,0) + day - 1;
    return dateString(anchor + offset * DAY);
  }
  function fromAD(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Invalid AD date');
    const [y,m,d] = value.split('-').map(Number);
    const ts = Date.UTC(y,m-1,d);
    if (!Number.isFinite(ts) || dateString(ts) !== value) throw new RangeError('Invalid AD date');
    let offset = (ts-anchor)/DAY;
    if (offset < 0 || offset >= total) throw new RangeError(`BS conversion supports AD ${minAD} to ${maxAD}`);
    let i = starts.length - 1;
    while (starts[i] > offset) i--;
    const year = firstYear + i;
    offset -= starts[i];
    let month = 1;
    while (offset >= years[year].month_days[month-1]) offset -= years[year].month_days[month++ - 1];
    return {year,month,day:offset+1};
  }
  function formatAD(value, mode) {
    if (!value) return '';
    if (mode !== 'BS') return `${value} AD`;
    try { const {year,month,day} = fromAD(value); return `${year}-${pad(month)}-${pad(day)} BS`; }
    catch { return `${value} AD (outside BS range)`; }
  }
  return {firstYear,lastYear,minAD,maxAD,names,daysInMonth,toAD,fromAD,formatAD};
})();
if (typeof module !== 'undefined') module.exports = BSCalendar;
