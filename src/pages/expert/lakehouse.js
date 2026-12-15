import { $, $$, esc, fmt, seeded, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal } from '../../core/overlays.js';
import { downloadFile, emptyState, fieldHTML, segHTML, selectHTML, setSeg, table, toCSV, validate } from '../../core/table.js';
import { L, names } from '../../i18n/i18n.js';
import { chart } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';

/* ==========================================================================
   MODULE: Lakehouse — architecture, datasets, dataset detail
   ========================================================================== */
const LH = { layer: 0, q: '', tab: 'schema' };
const layerBadge = n => `<span class="layer l${n}"><span class="bars"><i></i><i></i><i></i></span>${['', 'Bronze', 'Silver', 'Gold'][n]}</span>`;
const qClass = q => q >= 97 ? '' : q >= 92 ? 'mid' : 'low';

PAGES.lakehouse = {
  title: 'Lakehouse',
  crumb: p => p[0] || '',
  render(v, params) {
    if (params[0]) return renderDataset(v, params[0]);
    const cnt = n => D.datasets.filter(d => d.layer === n).length;
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('layers')}Data</div><h1>Lakehouse</h1><p>One open, governed storage layer — raw data in, trusted intelligence out.</p></div>
      <div class="ph-actions"><button class="btn" data-a="optimizeTables">${ic('zap')}Optimize tables</button><button class="btn btn-primary" data-a="go" data-to="sql">${ic('terminal')}Open SQL Workspace</button></div></div>
    <div class="card mb16" id="archCard"><div class="card-h"><div><h3>Data architecture</h3><div class="sub">Medallion layers · click a layer to filter datasets</div></div><div class="row" style="font-size:12.5px"><span class="live-dot"></span><span class="muted">Data flowing · last commit 3 min ago</span></div></div>
      <div class="arch">
        <div class="arch-col"><div class="arch-node" data-a="lhLayer" data-l="0"><h4>${ic('plug')}Data Sources</h4><p>ERP, POS, CRM, e-commerce, files and marketing APIs.</p><div class="an-stats"><div><b>${D.sourceCatalog.filter(s => s.status !== 'off').length}</b>systems</div><div><b>184M</b>rows/day</div></div></div><span class="arch-flow"></span></div>
        ${D.layers.map(L => `<div class="arch-col"><div class="arch-node ${L.n === 3 ? 'gold' : ''} ${LH.layer === L.n ? 'on' : ''}" data-a="lhLayer" data-l="${L.n}"><h4>${layerBadge(L.n)}</h4><p>${L.desc}</p><div class="an-stats"><div><b>${cnt(L.n)}</b>datasets</div><div><b>${L.size}</b>stored</div></div></div><span class="arch-flow" style="animation-delay:${L.n * .5}s"></span></div>`).join('')}
        <div class="arch-col"><div class="arch-node ai" data-a="go" data-to="ai"><h4>${ic('sparkles')}Analytics / AI</h4><p>Dashboards, SQL, semantic metrics and YADROO Intelligence.</p><div class="an-stats"><div><b>6</b>dashboards</div><div><b>3.4K</b>queries/day</div></div></div></div>
      </div></div>
    <div class="toolbar">${segHTML('lhLayerSeg', [['0', 'All layers'], ['1', 'Bronze'], ['2', 'Silver'], ['3', 'Gold']], String(LH.layer))}
      <div class="input-ic">${ic('search')}<input class="input" placeholder="Search datasets…" value="${esc(LH.q)}" data-in="lhSearch" aria-label="Search datasets"></div>
      <span class="muted ml-auto" style="font-size:12.5px">${D.datasets.length} tables · 700 GB · open Parquet format with ACID transaction log</span></div>
    <div class="ds-grid" id="dsGrid"></div>`;
    renderDsGrid();
  }
};
function renderDsGrid() {
  const g = $('#dsGrid'); if (!g) return;
  const q = LH.q.toLowerCase();
  const list = D.datasets.filter(d => (!LH.layer || d.layer === LH.layer) && (!q || (d.id + d.desc + d.owner).toLowerCase().includes(q)));
  g.innerHTML = list.length ? list.map(d => `<div class="card click ds-card" data-a="go" data-to="lakehouse/${d.id}">
    <div class="row between">${layerBadge(d.layer)}<span class="row gap4">${d.cert ? `<span class="badge b-pos" data-tip="Certified by data owner">${ic('badge')}Certified</span>` : ''}${d.pii ? '<span class="badge b-warn">PII</span>' : ''}</span></div>
    <div><h4>${d.id}</h4><p class="muted" style="font-size:12.5px;margin-top:4px;line-height:1.45">${esc(d.desc)}</p></div>
    <div class="ds-meta"><div><small>Records</small><b>${fmt.compact(d.rows)}</b></div><div><small>Schema</small><b>${d.cols.length} columns</b></div><div><small>Updated</small><b>${fmt.ago(d.upd)}</b></div></div>
    <div class="row between" style="font-size:12.5px"><span class="row"><span class="avatar sm">${d.owner.split(' ').map(x => x[0]).join('')}</span><span class="t2">${esc(d.owner)}</span></span><span class="row"><span class="qbar"><i class="${qClass(d.q)}" style="width:${d.q}%"></i></span><b class="tnum" style="font-weight:500">${d.q.toFixed(1)}%</b></span></div>
  </div>`).join('') : `<div class="card" style="grid-column:1/-1">${emptyState('layers', 'No datasets found', 'Try another layer or search term.')}</div>`;
}
A.lhLayer = el => { LH.layer = +el.dataset.l; $$('.arch-node[data-l]').forEach(n => n.classList.toggle('on', +n.dataset.l === LH.layer && LH.layer > 0)); $$('.seg button[data-a="lhLayerSeg"]').forEach(b => b.classList.toggle('on', +b.dataset.v === LH.layer)); renderDsGrid(); const g = $('#dsGrid'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
A.lhLayerSeg = el => { setSeg(el); LH.layer = +el.dataset.v; $$('.arch-node[data-l]').forEach(n => n.classList.toggle('on', +n.dataset.l === LH.layer && LH.layer > 0)); renderDsGrid(); };
A.lhSearch = el => { LH.q = el.value; renderDsGrid(); };
A.optimizeTables = async el => { el.classList.add('loading'); await wait(1400); el.classList.remove('loading'); toast('Optimization complete', { sub: '1,284 small files compacted · 18% faster scans on Gold tables' }); addAudit('Tables optimized', 'Lakehouse · 10 tables'); };

/* ---------- Sample records ---------- */
function sampleRows(ds, n = 8) {
  const r = seeded(ds.id.length * 131 + 7), pick = a => a[Math.floor(r() * a.length)];
  const names = ['Dilshod', 'Madina', 'Javlon', 'Gulnora', 'Sherzod', 'Feruza', 'Akmal', 'Zarina'];
  const rows = [];
  for (let i = 0; i < n; i++) {
    const b = D.branches[(i * 5 + 3) % 24], p = D.products[(i * 3 + 1) % 10], cp = D.campaigns[i % 7];
    const day = `2026-11-${String(24 - (i % 3)).padStart(2, '0')}`, qty = 1 + Math.floor(r() * 3), price = p.rev / p.units, rev = +(price * qty).toFixed(2);
    const row = {};
    ds.cols.forEach(([c]) => {
      const gold = ds.id === 'gold.branch_performance', daily = ds.id === 'gold.sales_daily';
      const v = {
        transaction_id: 'TX-' + (88412031 + i * 137), order_date: day, date: day, snapshot_date: day, month: '2026-11-01',
        branch_id: b.code, branch_code: b.code.replace('NR-', 'nr_'), branch_name: b.name, region: b.region,
        channel: daily ? ['retail', 'online', 'wholesale', 'marketplace'][i % 4] : pick(['retail', 'retail', 'online', 'wholesale', 'retail', 'marketplace']),
        sku: p.sku, name: p.name, category: p.cat, brand: pick(['Nova Home', 'Vesta', 'Orion', 'Samo', 'Tera']),
        quantity: qty, revenue: gold ? b.rev.toFixed(2) : daily ? (D.channels[i % 4].value / 24 * (0.9 + r() * 0.2) * (D.regions[i % 9].value / 4.82e6)).toFixed(2) : rev.toFixed(2),
        cogs: (rev * (1 - p.margin / 100)).toFixed(2), customer_id: 'C' + (204118 + i * 7919) % 318420,
        full_name: names[i] [0] + '•••• ' + 'R••••', phone: '+998 9• ••• •• ' + String(10 + Math.floor(r() * 89)), city: b.region,
        segment: pick(['Loyal', 'Regular', 'New', 'At risk', 'VIP']), first_order: `20${21 + (i % 5)}-0${1 + (i % 9)}-1${i % 9}`,
        lifetime_value: (80 + r() * 900).toFixed(2), churn_score: r().toFixed(3),
        on_hand: Math.floor(r() * 240), days_of_cover: p.cover.toFixed(1), stock_value: (Math.floor(r() * 240) * price * (1 - p.margin / 100)).toFixed(2), risk_flag: p.cover < 7 ? 'stockout' : p.cover > 30 ? 'overstock' : 'ok',
        list_price: price.toFixed(2), unit_cost: (price * (1 - p.margin / 100)).toFixed(2), active: 'true',
        campaign_id: cp.id.toUpperCase(), campaign: cp.name, platform: cp.platform, spend: cp.spend.toFixed(2), attributed_revenue: cp.rev.toFixed(2), roas: cp.roas.toFixed(2), start_date: '2026-11-0' + (1 + i % 9),
        gross_margin: b.margin.toFixed(1), orders: daily ? Math.round(5352 / 4 * (0.8 + r() * 0.4)) : b.orders, revenue_growth: b.growth.toFixed(1),
        gross_profit: (rev * 0.284 * 120).toFixed(2), customers: Math.round(1780 / 4 * (0.8 + r() * 0.4)),
        _ingest_ts: `2026-11-24 15:${String(10 + i * 2).padStart(2, '0')}:0${i}`, _source_file: `pos/${b.code}/2026/11/24/part-000${12 + i}.json`,
        payload: `{"rcpt":"${88412031 + i}","items":${qty},"total_uzs":${Math.round(rev * 12742)}…}`, doc_type: pick(['RealizationOfGoods', 'ReceiptOfGoods', 'TransferOrder', 'CashReceipt']), doc_number: 'NR' + (402118 + i * 31),
        contact_id: String(51230998 + i * 211), properties: '{"firstname":"••••","city":"' + b.region + '","lifecyclestage":"customer"…}'
      }[c];
      row[c] = v == null ? '—' : v;
    });
    rows.push(row);
  }
  return rows;
}
const piiCols = ds => ds.cols.filter(c => c[3] === 'PII').map(c => c[0]);

/* ---------- Dataset detail ---------- */
function renderDataset(v, id) {
  const d = D.datasets.find(x => x.id === id);
  if (!d) { v.innerHTML = `<div class="card">${emptyState('alertCircle', 'Dataset not found', `“${esc(id)}” does not exist or you don't have access.`, `<button class="btn btn-sm mt8" data-a="go" data-to="lakehouse">${ic('arrowLeft')}Back to Lakehouse</button>`)}</div>`; return; }
  v.innerHTML = `
  <button class="link-btn mb16" data-a="go" data-to="lakehouse" style="margin-bottom:14px">${ic('arrowLeft')}Lakehouse</button>
  <div class="ph"><div><div class="row" style="margin-bottom:10px">${layerBadge(d.layer)}${d.cert ? `<span class="badge b-pos">${ic('badge')}Certified</span>` : ''}${d.pii ? '<span class="badge b-warn">Contains PII</span>' : ''}</div><h1 class="mono" style="font-size:24px;font-family:var(--mono);letter-spacing:-.01em">${d.id}</h1><p>${esc(d.desc)}</p></div>
    <div class="ph-actions"><button class="btn" data-a="dsFollow">${ic('bell')}Follow</button><button class="btn" data-a="openInSQL" data-ds="${d.id}">${ic('terminal')}Query in SQL</button><button class="btn btn-ai" data-a="askAI" data-q="${d.layer === 3 ? 'Which branches have the lowest gross margin?' : 'What was our revenue this month?'}">${ic('sparkles')}Ask YADROO</button></div></div>
  <div class="grid g4 mb16">${[['Records', fmt.num(d.rows)], ['Columns', d.cols.length], ['Size', d.size], ['Last updated', fmt.ago(d.upd)]].map(([l, val]) => `<div class="card" style="padding:14px 16px"><span class="muted" style="font-size:12.5px">${l}</span><div style="font-size:20px;font-weight:500;margin-top:4px" class="tnum">${val}</div></div>`).join('')}</div>
  <div class="tabs" id="dsTabs">${[['schema', 'Schema', d.cols.length], ['sample', 'Sample records'], ['meta', 'Metadata'], ['quality', 'Data quality'], ['lineage', 'Lineage'], ['perm', 'Permissions']].map(([k, l, c]) => `<button class="${LH.tab === k ? 'on' : ''}" data-a="dsTab" data-v="${k}" data-id="${d.id}">${l}${c ? `<span class="cnt">${c}</span>` : ''}</button>`).join('')}</div>
  <div id="dsBody"></div>`;
  renderDsTab(d);
}
A.dsTab = el => { LH.tab = el.dataset.v; $$('#dsTabs button').forEach(b => b.classList.toggle('on', b === el)); renderDsTab(D.datasets.find(x => x.id === el.dataset.id)); };
A.dsFollow = el => { el.innerHTML = ic('check') + 'Following'; toast('You’ll be notified about schema and quality changes', { type: 'info' }); };
function upDown(d) {
  const map = {
    'silver.sales_transactions': [['MySQL · POS', 'bronze.pos_transactions_raw', 'Retail Sales Ingestion'], ['gold.sales_daily', 'gold.branch_performance', 'Retail Performance']],
    'gold.sales_daily': [['silver.sales_transactions', 'silver.product_catalog'], ['Executive Overview', 'Sales Analytics', 'YADROO Intelligence']],
    'gold.branch_performance': [['1C ERP', 'silver.sales_transactions', 'Financial Reporting Pipeline'], ['Retail Performance', 'Financial Overview', 'YADROO Intelligence']],
    'gold.inventory_snapshot': [['SQL Server · WMS', 'silver.product_catalog', 'Inventory Transformation'], ['Inventory Intelligence', 'YADROO Intelligence']],
    'silver.customer_profiles': [['HubSpot CRM', 'bronze.crm_contacts_raw', 'Customer Data Sync'], ['gold.sales_daily', 'Marketing ROI', 'YADROO Intelligence']]
  };
  return map[d.id] || (d.layer === 1 ? [[d.id.includes('pos') ? 'MySQL · POS' : d.id.includes('erp') ? '1C ERP' : 'HubSpot CRM'], ['silver.sales_transactions']] : [['bronze layer'], ['gold layer', 'Dashboards']]);
}
function renderDsTab(d) {
  const b = $('#dsBody'); if (!b) return;
  const t = LH.tab, pii = piiCols(d);
  if (t === 'schema') {
    b.innerHTML = `<div class="card">${table('dsSchema', { rows: d.cols.map((c, i) => ({ id: c[0], n: i + 1, name: c[0], type: c[1], desc: c[2], tag: c[3] || '' })), cols: [
      { k: 'n', label: '#', f: r => `<span class="faint tnum">${r.n}</span>`, w: '40px' }, { k: 'name', label: 'Column', f: r => `<span class="mono strong">${r.name}</span>` }, { k: 'type', label: 'Type', f: r => `<span class="tag mono">${r.type}</span>` },
      { k: 'nullable', label: 'Nullable', sort: false, f: r => r.n === 1 ? '<span class="muted">No · key</span>' : '<span class="muted">Yes</span>' }, { k: 'desc', label: 'Description', f: r => `<span class="t2">${esc(r.desc)}</span>` },
      { k: 'tag', label: 'Tags', f: r => r.tag ? `<span class="badge b-warn">${ic('lock')}PII · masked</span>` : '' }] })}</div>`;
  } else if (t === 'sample') {
    const rows = sampleRows(d), cols = d.cols.map(c => c[0]);
    b.innerHTML = `<div class="card"><div class="card-h"><div><h3>Sample records</h3><div class="sub">8 of ${fmt.num(d.rows)} rows · read at version 1,842${pii.length ? ' · PII columns masked by policy' : ''}</div></div><div class="row"><button class="btn btn-sm" data-a="dsSampleCsv" data-id="${d.id}">${ic('download')}Export CSV</button><button class="btn btn-sm" data-a="openInSQL" data-ds="${d.id}">${ic('terminal')}Open in SQL</button></div></div>
      <div class="tbl-wrap"><table class="tbl compact"><thead><tr>${cols.map(c => `<th class="mono" style="font-size:11.5px">${c}${pii.includes(c) ? ' ' + ic('lock') : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td class="mono" style="font-size:12px">${esc(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  } else if (t === 'meta') {
    b.innerHTML = `<div class="grid g2"><div class="card"><div class="card-h"><h3>Technical metadata</h3></div><div class="card-b"><dl class="kv">
      <dt>Full name</dt><dd class="mono">nova_prod.${d.id}</dd><dt>Format</dt><dd>Parquet · ACID transaction log</dd><dt>Partitioned by</dt><dd class="mono">${d.layer === 1 ? '_ingest_date' : d.id.includes('branch') ? 'month' : 'order_date'}</dd><dt>Clustered by</dt><dd class="mono">branch_id, sku</dd><dt>Table version</dt><dd>1,842 · time travel 30 days</dd><dt>Storage</dt><dd>${d.size} · s3://nova-lakehouse/${d.id.replace('.', '/')}</dd><dt>Created</dt><dd>Mar 14, 2025 by ${esc(d.owner)}</dd></dl></div></div>
      <div class="card"><div class="card-h"><h3>Business context</h3></div><div class="card-b"><dl class="kv"><dt>Owner</dt><dd>${esc(d.owner)}</dd><dt>Domain</dt><dd>${d.cat}</dd><dt>Certification</dt><dd>${d.cert ? `<span class="badge b-pos">${ic('badge')}Certified · Oct 2, 2026</span>` : '<span class="badge b-out">Not certified</span>'}</dd><dt>Usage (30d)</dt><dd>${fmt.num(d.usage)} queries · ${Math.round(d.usage / 40)} users</dd><dt>SLA</dt><dd>Fresh within ${d.layer === 3 ? '30 min' : '15 min'} · 99.5%</dd><dt>Tags</dt><dd><span class="row wrap gap4"><span class="tag">${d.cat.toLowerCase()}</span><span class="tag">${['', 'raw', 'conformed', 'business-ready'][d.layer]}</span>${d.pii ? '<span class="tag">pii</span>' : ''}</span></dd></dl></div></div></div>`;
  } else if (t === 'quality') {
    const rules = D.rules.filter(r => r.ds === d.id);
    b.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><div class="card"><div class="card-b" style="padding-top:20px"><div class="row gap16">${scoreRing(d.q)}<div><b style="font-weight:500;font-size:15px">Quality score</b><p class="muted" style="font-size:12.5px;margin-top:4px">${rules.length || 3} rules · evaluated on every pipeline run</p></div></div><div class="chart mt16" id="dsQChart"></div></div></div>
      <div class="card"><div class="card-h"><h3>Validation rules</h3><button class="btn btn-sm" data-a="go" data-to="quality">${ic('plus')}Add rule</button></div>${rules.length ? table('dsRules', { rows: rules, cols: [{ k: 'name', label: 'Rule', f: r => `<b style="font-weight:500">${esc(r.name)}</b><div class="muted mono" style="font-size:11.5px">${esc(r.col)} ${esc(r.cond)}</div>` }, { k: 'sev', label: 'Severity' }, { k: 'pass', label: 'Pass rate', r: 1, f: r => `<span class="${r.fail ? 'neg' : ''} tnum">${r.pass}%</span>` }, { k: 'failed', label: 'Failed rows', r: 1, f: r => fmt.num(r.failed) }] }) : `<div class="card-b"><div class="note">${ic('info')}<span>Inherits 3 platform rules: not-null keys, freshness and row-count anomaly detection. All passing.</span></div></div>`}</div></div>`;
    chart('#dsQChart', 'line', { labels: D.days, series: [{ name: 'Quality score', data: D.dqTrend.map(x => +(x - 96.8 + d.q).toFixed(2)), color: 'var(--c1)', area: true }], height: 150, yFmt: v => v.toFixed(0) + '%', tipFmt: v => v.toFixed(1) + '%' });
  } else if (t === 'lineage') {
    const [up, down] = upDown(d);
    b.innerHTML = `<div class="card"><div class="card-h"><div><h3>Lineage</h3><div class="sub">Upstream sources and downstream consumers of this dataset</div></div><button class="btn btn-sm" data-a="go" data-to="governance/lineage">${ic('network')}Open full lineage</button></div><div class="card-b">
      <div class="grid g3" style="align-items:center"><div class="col">${up.map(u => `<span class="ml-node">${esc(u)}</span>`).join('')}</div><div style="text-align:center"><span class="ml-node cur" style="font-size:13px;padding:12px 16px">${d.id}</span></div><div class="col">${down.map(u => `<span class="ml-node">${esc(u)}</span>`).join('')}</div></div>
      <div class="note mt20">${ic('info')}<span data-noi18n>${L(`Column-level lineage is tracked automatically from pipeline SQL. A schema change here would affect <b>${down.length}</b> downstream assets — owners are notified before changes are applied.`, `Ustun darajasidagi kelib chiqish pipeline SQL’idan avtomatik kuzatiladi. Bu yerdagi sxema oʻzgarishi keyingi <b>${down.length}</b> ta aktivga taʼsir qiladi — oʻzgarish qoʻllanishidan oldin egalari xabardor qilinadi.`)}</span></div></div></div>`;
  } else {
    const rows = [['Data Platform', 'Group', 'Owner', 'All columns'], ['Analytics', 'Group', 'Read', pii.length ? 'PII masked' : 'All columns'], ['Finance Team', 'Group', d.cat === 'Finance' || d.layer === 3 ? 'Read' : 'No access', pii.length ? 'PII masked' : 'All columns'], ['Regional Managers', 'Group', d.layer === 3 ? 'Read (own region)' : 'No access', 'Row filter: region'], ['Executives', 'Role', d.layer === 3 ? 'Read' : 'No access', '—'], ['YADROO Intelligence', 'Service', d.cert ? 'Read (certified)' : 'Blocked — not certified', pii.length ? 'PII excluded' : '—']];
    b.innerHTML = `<div class="card"><div class="card-h"><div><h3>Access</h3><div class="sub">Effective permissions after policies are applied</div></div><button class="btn btn-sm" data-a="requestAccess">${ic('key')}Request access change</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Principal</th><th>Type</th><th>Access</th><th>Columns</th></tr></thead><tbody>${rows.map(r => `<tr><td class="strong">${r[0]}</td><td class="muted">${r[1]}</td><td>${r[2].startsWith('No') || r[2].startsWith('Blocked') ? `<span class="badge b-out">${r[2]}</span>` : r[2] === 'Owner' ? `<span class="badge b-blue">${r[2]}</span>` : `<span class="badge b-pos">${r[2]}</span>`}</td><td class="t2">${r[3]}</td></tr>`).join('')}</tbody></table></div></div>`;
  }
}
function scoreRing(v, size = 76) {
  const r = 32, c = 2 * Math.PI * r, col = v >= 97 ? 'var(--pos)' : v >= 92 ? 'var(--orange)' : 'var(--neg)';
  return `<div class="score-ring"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" style="stroke:var(--surface-3)" stroke-width="7"/><circle cx="38" cy="38" r="${r}" fill="none" style="stroke:${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(v / 100 * c).toFixed(1)} ${c.toFixed(1)}"/></svg><b>${v.toFixed(1)}</b></div>`;
}
A.dsSampleCsv = el => { const d = D.datasets.find(x => x.id === el.dataset.id); const cols = d.cols.map(c => c[0]); downloadFile(d.name + '_sample.csv', toCSV(cols, sampleRows(d))); toast('Sample exported', { sub: d.name + '_sample.csv · 8 rows' }); };
A.requestAccess = () => {
  modal({ title: 'Request access change', size: 'sm', body: `<div class="col gap12">${fieldHTML('Access level', selectHTML('lvl', ['Read', 'Read + export', 'Write'], 'Read'))}${fieldHTML('Justification', '<textarea class="textarea" name="why" placeholder="Why do you need this access?"></textarea>', { msg: 'Please add a short justification.' })}${fieldHTML('Duration', selectHTML('dur', ['7 days', '30 days', '90 days', 'Permanent'], '30 days'))}</div>`, foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="submitAccess">Submit request</button></div>` });
};
A.submitAccess = () => { if (!validate($('.modal'), [['why', v => v.length > 4]])) return; closeModal(); toast('Access request submitted', { sub: 'Routed to the dataset owner for approval' }); addAudit('Access requested', 'Dataset access'); };

export { LH, layerBadge, qClass, renderDsGrid, sampleRows, piiCols, renderDataset, upDown, renderDsTab, scoreRing };
