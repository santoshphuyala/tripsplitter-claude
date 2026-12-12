// Date values stay in AD. BS mode uses the same calendar picker in every date field.
const DatePickers = (() => {
  'use strict';
  let mode = 'AD', onChange = () => {}, onApplied = () => {};
  const pickers = [];
  const el = (tag, attrs = {}) => {
    const node = document.createElement(tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    return node;
  };
  function select(label, role) {
    return el('select', {class:'form-select', 'aria-label':label, 'data-bs-part':role});
  }
  function options(node, entries, value = '') {
    node.replaceChildren(...entries.map(([key,label]) => {
      const o = document.createElement('option'); o.value = key; o.textContent = label; return o;
    }));
    node.value = String(value);
  }
  function modeOptions(node) { options(node,[['AD','AD'],['BS','BS']],mode); }
  function localToday() {
    const d = new Date(), pad = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  function viewDate(value) {
    const date = value || localToday();
    try { return BSCalendar.fromAD(date); }
    catch { return date < BSCalendar.minAD ? {year:BSCalendar.firstYear,month:1,day:1} : {year:BSCalendar.lastYear,month:12,day:1}; }
  }
  function closePanel(p) {
    p.panel.hidden = true;
    p.trigger.setAttribute('aria-expanded','false');
  }
  function renderCalendar(p) {
    const year = Number(p.year.value), month = Number(p.month.value);
    const first = BSCalendar.toAD(year,month,1);
    const weekday = new Date(first + 'T00:00:00Z').getUTCDay();
    const count = BSCalendar.daysInMonth(year,month);
    const current = p.input.value;
    p.days.replaceChildren();
    for (let i = 0; i < weekday; i++) p.days.append(el('span',{'aria-hidden':'true'}));
    for (let day = 1; day <= count; day++) {
      const value = BSCalendar.toAD(year,month,day);
      const button = el('button',{type:'button',class:'bs-day','data-bs-day':String(day),
        'aria-label':`${day} ${BSCalendar.names[month-1]} ${year} BS`, 'aria-pressed':String(value === current)});
      button.textContent = String(day);
      button.addEventListener('click',() => {
        p.input.value = value;
        sync(p);
        p.trigger.focus();
      });
      p.days.append(button);
    }
    p.previous.disabled = year === BSCalendar.firstYear && month === 1;
    p.next.disabled = year === BSCalendar.lastYear && month === 12;
  }
  function sync(p) {
    const value = p.input.value;
    let outside = false;
    if (value) {
      try { BSCalendar.fromAD(value); }
      catch { outside = true; }
    }
    p.trigger.hidden = mode !== 'BS' || outside;
    p.input.hidden = mode === 'BS' && !outside;
    p.warning.hidden = mode !== 'BS';
    p.warning.textContent = outside
      ? `This date is outside the BS range; edit it in AD (${BSCalendar.minAD}–${BSCalendar.maxAD}).`
      : 'BS 2000–2099; 2084–2099 are projections.';
    p.clear.hidden = mode !== 'BS';
    p.trigger.textContent = value && !outside ? BSCalendar.formatAD(value,'BS') : 'Select BS date';
    p.trigger.setAttribute('aria-label',`${p.label}: ${p.trigger.textContent}. Open BS calendar`);
    closePanel(p);
  }
  function openPanel(p) {
    const {year,month} = viewDate(p.input.value);
    p.year.value = year; p.month.value = month;
    renderCalendar(p);
    p.panel.hidden = false;
    p.trigger.setAttribute('aria-expanded','true');
  }
  function moveMonth(p, delta) {
    let year = Number(p.year.value), month = Number(p.month.value) + delta;
    if (month < 1) { year--; month = 12; }
    if (month > 12) { year++; month = 1; }
    if (year < BSCalendar.firstYear || year > BSCalendar.lastYear) return;
    p.year.value = year; p.month.value = month; renderCalendar(p);
  }
  function applyMode(next) {
    mode = next;
    document.querySelectorAll('[data-calendar-mode]').forEach(s => { s.value = mode; });
    pickers.forEach(sync);
  }
  function init(initial, changed, applied = () => {}) {
    onApplied = applied;
    mode = initial === 'BS' ? 'BS' : 'AD'; onChange = changed;
    document.querySelectorAll('input[type="date"]').forEach(input => {
      const group = input.parentElement;
      const label = group.querySelector(`label[for="${input.id}"]`)?.textContent.trim() || 'Date';
      const wrap = el('div',{class:'date-picker'}); input.before(wrap); wrap.append(input);
      const modeSelect = el('select',{class:'form-select date-mode','data-calendar-mode':'','aria-label':`${label} calendar`}); modeOptions(modeSelect); wrap.prepend(modeSelect);
      const trigger = el('button',{type:'button',class:'form-input bs-date-trigger','aria-expanded':'false','aria-controls':`${input.id}-bs-calendar`}); wrap.append(trigger);
      const panel = el('div',{id:`${input.id}-bs-calendar`,class:'bs-calendar',role:'group','aria-label':`${label} Bikram Sambat calendar`});
      const controls = el('div',{class:'bs-calendar-controls'});
      const previous = el('button',{type:'button',class:'bs-nav','aria-label':`Previous BS month for ${label}`}); previous.textContent = '‹';
      const month = select(`${label} BS month`,'month'), year = select(`${label} BS year`,'year');
      const next = el('button',{type:'button',class:'bs-nav','aria-label':`Next BS month for ${label}`}); next.textContent = '›';
      options(year,Array.from({length:100},(_,i) => [2000+i,String(2000+i)]));
      options(month,BSCalendar.names.map((n,i) => [i+1,n]));
      controls.append(previous,month,year,next); panel.append(controls);
      const weekdays = el('div',{class:'bs-weekdays','aria-hidden':'true'});
      ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(day => { const span = el('span'); span.textContent = day; weekdays.append(span); });
      const days = el('div',{class:'bs-days','aria-label':`Days in selected BS month for ${label}`});
      panel.append(weekdays,days); wrap.append(panel);
      const clear = el('button',{type:'button',class:'link-btn date-clear','aria-label':`Clear ${label}`}); clear.textContent = 'Clear date'; wrap.append(clear);
      const warning = el('div',{class:'date-hint','aria-live':'polite'}); wrap.append(warning);
      const p = {input,label,year,month,trigger,panel,days,previous,next,clear,warning}; pickers.push(p);
      trigger.addEventListener('click',() => { if (p.panel.hidden) { pickers.forEach(closePanel); openPanel(p); } else closePanel(p); });
      month.addEventListener('change',() => renderCalendar(p)); year.addEventListener('change',() => renderCalendar(p));
      previous.addEventListener('click',() => moveMonth(p,-1)); next.addEventListener('click',() => moveMonth(p,1));
      input.addEventListener('change',() => sync(p));
      clear.addEventListener('click',() => { input.value = ''; sync(p); });
    });
    const global = document.querySelector('#calendar-mode'); modeOptions(global);
    document.addEventListener('change',async event => {
      if (!event.target.matches('[data-calendar-mode]')) return;
      const next = event.target.value;
      try { await onChange(next); applyMode(next); onApplied(); }
      catch (error) { document.querySelectorAll('[data-calendar-mode]').forEach(s => { s.value = mode; }); onChange(null,error); }
    });
    applyMode(mode);
  }
  function set(id,value) { const p = pickers.find(p => p.input.id === id); if (p) { p.input.value = value || ''; sync(p); return true; } return false; }
  function get(id) { return pickers.find(p => p.input.id === id)?.input.value; }
  function resetDrafts(root) { pickers.filter(p => root.contains(p.input)).forEach(closePanel); }
  return {init,set,get,resetDrafts,format: value => BSCalendar.formatAD(value,mode)};
})();
