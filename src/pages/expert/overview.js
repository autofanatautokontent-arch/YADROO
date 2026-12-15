import { G } from '../../core/registry.js';
import { $, $$, deltaHTML, esc, fmt, seeded, sum } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeDrawer, closeModal, drawer, pop } from '../../core/overlays.js';
import { copyText, downloadFile, segHTML, setSeg, table, toCSV } from '../../core/table.js';
import { L } from '../../i18n/i18n.js';
import { chart, hbars, sparkline } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go, isExec } from '../../layout/shell.js';

/* ==========================================================================
   MODULE: Overview
   ========================================================================== */
const OV = { metric: 'revenue', gran: '12M', compare: true, chMetric: 'revenue', rgMetric: 'revenue' };
const SYSTEMS = [['1C ERP', '1c', 'ok'], ['POS', 'mysql', 'ok'], ['CRM', 'hubspot', 'ok'], ['E-commerce', 'shopify', 'ok'], ['Excel', 'excel', 'ok'], ['Google Sheets', 'gsheets', 'warn'], ['Marketing', 'rest', 'ok'], ['Warehouse', 'mssql', 'warn']];

PAGES.overview = {
  title: 'Overview',
  render(v) {
    if (isExec()) return G.renderExecHome(v);
    const kp = D.kpis; kp[4].val = D.sourceCatalog.filter(s => s.status !== 'off').length;
    v.innerHTML = `
    <div class="ph">
      <div><div class="eyebrow">${ic('building')}Nova Retail Group · November 2026</div><h1>Overview</h1><p>Your business data, unified into intelligence.</p></div>
      <div class="ph-actions">
        <button class="status-pill" data-a="sysStatus" id="sysPill"><span class="live-dot"></span>All systems operational${ic('chevDown')}</button>
        <button class="btn" data-a="go" data-to="dashboards/executive-overview">${ic('chart')}Executive dashboard</button>
        <button class="btn btn-ai" data-a="go" data-to="ai">${ic('sparkles')}Ask YADROO</button>
      </div>
    </div>
    <div class="card sys-strip" id="sysStrip">
      <span class="ss-label">${ic('plug')}Connected systems</span>
      ${SYSTEMS.map(([n, id, st]) => `<button class="sys" data-a="go" data-to="sources" data-tt="${esc(`<div class='tt-h'>${n}</div>${st === 'ok' ? 'Healthy · syncing on schedule' : 'Needs attention — open Data Sources'}`)}"><span class="sd ${st === 'warn' ? 'warn' : ''}"></span>${n}</button>`).join('')}
      <span class="ml-auto row" style="font-size:12.5px"><span class="muted">${D.sourceCatalog.filter(s => s.status !== 'off').length} sources · 184.2M rows today</span><button class="link-btn" data-a="go" data-to="sources">View all${ic('arrowRight')}</button></span>
    </div>
    <div class="kpis" id="kpis">${kp.map(k => kpiCard(k)).join('')}</div>
    <div class="ov-grid">
      <div class="card" id="trendCard">
        <div class="card-h"><div><h3 id="trendTitle"></h3><div class="sub" id="trendSub"></div></div>
          <div class="row wrap">${segHTML('ovGran', [['30D', '30D'], ['12W', '12W'], ['12M', '12M']], OV.gran)}
          <label class="row" style="font-size:12.5px;color:var(--text-2);gap:8px;cursor:pointer"><span class="switch"><input type="checkbox" data-ch="ovCompare" ${OV.compare ? 'checked' : ''} aria-label="Compare with previous year"><i></i></span>vs last year</label>
          <button class="btn btn-sm" data-a="kpiDetail">${ic('maximize')}Details</button></div></div>
        <div class="card-b"><div class="chart" id="trendChart"></div></div>
      </div>
      ${aiInsightCard()}
    </div>
    <div class="grid g3 mt16">
      <div class="card"><div class="card-h"><div><h3>Sales by channel</h3><div class="sub">November 2026 · share of total</div></div>${segHTML('ovCh', [['revenue', 'Revenue'], ['growth', 'Growth']], OV.chMetric)}</div><div class="card-b"><div class="chart" id="chChart"></div></div></div>
      <div class="card"><div class="card-h"><div><h3>Revenue by region</h3><div class="sub">Click a region to drill into branches</div></div>${segHTML('ovRg', [['revenue', 'Revenue'], ['growth', 'Growth']], OV.rgMetric)}</div><div class="card-b" id="rgChart"></div></div>
      <div class="card"><div class="card-h"><div><h3>Recent business insights</h3><div class="sub">Generated from certified data · updated 12 min ago</div></div><button class="btn btn-ghost btn-sm" data-a="go" data-to="ai">View all</button></div>
        <div class="ins-list">${D.insights.slice(0, 4).map(i => insightRow(i)).join('')}</div></div>
    </div>
    <div class="card mt16"><div class="card-h"><div><h3>Top-performing products</h3><div class="sub">By revenue · November 2026 · click a row for details</div></div><div class="row"><button class="btn btn-sm" data-a="exportProducts">${ic('download')}Export CSV</button></div></div>
      ${table('products', { rows: D.products.map(p => Object.assign({ id: p.sku }, p)), sortK: 'rev', onRow: 'productDetail', cols: [
        { k: 'name', label: 'Product', f: p => `<div class="cell-main"><div class="thumb">${ic(p.icon)}</div><div><b>${esc(p.name)}</b><small class="mono">${p.sku}</small></div></div>` },
        { k: 'cat', label: 'Category' },
        { k: 'rev', label: 'Revenue', r: 1, f: p => `<span class="strong tnum">${fmt.usdFull(p.rev)}</span>` },
        { k: 'units', label: 'Units', r: 1, f: p => `<span class="tnum">${fmt.num(p.units)}</span>` },
        { k: 'growth', label: 'MoM', r: 1, f: p => deltaHTML(p.growth) },
        { k: 'margin', label: 'Margin', r: 1, f: p => `<span class="tnum">${p.margin.toFixed(1)}%</span>` },
        { k: 'cover', label: 'Stock cover', r: 1, f: p => p.cover < 7 ? `<span class="badge b-warn">${ic('alert')}${p.cover.toFixed(1)} days</span>` : `<span class="tnum muted">${p.cover.toFixed(1)} days</span>` }
      ] })}
    </div>`;
    drawTrend(); drawChannels(); drawRegions();
  }
};

