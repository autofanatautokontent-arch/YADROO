import { $, $$, esc, fmt } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, drawer, modal } from '../../core/overlays.js';
import { emptyState, fieldHTML, selectHTML, validate } from '../../core/table.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES } from '../../layout/shell.js';
import { layerBadge, qClass, upDown } from './lakehouse.js';

/* ==========================================================================
   MODULE: Data Catalog
   ========================================================================== */
const CAT = { q: '', cat: 'All', cert: false };
const RELATED = {
  dash: { Sales: ['Executive Overview', 'Sales Analytics'], Finance: ['Financial Overview', 'Retail Performance'], Inventory: ['Inventory Intelligence'], Marketing: ['Marketing ROI'], Customers: ['Executive Overview', 'Marketing ROI'] },
  pipe: { Sales: ['Retail Sales Ingestion', 'E-commerce Orders Stream'], Finance: ['Financial Reporting Pipeline'], Inventory: ['Inventory Transformation'], Marketing: ['Marketing Attribution'], Customers: ['Customer Data Sync'] }
};
PAGES.catalog = {
  title: 'Data Catalog',
  crumb: p => p[0] === 'metrics' ? 'Business metrics' : '',
  render(v, params) {
    const tab = params[0] === 'metrics' ? 'metrics' : 'datasets';
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('book')}Trust</div><h1>Data Catalog</h1><p>Discover, understand and trust every dataset and metric in your organization.</p></div>
      <div class="ph-actions"><button class="btn" data-a="requestDataset">${ic('plus')}Request a dataset</button></div></div>
    <div class="tabs"><button class="${tab === 'datasets' ? 'on' : ''}" data-a="go" data-to="catalog">${ic('table')}Datasets<span class="cnt">${D.datasets.length}</span></button><button class="${tab === 'metrics' ? 'on' : ''}" data-a="go" data-to="catalog/metrics">${ic('hash')}Business metrics<span class="cnt">${D.metrics.length}</span></button></div>
    <div id="catBody"></div>`;
    tab === 'metrics' ? renderMetrics() : renderCatalog();
  }
};
function renderCatalog() {
  const cats = ['All', 'Sales', 'Customers', 'Inventory', 'Marketing', 'Finance'];
  $('#catBody').innerHTML = `<div class="cat-layout"><div><div class="cat-nav">${cats.map(c => `<button class="${CAT.cat === c ? 'on' : ''}" data-a="catCat" data-v="${c}">${c === 'All' ? 'All domains' : c}<small>${c === 'All' ? D.datasets.length : D.datasets.filter(d => d.cat === c).length}</small></button>`).join('')}</div>
    <label class="row mt16" style="font-size:13px;gap:8px;padding:0 10px;cursor:pointer"><input type="checkbox" class="chk" data-ch="catCert" ${CAT.cert ? 'checked' : ''}>Certified only</label></div>
    <div><div class="toolbar"><div class="input-ic" style="flex:1;width:auto">${ic('search')}<input class="input" placeholder="Search by name, description, column or owner…" value="${esc(CAT.q)}" data-in="catSearch" aria-label="Search catalog"></div></div><div class="card" id="catList"></div></div></div>`;
  renderCatList();
}
function renderCatList() {
  const el = $('#catList'); if (!el) return; const q = CAT.q.toLowerCase();
  const list = D.datasets.filter(d => (CAT.cat === 'All' || d.cat === CAT.cat) && (!CAT.cert || d.cert) && (!q || (d.id + d.desc + d.owner + d.cols.map(c => c[0]).join(' ')).toLowerCase().includes(q)));
  el.innerHTML = list.length ? list.map(d => `<div class="cat-row" data-a="catDetail" data-id="${d.id}"><div style="min-width:0"><h4>${d.id}${d.cert ? `<span class="badge b-pos">${ic('badge')}Certified</span>` : ''}</h4><p>${esc(d.desc)}</p><div class="tags">${layerBadge(d.layer)}<span class="tag">${d.cat}</span>${d.pii ? '<span class="tag" style="color:var(--orange-text)">pii</span>' : ''}<span class="tag">${d.cols.length} columns</span></div></div>
    <div class="cat-stat"><b>${fmt.num(d.usage)}</b>queries · 30d</div><div class="cat-stat hm"><b class="row gap4"><span class="qbar" style="width:50px"><i class="${qClass(d.q)}" style="width:${d.q}%"></i></span>${d.q.toFixed(1)}%</b>quality</div><div class="cat-stat hm"><b>${esc(d.owner.split(' ')[0])}</b>${fmt.ago(d.upd)}</div></div>`).join('')
    : emptyState('search', 'No datasets match', 'Try a broader search, another domain, or request a new dataset.', `<button class="btn btn-sm mt8" data-a="requestDataset">${ic('plus')}Request a dataset</button>`);
}
A.catSearch = el => { CAT.q = el.value; renderCatList(); };
A.catCat = el => { CAT.cat = el.dataset.v; $$('.cat-nav button').forEach(b => b.classList.toggle('on', b === el)); renderCatList(); };
A.catCert = el => { CAT.cert = el.checked; renderCatList(); };
A.catDetail = el => {
  const d = D.datasets.find(x => x.id === el.dataset.id), [up, down] = upDown(d);
  drawer({ title: `<span class="mono" style="font-size:16px">${d.id}</span>`, wide: true, head: `<div class="row" style="margin-bottom:8px">${layerBadge(d.layer)}${d.cert ? `<span class="badge b-pos">${ic('badge')}Certified</span>` : ''}<span class="badge b-out">${d.cat}</span></div>`,
    body: `<div class="sec-title" style="margin-bottom:6px">Business meaning</div><p style="font-size:14px;line-height:1.6">${esc(d.desc)} Used by ${Math.round(d.usage / 40)} people across ${RELATED.dash[d.cat] ? RELATED.dash[d.cat].length : 1} dashboards.</p>
    <dl class="kv mt16"><dt>Table name</dt><dd class="mono">nova_prod.${d.id}</dd><dt>Owner</dt><dd>${esc(d.owner)}</dd><dt>Last updated</dt><dd>${fmt.ago(d.upd)}</dd><dt>Records</dt><dd>${fmt.num(d.rows)}</dd><dt>Quality</dt><dd><span class="row gap4"><span class="qbar"><i class="${qClass(d.q)}" style="width:${d.q}%"></i></span>${d.q.toFixed(1)}%</span></dd></dl>
    <div class="sec-title mt24" style="margin-bottom:8px">Columns</div><div class="card" style="box-shadow:none"><table class="tbl compact"><thead><tr><th>Column</th><th>Type</th><th>Description</th></tr></thead><tbody>${d.cols.map(c => `<tr><td class="mono strong">${c[0]}${c[3] ? ' <span class="badge b-warn" style="height:18px">PII</span>' : ''}</td><td><span class="tag mono">${c[1]}</span></td><td class="t2" style="white-space:normal">${esc(c[2])}</td></tr>`).join('')}</tbody></table></div>
    <div class="sec-title mt24" style="margin-bottom:8px">Lineage</div><div class="mini-lineage">${up.map(u => `<span class="ml-node">${esc(u)}</span>`).join('')}<span class="ml-arrow">→</span><span class="ml-node cur">${d.name}</span><span class="ml-arrow">→</span>${down.map(u => `<span class="ml-node">${esc(u)}</span>`).join('')}</div>
    <div class="grid g2 mt24"><div><div class="sec-title" style="margin-bottom:8px">Related dashboards</div>${(RELATED.dash[d.cat] || []).map(n => { const db = D.dashboards.find(x => x.title === n); return `<button class="mi" data-a="go" data-to="dashboards/${db.id}">${ic('chart')}${n}</button>`; }).join('')}</div>
    <div><div class="sec-title" style="margin-bottom:8px">Related pipelines</div>${(RELATED.pipe[d.cat] || []).map(n => `<button class="mi" data-a="go" data-to="pipelines">${ic('workflow')}${n}</button>`).join('')}</div></div>
    <div class="sec-title mt24" style="margin-bottom:8px">Permissions</div><div class="note">${ic('lock')}<span>${d.pii ? 'PII columns are masked for all roles except Admin. ' : ''}${d.layer === 3 ? 'Readable by Analytics, Finance, Executives and Regional Managers (own region only).' : 'Readable by Data Platform and Analytics groups.'}</span></div>`,
    foot: `<button class="btn" data-a="openInSQL" data-ds="${d.id}">${ic('terminal')}Query</button><button class="btn btn-primary" data-a="go" data-to="lakehouse/${d.id}">${ic('layers')}Open in Lakehouse</button>` });
};
A.requestDataset = () => {
  modal({ title: 'Request a dataset', sub: 'The Data Platform team triages requests within one business day.', body: `<div class="col gap12">${fieldHTML('What data do you need?', '<input class="input" name="what" placeholder="e.g. Daily footfall per branch">', { msg: 'Describe the data you need.' })}${fieldHTML('Business purpose', '<textarea class="textarea" name="purpose" placeholder="Which decision will this support?"></textarea>')}${fieldHTML('Priority', selectHTML('prio', ['Normal', 'High — needed this week', 'Critical — blocking a decision'], 'Normal'))}</div>`, foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="submitDsReq">Submit request</button></div>` });
};
A.submitDsReq = () => { if (!validate($('.modal'), [['what', v => v.length > 3]])) return; closeModal(); toast('Request submitted', { sub: 'Ticket DATA-1187 · assigned to Data Platform' }); };
function renderMetrics() {
  $('#catBody').innerHTML = `<div class="note mb16" style="margin-bottom:16px">${ic('hash')}<span><b style="font-weight:500;color:var(--text)">Semantic layer.</b> Certified metrics are defined once and reused everywhere — in dashboards, SQL and YADROO Intelligence — so every team gets the same number.</span></div>
  <div class="grid g3">${D.metrics.map(m => `<div class="card metric-card"><div class="row between"><h4>${ic('hash')}${m.name}</h4><span class="badge b-pos">${ic('badge')}Certified</span></div><div class="mv">${m.val}<span class="muted" style="font-size:12.5px;font-weight:400;margin-left:8px">Nov 2026</span></div><p>${esc(m.def)}</p><div class="formula">${esc(m.formula)}</div>
    <div class="mc-foot"><span>Source <span class="mono" style="color:var(--text-2)">${m.ds}</span></span><span>Owner ${esc(m.owner.split(' ')[0])}</span></div>
    <div class="row"><button class="btn btn-sm" data-a="go" data-to="lakehouse/${m.ds}">${ic('table')}Dataset</button><button class="btn btn-ghost btn-sm" data-a="askAI" data-q="${m.id === 'gm' ? 'Which branches have the lowest gross margin?' : m.id === 'roi' ? 'Which marketing campaigns have the best ROI?' : m.id === 'turnover' ? 'What is our inventory risk?' : 'What was our revenue this month?'}">${ic('sparkles')}Ask about it</button></div></div>`).join('')}</div>`;
}

export { CAT, RELATED, renderCatalog, renderCatList, renderMetrics };
