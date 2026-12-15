import { G } from '../../core/registry.js';
import { $, esc, fmt, uid, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeDrawer, closeModal, drawer, modal } from '../../core/overlays.js';
import { downloadFile, emptyState, fieldHTML, segHTML, selectHTML, setSeg, toCSV, validate } from '../../core/table.js';
import { L } from '../../i18n/i18n.js';
import { chart } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';
import { sampleRows } from './lakehouse.js';

/* ==========================================================================
   MODULE: SQL Workspace — editor, simulated engine, results
   ========================================================================== */
const SQL_EXAMPLES = [
  { id: 'q_region', name: 'Revenue by region', code: `SELECT\n  region,\n  SUM(revenue) AS total_revenue\nFROM sales_transactions\nGROUP BY region\nORDER BY total_revenue DESC;` },
  { id: 'q_channel', name: 'Revenue & orders by channel', code: `-- November 2026, all channels\nSELECT\n  channel,\n  SUM(revenue) AS revenue,\n  COUNT(DISTINCT transaction_id) AS orders\nFROM gold.sales_daily\nWHERE date >= DATE '2026-11-01'\nGROUP BY channel\nORDER BY revenue DESC;` },
  { id: 'q_margin', name: 'Lowest-margin branches', code: `SELECT\n  branch_name,\n  region,\n  revenue,\n  gross_margin\nFROM gold.branch_performance\nWHERE month = DATE '2026-11-01'\nORDER BY gross_margin ASC\nLIMIT 10;` },
  { id: 'q_products', name: 'Top products this month', code: `SELECT\n  sku,\n  name,\n  SUM(quantity) AS units,\n  SUM(revenue) AS revenue\nFROM silver.sales_transactions\nJOIN silver.product_catalog USING (sku)\nWHERE order_date >= DATE '2026-11-01'\nGROUP BY sku, name\nORDER BY revenue DESC\nLIMIT 10;` },
  { id: 'q_inventory', name: 'Inventory at risk', code: `SELECT\n  sku,\n  name,\n  days_of_cover,\n  risk_flag\nFROM gold.inventory_snapshot\nWHERE risk_flag = 'stockout'\n  AND snapshot_date = CURRENT_DATE\nORDER BY days_of_cover ASC;` },
  { id: 'q_month', name: 'Monthly revenue trend', code: `SELECT\n  DATE_TRUNC('month', date) AS month,\n  SUM(revenue) AS revenue,\n  SUM(gross_profit) AS gross_profit\nFROM gold.sales_daily\nGROUP BY 1\nORDER BY 1;` }
];
const fmtBytes = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB';
const SQL = { tabs: [], active: null, history: [], saved: SQL_EXAMPLES.slice(), running: false, view: 'table', expanded: { 'gold.sales_daily': true } };
SQL.newTab = function (code, name, run) {
  const t = { id: uid('t'), name: name || 'Untitled query ' + (SQL.tabs.length + 1), code: code != null ? code : '-- Write SQL against the lakehouse\nSELECT *\nFROM gold.sales_daily\nLIMIT 50;', res: null };
  SQL.tabs.push(t); SQL.active = t.id;
  if (S.route === 'sql') { renderSqlTabs(); loadEditor(); renderResults(); }
  if (run) setTimeout(() => SQL.run(), 120);
  return t;
};
SQL.newTab(SQL_EXAMPLES[0].code, 'Revenue by region');
const curTab = () => SQL.tabs.find(t => t.id === SQL.active) || SQL.tabs[0];