function kpiCard(k) {
  const d = k.abs ? k.val - k.prev : k.pts ? k.val - k.prev : (k.val / k.prev - 1) * 100;
  const dtxt = k.abs ? `<span class="delta up">${ic('arrowUpRight')}+${d}</span>` : k.pts ? `<span class="delta up">${ic('arrowUpRight')}${d.toFixed(1)} pt</span>` : deltaHTML(d);
  return `<div class="card kpi ${k.hero ? 'hero' : ''} ${OV.metric === k.k ? 'on' : ''}" data-a="kpiSelect" data-k="${k.k}" role="button" tabindex="0" aria-label="${k.label}">
    <div class="kpi-top"><span class="kpi-label">${k.label}</span><span data-tip="${esc(k.tip)}" class="kpi-info" aria-label="${esc(k.tip)}">${ic('info')}</span></div>
    <div class="kpi-val">${k.f(k.val)}</div>
    <div class="kpi-meta">${dtxt}<span>vs ${k.f(k.prev)} last month</span></div>
    ${sparkline(k.series, k.hero ? '#5FA8FF' : 'var(--c1)')}
  </div>`;
}
function aiInsightCard() {
  return `<div class="ai-card" id="aiInsight"><div class="ai-card-in">
    <div class="row between"><div class="ai-head"><span class="ai-orb">${ic('sparkles')}</span>YADROO Intelligence</div><span class="badge b-ai">Generated 12 min ago</span></div>
    <p class="ai-text" data-noi18n>${L('Revenue increased by <b>12.4%</b> this month. The strongest contribution came from the <b>Tashkent region</b> and the <b>online channel</b>.', 'Bu oy daromad <b>12.4%</b> ga oshdi. Eng katta hissa <b>Toshkent hududi</b> va <b>onlayn kanal</b>dan keldi.')}</p>
    <div class="conf"><span class="conf-bars">${'<i class="on"></i>'.repeat(4)}<i></i></span>High confidence · 94%</div>
    <div class="mini-stats"><div class="mini-stat"><small>Tashkent</small><b>+$214K</b></div><div class="mini-stat"><small>Online</small><b>+21.6%</b></div><div class="mini-stat"><small>Share TAS</small><b>38%</b></div></div>
    <div class="lbl" style="font-size:11.5px;margin-bottom:6px">Data sources used</div>
    <div class="src-chips"><span class="src-chip">${ic('table')}gold.sales_daily</span><span class="src-chip">${ic('table')}gold.branch_performance</span><span class="src-chip">${ic('hash')}Revenue</span></div>
    <div class="row mt16"><button class="btn btn-ai" data-a="exploreInsight">${ic('sparkles')}Explore insight</button><button class="btn btn-ghost" data-a="askAI" data-q="Compare this month with last month.">Ask a follow-up</button></div>
  </div></div>`;
}
function insightRow(i) {
  const tone = { high: 'b-neg', med: 'b-warn', low: 'b-blue', opp: 'b-pos' }[i.sev];
  return `<div class="ins-row" data-a="insightDetail" data-id="${i.id}"><span class="ir-ic badge ${tone}" style="padding:0;justify-content:center">${ic(i.icon)}</span><div style="min-width:0"><b>${esc(i.title)}</b><small>${esc(i.text)}</small></div></div>`;
}

