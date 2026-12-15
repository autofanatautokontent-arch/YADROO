import { $, esc, fmt, uid, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { fieldHTML, refreshTable, selectHTML, table } from '../../core/table.js';
import { L } from '../../i18n/i18n.js';
import { chart, hbars } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go, renderSidebar } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';

/* ==========================================================================
   MODULE: Data Quality
   ========================================================================== */
const DQ = { running: false, lastRun: '18 min ago' };
const SEV_B = s => `<span class="badge ${s === 'Critical' ? 'b-neg' : s === 'High' ? 'b-warn' : s === 'Medium' ? 'b-blue' : 'b-out'}">${s}</span>`;
PAGES.quality = {
  title: 'Data Quality',
  render(v) {
    const failing = D.rules.filter(r => r.on && (r.fail || r.pass < 99)).length;
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('badge')}Trust</div><h1>Data Quality</h1><p>Continuous validation so every number in YADROO can be trusted.</p></div>
      <div class="ph-actions"><span class="muted" style="font-size:12.5px">Last full validation ${DQ.lastRun}</span><button class="btn btn-primary" data-a="runValidation" id="runValBtn">${ic('play')}Run validation</button></div></div>
    <div class="kpis k5">
      ${[['Overall quality score', '96.8%', '+0.9 pt vs last month', 'badge', 'pos'], ['Valid records', '182.4M', '99.1% of 184.0M', 'checkCircle', 'pos'], ['Duplicate records', '18,240', '−32% vs last week', 'copy', 'pos'], ['Missing values', '41,902', '0.02% of cells', 'alertCircle', ''], ['Failed validations', String(failing), `of ${D.rules.filter(r => r.on).length} active rules`, 'xCircle', failing ? 'neg' : 'pos']].map(([l, val, sub, i, tone]) => `<div class="card kpi" style="cursor:default"><div class="kpi-top"><span class="kpi-label">${l}</span><span class="kpi-ic">${ic(i)}</span></div><div class="kpi-val ${tone === 'neg' ? 'neg' : ''}">${val}</div><div class="kpi-meta"><span class="${tone === 'pos' ? 'pos' : ''}">${sub}</span></div></div>`).join('')}
    </div>
    <div class="ov-grid"><div class="card"><div class="card-h"><div><h3>Quality trend</h3><div class="sub">Weighted pass rate across certified datasets · last 30 days</div></div></div><div class="card-b"><div class="chart" id="dqTrend"></div></div></div>
      <div class="card"><div class="card-h"><div><h3>Dataset quality ranking</h3><div class="sub">Lowest scores need attention first</div></div></div><div class="card-b">${hbars(D.datasets.slice().sort((a, b) => a.q - b.q).map(d => ({ label: d.name, value: d.q, color: d.q >= 97 ? 'var(--c1)' : 'var(--c2)', key: d.id })), { act: 'dqDsOpen', fmt: v => v.toFixed(1) + '%', name: 'Quality score' })}</div></div></div>
    <div class="card mt16" id="ruleBuilder"><div class="card-h"><div><h3>${ic('plus')} Rule builder</h3><div class="sub">Define a check on any column — it runs on every pipeline execution</div></div></div><div class="card-b">
      <div class="rule-builder">
        ${fieldHTML('Dataset', selectHTML('rbDs', D.datasets.filter(d => d.layer > 1).map(d => [d.id, d.id]), 'silver.sales_transactions', 'data-ch="rbDs"'))}
        ${fieldHTML('Column', `<select class="select" name="rbCol" data-ch="rbPreview">${rbCols('silver.sales_transactions')}</select>`)}
        ${fieldHTML('Condition', selectHTML('rbCond', ['is not null', '> 0', '>= 0', 'is unique', 'exists in silver.product_catalog.sku', 'matches regex', 'is valid date ≤ today', 'freshness < 60 min'], 'is not null', 'data-ch="rbCond"'))}
        ${fieldHTML('Severity', selectHTML('rbSev', ['Critical', 'High', 'Medium', 'Low'], 'High'))}
        <button class="btn btn-primary" data-a="saveRule" style="height:38px">${ic('save')}Save rule</button>
      </div>
      <div class="row mt12 wrap" style="gap:12px"><div class="field hide" id="rbValWrap" style="flex:1;min-width:220px"><input class="input" name="rbVal" placeholder="Regex, e.g. ^\\+998\\d{9}$" value="^\\+998\\d{9}$"></div><span class="muted" style="font-size:12.5px" id="rbPrev"></span></div>
    </div></div>
    <div class="card mt16"><div class="card-h"><div><h3>Validation rules</h3><div class="sub">${D.rules.length} rules · toggle to enable or disable</div></div><div class="row" id="valProg"></div></div><div id="rulesTbl"></div></div>
    <div class="card mt16"><div class="card-h"><div><h3>Recent incidents</h3><div class="sub">Opened automatically when a rule fails or data is late</div></div></div><div id="incList"></div></div>`;
    chart('#dqTrend', 'line', { labels: D.days, series: [{ name: 'Quality score', data: D.dqTrend, color: 'var(--c1)', area: true }, { name: 'Target (96%)', data: D.days.map(() => 96), color: 'var(--cref)', dash: true }], height: 240, yFmt: v => v.toFixed(1) + '%', tipFmt: v => v.toFixed(2) + '%', yMin: 93.5 });
    renderRules(); renderIncidents(); A.rbPreview();
  }
};
function rbCols(ds) { return D.datasets.find(d => d.id === ds).cols.map(c => `<option value="${c[0]}">${c[0]}  (${c[1].split('(')[0]})</option>`).join(''); }
A.rbDs = el => { $('[name=rbCol]').innerHTML = rbCols(el.value); A.rbPreview(); };
A.rbCond = el => { $('#rbValWrap').classList.toggle('hide', el.value !== 'matches regex'); A.rbPreview(); };
A.rbPreview = () => { const p = $('#rbPrev'); if (!p) return; p.setAttribute('data-noi18n', ''); p.innerHTML = L(`Preview: <span class="mono t2">${esc($('[name=rbCol]').value)} ${esc($('[name=rbCond]').value)}</span> on <span class="mono t2">${esc($('[name=rbDs]').value)}</span> · estimated scan 2.1s`, `Koʻrinish: <span class="mono t2">${esc($('[name=rbDs]').value)}</span> jadvalida <span class="mono t2">${esc($('[name=rbCol]').value)} ${esc($('[name=rbCond]').value)}</span> · taxminiy skanerlash 2.1 s`); };
function renderRules() {
  const el = $('#rulesTbl'); if (!el) return;
  el.innerHTML = table('rules', { keep: true, rows: D.rules, pageSize: 0, cols: [
    { k: 'name', label: 'Rule', f: r => `<b style="font-weight:500">${esc(r.name)}</b><div class="muted mono" style="font-size:11.5px">${esc(r.col)} ${esc(r.cond)}</div>` },
    { k: 'ds', label: 'Dataset', f: r => `<span class="mono" style="font-size:12px">${r.ds}</span>` },
    { k: 'sev', label: 'Severity', f: r => SEV_B(r.sev), sv: r => ['Low', 'Medium', 'High', 'Critical'].indexOf(r.sev) },
    { k: 'pass', label: 'Pass rate', r: 1, f: r => r.running ? '<span class="spinner"></span>' : r.pass == null ? '<span class="muted">Not run</span>' : `<span class="${r.fail || r.pass < 97 ? 'neg' : r.pass < 99.5 ? '' : 'pos'} tnum" style="font-weight:500">${r.fail ? 'Failed' : r.pass + '%'}</span>` },
    { k: 'failed', label: 'Failed rows', r: 1, f: r => r.failed == null ? '—' : fmt.num(r.failed) },
    { k: 'lastRun', label: 'Last run', f: r => `<span class="muted">${r.lastRun || DQ.lastRun}</span>` },
    { k: 'on', label: 'Active', sort: false, f: r => `<span class="switch"><input type="checkbox" ${r.on ? 'checked' : ''} data-ch="toggleRule" data-id="${r.id}" aria-label="Toggle rule"><i></i></span>` },
    { k: 'x', label: '', sort: false, f: r => `<button class="btn btn-ghost btn-sm btn-icon" data-a="runOneRule" data-id="${r.id}" aria-label="Run rule" data-tip="Run this rule">${ic('play')}</button>` }
  ] });
}
function renderIncidents() {
  const el = $('#incList'); if (!el) return;
  const tone = { high: 'b-neg', med: 'b-warn', low: 'b-blue' };
  el.innerHTML = D.incidents.map(i => `<div class="inc-row"><span class="badge ${tone[i.sev]}" style="width:28px;height:28px;padding:0;justify-content:center;border-radius:8px">${ic(i.sev === 'high' ? 'alert' : i.sev === 'med' ? 'alertCircle' : 'info')}</span><div style="flex:1;min-width:0"><b>${esc(i.title)}</b><small><span class="mono">${esc(i.ds)}</span> · opened ${fmt.ago(i.age)}</small><div class="muted" style="font-size:12.5px;margin-top:4px">${esc(i.detail)}</div></div>
    <span class="badge ${i.status === 'Resolved' ? 'b-pos' : i.status === 'Open' ? 'b-neg' : 'b-warn'}">${i.status}</span>${i.status !== 'Resolved' ? `<button class="btn btn-sm" data-a="incAction" data-id="${i.id}">${i.status === 'Open' ? 'Acknowledge' : 'Resolve'}</button>` : ''}</div>`).join('');
}
A.dqDsOpen = el => go('lakehouse/' + el.dataset.v);
A.toggleRule = el => { const r = D.rules.find(x => x.id === el.dataset.id); r.on = el.checked; toast(`Rule ${r.on ? 'enabled' : 'disabled'}`, { type: 'info', sub: r.name, timeout: 2000 }); addAudit('Quality rule ' + (r.on ? 'enabled' : 'disabled'), r.name); };
A.incAction = el => {
  const i = D.incidents.find(x => x.id === el.dataset.id);
  if (i.status === 'Open') { i.status = 'Investigating'; toast('Incident acknowledged', { type: 'info', sub: i.title }); }
  else { i.status = 'Resolved'; toast('Incident resolved', { sub: i.title }); }
  renderIncidents(); renderSidebar(); addAudit('Incident ' + i.status.toLowerCase(), i.title);
};
A.saveRule = () => {
  const ds = $('[name=rbDs]').value, col = $('[name=rbCol]').value, cond = $('[name=rbCond]').value, sev = $('[name=rbSev]').value;
  const val = cond === 'matches regex' ? $('[name=rbVal]').value.trim() : '';
  if (cond === 'matches regex' && !val) { $('#rbValWrap').classList.add('err'); toast('Enter a regular expression', { type: 'error' }); return; }
  if (D.rules.some(r => r.ds === ds && r.col === col && r.cond === cond)) { toast('An identical rule already exists', { type: 'error', sub: `${col} ${cond}` }); return; }
  const nice = { 'is not null': `${col} must not be empty`, '> 0': `${col} must be greater than zero`, '>= 0': `${col} must not be negative`, 'is unique': `${col} must be unique`, 'is valid date ≤ today': `${col} must be a valid date`, 'freshness < 60 min': `${col} fresher than 60 min`, 'matches regex': `${col} matches pattern` }[cond] || `${col} ${cond}`;
  const r = { id: uid('r'), name: nice.charAt(0).toUpperCase() + nice.slice(1), ds, col, cond: cond + (val ? ' ' + val : ''), sev, pass: null, failed: null, on: true, lastRun: 'Never', isNew: true };
  D.rules.unshift(r); refreshTable('rules', D.rules);
  toast('Rule saved', { sub: `${r.name} · ${ds}`, action: () => A.runOneRule({ dataset: { id: r.id } }), actionLabel: 'Run it now' });
  addAudit('Quality rule created', r.name);
};
async function runRule(r) {
  r.running = true; refreshTable('rules');
  await wait(450 + Math.random() * 500);
  r.running = false; r.lastRun = 'just now';
  if (r.isNew) { const ds = D.datasets.find(d => d.id === r.ds); const fr = r.cond.startsWith('is not null') ? Math.round(ds.rows * 0.0004) : r.cond.startsWith('>') ? Math.round(ds.rows * 0.00002) : Math.round(ds.rows * 0.0011); r.failed = fr; r.pass = +(100 - fr / ds.rows * 100).toFixed(2); r.isNew = false; }
  else if (r.id === 'r8' && D.pipelines.find(p => p.id === 'p3').status !== 'completed') { r.fail = true; r.pass = 0; r.failed = 1; }
  else if (!r.fail) { r.failed = Math.max(0, Math.round(r.failed * (0.82 + Math.random() * 0.2))); }
  refreshTable('rules');
  return r;
}
A.runOneRule = async el => { const r = D.rules.find(x => x.id === el.dataset.id); if (!r) return; await runRule(r); toast(r.fail ? 'Rule failed' : 'Rule passed', { type: r.fail ? 'error' : 'success', sub: `${r.name} · ${r.fail ? 'inventory snapshot is stale' : r.pass + '% pass rate'}` }); };
A.runValidation = async el => {
  if (DQ.running) return; DQ.running = true;
  const btn = el.id === 'runValBtn' ? el : $('#runValBtn'); if (btn) btn.classList.add('loading');
  const active = D.rules.filter(r => r.on); let done = 0;
  for (const r of active) { const p = $('#valProg'); if (p) p.innerHTML = `<span class="spinner"></span><span class="muted" style="font-size:12.5px">Validating ${++done} of ${active.length} rules…</span>`; await runRule(r); }
  DQ.running = false; DQ.lastRun = 'just now'; if ($('#runValBtn')) $('#runValBtn').classList.remove('loading');
  const failed = active.filter(r => r.fail || r.pass < 97);
  const p = $('#valProg'); if (p) p.innerHTML = `<span class="badge ${failed.length ? 'b-warn' : 'b-pos'}">${failed.length ? ic('alert') + failed.length + ' need attention' : ic('check') + 'All rules passed'}</span>`;
  if (failed.some(r => r.fail) && !D.incidents.some(i => i.id === 'i1' && i.status !== 'Resolved')) { D.incidents.unshift({ id: uid('i'), sev: 'high', title: 'Freshness check failed', ds: 'gold.inventory_snapshot', age: 0.5, status: 'Open', detail: 'Snapshot is older than 60 minutes.' }); renderIncidents(); }
  toast('Validation complete', { type: failed.length ? 'warn' : 'success', sub: `${active.length} rules run · ${active.length - failed.length} passed · ${failed.length} need attention` });
  addAudit('Validation run', `${active.length} rules`);
};

export { DQ, SEV_B, rbCols, renderRules, renderIncidents, runRule };