PAGES.sql = {
  title: 'SQL Workspace', full: false,
  render(v) {
    v.innerHTML = `
    <div class="ph" style="margin-bottom:16px"><div><div class="eyebrow">${ic('terminal')}Analytics</div><h1>SQL Workspace</h1><p>Query every layer of the lakehouse with governed, auditable SQL.</p></div>
      <div class="ph-actions"><span class="status-pill"><span class="live-dot"></span>Analytics SQL · Medium · running</span></div></div>
    <div class="card" style="overflow:hidden"><div class="sql-layout">
      <aside class="sql-side">
        <div class="tree-h">Catalog <button class="btn btn-ghost btn-xs btn-icon" data-a="sqlRefreshCat" aria-label="Refresh catalog">${ic('refresh')}</button></div>
        <div id="sqlTree"></div>
        <div class="tree-h" style="margin-top:12px">Saved queries</div>
        <div id="sqlSaved"></div>
      </aside>
      <section class="sql-center">
        <div class="sql-tabs" id="sqlTabs"></div>
        <div class="sql-bar">
          <button class="btn btn-primary btn-sm" data-a="sqlRun" id="sqlRunBtn">${ic('play')}Run<span class="kbd" style="background:rgba(255,255,255,.16);border-color:transparent;color:#fff;margin-left:4px">⌘↵</span></button>
          <button class="btn btn-sm" data-a="sqlSave">${ic('save')}Save</button>
          <button class="btn btn-sm" data-a="sqlFormat">${ic('wand')}Format</button>
          <button class="btn btn-sm" data-a="sqlExplainAI">${ic('sparkles')}Explain</button>
          <span class="ml-auto muted" style="font-size:12px" id="sqlCursor">Ln 1, Col 1</span>
        </div>
        <div class="editor"><div class="gutter" id="gutter"></div><div class="code-area"><pre id="sqlPre" aria-hidden="true"></pre><textarea id="sqlTa" spellcheck="false" aria-label="SQL editor" autocapitalize="off" autocomplete="off"></textarea></div></div>
        <div class="results"><div class="res-h" id="resH"></div><div class="res-b" id="resB"></div></div>
      </section>
      <aside class="sql-right" id="sqlRight"></aside>
    </div></div>`;
    renderTree(); renderSaved(); renderSqlTabs(); loadEditor(); renderResults(); renderSqlRight();
    if (!curTab().res && !SQL.history.length) setTimeout(() => SQL.run(), 300);
  }
};

/* ---------- Catalog tree ---------- */
function renderTree() {
  const el = $('#sqlTree'); if (!el) return;
  const schemas = [['bronze', 1], ['silver', 2], ['gold', 3]];
  el.innerHTML = `<div class="tree-i">${ic('database')}<b style="font-weight:500">nova_prod</b></div>` + schemas.map(([s, n]) => `<div class="tree-i lvl1">${ic('folder')}${s}</div>` + D.datasets.filter(d => d.layer === n).map(d => `<button class="tree-i lvl1" style="padding-left:30px" data-a="sqlToggleTable" data-id="${d.id}" title="${d.id}">${ic(SQL.expanded[d.id] ? 'chevDown' : 'chevRight')}${ic('table')}${d.name}</button>${SQL.expanded[d.id] ? d.cols.map(c => `<button class="tree-i lvl2" data-a="sqlInsert" data-t="${c[0]}" style="padding-left:52px">${c[0]}<span class="ty">${c[1].split('(')[0].toLowerCase()}</span></button>`).join('') : ''}`).join('')).join('');
}
function renderSaved() {
  const el = $('#sqlSaved'); if (!el) return;
  el.innerHTML = SQL.saved.map(q => `<button class="tree-i" data-a="sqlOpenSaved" data-id="${q.id}">${ic('file')}${esc(q.name)}</button>`).join('');
}
A.sqlToggleTable = el => { SQL.expanded[el.dataset.id] = !SQL.expanded[el.dataset.id]; renderTree(); };
A.sqlRefreshCat = () => { renderTree(); toast('Catalog refreshed', { type: 'info', sub: `${D.datasets.length} tables in nova_prod` }); };
A.sqlInsert = el => {
  const ta = $('#sqlTa'); const s = ta.selectionStart, e = ta.selectionEnd, txt = el.dataset.t;
  ta.value = ta.value.slice(0, s) + txt + ta.value.slice(e); ta.selectionStart = ta.selectionEnd = s + txt.length; ta.focus(); syncEditor();
};
A.sqlOpenSaved = el => { const q = SQL.saved.find(x => x.id === el.dataset.id); const ex = SQL.tabs.find(t => t.name === q.name); if (ex) { SQL.active = ex.id; renderSqlTabs(); loadEditor(); renderResults(); renderSqlRight(); } else SQL.newTab(q.code, q.name, true); };