const METRIC_META = {
  revenue: { name: 'Revenue', f: v => fmt.usd(v), yf: v => v === 0 ? '$0' : '$' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : (v / 1e3).toFixed(0) + 'K'), m: D.rev, py: D.revPY },
  gp: { name: 'Gross profit', f: v => fmt.usd(v), yf: v => v === 0 ? '$0' : '$' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : (v / 1e3).toFixed(0) + 'K'), m: D.gp, py: D.revPY.map((v, i) => v * D.margin[i] / 100 * 0.97) },
  orders: { name: 'Orders', f: fmt.num, yf: v => fmt.compact(v, 0), m: D.orders, py: D.orders.map(v => v * 0.86) },
  customers: { name: 'Active customers', f: fmt.num, yf: v => fmt.compact(v, 0), m: D.customers, py: D.customers.map(v => v * 0.88) },
  sources: { name: 'Connected data sources', f: v => String(Math.round(v)), yf: v => String(Math.round(v)), m: D.sources, py: null },
  dq: { name: 'Data quality score', f: v => v.toFixed(1) + '%', yf: v => v.toFixed(0) + '%', m: D.dq, py: null }
};
function trendData(metric, gran) {
  const M = METRIC_META[metric], last = M.m[11], ratio = last / D.rev[11];
  if (gran === '12M') return { labels: D.months, tips: D.monthsFull, cur: M.m, prev: M.py };
  if (metric === 'dq') return gran === '30D' ? { labels: D.days, cur: D.dqTrend, prev: null } : { labels: D.weeks, cur: D.dqTrend.filter((_, i) => i % 3 === 0 || i === 29).slice(-12), prev: null };
  if (metric === 'sources') return gran === '30D' ? { labels: D.days, cur: D.days.map((_, i) => i < 9 ? 10 : i < 21 ? 11 : 12), prev: null } : { labels: D.weeks, cur: D.weeks.map((_, i) => i < 8 ? 10 : i < 10 ? 11 : 12), prev: null };
  const div = metric === 'customers' ? (gran === '30D' ? 7.6 : 2.4) : 1;
  if (gran === '30D') return { labels: D.days, cur: D.revD.map(v => v * ratio / div), prev: D.revDPY.map(v => v * ratio / div) };
  return { labels: D.weeks, cur: D.revW.map(v => v * ratio / div), prev: D.revWPY.map(v => v * ratio / div) };
}
function drawTrend() {
  const M = METRIC_META[OV.metric], t = trendData(OV.metric, OV.gran);
  const granTxt = { '30D': 'Daily · last 30 days', '12W': 'Weekly · last 12 weeks', '12M': 'Monthly · last 12 months' }[OV.gran];
  $('#trendTitle').textContent = M.name + ' trend';
  $('#trendSub').textContent = granTxt + (OV.metric === 'revenue' ? ' · USD' : '');
  const series = [{ name: OV.gran === '12M' ? 'This year' : 'Current period', data: t.cur, color: 'var(--c1)', area: true }];
  if (OV.compare && t.prev) series.push({ name: 'Previous year', data: t.prev, color: 'var(--cref)', dash: true });
  chart('#trendChart', 'line', { labels: t.labels, tipLabels: t.tips, series, height: 268, yFmt: M.yf, tipFmt: M.f, aria: M.name + ' trend chart', yMin: OV.metric === 'dq' ? null : 0 });
}
function drawChannels() {
  const g = OV.chMetric === 'growth';
  if (!g) chart('#chChart', 'donut', { items: D.channels.map(c => ({ label: c.label, value: c.value, color: c.color, delta: c.delta })), centerLabel: 'Total revenue', centerValue: '$4.82M', centerSub: '+12.4% MoM', fmt: v => fmt.usd(v), aria: 'Sales by channel' });
  else chart('#chChart', 'bar', { labels: ['Retail', 'Online', 'Wholesale', 'Market'], tipLabels: D.channels.map(c => c.label), series: [{ name: 'MoM growth', data: D.channels.map(c => +c.delta.toFixed(1)), color: 'var(--c1)' }], colors: D.channels.map(c => c.color), height: 200, yFmt: v => v.toFixed(0) + '%', tipFmt: v => '+' + v.toFixed(1) + '%', valueLabels: true });
}
function drawRegions() {
  const g = OV.rgMetric === 'growth';
  const items = D.regions.map(r => ({ label: r.label, key: r.label, value: g ? r.growth : r.value, tip: `<div class='tt-r'><span class='tt-k'>${g ? 'Revenue' : 'MoM growth'}</span><b>${g ? fmt.usd(r.value) : '+' + r.growth + '%'}</b></div><div class='tt-r'><span class='tt-k'>Branches</span><b>${r.branches}</b></div>` }));
  if (g) items.sort((a, b) => b.value - a.value);
  $('#rgChart').innerHTML = hbars(items, { act: 'regionDrill', name: g ? 'MoM growth' : 'Revenue', fmt: g ? (v => '+' + v.toFixed(1) + '%') : (v => fmt.usd(v)) });
}

