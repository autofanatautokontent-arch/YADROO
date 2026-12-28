import { G } from './registry.js';
import { $, $$, clamp, esc, fmt } from './utils.js';
import { ic } from './icons.js';
import { A } from './actions.js';
import { toast } from './toasts.js';

/* ==========================================================================
   Data table helper — sorting + pagination
   ========================================================================== */
const TBL = {};
function table(id, cfg) {
  const prev = TBL[id];
  TBL[id] = Object.assign({ page: 0, sortK: cfg.sortK || null, dir: cfg.dir || -1, pageSize: cfg.pageSize || 0 }, prev && cfg.keep ? { page: prev.page, sortK: prev.sortK, dir: prev.dir } : {}, cfg);
  return `<div id="tbl-${id}">${tableInner(id)}</div>`;
}
function tableInner(id) {
  const t = TBL[id];
  let rows = t.rows.slice();
  if (t.sortK) {
    const col = t.cols.find(c => c.k === t.sortK);
    const get = col && col.sv ? col.sv : r => r[t.sortK];
    rows.sort((a, b) => { const x = get(a), y = get(b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * t.dir; });
  }
  const total = rows.length, ps = t.pageSize || total || 1, pages = Math.max(1, Math.ceil(total / ps));
  t.page = clamp(t.page, 0, pages - 1);
  const slice = t.pageSize ? rows.slice(t.page * ps, t.page * ps + ps) : rows;
  const head = t.cols.map(c => `<th class="${c.r ? 'r ' : ''}${c.sort !== false ? 'sortable ' : ''}${t.sortK === c.k ? 'sorted' : ''}" ${c.sort !== false ? `data-a="tblSort" data-t="${id}" data-k="${c.k}"` : ''} ${c.w ? `style="width:${c.w}"` : ''}>${c.label}${c.sort !== false ? `<span class="sa">${t.sortK === c.k ? (t.dir > 0 ? '▲' : '▼') : '↕'}</span>` : ''}</th>`).join('');
  const body = slice.length ? slice.map(r => `<tr class="${t.onRow ? 'click' : ''}" ${t.onRow ? `data-a="${t.onRow}" data-id="${esc(r.id)}"` : ''}>${t.cols.map(c => `<td class="${c.r ? 'r' : ''} ${c.cls || ''}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${t.cols.length}">${emptyState(t.emptyIcon || 'search', t.emptyTitle || 'No results', t.emptyText || 'Try adjusting your filters or search query.')}</td></tr>`;
  let pager = '';
  if (t.pageSize && total > t.pageSize) {
    const btns = []; for (let i = 0; i < pages; i++) btns.push(`<button class="${i === t.page ? 'on' : ''}" data-a="tblPage" data-t="${id}" data-p="${i}">${i + 1}</button>`);
    pager = `<div class="pager"><span data-noi18n>${G.L(`Showing <b class="t2">${t.page * ps + 1}–${Math.min(total, t.page * ps + ps)}</b> of ${fmt.num(total)}`, `<b class="t2">${t.page * ps + 1}–${Math.min(total, t.page * ps + ps)}</b> / ${fmt.num(total)} ta koʻrsatilmoqda`)}</span><div class="pg"><button data-a="tblPage" data-t="${id}" data-p="${t.page - 1}" ${t.page === 0 ? 'disabled' : ''} aria-label="Previous page">‹</button>${btns.join('')}<button data-a="tblPage" data-t="${id}" data-p="${t.page + 1}" ${t.page >= pages - 1 ? 'disabled' : ''} aria-label="Next page">›</button></div></div>`;
  }
  return `<div class="tbl-wrap"><table class="tbl ${t.cls || ''}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${pager}`;
}
function refreshTable(id, rows) { if (!TBL[id]) return; if (rows) TBL[id].rows = rows; const el = $('#tbl-' + id); if (el) el.innerHTML = tableInner(id); }
A.tblSort = el => { const t = TBL[el.dataset.t]; if (t.sortK === el.dataset.k) t.dir *= -1; else { t.sortK = el.dataset.k; t.dir = -1; } t.page = 0; refreshTable(el.dataset.t); };
A.tblPage = el => { const t = TBL[el.dataset.t]; t.page = +el.dataset.p; refreshTable(el.dataset.t); };

function emptyState(icon, title, text, action = '') {
  return `<div class="empty"><div class="e-ic">${ic(icon)}</div><h4>${title}</h4><p>${text}</p>${action}</div>`;
}
/** Saves a file. Inside the claude.ai viewer a plain link download is blocked, so its
    `downloads` capability is used there. Resolves to true only when the file was handed over. */
async function downloadFile(name, content, type = 'text/csv') {
  const blob = new Blob([content], { type });
  if (window.claude && window.claude.use) {
    try { const d = await window.claude.use('downloads'); if (!d) return false; await d.save({ filename: name, data: blob }); return true; } catch (e) { return false; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
function toCSV(cols, rows) {
  const q = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.map(c => q(c.label || c)).join(','), ...rows.map(r => cols.map(c => q(typeof c === 'string' ? r[c] : (c.csv ? c.csv(r) : r[c.k]))).join(','))].join('\n');
}
function copyText(text, label = 'Copied to clipboard') {
  const done = () => toast(label, { type: 'info' });
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  else fallbackCopy(text, done);
}
function fallbackCopy(text, done) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove(); done(); }
function validate(root, rules) {
  let ok = true;
  for (const [name, test, msg] of rules) {
    const inp = root.querySelector(`[name="${name}"]`); if (!inp) continue;
    const f = inp.closest('.field'); const pass = test(inp.value.trim());
    if (f) { f.classList.toggle('err', !pass); const m = f.querySelector('.msg'); if (m && msg) m.textContent = msg; }
    if (!pass && ok) { inp.focus(); ok = false; }
  }
  return ok;
}
const fieldHTML = (label, input, o = {}) => `<div class="field ${o.cls || ''}">${label ? `<label>${label}</label>` : ''}${input}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}<span class="msg">${o.msg || 'This field is required.'}</span></div>`;
const selectHTML = (name, opts, val, attrs = '') => `<select class="select" name="${name}" ${attrs}>${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
const segHTML = (act, opts, val, extra = '') => `<div class="seg" role="tablist">${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<button class="${v === val ? 'on' : ''}" data-a="${act}" data-v="${v}" ${extra}>${l}</button>`; }).join('')}</div>`;
function setSeg(el) { $$('button', el.parentElement).forEach(b => b.classList.toggle('on', b === el)); }

export { TBL, table, tableInner, refreshTable, emptyState, downloadFile, toCSV, copyText, fallbackCopy, validate, fieldHTML, selectHTML, segHTML, setSeg };