/* ---------- Tabs & editor ---------- */
function renderSqlTabs() {
  const el = $('#sqlTabs'); if (!el) return;
  el.innerHTML = SQL.tabs.map(t => `<button class="sql-tab ${t.id === SQL.active ? 'on' : ''}" data-a="sqlTab" data-id="${t.id}">${ic('file')}${esc(t.name)}${SQL.tabs.length > 1 ? `<span class="x" data-a="sqlCloseTab" data-id="${t.id}" role="button" aria-label="Close tab">${ic('x')}</span>` : ''}</button>`).join('') + `<button class="btn btn-ghost btn-xs btn-icon" data-a="sqlNewTab" aria-label="New query" style="margin-left:4px">${ic('plus')}</button>`;
}
A.sqlTab = el => { saveEditor(); SQL.active = el.dataset.id; renderSqlTabs(); loadEditor(); renderResults(); renderSqlRight(); };
A.sqlCloseTab = (el, e) => { e.stopPropagation(); SQL.tabs = SQL.tabs.filter(t => t.id !== el.dataset.id); if (SQL.active === el.dataset.id) SQL.active = SQL.tabs[SQL.tabs.length - 1].id; renderSqlTabs(); loadEditor(); renderResults(); renderSqlRight(); };
A.sqlNewTab = () => { saveEditor(); SQL.newTab(); };
function saveEditor() { const ta = $('#sqlTa'); if (ta) curTab().code = ta.value; }
function loadEditor() {
  const ta = $('#sqlTa'); if (!ta) return;
  ta.value = curTab().code; syncEditor();
  if (!ta.dataset.bound) {
    ta.dataset.bound = 1;
    ta.addEventListener('input', () => { syncEditor(); curTab().code = ta.value; });
    ta.addEventListener('scroll', () => { $('#sqlPre').scrollTop = ta.scrollTop; $('#sqlPre').scrollLeft = ta.scrollLeft; $('#gutter').scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); SQL.run(); }
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 2; syncEditor(); }
    });
    ['keyup', 'click'].forEach(ev => ta.addEventListener(ev, () => { const pre = ta.value.slice(0, ta.selectionStart).split('\n'); $('#sqlCursor').textContent = `Ln ${pre.length}, Col ${pre[pre.length - 1].length + 1}`; }));
  }
}
const SQL_KW = 'select|from|where|group|by|order|limit|as|and|or|not|in|is|null|join|left|right|inner|outer|full|on|using|desc|asc|with|case|when|then|else|end|having|distinct|over|partition|between|like|interval|union|all|date|current_date|true|false|filter|cross|offset';
function highlightSQL(src) {
  const re = new RegExp(`(--[^\\n]*)|('(?:[^']|'')*')|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${SQL_KW})\\b|\\b([a-z_][a-z0-9_]*)(?=\\s*\\()|([(),;*=<>.+\\-/])`, 'gi');
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const [tok, c, s, n, k, f, o] = m;
    out += c ? `<span class="tk-c">${esc(c)}</span>` : s ? `<span class="tk-s">${esc(s)}</span>` : n ? `<span class="tk-n">${n}</span>` : k ? `<span class="tk-k">${esc(k)}</span>` : f ? `<span class="tk-f">${esc(f)}</span>` : `<span class="tk-o">${esc(o)}</span>`;
    last = m.index + tok.length;
  }
  return out + esc(src.slice(last)) + '\n';
}
function syncEditor() {
  const ta = $('#sqlTa'); if (!ta) return;
  $('#sqlPre').innerHTML = highlightSQL(ta.value);
  const n = ta.value.split('\n').length;
  $('#gutter').innerHTML = Array.from({ length: n }, (_, i) => `<div>${i + 1}</div>`).join('');
}
A.sqlFormat = () => {
  const ta = $('#sqlTa');
  ta.value = ta.value.replace(new RegExp(`\\b(${SQL_KW})\\b`, 'gi'), m => m.toUpperCase()).replace(/[ \t]+\n/g, '\n');
  syncEditor(); curTab().code = ta.value; toast('Query formatted', { type: 'info', timeout: 1800 });
};
A.sqlSave = () => {
  saveEditor(); const t = curTab();
  modal({ title: 'Save query', size: 'sm', body: `<div class="col gap12">${fieldHTML('Name', `<input class="input" name="qname" value="${esc(t.name)}">`, { msg: 'Name is required.' })}${fieldHTML('Folder', selectHTML('folder', ['My queries', 'Shared · Analytics', 'Shared · Finance'], 'My queries'))}</div>`, foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="sqlDoSave">Save query</button></div>` });
};
A.sqlDoSave = () => {
  const m = $('.modal'); if (!validate(m, [['qname', v => v.length > 0]])) return;
  const t = curTab(); t.name = $('[name=qname]', m).value.trim();
  const ex = SQL.saved.find(q => q.name === t.name); if (ex) ex.code = t.code; else SQL.saved.unshift({ id: uid('q'), name: t.name, code: t.code });
  closeModal(); renderSaved(); renderSqlTabs(); toast('Query saved', { sub: t.name + ' · My queries' });
};
A.sqlExplainAI = () => {
  saveEditor(); const code = curTab().code, tbl = (code.match(/from\s+([\w.]+)/i) || [])[1] || 'the lakehouse';
  const grp = (code.match(/group\s+by\s+([\w, ]+)/i) || [])[1];
  const lim = (code.match(/limit\s+(\d+)/i) || [])[1];
  const exEn = `This query reads from <code class="mono">${esc(tbl)}</code>${grp ? ` and aggregates results by <b>${esc(grp.trim())}</b>` : ''}${/sum\(/i.test(code) ? ', summing revenue' : ''}${/order\s+by/i.test(code) ? ', then sorts the output' : ''}${lim ? ` and returns at most ${lim} rows` : ''}.`;
  const exUz = `Bu soʻrov <code class="mono">${esc(tbl)}</code> jadvalidan oʻqiydi${grp ? `, natijalarni <b>${esc(grp.trim())}</b> boʻyicha guruhlaydi` : ''}${/sum\(/i.test(code) ? ', daromadni jamlaydi' : ''}${/order\s+by/i.test(code) ? ', soʻng natijani saralaydi' : ''}${lim ? ` va koʻpi bilan ${lim} qator qaytaradi` : ''}.`;
  const tipEn = tbl.includes('gold') ? 'This Gold table is pre-aggregated — the query is already efficient.' : 'For monthly reporting, query <span class="mono">gold.sales_daily</span> instead — it scans ~1,900× less data and returns the same certified totals.';
  const tipUz = tbl.includes('gold') ? 'Bu Gold jadvali oldindan jamlangan — soʻrov allaqachon samarali.' : 'Oylik hisobot uchun <span class="mono">gold.sales_daily</span> dan foydalaning — u ~1,900 marta kam maʼlumot skanerlaydi va bir xil sertifikatlangan natija beradi.';
  drawer({ title: 'Query explanation', head: `<div class="eyebrow" style="color:var(--violet-text)">${ic('sparkles')}YADROO Intelligence</div>`, body: `<p style="font-size:14px;line-height:1.7" data-noi18n>${L(exEn, exUz)}</p><div class="note ai mt16">${ic('sparkles')}<span data-noi18n><b>${L('Optimization tip:', 'Optimallashtirish boʻyicha maslahat:')}</b> ${L(tipEn, tipUz)}</span></div><div class="note mt12">${ic('shield')}<span>Row-level security and PII masking are applied automatically for your role.</span></div>` });
};

/* ---------- Simulated engine ---------- */
const TABLE_ALIASES = Object.fromEntries(D.datasets.flatMap(d => [[d.id, d.id], [d.name, d.id]]));
function parseSelect(code) {
  const m = code.match(/select\s+(distinct\s+)?([\s\S]*?)\s+from\s/i); if (!m) return [];
  const parts = []; let depth = 0, cur = '';
  for (const ch of m[2]) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { parts.push(cur); cur = ''; } else cur += ch; }
  parts.push(cur);
  return parts.map(p => p.trim()).filter(Boolean).map(p => { const a = p.match(/\s+as\s+([\w]+)\s*$/i) || p.match(/\s([\w]+)\s*$/); const expr = p.toLowerCase(); return { expr, name: a && !/[()]/.test(a[1]) ? a[1] : p.replace(/^.*\./, '').replace(/[^\w]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'col' }; });
}
function measureOf(expr) {
  if (/margin/.test(expr)) return 'margin';
  if (/profit/.test(expr)) return 'gp';
  if (/avg\(\s*revenue|aov/.test(expr)) return 'aov';
  if (/order|count|transaction/.test(expr)) return 'orders';
  if (/customer/.test(expr)) return 'customers';
  if (/unit|quantity|qty/.test(expr)) return 'units';
  if (/cover|days/.test(expr)) return 'cover';
  if (/growth/.test(expr)) return 'growth';
  if (/risk/.test(expr)) return 'risk';
  if (/roas/.test(expr)) return 'roas';
  if (/spend/.test(expr)) return 'spend';
  return 'revenue';
}
function execSQL(code) {
  const src = code.replace(/--[^\n]*/g, '').trim(), low = src.toLowerCase();
  if (!src) return { error: 'Query is empty.', hint: 'Write a SELECT statement or open a saved query.' };
  if (!/^(select|with)\b/.test(low)) return { error: `Syntax error at or near "${src.split(/\s+/)[0]}" (line 1)`, hint: 'Only read-only SELECT / WITH statements are allowed in the SQL Workspace.' };
  const fm = low.match(/from\s+([\w.]+)/);
  if (!fm) return { cols: ['?column?'], rows: [[1]] };
  const tId = TABLE_ALIASES[fm[1]];
  if (!tId) { const guess = D.datasets.find(d => d.name.startsWith(fm[1].split('.').pop().slice(0, 4))); return { error: `Table or view not found: ${fm[1]}`, hint: guess ? `Did you mean ${guess.id}?` : 'Browse the catalog on the left for available tables.' }; }
  const ds = D.datasets.find(d => d.id === tId), sel = parseSelect(src), lim = +(low.match(/limit\s+(\d+)/) || [])[1] || null;
  const gb = (low.match(/group\s+by\s+([\w., ]+?)(\s+order|\s+having|\s+limit|;|$)/) || [])[1] || '';
  const desc = /order\s+by[\s\S]*desc/.test(low), asc = /order\s+by[\s\S]*\basc\b/.test(low), ordered = /order\s+by/.test(low);
  let dim = null;
  const dimCands = ['region', 'channel', 'branch_name', 'branch_id', 'category', 'sku', 'platform', 'campaign', 'month', 'segment'];
  for (const c of dimCands) if (gb.includes(c) || (gb.trim() === '1' && sel[0] && sel[0].expr.includes(c))) { dim = c; break; }
  if (!dim && /date_trunc\('month'/.test(low)) dim = 'month';
  if (!dim && ds.id === 'gold.branch_performance' && sel.some(s => /branch/.test(s.expr))) dim = 'branch_name';
  if (!dim && ds.id === 'gold.inventory_snapshot' && sel.some(s => /sku|name/.test(s.expr))) dim = 'inv';
  if (!dim && /count\(|sum\(|avg\(/.test(low) && !gb) {
    const r = sel.map(s => { const m = measureOf(s.expr); return { revenue: fmt.usd2(4820000), orders: 128450, customers: 42810, gp: fmt.usd2(1369800), margin: '28.42', aov: '37.52', units: 312480 }[m] ?? 0; });
    return { cols: sel.map(s => s.name), rows: [r] };
  }
  let base = null;
  if (dim === 'region') base = D.regions.map(r => ({ d: r.label, revenue: r.value, orders: Math.round(r.value / 37.52), margin: 28.4 + (r.growth - 11) * 0.3, growth: r.growth, customers: Math.round(42810 * r.value / 4.82e6), gp: r.value * 0.284, units: Math.round(r.value / 15.4) }));
  if (dim === 'channel') base = D.channels.map(c => ({ d: c.key === 'retail' ? 'retail' : c.key === 'market' ? 'marketplace' : c.key, revenue: c.value, orders: Math.round(c.value / [33.8, 52.1, 412.6, 41.9][D.channels.indexOf(c)]), growth: c.delta, gp: c.value * 0.284, margin: [27.9, 30.2, 19.8, 24.1][D.channels.indexOf(c)], customers: Math.round(c.value / 112), units: Math.round(c.value / 15.4) }));
  if (dim === 'branch_name' || dim === 'branch_id') base = D.branches.map(b => ({ d: dim === 'branch_id' ? b.code : b.name, region: b.region, revenue: b.rev, margin: b.margin, orders: b.orders, growth: b.growth, gp: b.rev * b.margin / 100, customers: Math.round(b.orders / 3), units: Math.round(b.rev / 15.4) }));
  if (dim === 'category') base = D.categories.map(c => ({ d: c.label, revenue: c.value, margin: c.margin, growth: c.growth, gp: c.value * c.margin / 100, orders: Math.round(c.value / 37.5), units: Math.round(c.value / 15.4) }));
  if (dim === 'sku' || dim === 'inv') base = D.products.map(p => ({ d: p.sku, name: p.name, revenue: p.rev, units: p.units, growth: p.growth, margin: p.margin, cover: p.cover, risk: p.cover < 7 ? 'stockout' : p.cover > 30 ? 'overstock' : 'ok', orders: Math.round(p.units * 0.92), gp: p.rev * p.margin / 100 }));
  if (dim === 'inv' && /stockout/.test(low)) base = base.filter(b => b.risk === 'stockout').concat([{ d: 'GR-0219', name: 'Buckwheat 2kg', cover: 3.6, risk: 'stockout', revenue: 21400, units: 4100 }, { d: 'EL-2210', name: 'Power Bank 20000mAh', cover: 5.8, risk: 'stockout', revenue: 33900, units: 1320 }]);
  if (dim === 'platform' || dim === 'campaign') base = (dim === 'platform' ? D.platforms.map(p => ({ d: p.label, spend: p.spend, roas: p.roas, revenue: p.spend * p.roas })) : D.campaigns.map(c => ({ d: c.name, spend: c.spend, roas: c.roas, revenue: c.rev })));
  if (dim === 'month') base = D.monthsFull.map((m, i) => ({ d: '2026-' + String(((i + 11) % 12) + 1).padStart(2, '0') + '-01', revenue: D.rev[i], gp: D.gp[i], orders: D.orders[i], customers: D.customers[i], margin: D.margin[i] })).map((r, i) => (i === 0 ? Object.assign(r, { d: '2025-12-01' }) : r));
  if (dim === 'segment') base = [['VIP', 812000], ['Loyal', 1690000], ['Regular', 1420000], ['New', 560000], ['At risk', 338000]].map(([d, v]) => ({ d, revenue: v, customers: Math.round(v / 112), orders: Math.round(v / 37.5) }));
  if (!base) {
    const rows = sampleRows(ds, Math.min(lim || 50, 50) > 8 ? 8 : Math.min(lim || 8, 8));
    const cols = sel.length === 1 && sel[0].expr === '*' ? ds.cols.map(c => c[0]) : sel.map(s => s.expr === '*' ? null : s.name).filter(Boolean);
    const validCols = cols.filter(c => ds.cols.some(x => x[0] === c));
    if (!(sel.length === 1 && sel[0].expr === '*') && validCols.length < cols.length) { const bad = cols.find(c => !ds.cols.some(x => x[0] === c)); return { error: `Column "${bad}" does not exist in ${ds.id}`, hint: `Available columns: ${ds.cols.slice(0, 6).map(c => c[0]).join(', ')}…` }; }
    const many = []; for (let i = 0; i < Math.min(lim || 50, 50); i++) { const r = rows[i % rows.length]; many.push(cols.map(c => c === 'transaction_id' ? 'TX-' + (88412031 + i * 137) : r[c])); }
    return { cols, rows: many, sample: true, ds };
  }
  let out = base.map(b => sel.map(s => {
    if (s.expr.includes(dim === 'inv' ? 'sku' : dim) || (dim === 'month' && /date_trunc|month/.test(s.expr)) || (dim === 'branch_name' && /branch/.test(s.expr)) || (dim === 'sku' && /^sku$/.test(s.expr))) return b.d;
    if (/^name$|\.name$/.test(s.expr)) return b.name || '';
    if (/^region$/.test(s.expr)) return b.region || '';
    const m = measureOf(s.expr), v = b[m];
    if (v == null) return /flag/.test(s.expr) ? b.risk : 0;
    if (typeof v === 'string') return v;
    return m === 'revenue' || m === 'gp' || m === 'spend' ? +v.toFixed(2) : m === 'margin' || m === 'growth' || m === 'roas' || m === 'cover' ? +v.toFixed(2) : Math.round(v);
  }));
  if (ordered) { const oc = (low.match(/order\s+by\s+([\w.]+)/) || [])[1]; let ci = sel.findIndex(s => s.name.toLowerCase() === oc || s.expr === oc); if (oc === '1') ci = 0; if (ci < 0) ci = sel.findIndex(s => typeof out[0][sel.indexOf(s)] === 'number'); if (ci >= 0) out.sort((a, b) => (typeof a[ci] === 'number' ? a[ci] - b[ci] : String(a[ci]).localeCompare(String(b[ci]))) * (desc && !asc ? -1 : 1)); }
  if (lim) out = out.slice(0, lim);
  return { cols: sel.map(s => s.name), rows: out };
}
SQL.run = async function () {
  if (SQL.running) return; saveEditor();
  const t = curTab(); SQL.running = true;
  const btn = $('#sqlRunBtn'); if (btn) btn.classList.add('loading');
  const rb = $('#resB'); if (rb) rb.classList.add('refetch');
  $('#resH') && ($('#resH').innerHTML = `<span class="spinner"></span><span>Running on Analytics SQL · Medium…</span>`);
  const ms = 280 + Math.random() * 900; await wait(ms);
  const r = execSQL(t.code);
  t.res = Object.assign(r, { ms: Math.round(ms), at: new Date(), bytes: r.error ? 0 : (r.sample ? 18.4e6 : (/gold/.test(t.code) ? 2.1e6 : 4.82e9)) });
  SQL.history.unshift({ code: t.code, ok: !r.error, ms: t.res.ms, rows: r.rows ? r.rows.length : 0, at: new Date(), name: t.name });
  SQL.running = false; if ($('#sqlRunBtn')) $('#sqlRunBtn').classList.remove('loading');
  if (S.route === 'sql') { SQL.view = 'table'; renderResults(); renderSqlRight(); }
  if (!r.error) addAudit('Query executed', ((t.code.match(/from\s+([\w.]+)/i) || [])[1] || 'query'));
};
A.sqlRun = () => SQL.run();
function renderResults() {
  const h = $('#resH'), b = $('#resB'); if (!h) return;
  b.classList.remove('refetch');
  const r = curTab().res;
  if (!r) { h.innerHTML = '<span>Results</span>'; b.innerHTML = emptyState('play', 'Run a query to see results', 'Press Run or ⌘↵. Results are limited to 10,000 rows in the workspace.'); return; }
  if (r.error) { h.innerHTML = `<span class="badge b-neg">${ic('xCircle')}Failed</span><span>${r.ms} ms</span>`; b.innerHTML = `<div style="padding:16px"><div class="err-box">${ic('alertCircle')}<div><b>${esc(r.error)}</b>${esc(r.hint || '')}</div></div></div>`; return; }
  const numCol = r.rows[0] ? r.rows[0].findIndex(v => typeof v === 'number') : -1;
  h.innerHTML = `<span class="badge b-pos">${ic('check')}Success</span><span><b class="t2 tnum">${fmt.num(r.rows.length)}</b> rows</span><span><b class="t2 tnum">${r.ms}</b> ms</span><span>${fmtBytes(r.bytes)} scanned</span>${r.sample ? '<span class="badge b-out">Preview · masked</span>' : ''}<span class="ml-auto row">${numCol > 0 ? segHTML('sqlView', [['table', 'Table'], ['chart', 'Chart']], SQL.view) : ''}<button class="btn btn-sm" data-a="sqlExport">${ic('download')}Export CSV</button></span>`;
  if (SQL.view === 'chart' && numCol > 0) { b.innerHTML = `<div style="padding:16px"><div class="chart" id="sqlChart"></div></div>`; chart('#sqlChart', 'bar', { labels: r.rows.map(x => String(x[0]).replace(/^.* — /, '').slice(0, 12)), tipLabels: r.rows.map(x => String(x[0])), series: [{ name: r.cols[numCol], data: r.rows.map(x => x[numCol]), color: 'var(--c1)' }], height: 230, yFmt: v => fmt.compact(v), tipFmt: v => fmt.num(v), xGap: 64 }); return; }
  b.innerHTML = `<table class="tbl"><thead><tr><th style="width:44px" class="faint">#</th>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.map((row, i) => `<tr><td class="faint">${i + 1}</td>${row.map(v => `<td class="${typeof v === 'number' ? 'r' : ''}">${esc(typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(2)) : v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
A.sqlView = el => { setSeg(el); SQL.view = el.dataset.v; renderResults(); };
A.sqlExport = () => { const r = curTab().res; if (!r || r.error) return; downloadFile(curTab().name.toLowerCase().replace(/\W+/g, '_') + '.csv', toCSV(r.cols, r.rows.map(row => Object.fromEntries(r.cols.map((c, i) => [c, row[i]]))))); toast('CSV exported', { sub: `${r.rows.length} rows · ${r.cols.length} columns` }); };
function renderSqlRight() {
  const el = $('#sqlRight'); if (!el) return;
  const r = curTab().res, code = curTab().code, tables = [...new Set((code.match(/(from|join)\s+([\w.]+)/gi) || []).map(x => x.split(/\s+/)[1]))];
  el.innerHTML = `<div class="sec-title">Query information</div>
  <dl class="kv mt12" style="grid-template-columns:96px 1fr;font-size:12.5px;gap:8px 10px">
    <dt>Warehouse</dt><dd>Analytics SQL · Medium</dd><dt>Status</dt><dd>${!r ? '<span class="muted">Not run yet</span>' : r.error ? '<span class="neg">Failed</span>' : '<span class="pos">Succeeded</span>'}</dd>
    <dt>Duration</dt><dd class="tnum">${r ? r.ms + ' ms' : '—'}</dd><dt>Rows</dt><dd class="tnum">${r && !r.error ? fmt.num(r.rows.length) : '—'}</dd><dt>Scanned</dt><dd class="tnum">${r && !r.error ? fmtBytes(r.bytes) : '—'}</dd>
    <dt>Cache</dt><dd>${r && !r.error && /gold/.test(code) ? 'Result cache hit' : 'Miss'}</dd><dt>Tables</dt><dd class="mono" style="font-size:11.5px;line-height:1.6">${tables.map(esc).join('<br>') || '—'}</dd><dt>Policies</dt><dd>${/customer/.test(code) ? 'PII masking applied' : 'Row-level security'}</dd></dl>
  <div class="divider"></div><div class="row between"><div class="sec-title">History</div><span class="muted" style="font-size:12px">${SQL.history.length} runs</span></div><div class="mt12">${SQL.history.length ? SQL.history.slice(0, 12).map((hh, i) => `<div class="hist-i" data-a="sqlHist" data-i="${i}"><code>${esc(hh.code.replace(/--[^\n]*\n/g, '').replace(/\s+/g, ' ').trim())}</code><small><span class="${hh.ok ? 'pos' : 'neg'}">${hh.ok ? '✓ ' + hh.rows + ' rows' : '✕ failed'}</span><span>${hh.at.toLocaleTimeString('en-US', { hour12: false })} · ${hh.ms} ms</span></small></div>`).join('') : `<p class="muted" style="font-size:12.5px">Queries you run in this session appear here.</p>`}</div>`;
}
A.sqlHist = el => { const hh = SQL.history[+el.dataset.i]; const ta = $('#sqlTa'); ta.value = hh.code; curTab().code = hh.code; syncEditor(); toast('Query loaded from history', { type: 'info', timeout: 1800 }); };
A.openInSQL = el => {
  closeDrawer(); closeModal();
  const code = el.dataset.ds ? `SELECT *\nFROM ${el.dataset.ds}\nLIMIT 100;` : SQL_EXAMPLES.find(q => q.id === 'q_month').code;
  const name = el.dataset.ds ? el.dataset.ds.split('.').pop() : 'Monthly revenue trend';
  go('sql'); setTimeout(() => SQL.newTab(code, name, true), 80);
};

export { SQL_EXAMPLES, fmtBytes, SQL, curTab, renderTree, renderSaved, renderSqlTabs, saveEditor, loadEditor, SQL_KW, highlightSQL, syncEditor, TABLE_ALIASES, parseSelect, measureOf, execSQL, renderResults, renderSqlRight };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { SQL });