A.ovGran = el => { setSeg(el); OV.gran = el.dataset.v; drawTrend(); };
A.ovCompare = el => { OV.compare = el.checked; drawTrend(); };
A.ovCh = el => { setSeg(el); OV.chMetric = el.dataset.v; drawChannels(); };
A.ovRg = el => { setSeg(el); OV.rgMetric = el.dataset.v; drawRegions(); };
A.kpiSelect = el => {
  OV.metric = el.dataset.k;
  $$('#kpis .kpi').forEach(k => k.classList.toggle('on', k.dataset.k === OV.metric));
  drawTrend();
  const c = $('#trendCard'); c.classList.add('selected'); setTimeout(() => c.classList.remove('selected'), 900);
  if (innerWidth < 1180) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
};
A.sysStatus = el => {
  pop(el, `<div class="pop-h">Platform status</div>${[['Ingestion & connectors', 'Operational'], ['Lakehouse storage', 'Operational'], ['SQL warehouse', 'Operational'], ['Dashboards', 'Operational'], ['YADROO Intelligence', 'Operational'], ['Governance & audit', 'Operational']].map(([n, s]) => `<div class="mi" style="cursor:default"><span class="live-dot" style="width:7px;height:7px"></span>${n}<span class="mi-r" style="color:var(--pos-text)">${s}</span></div>`).join('')}<div class="pop-sep"></div><button class="mi" data-a="go" data-to="pipelines">${ic('alert')}1 data pipeline needs attention<span class="mi-r">${ic('chevRight')}</span></button>`, { width: 320, align: 'right' });
};
A.kpiDetail = () => {
  const k = D.kpis.find(x => x.k === OV.metric), M = METRIC_META[k.k];
  const chg = k.abs || k.pts ? (k.val - k.prev) : (k.val / k.prev - 1) * 100;
  let breakdown = '';
  if (k.k === 'revenue' || k.k === 'orders') breakdown = hbars(D.channels.map(c => ({ label: c.label, value: k.k === 'revenue' ? c.value : c.value / 37.52, color: c.color })), { fmt: k.k === 'revenue' ? (v => fmt.usd(v)) : (v => fmt.compact(v)), name: M.name });
  else if (k.k === 'gp') breakdown = hbars(D.categories.map(c => ({ label: c.label, value: c.value * c.margin / 100 })), { fmt: v => fmt.usd(v), name: 'Gross profit' });
  else if (k.k === 'customers') breakdown = hbars(D.regions.map(r => ({ label: r.label, value: Math.round(42810 * r.value / 4.82e6) })), { fmt: fmt.num, name: 'Active customers' });
  else if (k.k === 'sources') breakdown = `<div class="col gap4">${D.sourceCatalog.filter(s => s.status !== 'off').map(s => `<div class="row between" style="font-size:13px;padding:6px 0;border-bottom:1px solid var(--border)"><span class="row"><span class="mono-tile sm ${s.kind}">${s.short}</span>${s.name}</span>${s.status === 'attention' ? '<span class="badge b-warn">Needs attention</span>' : '<span class="badge b-pos"><i class="bd"></i>Healthy</span>'}</div>`).join('')}</div>`;
  else breakdown = hbars(D.datasets.filter(d => d.layer > 1).map(d => ({ label: d.name, value: d.q })), { fmt: v => v.toFixed(1) + '%', name: 'Quality score' });
  const d = drawer({ title: k.label, sub: 'November 2026 · ' + (k.k === 'dq' || k.k === 'sources' ? 'platform metric' : 'certified business metric'), wide: true, head: `<div class="eyebrow">${ic(k.icon)}KPI detail</div>`,
    body: `<div class="grid g3" style="gap:10px"><div class="mini-stat"><small>This month</small><b style="font-size:20px">${k.f(k.val)}</b></div><div class="mini-stat"><small>Last month</small><b style="font-size:20px">${k.f(k.prev)}</b></div><div class="mini-stat"><small>Change</small><b style="font-size:20px" class="pos">${k.abs ? '+' + chg : k.pts ? '+' + chg.toFixed(1) + ' pt' : '+' + chg.toFixed(1) + '%'}</b></div></div>
    <div class="sec-title mt24">12-month trend</div><div class="chart mt8" id="kpiDChart"></div>
    <div class="sec-title mt24" style="margin-bottom:12px">Breakdown</div>${breakdown}
    <div class="sec-title mt24" style="margin-bottom:10px">Definition</div><p class="t2" style="font-size:13.5px">${esc(k.tip)}</p>
    <dl class="kv mt16"><dt>Source dataset</dt><dd class="mono">${k.k === 'dq' ? 'yadroo.quality_results' : k.k === 'sources' ? 'yadroo.connections' : 'gold.sales_daily'}</dd><dt>Owner</dt><dd>Dilnoza Yusupova · Analytics</dd><dt>Refresh</dt><dd>Every 15 minutes · last 3 min ago</dd><dt>Certification</dt><dd><span class="badge b-pos">${ic('badge')}Certified</span></dd></dl>`,
    foot: `<button class="btn" data-a="openInSQL" data-q="revenue_month">${ic('terminal')}Open in SQL</button><button class="btn btn-ai" data-a="askAI" data-q="${k.k === 'revenue' ? 'What was our revenue this month?' : 'Compare this month with last month.'}">${ic('sparkles')}Ask YADROO</button>` });
  const series = [{ name: '2026', data: M.m, color: 'var(--c1)', area: true }];
  if (M.py) series.push({ name: 'Previous year', data: M.py, color: 'var(--cref)', dash: true });
  setTimeout(() => chart($('#kpiDChart', d), 'line', { labels: D.months, tipLabels: D.monthsFull, series, height: 220, yFmt: M.yf, tipFmt: M.f, yMin: k.k === 'dq' ? null : 0 }), 30);
};
A.regionDrill = el => {
  const reg = el.dataset.v, r = D.regions.find(x => x.label === reg), br = D.branches.filter(b => b.region === reg);
  const d = drawer({ title: reg + ' region', sub: `${br.length} branches · ${fmt.usd(r.value)} revenue · +${r.growth}% MoM`, wide: true, head: `<div class="eyebrow">${ic('mapPin')}Region drill-down</div>`,
    body: `<div class="grid g3" style="gap:10px"><div class="mini-stat"><small>Revenue</small><b>${fmt.usd(r.value)}</b></div><div class="mini-stat"><small>Share of total</small><b>${(r.value / 4.82e6 * 100).toFixed(1)}%</b></div><div class="mini-stat"><small>Avg. gross margin</small><b>${(sum(br.map(b => b.margin * b.rev)) / sum(br.map(b => b.rev))).toFixed(1)}%</b></div></div>
    <div class="sec-title mt24">Revenue by branch</div><div class="chart mt8" id="rgDChart"></div>
    <div class="card mt16" style="box-shadow:none">${table('regionBranches', { rows: br, sortK: 'rev', cols: [{ k: 'short', label: 'Branch', f: b => `<b style="font-weight:500">${esc(b.short)}</b> <span class="muted mono">${b.code}</span>` }, { k: 'rev', label: 'Revenue', r: 1, f: b => fmt.usdFull(b.rev) }, { k: 'margin', label: 'Margin', r: 1, f: b => b.margin.toFixed(1) + '%' }, { k: 'growth', label: 'MoM', r: 1, f: b => deltaHTML(b.growth) }, { k: 'orders', label: 'Orders', r: 1, f: b => fmt.num(b.orders) }] })}</div>`,
    foot: `<button class="btn" data-a="go" data-to="dashboards/retail-performance">${ic('chart')}Open Retail Performance</button><button class="btn btn-ai" data-a="askAI" data-q="Which branches have the lowest gross margin?">${ic('sparkles')}Ask about margins</button>` });
  setTimeout(() => chart($('#rgDChart', d), 'bar', { labels: br.map(b => b.short), series: [{ name: 'Revenue', data: br.map(b => b.rev), color: 'var(--c1)' }], height: 200, yFmt: v => '$' + (v / 1e3).toFixed(0) + 'K', tipFmt: v => fmt.usdFull(v), xGap: 40 }), 30);
};
A.productDetail = el => {
  const p = D.products.find(x => x.sku === el.dataset.id), wk = D.revW.map((v, i) => p.rev / 4.3 * (0.82 + i * 0.016 * (p.growth > 0 ? 1.2 : -0.6) + (seeded(i + p.units)() - 0.5) * 0.08));
  const d = drawer({ title: p.name, sub: `${p.sku} · ${p.cat}`, head: `<div class="eyebrow">${ic('box')}Product</div>`,
    body: `<div class="grid g2" style="gap:10px"><div class="mini-stat"><small>Revenue (Nov)</small><b>${fmt.usdFull(p.rev)}</b></div><div class="mini-stat"><small>Units sold</small><b>${fmt.num(p.units)}</b></div><div class="mini-stat"><small>MoM growth</small><b class="${p.growth >= 0 ? 'pos' : 'neg'}">${fmt.sgn(p.growth)}</b></div><div class="mini-stat"><small>Gross margin</small><b>${p.margin.toFixed(1)}%</b></div></div>
    <div class="sec-title mt24">Weekly revenue</div><div class="chart mt8" id="prDChart"></div>
    ${p.cover < 7 ? `<div class="note warn mt16">${ic('alert')}<span><b style="font-weight:500;color:var(--text)">Stockout risk:</b> ${p.cover.toFixed(1)} days of cover at current sell-through. Replenishment lead time is 9 days.</span></div>` : `<div class="note mt16">${ic('info')}<span>${p.cover.toFixed(1)} days of stock cover across 24 branches.</span></div>`}
    <dl class="kv mt16"><dt>Average price</dt><dd>${fmt.usd2(p.rev / p.units)}</dd><dt>Top region</dt><dd>Tashkent (41% of units)</dd><dt>Source</dt><dd class="mono">silver.sales_transactions</dd></dl>`,
    foot: `<button class="btn btn-ai" data-a="askAI" data-q="${p.growth < 0 ? 'Which products have declining sales?' : 'What is our inventory risk?'}">${ic('sparkles')}Ask YADROO about this</button>` });
  setTimeout(() => chart($('#prDChart', d), 'line', { labels: D.weeks, series: [{ name: p.name, data: wk, color: 'var(--c1)', area: true }], height: 180, yFmt: v => '$' + (v / 1e3).toFixed(0) + 'K', tipFmt: v => fmt.usdFull(v) }), 30);
};
A.exportProducts = () => { downloadFile('nova_top_products_nov2026.csv', toCSV([{ k: 'sku', label: 'sku' }, { k: 'name', label: 'product' }, { k: 'cat', label: 'category' }, { k: 'rev', label: 'revenue_usd' }, { k: 'units', label: 'units' }, { k: 'growth', label: 'mom_growth_pct' }, { k: 'margin', label: 'gross_margin_pct' }], D.products)); toast('Export ready', { sub: 'nova_top_products_nov2026.csv · 10 rows' }); };
A.askAI = el => { const q = el.dataset.q; closeDrawer(); closeModal(); go('ai'); setTimeout(() => G.AI.ask(q), 350); };
A.insightDetail = el => openInsight(D.insights.find(i => i.id === el.dataset.id));
A.exploreInsight = () => openInsight(null);

