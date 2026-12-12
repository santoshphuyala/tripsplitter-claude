// Rendering helpers. All user-controlled text is escaped before insertion into HTML.
const Views = (() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $ = id => document.getElementById(id);
  const html = (id, value) => { $(id).innerHTML = value; };
  const text = (id, value) => { $(id).textContent = value; };
  const show = (id, yes) => { $(id).style.display = yes ? '' : 'none'; };
  const button = (label, action, attrs = '', cls = 'btn btn-secondary btn-sm') => `<button class="${cls}" data-action="${action}" ${attrs}>${esc(label)}</button>`;
  const option = (value, label, selected) => `<option value="${esc(value)}"${selected ? ' selected' : ''}>${esc(label)}</option>`;
  const table = (headers, rows) => `<div class="data-table-wrap"><table class="data-table"><thead><tr>${headers.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return {$, esc, html, text, show, button, option, table};
})();
