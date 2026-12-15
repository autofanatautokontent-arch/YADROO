import { $, $$, deltaHTML, esc, fmt, seeded, sum } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal, pop, setModal } from '../../core/overlays.js';
import { copyText, downloadFile, emptyState, fieldHTML, selectHTML, table, toCSV, validate } from '../../core/table.js';
import { tr } from '../../i18n/i18n.js';
import { arcPath, chart, sparkline } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go, isExec, lbl, setCrumb } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';

/* ==========================================================================
   MODULE: Dashboards — gallery, viewer, widget engine, create flow
   ========================================================================== */
const usdF = v => fmt.usd(v);
const MET = {
  revenue: { label: 'Revenue', total: 4.82e6, prev: 4.29e6, f: usdF, month: D.rev, icon: 'dollar' },
  gp: { label: 'Gross profit', total: 1.37e6, prev: 1.19e6, f: usdF, month: D.gp, icon: 'trendUp' },
  orders: { label: 'Orders', total: 128450, prev: 116920, f: fmt.num, month: D.orders, icon: 'cart' },
  customers: { label: 'Active customers', total: 42810, prev: 40120, f: fmt.num, month: D.customers, icon: 'users', ratio: true },
  aov: { label: 'Avg. order value', total: 37.52, prev: 36.69, f: v => fmt.usd2(v), month: D.rev.map((v, i) => v / D.orders[i]), ratio: true, icon: 'receipt' },
  margin: { label: 'Gross margin', total: 28.42, prev: 27.74, f: v => v.toFixed(1) + '%', month: D.margin, ratio: true, pts: true, icon: 'pie' },
  stock: { label: 'Stock value', total: 2.94e6, prev: 2.71e6, f: usdF, month: [2.61, 2.38, 2.42, 2.55, 2.51, 2.58, 2.62, 2.59, 2.66, 2.71, 2.71, 2.94].map(v => v * 1e6), icon: 'box' },
  risk: { label: 'Revenue at risk', total: 312000, prev: 268000, f: usdF, month: [190, 240, 210, 220, 205, 198, 230, 245, 251, 262, 268, 312].map(v => v * 1e3), invert: true, icon: 'alert' },
  turnover: { label: 'Inventory turnover', total: 7.8, prev: 7.5, f: v => v.toFixed(1) + '×', month: [7.1, 6.8, 6.9, 7.0, 7.1, 7.2, 7.2, 7.1, 7.3, 7.4, 7.5, 7.8], ratio: true, icon: 'refresh' },
  spend: { label: 'Marketing spend', total: 91300, prev: 84200, f: usdF, month: [96, 62, 64, 78, 71, 70, 72, 69, 79, 81, 84.2, 91.3].map(v => v * 1e3), icon: 'target' },
  roas: { label: 'ROAS', total: 4.6, prev: 4.1, f: v => v.toFixed(1) + '×', month: [4.4, 3.6, 3.7, 3.9, 3.8, 3.9, 4.0, 3.9, 4.0, 4.1, 4.1, 4.6], ratio: true, icon: 'zap' }
};
const DIMS = { month: 'Month', week: 'Week', region: 'Region', channel: 'Channel', category: 'Category', platform: 'Platform' };
const RANGES = [['7d', 'Last 7 days'], ['mtd', 'This month'], ['qtd', 'Last quarter'], ['ytd', 'Year to date']];
const RANGE_MULT = { '7d': 0.24, mtd: 1, qtd: 2.73, ytd: 8.71 };
const DB = { q: '', filter: 'all', range: 'mtd', region: 'all', channel: 'all', edit: null };