function openInsight(ins) {
  if (!ins) {
    const d = drawer({ title: L('Revenue increased by 12.4% this month', 'Bu oy daromad 12.4% ga oshdi'), sub: 'November 2026 vs October 2026 · generated by YADROO Intelligence', wide: true, head: `<div class="eyebrow" style="color:var(--violet-text)">${ic('sparkles')}AI insight</div>`,
      body: `<div class="note ai">${ic('sparkles')}<span data-noi18n>${L('Revenue reached <b>$4.82M</b> (+$530K). <b>Tashkent</b> contributed <b>$214K</b> of the increase and 38% of total revenue; the <b>online channel</b> grew fastest at <b>+21.6%</b>. Seasonal winter categories and the Air Fryer promotion added a further $118K and $74K.', 'Daromad <b>$4.82M</b> ga yetdi (+$530K). Oʻsishning <b>$214K</b> qismi va jami daromadning 38% i <b>Toshkent</b> hissasiga toʻgʻri keldi; <b>onlayn kanal</b> eng tez — <b>+21.6%</b> oʻsdi. Mavsumiy qishki kategoriyalar va Air Fryer aksiyasi yana $118K va $74K qoʻshdi.')}</span></div>
      <div class="sec-title mt24">Contribution to growth by channel</div><div class="chart mt8" id="insChart1"></div>
      <div class="sec-title mt24">Region growth vs share</div><div class="mt12">${hbars(D.regions.slice(0, 6).map(r => ({ label: r.label, value: r.value * r.growth / (100 + r.growth) })), { fmt: v => '+' + fmt.usd(v), name: 'Revenue added' })}</div>
      <div class="evidence mt24"><div class="ev-row"><span class="ev-k">Data sources</span><div class="src-chips"><span class="src-chip">${ic('table')}gold.sales_daily</span><span class="src-chip">${ic('table')}gold.branch_performance</span><span class="src-chip">${ic('table')}gold.marketing_campaigns</span></div></div>
      <div class="ev-row"><span class="ev-k">Metric definition</span><span class="t2">Revenue = SUM(revenue) for completed orders, net of returns and discounts, USD.</span></div>
      <div class="ev-row"><span class="ev-k">Query logic</span><code>SELECT channel, SUM(revenue) FILTER (WHERE month = '2026-11') - SUM(revenue) FILTER (WHERE month = '2026-10') AS delta\nFROM gold.sales_daily GROUP BY channel ORDER BY delta DESC;</code></div>
      <div class="ev-row"><span class="ev-k">Confidence</span><span class="row"><span class="conf-bars">${'<i class="on"></i>'.repeat(4)}<i></i></span>High · 94% — complete data for all 24 branches</span></div></div>`,
      foot: `<button class="btn" data-a="createAlert">${ic('bell')}Create alert</button><button class="btn" data-a="shareInsight">${ic('share')}Share</button><button class="btn btn-ai" data-a="askAI" data-q="What caused the revenue increase?">${ic('sparkles')}Ask follow-up</button>` });
    setTimeout(() => chart($('#insChart1', d), 'bar', { labels: D.drivers.map(x => x.label), series: [{ name: 'Revenue added', data: D.drivers.map(x => x.value), color: 'var(--c3)' }], height: 200, yFmt: v => '$' + (v / 1e3).toFixed(0) + 'K', tipFmt: v => '+' + fmt.usdFull(v), valueLabels: true }), 30);
    return;
  }
  const tone = { high: 'b-neg', med: 'b-warn', low: 'b-blue', opp: 'b-pos' }[ins.sev];
  drawer({ title: esc(ins.title), sub: 'Generated by YADROO Intelligence from certified datasets', head: `<div class="eyebrow"><span class="badge ${tone}">${ins.sevL}</span></div>`,
    body: `<p style="font-size:14.5px;line-height:1.6">${esc(ins.text)}</p>
    <div class="mini-stat mt16"><small>Business impact</small><b style="font-size:18px">${esc(ins.impact)}</b></div>
    <div class="sec-title mt24" style="margin-bottom:8px">Evidence</div><ul style="margin:0;padding-left:18px;line-height:1.8" class="t2">${ins.evidence.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
    <div class="sec-title mt24" style="margin-bottom:8px">Recommended action</div><div class="note">${ic('target')}<span>${esc(ins.action)}</span></div>`,
    foot: `<button class="btn" data-a="dismissInsight" data-id="${ins.id}">Dismiss</button><button class="btn" data-a="assignInsight">${ic('userPlus')}Assign</button><button class="btn btn-ai" data-a="askAI" data-q="${esc(ins.q)}">${ic('sparkles')}Investigate with AI</button>` });
}
A.createAlert = () => { closeDrawer(); toast('Alert created', { sub: 'You’ll be notified when revenue deviates ±8% from forecast' }); };
A.shareInsight = () => copyText('https://app.yadroo.io/nova-retail/insights/rev-nov-2026', 'Insight link copied');
A.dismissInsight = el => { closeDrawer(); toast('Insight dismissed', { type: 'info', sub: 'YADROO will learn from this feedback' }); };
A.assignInsight = () => { closeDrawer(); toast('Insight assigned', { sub: 'Assigned to Rustam Abdullaev · Supply Chain' }); };

export { OV, SYSTEMS, kpiCard, aiInsightCard, insightRow, METRIC_META, trendData, drawTrend, drawChannels, drawRegions, openInsight };