function filtMult() {
  const r = DB.region === 'all' ? 1 : D.regions.find(x => x.label === DB.region).value / 4.82e6;
  const c = DB.channel === 'all' ? 1 : D.channels.find(x => x.key === DB.channel).value / 4.82e6;
  return r * c;
}
function kpiValue(k) {
  const M = MET[k]; if (M.ratio) return { v: M.total, p: M.prev };
  const m = filtMult() * RANGE_MULT[DB.range]; return { v: M.total * m, p: M.prev * m };
}
function getSeries(metric, dim) {
  const M = MET[metric], mult = M.ratio ? 1 : filtMult();
  if (dim === 'month' || dim === 'week') {
    if (DB.range === '7d') { const lbl = D.days.slice(-7); const base = D.revD.slice(-7).map(v => v / 4.82e6 * 30.5); return { labels: lbl, values: base.map((b, i) => M.ratio ? M.total * (0.97 + b * 0.03) : M.total / 30.5 * b * mult) }; }
    if (dim === 'week') return { labels: D.weeks, values: D.revW.map(v => M.ratio ? M.total * (0.92 + v / 1.29e6 * 0.08) : v / 4.82e6 * M.total * mult) };
    const sl = DB.range === 'qtd' ? 9 : DB.range === 'ytd' ? 1 : 0;
    return { labels: D.months.slice(sl), tips: D.monthsFull.slice(sl), values: M.month.slice(sl).map(v => v * mult) };
  }
  const rm = M.ratio ? 1 : RANGE_MULT[DB.range];
  if (dim === 'region') {
    const regs = DB.region === 'all' ? D.regions : D.regions.filter(r => r.label === DB.region);
    const cm = M.ratio ? 1 : (DB.channel === 'all' ? 1 : D.channels.find(x => x.key === DB.channel).value / 4.82e6);
    return { labels: regs.map(r => r.label), values: regs.map(r => M.ratio ? M.total * (1 + (r.growth - 11) / 60) : M.total * r.value / 4.82e6 * cm * rm) };
  }
  if (dim === 'channel') {
    const chs = DB.channel === 'all' ? D.channels : D.channels.filter(c => c.key === DB.channel);
    const rgm = M.ratio ? 1 : (DB.region === 'all' ? 1 : D.regions.find(x => x.label === DB.region).value / 4.82e6);
    return { labels: chs.map(c => c.label), values: chs.map((c, i) => M.ratio ? M.total * [0.97, 1.08, 0.82, 0.9][D.channels.indexOf(c)] : M.total * c.value / 4.82e6 * rgm * rm) };
  }
  if (dim === 'category') return { labels: D.categories.map(c => c.label), values: D.categories.map(c => M.ratio ? (metric === 'margin' ? c.margin : M.total * (1 + c.growth / 200)) : M.total * c.value / 4.82e6 * mult * rm) };
  if (dim === 'platform') return { labels: D.platforms.map(p => p.label), values: D.platforms.map(p => metric === 'roas' ? p.roas : metric === 'spend' ? p.spend * mult * rm : p.spend * p.roas * mult * rm) };
  return { labels: [], values: [] };
}
const PALETTE = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--cref)', 'var(--n500)'];
function yFmtFor(metric) { const M = MET[metric]; return v => M.pts ? v.toFixed(0) + '%' : /×/.test(M.f(1)) ? v.toFixed(1) + '×' : M.f === usdF ? '$' + fmt.compact(v, v >= 1e6 ? 1 : 0) : fmt.compact(v, 0); }
function drawWidget(el, w) {
  const s = getSeries(w.metric, w.dim), M = MET[w.metric];
  if (w.type === 'line') chart(el, 'line', { labels: s.labels, tipLabels: s.tips, series: [{ name: M.label, data: s.values, color: 'var(--c1)', area: true }], height: 230, yFmt: yFmtFor(w.metric), tipFmt: M.f, yMin: M.ratio ? null : 0 });
  else if (w.type === 'bar') chart(el, 'bar', { labels: s.labels.map(l => l.length > 11 ? l.split(/[ (]/)[0] : l), tipLabels: s.labels, series: [{ name: M.label, data: s.values, color: 'var(--c1)' }], height: 230, yFmt: yFmtFor(w.metric), tipFmt: M.f, xGap: 58 });
  else if (w.type === 'donut') {
    let items = s.labels.map((l, i) => ({ label: l, value: s.values[i] }));
    if (items.length > 4) { const top = items.slice().sort((a, b) => b.value - a.value), keep = top.slice(0, 3); items = keep.concat([{ label: 'Other', value: sum(top.slice(3).map(x => x.value)) }]); }
    items.forEach((it, i) => it.color = it.label === 'Other' ? 'var(--cref)' : PALETTE[i]);
    chart(el, 'donut', { items, centerLabel: 'Total', centerValue: M.f(sum(items.map(i => i.value))), fmt: M.f, size: 150, thick: 20 });
  } else if (w.type === 'kpi') {
    const k = kpiValue(w.metric); const d = M.pts ? k.v - k.p : (k.v / k.p - 1) * 100;
    el.innerHTML = `<div style="padding:12px 0 4px"><div class="kpi-val" style="font-size:36px">${M.f(k.v)}</div><div class="kpi-meta mt8">${M.pts ? `<span class="delta up">${ic('arrowUpRight')}${d.toFixed(1)} pt</span>` : deltaHTML(d, { invert: M.invert })}<span>vs previous period</span></div>${sparkline(M.month)}</div>`;
  } else {
    el.innerHTML = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>${DIMS[w.dim]}</th><th class="r">${M.label}</th><th class="r">Share</th></tr></thead><tbody>${s.labels.map((l, i) => `<tr><td>${esc(l)}</td><td class="r tnum">${M.f(s.values[i])}</td><td class="r tnum muted">${M.ratio ? '—' : (s.values[i] / sum(s.values) * 100).toFixed(1) + '%'}</td></tr>`).join('')}</tbody></table></div>`;
  }
}

/* ---------- Gallery ---------- */
PAGES.dashboards = {
  title: 'Dashboards',
  crumb: p => p[0] ? (D.dashboards.find(d => d.id === p[0]) || {}).title || '' : '',
  render(v, params) {
    if (params[0]) return renderViewer(v, params[0]);
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('chart')}Analytics</div>${isExec() ? '<h1>Reports</h1><p>Ready-made reports for every part of the business. Same numbers for everyone.</p>' : '<h1>Dashboards</h1><p>Turn data into decisions — every chart built on certified metrics.</p>'}</div>
      <div class="ph-actions"><button class="btn btn-primary" data-a="newDashboard" id="newDashBtn">${ic('plus')}New dashboard</button></div></div>
    <div class="toolbar"><div class="chips" id="dbChips"></div><div class="input-ic ml-auto">${ic('search')}<input class="input" placeholder="Search dashboards…" value="${esc(DB.q)}" data-in="dbSearch" aria-label="Search dashboards"></div></div>
    <div class="db-grid" id="dbGrid"></div>`;
    renderDbGrid();
  }
};
function dbPreview(d) {
  const M = MET[d.widgets[0].metric], s = M.month, rr = seeded(d.title.length);
  const donut = (() => { let a = -Math.PI / 2, out = ''; [0.5, 0.25, 0.15, 0.1].forEach((p, i) => { const a1 = a + p * Math.PI * 2; out += `<path d="${arcPath(22, 22, 20, 12, a, a1 - 0.04)}" style="fill:${PALETTE[i]}"/>`; a = a1; }); return `<svg width="44" height="44" viewBox="0 0 44 44">${out}</svg>`; })();
  return `<div class="db-prev">${[0, 1, 2].map(i => `<div class="p-k"><i></i><b style="width:${55 + rr() * 35}%"></b></div>`).join('')}<div class="p-c">${sparkline(s, 'var(--c1)', 70).replace('class="spark"', 'class="spark" style="height:100%"')}</div><div class="p-d">${donut}</div></div>`;
}
function renderDbGrid() {
  const g = $('#dbGrid'); if (!g) return;
  const q = DB.q.toLowerCase();
  const list = D.dashboards.filter(d => (DB.filter === 'all' || (DB.filter === 'fav' && d.fav) || (DB.filter === 'mine' && d.owner === S.user.name)) && (!q || (d.title + d.desc + d.owner).toLowerCase().includes(q)));
  $('#dbChips').innerHTML = [['all', 'All', D.dashboards.length], ['fav', 'Favorites', D.dashboards.filter(d => d.fav).length], ['mine', 'Created by me', D.dashboards.filter(d => d.owner === S.user.name).length]].map(([k, l, c]) => `<button class="chip ${DB.filter === k ? 'on' : ''}" data-a="dbFilter" data-v="${k}">${k === 'fav' ? ic('star') : ''}${l}<span class="cnt">${c}</span></button>`).join('');
  g.innerHTML = list.length ? list.map(d => `<div class="card click db-card" data-a="go" data-to="dashboards/${d.id}" data-db="${d.id}">${dbPreview(d)}<div class="db-body"><div class="row between"><h4>${esc(d.title)}</h4><button class="fav ${d.fav ? 'on' : ''}" data-a="toggleFav" data-id="${d.id}" aria-label="${d.fav ? 'Remove from' : 'Add to'} favorites">${ic('star')}</button></div><p>${esc(d.desc)}</p>
    <div class="db-foot"><span class="row"><span class="avatar sm">${d.owner.split(' ').map(x => x[0]).join('')}</span>${esc(d.owner)}</span><span>Updated ${fmt.ago(d.upd)}</span></div></div></div>`).join('')
    : `<div class="card" style="grid-column:1/-1">${emptyState(DB.filter === 'fav' ? 'star' : 'chart', DB.filter === 'fav' ? 'No favorite dashboards yet' : 'No dashboards found', DB.filter === 'fav' ? 'Star a dashboard to pin it here for quick access.' : 'Try another search, or create a new dashboard.', `<button class="btn btn-primary btn-sm mt8" data-a="newDashboard">${ic('plus')}New dashboard</button>`)}</div>`;
}
A.dbSearch = el => { DB.q = el.value; renderDbGrid(); };
A.dbFilter = el => { DB.filter = el.dataset.v; renderDbGrid(); };
A.toggleFav = (el, e) => { e.stopPropagation(); const d = D.dashboards.find(x => x.id === el.dataset.id); d.fav = !d.fav; if ($('#dbGrid')) renderDbGrid(); else { el.classList.toggle('on', d.fav); } toast(d.fav ? 'Added to favorites' : 'Removed from favorites', { type: 'info', sub: d.title, timeout: 2000 }); };

/* ---------- Viewer ---------- */
function renderViewer(v, id) {
  const d = D.dashboards.find(x => x.id === id);
  if (!d) { v.innerHTML = `<div class="card">${emptyState('chart', 'Dashboard not found', 'It may have been deleted or you no longer have access.', `<button class="btn btn-sm mt8" data-a="go" data-to="dashboards">${ic('arrowLeft')}All dashboards</button>`)}</div>`; return; }
  v.innerHTML = `
  <button class="link-btn" data-a="go" data-to="dashboards" style="margin-bottom:12px">${ic('arrowLeft')}All dashboards</button>
  <div class="ph" style="margin-bottom:16px"><div style="min-width:0;flex:1"><input class="dv-title" id="dvTitle" value="${esc(tr(d.title))}" data-db="${d.id}" aria-label="Dashboard title" style="width:min(100%,${Math.max(260, tr(d.title).length * 15)}px)">
    <p class="row wrap" style="gap:10px;margin-top:6px"><span class="row"><span class="avatar sm">${d.owner.split(' ').map(x => x[0]).join('')}</span>${esc(d.owner)}</span><span>·</span><span>Updated ${fmt.ago(d.upd)}</span><span>·</span><span>${fmt.num(d.views)} views</span><span class="badge b-pos">${ic('badge')}Certified metrics</span></p></div>
    <div class="ph-actions"><button class="fav ${d.fav ? 'on' : ''}" data-a="toggleFav" data-id="${d.id}" aria-label="Favorite" style="width:36px;height:36px;border:1px solid var(--border);border-radius:10px">${ic('star')}</button>
      <button class="btn" data-a="addWidget" data-id="${d.id}">${ic('plus')}Add widget</button><button class="btn" data-a="dbExportMenu" data-id="${d.id}">${ic('download')}Export</button><button class="btn btn-primary" data-a="dbShare" data-id="${d.id}">${ic('share')}Share</button></div></div>
  <div class="card filters" id="dbFilters">
    <span class="lbl row">${ic('calendar')}Date range</span>${selectHTML('range', RANGES, DB.range, 'data-ch="dbRange" aria-label="Date range"').replace('class="select"', 'class="select sm"')}
    <span class="lbl row" style="margin-left:6px">${ic('filter')}Filters</span>
    ${selectHTML('region', [['all', 'All regions'], ...D.regions.map(r => [r.label, r.label])], DB.region, 'data-ch="dbRegion" aria-label="Region"').replace('class="select"', 'class="select sm"')}
    ${selectHTML('channel', [['all', 'All channels'], ...D.channels.map(c => [c.key, c.label])], DB.channel, 'data-ch="dbChannel" aria-label="Channel"').replace('class="select"', 'class="select sm"')}
    <button class="btn btn-ghost btn-sm" data-a="dbReset">${ic('refresh')}Reset</button>
    <span class="ml-auto muted" style="font-size:12px" id="dbScope"></span></div>
  <div id="dbBody"></div>`;
  $('#dvTitle').addEventListener('change', e => { const t = e.target.value.trim(); if (!t) { e.target.value = d.title; return; } d.title = t; setCrumb(PAGES.dashboards.title, t); toast('Dashboard renamed', { sub: t, timeout: 2200 }); addAudit('Dashboard edited', t); });
  $('#dvTitle').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  renderDbBody(d);
}
function renderDbBody(d) {
  const b = $('#dbBody'); if (!b) return;
  const scope = [RANGES.find(r => r[0] === DB.range)[1], DB.region === 'all' ? 'All regions' : DB.region, DB.channel === 'all' ? 'All channels' : D.channels.find(c => c.key === DB.channel).label].join(' · ');
  $('#dbScope').textContent = scope;
  b.innerHTML = `<div class="kpis k${d.kpis.length}">${d.kpis.map(k => { const M = MET[k], kv = kpiValue(k), dd = M.pts ? kv.v - kv.p : (kv.v / kv.p - 1) * 100; return `<div class="card kpi" style="cursor:default"><div class="kpi-top"><span class="kpi-label">${M.label}</span></div><div class="kpi-val">${M.f(kv.v)}</div><div class="kpi-meta">${M.pts ? `<span class="delta up">${ic('arrowUpRight')}${dd.toFixed(1)} pt</span>` : deltaHTML(dd, { invert: M.invert })}<span>vs prior period</span></div></div>`; }).join('')}</div>
  <div class="grid g2" style="grid-auto-flow:dense">${d.widgets.map((w, i) => `<div class="card widget ${widgetSpan(d, i)}"><div class="card-h"><div><h3>${esc(w.title)}</h3><div class="sub">${MET[w.metric].label} by ${DIMS[w.dim].toLowerCase()}</div></div><button class="btn btn-ghost btn-sm btn-icon w-menu" data-a="widgetMenu" data-db="${d.id}" data-i="${i}" aria-label="Widget options">${ic('more')}</button></div><div class="card-b"><div class="chart" id="w_${i}"></div></div></div>`).join('')}</div>
  <div class="card mt16"><div class="card-h"><div><h3>${d.table === 'products' ? 'Product performance' : d.table === 'campaigns' ? 'Campaigns' : 'Branch performance'}</h3><div class="sub">${scope}</div></div><div class="input-ic" style="width:240px">${ic('search')}<input class="input sm" placeholder="Filter rows…" data-in="dbTableSearch" data-db="${d.id}" aria-label="Filter table"></div></div><div id="dbTbl"></div></div>`;
  d.widgets.forEach((w, i) => drawWidget($('#w_' + i), w));
  renderDbTable(d, '');
}
function renderDbTable(d, q) {
  const el = $('#dbTbl'); if (!el) return; q = (q || '').toLowerCase();
  const m = RANGE_MULT[DB.range];
  if (d.table === 'campaigns') {
    el.innerHTML = table('dbcamp', { rows: D.campaigns.filter(c => !q || (c.name + c.platform).toLowerCase().includes(q)), sortK: 'roas', pageSize: 8, cols: [{ k: 'name', label: 'Campaign', f: c => `<b style="font-weight:500">${esc(c.name)}</b>` }, { k: 'platform', label: 'Platform' }, { k: 'spend', label: 'Spend', r: 1, f: c => fmt.usdFull(c.spend) }, { k: 'rev', label: 'Attributed revenue', r: 1, f: c => fmt.usdFull(c.rev) }, { k: 'roas', label: 'ROAS', r: 1, f: c => `<b style="font-weight:500" class="${c.roas < 2 ? 'neg' : ''}">${c.roas.toFixed(1)}×</b>` }, { k: 'status', label: 'Status', f: c => `<span class="badge ${c.status === 'Active' ? 'b-pos' : c.status === 'Review' ? 'b-warn' : 'b-out'}">${c.status}</span>` }] });
    return;
  }
  if (d.table === 'products') {
    el.innerHTML = table('dbprod', { rows: D.products.map(p => Object.assign({ id: p.sku }, p)).filter(p => !q || (p.name + p.sku + p.cat).toLowerCase().includes(q)), sortK: 'rev', pageSize: 8, cols: [{ k: 'name', label: 'Product', f: p => `<b style="font-weight:500">${esc(p.name)}</b> <span class="mono muted">${p.sku}</span>` }, { k: 'cat', label: 'Category' }, { k: 'rev', label: 'Revenue', r: 1, f: p => fmt.usdFull(p.rev * filtMult() * m) }, { k: 'units', label: 'Units', r: 1, f: p => fmt.num(p.units * filtMult() * m) }, { k: 'growth', label: 'Growth', r: 1, f: p => deltaHTML(p.growth) }, { k: 'cover', label: 'Days of cover', r: 1, f: p => p.cover < 7 ? `<span class="badge b-warn">${p.cover.toFixed(1)}</span>` : p.cover.toFixed(1) }] });
    return;
  }
  const cm = DB.channel === 'all' ? 1 : D.channels.find(x => x.key === DB.channel).value / 4.82e6;
  const rows = D.branches.filter(b => (DB.region === 'all' || b.region === DB.region) && (!q || (b.name + b.code).toLowerCase().includes(q)));
  el.innerHTML = table('dbbr', { rows, sortK: 'rev', pageSize: 8, cols: [{ k: 'name', label: 'Branch', f: b => `<div class="cell-main"><span class="thumb">${ic('building')}</span><div><b>${esc(b.short)}</b><small>${b.region} · ${b.code}</small></div></div>` }, { k: 'rev', label: 'Revenue', r: 1, f: b => `<span class="strong tnum">${fmt.usdFull(b.rev * cm * m)}</span>` }, { k: 'orders', label: 'Orders', r: 1, f: b => fmt.num(b.orders * cm * m) }, { k: 'margin', label: 'Gross margin', r: 1, f: b => `<span class="${b.margin < 24 ? 'neg' : ''}">${b.margin.toFixed(1)}%</span>` }, { k: 'growth', label: 'MoM', r: 1, f: b => deltaHTML(b.growth) }, { k: 'staff', label: 'Staff', r: 1 }, { k: 'share', label: 'Share of region', sort: false, f: b => { const tot = sum(D.branches.filter(x => x.region === b.region).map(x => x.rev)); return `<div class="bar-cell"><span class="bt"><i style="width:${(b.rev / tot * 100).toFixed(0)}%"></i></span><span class="tnum muted" style="width:38px;text-align:right">${(b.rev / tot * 100).toFixed(0)}%</span></div>`; } }] });
}
function widgetSpan(d, i) {
  const big = w => w.type === 'line' || w.type === 'table';
  if (big(d.widgets[i])) return 'span2';
  const smalls = d.widgets.map((w, j) => big(w) ? -1 : j).filter(j => j >= 0);
  return smalls.length % 2 === 1 && smalls[smalls.length - 1] === i ? 'span2' : '';
}
function refreshViewer() {
  const d = D.dashboards.find(x => x.id === S.params[0]); if (!d) return;
  const b = $('#dbBody'); b.classList.add('refetch');
  setTimeout(() => { renderDbBody(d); b.classList.remove('refetch'); }, 380);
}
A.dbRange = el => { DB.range = el.value; refreshViewer(); };
A.dbRegion = el => { DB.region = el.value; refreshViewer(); };
A.dbChannel = el => { DB.channel = el.value; refreshViewer(); };
A.dbReset = () => { DB.range = 'mtd'; DB.region = 'all'; DB.channel = 'all'; $$('#dbFilters select').forEach(s => s.value = s.name === 'range' ? 'mtd' : 'all'); refreshViewer(); };
A.dbTableSearch = el => renderDbTable(D.dashboards.find(x => x.id === el.dataset.db), el.value);
A.dbExportMenu = el => { pop(el, `<div class="pop-h">Export</div><button class="mi" data-a="dbExportCsv" data-id="${el.dataset.id}">${ic('table')}Download data (CSV)</button><button class="mi" data-a="dbPrint">${ic('file')}Save as PDF</button><button class="mi" data-a="dbSchedule" data-id="${el.dataset.id}">${ic('mail')}Schedule email report</button>`, { align: 'right', width: 240 }); };
A.dbExportCsv = el => {
  const d = D.dashboards.find(x => x.id === el.dataset.id), m = RANGE_MULT[DB.range];
  const rows = D.branches.filter(b => DB.region === 'all' || b.region === DB.region).map(b => ({ branch: b.name, code: b.code, region: b.region, revenue_usd: Math.round(b.rev * m), orders: Math.round(b.orders * m), gross_margin_pct: b.margin, mom_growth_pct: b.growth }));
  downloadFile(d.id + '.csv', toCSV(Object.keys(rows[0]), rows)); toast('Dashboard data exported', { sub: `${d.id}.csv · ${rows.length} rows` }); addAudit('Dashboard exported', d.title);
};
A.dbPrint = () => { toast('Preparing PDF…', { type: 'info', sub: 'Use “Save as PDF” in the print dialog', timeout: 2200 }); setTimeout(() => window.print(), 400); };
A.dbSchedule = el => {
  const d = D.dashboards.find(x => x.id === el.dataset.id);
  modal({ title: 'Schedule email report', sub: esc(d.title), size: 'sm', body: `<div class="col gap12">${fieldHTML('Recipients', '<input class="input" name="to" value="sardor.nazarov@novaretail.uz, nodira.saidova@novaretail.uz">', { msg: 'Enter at least one valid email.' })}${fieldHTML('Frequency', selectHTML('freq', ['Daily at 08:00', 'Weekly on Monday 08:00', 'Monthly on the 1st'], 'Weekly on Monday 08:00'))}${fieldHTML('Format', selectHTML('fmt', ['PDF attachment', 'Inline summary + link'], 'PDF attachment'))}</div>`, foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="dbScheduleSave">Schedule</button></div>` });
};
A.dbScheduleSave = () => { if (!validate($('.modal'), [['to', v => v.split(',').every(x => /^\S+@\S+\.\S+$/.test(x.trim()))]])) return; closeModal(); toast('Report scheduled', { sub: 'Recipients will receive it every Monday at 08:00 (Tashkent)' }); };
A.dbShare = el => {
  const d = D.dashboards.find(x => x.id === el.dataset.id);
  modal({ title: 'Share “' + esc(d.title) + '”', sub: 'Viewers only see data they are permitted to access.', body: `
    <div class="row" style="gap:8px"><div class="field" style="flex:1"><input class="input" name="invite" placeholder="Add people or groups by name or email"><span class="msg">Enter a name or a valid email.</span></div>${selectHTML('perm', ['Can view', 'Can edit'], 'Can view').replace('class="select"', 'class="select" style="width:130px"')}<button class="btn btn-primary" data-a="dbInvite">Invite</button></div>
    <div class="mt16" id="shareList">${[['Sardor Nazarov', 'Executives', 'Owner'], ['Finance Team', 'Group · 2 members', 'Can view'], ['Regional Managers', 'Group · 3 members · row-level security', 'Can view']].map(r => shareRow(...r)).join('')}</div>
    <div class="divider"></div><div class="lbl" style="margin-bottom:8px">Link</div><div class="row"><input class="input mono" readonly value="https://app.yadroo.io/nova-retail/d/${d.id}" style="font-size:12px"><button class="btn" data-a="copyLink" data-v="https://app.yadroo.io/nova-retail/d/${d.id}">${ic('copy')}Copy</button></div>
    <label class="row between mt16" style="font-size:13px"><span><b style="font-weight:500">Anyone in Nova Retail Group with the link</b><br><small class="muted">Can view · SSO required</small></span><span class="switch"><input type="checkbox" checked aria-label="Organization link access"><i></i></span></label>`,
    foot: `<div class="right"><button class="btn btn-primary" data-a="closeModal">Done</button></div>` });
};
function shareRow(n, sub, perm) { return `<div class="row" style="padding:8px 0;gap:10px"><span class="avatar sm">${n.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><div style="flex:1;min-width:0"><b style="font-weight:500;font-size:13px">${esc(n)}</b><div class="muted" style="font-size:12px">${esc(sub)}</div></div><span class="muted" style="font-size:12.5px">${perm}</span></div>`; }
A.dbInvite = () => {
  const m = $('.modal'), inp = $('[name=invite]', m), val = inp.value.trim();
  if (!validate(m, [['invite', v => v.length > 2 && (!v.includes('@') || /^\S+@\S+\.\S+$/.test(v))]])) return;
  $('#shareList').insertAdjacentHTML('beforeend', shareRow(val, val.includes('@') ? 'External invite · SSO required' : 'Invited just now', $('[name=perm]', m).value));
  inp.value = ''; toast('Invitation sent', { sub: val, timeout: 2200 }); addAudit('Dashboard shared', val);
};
A.copyLink = el => copyText(el.dataset.v, 'Link copied to clipboard');

/* ---------- Widget editing ---------- */
A.widgetMenu = el => { pop(el, `<button class="mi" data-a="editWidget" data-db="${el.dataset.db}" data-i="${el.dataset.i}">${ic('edit')}Edit widget</button><button class="mi" data-a="dupWidget" data-db="${el.dataset.db}" data-i="${el.dataset.i}">${ic('copy')}Duplicate</button><button class="mi" data-a="askAI" data-q="What caused the revenue increase?">${ic('sparkles')}Explain with AI</button><div class="pop-sep"></div><button class="mi danger" data-a="rmWidget" data-db="${el.dataset.db}" data-i="${el.dataset.i}">${ic('trash')}Remove</button>`, { align: 'right', width: 210 }); };
function widgetEditor(w, onSave, title) {
  DB.edit = Object.assign({}, w);
  modal({ title, size: 'lg', body: `<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:20px"><div class="col gap12">
    ${fieldHTML('Widget title', `<input class="input" name="wtitle" value="${esc(tr(w.title))}" data-in="weTitle">`)}
    <div class="field"><label>Visualization</label><div class="viz-pick" style="grid-template-columns:repeat(5,1fr)">${[['line', 'Line', 'lineChart'], ['bar', 'Bar', 'barChart'], ['donut', 'Donut', 'donut'], ['kpi', 'KPI', 'kpi'], ['table', 'Table', 'table']].map(([k, l, i]) => `<button class="viz-opt ${w.type === k ? 'on' : ''}" data-a="weType" data-v="${k}">${ic(i)}${l}</button>`).join('')}</div></div>
    ${fieldHTML('Metric', selectHTML('wmetric', Object.entries(MET).map(([k, m]) => [k, m.label]), w.metric, 'data-ch="weMetric"'))}
    ${fieldHTML('Group by', selectHTML('wdim', Object.entries(DIMS).map(([k, l]) => [k, l]), w.dim, 'data-ch="weDim"'))}
    </div><div><div class="lbl" style="margin-bottom:6px">Live preview</div><div class="preview-box"><b style="font-weight:500;font-size:13.5px" id="wePrevTitle">${esc(w.title)}</b><div class="chart mt8" id="wePrev"></div></div></div></div>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="weSave">${ic('check')}Save widget</button></div>` });
  DB.onSave = onSave; drawWidget($('#wePrev'), DB.edit);
}
A.weType = el => { $$('.viz-opt').forEach(b => b.classList.toggle('on', b === el)); DB.edit.type = el.dataset.v; drawWidget($('#wePrev'), DB.edit); };
A.weMetric = el => { DB.edit.metric = el.value; drawWidget($('#wePrev'), DB.edit); };
A.weDim = el => { DB.edit.dim = el.value; drawWidget($('#wePrev'), DB.edit); };
A.weTitle = el => { DB.edit.title = el.value; $('#wePrevTitle').textContent = el.value; };
A.weSave = () => { if (!DB.edit.title.trim()) DB.edit.title = MET[DB.edit.metric].label + ' by ' + DIMS[DB.edit.dim].toLowerCase(); closeModal(); DB.onSave(DB.edit); };
A.editWidget = el => {
  const d = D.dashboards.find(x => x.id === el.dataset.db), i = +el.dataset.i;
  widgetEditor(d.widgets[i], w => { d.widgets[i] = w; renderDbBody(d); toast('Widget updated', { sub: w.title }); addAudit('Dashboard edited', d.title); }, 'Edit widget');
};
A.addWidget = el => {
  const d = D.dashboards.find(x => x.id === el.dataset.id);
  widgetEditor({ type: 'bar', metric: 'revenue', dim: 'category', title: 'Revenue by category' }, w => { d.widgets.push(w); renderDbBody(d); toast('Widget added', { sub: w.title }); setTimeout(() => { const last = $$('.widget').pop(); if (last) last.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50); }, 'Add widget');
};
A.dupWidget = el => { const d = D.dashboards.find(x => x.id === el.dataset.db), w = d.widgets[+el.dataset.i]; d.widgets.splice(+el.dataset.i + 1, 0, Object.assign({}, w, { title: w.title + ' (copy)' })); renderDbBody(d); toast('Widget duplicated', { type: 'info', timeout: 1800 }); };
A.rmWidget = el => { const d = D.dashboards.find(x => x.id === el.dataset.db); if (d.widgets.length <= 1) { toast('A dashboard needs at least one widget', { type: 'error' }); return; } const [w] = d.widgets.splice(+el.dataset.i, 1); renderDbBody(d); toast('Widget removed', { type: 'info', sub: w.title, timeout: 2000 }); };

/* ---------- Create dashboard flow ---------- */
const NEWDB = { step: 1, name: '', desc: '', ds: 'gold.sales_daily', widgets: [], cur: { type: 'line', metric: 'revenue', dim: 'month', title: '' } };
A.newDashboard = () => { Object.assign(NEWDB, { step: 1, name: '', desc: '', ds: 'gold.sales_daily', widgets: [], cur: { type: 'line', metric: 'revenue', dim: 'month', title: '' } }); modal({ title: 'Create dashboard', sub: 'Build on certified Gold datasets and semantic metrics.', size: 'xl', body: '', foot: '' }); renderNewDb(); };
const DS_METRICS = { 'gold.sales_daily': ['revenue', 'gp', 'orders', 'customers', 'aov'], 'gold.branch_performance': ['revenue', 'margin', 'orders', 'gp'], 'gold.inventory_snapshot': ['stock', 'risk', 'turnover'], 'gold.marketing_campaigns': ['spend', 'roas', 'revenue'] };
const DS_DIMS = { 'gold.sales_daily': ['month', 'week', 'region', 'channel', 'category'], 'gold.branch_performance': ['month', 'region', 'category'], 'gold.inventory_snapshot': ['month', 'region', 'category'], 'gold.marketing_campaigns': ['month', 'platform'] };
function renderNewDb() {
  const st = `<div class="steps">${[['1', 'Details & dataset'], ['2', 'Add widgets'], ['3', 'Review & save']].map(([n, l], i) => `${i ? '<span class="st-line"></span>' : ''}<span class="st ${NEWDB.step === i + 1 ? 'on' : NEWDB.step > i + 1 ? 'done' : ''}"><i>${NEWDB.step > i + 1 ? '✓' : n}</i>${l}</span>`).join('')}</div>`;
  if (NEWDB.step === 1) {
    setModal({ body: st + `<div class="form-grid">${fieldHTML('Dashboard name', `<input class="input" name="dbname" placeholder="e.g. Tashkent Weekly Review" value="${esc(NEWDB.name)}">`, { cls: 'full', msg: 'Name must be at least 3 characters.' })}${fieldHTML('Description', `<textarea class="textarea" name="dbdesc" placeholder="What decisions will this dashboard support?" rows="2">${esc(NEWDB.desc)}</textarea>`, { cls: 'full' })}</div>
      <div class="lbl mt20" style="margin-bottom:8px">Select dataset</div><div class="grid g2" style="gap:10px">${Object.keys(DS_METRICS).map(id => { const dd = D.datasets.find(x => x.id === id); return `<button class="src-opt ${NEWDB.ds === id ? 'on' : ''}" data-a="ndDs" data-id="${id}" style="align-items:flex-start;padding:12px"><span class="mono-tile sm db">${ic('table')}</span><span style="min-width:0"><span class="mono" style="font-size:12.5px">${id}</span><small style="white-space:normal">${esc(dd.desc)}</small></span></button>`; }).join('')}</div>`,
      foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="ndNext">Continue${ic('arrowRight')}</button></div>` });
    return;
  }
  if (NEWDB.step === 2) {
    const c = NEWDB.cur, mets = DS_METRICS[NEWDB.ds], dims = DS_DIMS[NEWDB.ds];
    if (!mets.includes(c.metric)) c.metric = mets[0]; if (!dims.includes(c.dim)) c.dim = dims[0];
    setModal({ body: st + `<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,.8fr);gap:20px">
      <div class="col gap12"><div class="field"><label>Choose visualization</label><div class="viz-pick" style="grid-template-columns:repeat(3,1fr)">${[['line', 'Line', 'lineChart'], ['bar', 'Bar', 'barChart'], ['donut', 'Donut', 'donut'], ['kpi', 'KPI', 'kpi'], ['table', 'Table', 'table']].map(([k, l, i]) => `<button class="viz-opt ${c.type === k ? 'on' : ''}" data-a="ndType" data-v="${k}">${ic(i)}${l}</button>`).join('')}</div></div>
        ${fieldHTML('Metric', selectHTML('ndm', mets.map(k => [k, MET[k].label]), c.metric, 'data-ch="ndMetric"'))}${fieldHTML('Group by', selectHTML('ndd', dims.map(k => [k, DIMS[k]]), c.dim, 'data-ch="ndDim"'))}
        ${fieldHTML('Widget title', `<input class="input" name="ndt" placeholder="${MET[c.metric].label} by ${DIMS[c.dim].toLowerCase()}" value="${esc(c.title)}" data-in="ndTitle">`)}
        <button class="btn btn-primary" data-a="ndAddWidget">${ic('plus')}Add widget</button></div>
      <div><div class="lbl" style="margin-bottom:6px">Preview · <span class="mono" style="font-size:11.5px">${NEWDB.ds}</span></div><div class="preview-box"><div class="chart" id="ndPrev"></div></div></div>
      <div><div class="lbl" style="margin-bottom:6px">Widgets (${NEWDB.widgets.length})</div><div class="wlist" id="ndList">${NEWDB.widgets.length ? NEWDB.widgets.map((w, i) => `<div class="wl">${ic({ line: 'lineChart', bar: 'barChart', donut: 'donut', kpi: 'kpi', table: 'table' }[w.type])}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(w.title)}</span><button class="btn btn-ghost btn-xs btn-icon" data-a="ndRm" data-i="${i}" aria-label="Remove">${ic('x')}</button></div>`).join('') : `<div class="muted" style="font-size:12.5px;padding:10px;border:1px dashed var(--border-strong);border-radius:9px">No widgets yet. Configure one and click “Add widget”.</div>`}</div></div></div>`,
      foot: `<button class="btn btn-ghost" data-a="ndBack">${ic('arrowLeft')}Back</button><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="ndNext" ${NEWDB.widgets.length ? '' : 'disabled'}>Review${ic('arrowRight')}</button></div>` });
    drawWidget($('#ndPrev'), c);
    return;
  }
  setModal({ body: st + `<div class="grid g2" style="gap:20px"><div><dl class="kv"><dt>Name</dt><dd><b style="font-weight:500">${esc(NEWDB.name)}</b></dd><dt>Description</dt><dd>${esc(NEWDB.desc || '—')}</dd><dt>Dataset</dt><dd class="mono">${NEWDB.ds}</dd><dt>Owner</dt><dd>${esc(S.user.name)}</dd><dt>Visibility</dt><dd>Private · share after saving</dd></dl></div>
    <div><div class="lbl" style="margin-bottom:8px">${NEWDB.widgets.length} widgets</div><div class="wlist">${NEWDB.widgets.map(w => `<div class="wl">${ic({ line: 'lineChart', bar: 'barChart', donut: 'donut', kpi: 'kpi', table: 'table' }[w.type])}<span style="flex:1">${esc(w.title)}</span><span class="muted" style="font-size:11.5px">${MET[w.metric].label}</span></div>`).join('')}</div></div></div>`,
    foot: `<button class="btn btn-ghost" data-a="ndBack">${ic('arrowLeft')}Back</button><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="ndSave">${ic('check')}Save dashboard</button></div>` });
}
A.ndDs = el => { const m = $('.modal'); NEWDB.name = $('[name=dbname]', m).value; NEWDB.desc = $('[name=dbdesc]', m).value; NEWDB.ds = el.dataset.id; renderNewDb(); };
A.ndNext = () => {
  if (NEWDB.step === 1) { const m = $('.modal'); if (!validate(m, [['dbname', v => v.length >= 3]])) return; NEWDB.name = $('[name=dbname]', m).value.trim(); NEWDB.desc = $('[name=dbdesc]', m).value.trim(); }
  NEWDB.step++; renderNewDb();
};
A.ndBack = () => { NEWDB.step--; renderNewDb(); };
A.ndType = el => { NEWDB.cur.type = el.dataset.v; $$('.viz-opt').forEach(b => b.classList.toggle('on', b === el)); drawWidget($('#ndPrev'), NEWDB.cur); };
A.ndMetric = el => { NEWDB.cur.metric = el.value; drawWidget($('#ndPrev'), NEWDB.cur); };
A.ndDim = el => { NEWDB.cur.dim = el.value; drawWidget($('#ndPrev'), NEWDB.cur); };
A.ndTitle = el => { NEWDB.cur.title = el.value; };
A.ndAddWidget = () => { const c = NEWDB.cur; NEWDB.widgets.push(Object.assign({}, c, { title: c.title.trim() || MET[c.metric].label + ' by ' + DIMS[c.dim].toLowerCase() })); NEWDB.cur = Object.assign({}, c, { title: '' }); renderNewDb(); toast('Widget added to draft', { type: 'info', timeout: 1600 }); };
A.ndRm = el => { NEWDB.widgets.splice(+el.dataset.i, 1); renderNewDb(); };
A.ndSave = el => {
  el.classList.add('loading');
  setTimeout(() => {
    const id = NEWDB.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 5);
    const mets = DS_METRICS[NEWDB.ds];
    D.dashboards.unshift({ id, title: NEWDB.name, desc: NEWDB.desc || 'Custom dashboard on ' + NEWDB.ds, owner: S.user.name, upd: 0, fav: false, kpis: mets.slice(0, 4).concat(mets.length < 4 ? ['revenue'] : []).slice(0, 4).filter((v, i, a) => a.indexOf(v) === i), widgets: NEWDB.widgets.slice(), table: NEWDB.ds === 'gold.marketing_campaigns' ? 'campaigns' : NEWDB.ds === 'gold.inventory_snapshot' ? 'products' : 'branches', views: 1 });
    closeModal(); addAudit('Dashboard created', NEWDB.name); go('dashboards/' + id);
    toast('Dashboard saved', { sub: `${NEWDB.name} · ${NEWDB.widgets.length} widgets`, action: () => A.dbShare({ dataset: { id } }), actionLabel: 'Share it' });
  }, 600);
};

export { usdF, MET, DIMS, RANGES, RANGE_MULT, DB, filtMult, kpiValue, getSeries, PALETTE, yFmtFor, drawWidget, dbPreview, renderDbGrid, renderViewer, renderDbBody, renderDbTable, widgetSpan, refreshViewer, shareRow, widgetEditor, NEWDB, DS_METRICS, DS_DIMS, renderNewDb };
