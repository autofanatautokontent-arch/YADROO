import { G } from '../../core/registry.js';
import { $, $$, esc, fmt, sum, uid, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal, pop, setModal } from '../../core/overlays.js';
import { emptyState, fieldHTML, selectHTML, validate } from '../../core/table.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go, isExec, notify, renderSidebar } from '../../layout/shell.js';

/* ==========================================================================
   MODULE: Data Sources
   ========================================================================== */
const SRC = { filter: 'all', q: '', cat: 'all' };
const CONN = { step: 1, src: null, form: {} };
const STATUS_B = {
  connected: `<span class="badge b-pos"><i class="bd"></i>Connected</span>`,
  attention: `<span class="badge b-warn">${ic('alert')}Needs attention</span>`,
  off: `<span class="badge b-out">Not connected</span>`,
  syncing: `<span class="badge b-blue b-run"><i class="bd"></i>Syncing</span>`
};
function addAudit(action, res, result = 'ok', user) { D.audit.unshift({ id: uid('a'), ts: new Date(), user: user || S.user.name, action, res, ip: '10.24.8.17', result }); }

PAGES.sources = {
  title: 'Data Sources',
  render(v) {
    const c = D.sourceCatalog, n = s => c.filter(x => x.status === s).length;
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('plug')}Data</div>${isExec() ? '<h1>Connections</h1><p>Connect your business systems — 1C, POS, CRM, Excel. YADROO keeps everything in sync automatically.</p>' : '<h1>Data Sources</h1><p>Connect your business data. YADROO syncs every system into one governed lakehouse.</p>'}</div>
      <div class="ph-actions"><button class="btn" data-a="syncAll">${ic('refresh')}Sync all</button><button class="btn btn-primary" data-a="openConnect" id="connectBtn">${ic('plus')}Connect source</button></div></div>
    <div class="grid ${isExec() ? 'g3' : 'g4'} mb16" id="srcStats">${srcStats()}</div>
    <div class="toolbar">
      <div class="input-ic">${ic('search')}<input class="input" placeholder="Search sources…" value="${esc(SRC.q)}" data-in="srcSearch" aria-label="Search sources"></div>
      <div class="chips" id="srcChips">${srcChips()}</div>
      <select class="select sm ml-auto tech-only" style="width:auto" data-ch="srcCat" aria-label="Category">${['all', 'Database', 'ERP', 'CRM', 'E-commerce', 'File', 'API', 'Warehouse', 'Storage'].map(x => `<option value="${x}" ${SRC.cat === x ? 'selected' : ''}>${x === 'all' ? 'All categories' : x}</option>`).join('')}</select>
    </div>
    <div class="src-grid" id="srcGrid"></div>`;
    renderSrcGrid();
  }
};
function srcStats() {
  const c = D.sourceCatalog, n = s => c.filter(x => x.status === s).length;
  const rec = sum(c.map(s => s.records));
  return [['Connected', n('connected'), 'checkCircle', 'pos-text'], ['Needs attention', n('attention'), 'alert', 'orange-text'], ['Not connected', n('off'), 'plug', 'muted'], ['Records under management', fmt.compact(rec) , 'database', 'blue-text']].filter(r => !isExec() || r[0] !== 'Records under management')
    .map(([l, val, i, col]) => `<div class="card" style="padding:14px 16px"><div class="row between"><span class="muted" style="font-size:12.5px">${l}</span><span style="color:var(--${col})">${ic(i)}</span></div><div style="font-size:22px;font-weight:500;letter-spacing:-.02em;margin-top:4px" class="tnum">${val}</div></div>`).join('');
}
function srcChips() {
  const c = D.sourceCatalog, cnt = f => f === 'all' ? c.length : c.filter(x => x.status === f).length;
  return [['all', 'All'], ['connected', 'Connected'], ['attention', 'Needs attention'], ['off', 'Not connected']].map(([k, l]) => `<button class="chip ${SRC.filter === k ? 'on' : ''}" data-a="srcFilter" data-v="${k}">${l}<span class="cnt">${cnt(k)}</span></button>`).join('');
}
function srcCard(s) {
  const st = s.syncing ? 'syncing' : s.status;
  const actions = s.status === 'off'
    ? `<button class="btn btn-primary btn-sm" data-a="openConnect" data-id="${s.id}">${ic('plus')}Connect</button>`
    : s.status === 'attention'
      ? `<button class="btn btn-cta btn-sm" data-a="resolveSource" data-id="${s.id}">${ic('wand')}Resolve</button><button class="btn btn-ghost btn-sm btn-icon" data-a="srcMenu" data-id="${s.id}" aria-label="More">${ic('more')}</button>`
      : `<button class="btn btn-sm" data-a="syncSource" data-id="${s.id}" ${s.syncing ? 'disabled' : ''}>${s.syncing ? '<span class="spinner"></span>Syncing…' : ic('refresh') + 'Sync now'}</button><button class="btn btn-ghost btn-sm btn-icon" data-a="srcMenu" data-id="${s.id}" aria-label="More">${ic('more')}</button>`;
  return `<div class="card src-card" data-src="${s.id}">
    <div class="src-top"><div class="mono-tile ${s.kind}">${esc(s.short)}</div><div style="min-width:0;flex:1"><h4>${esc(s.label || s.name)}</h4><small>${esc(s.cat)} · ${esc(s.desc)}</small></div></div>
    <div class="row between">${STATUS_B[st]}<span class="muted tech-only" style="font-size:12px">${esc(s.conn)}</span></div>
    <div class="src-stats"><div><small>Last sync</small><b>${s.sync == null ? '—' : fmt.ago(s.sync)}</b></div><div class="tech-only"><small>${s.status === 'off' ? 'Tables' : 'Tables · records'}</small><b>${s.status === 'off' ? '—' : `${s.tables} · ${fmt.compact(s.records)}`}</b></div></div>
    ${s.issue && s.status === 'attention' ? `<div class="note warn" style="font-size:12.5px;padding:10px 12px">${ic('alert')}<span>${esc(s.issue)}</span></div>` : ''}
    <div class="src-foot">${actions}</div></div>`;
}
function renderSrcGrid() {
  const q = SRC.q.toLowerCase();
  const list = D.sourceCatalog.filter(s => (SRC.filter === 'all' || s.status === SRC.filter) && (SRC.cat === 'all' || s.cat === SRC.cat) && (!q || (s.name + ' ' + (s.label || '') + ' ' + s.desc + ' ' + s.cat).toLowerCase().includes(q)));
  const g = $('#srcGrid'); if (!g) return;
  g.innerHTML = list.length ? list.map(srcCard).join('') : `<div class="card" style="grid-column:1/-1">${emptyState('plug', 'No sources match your filters', 'Try a different search term or status — or connect a new system.', `<button class="btn btn-primary btn-sm mt8" data-a="openConnect">${ic('plus')}Connect source</button>`)}</div>`;
  const ch = $('#srcChips'); if (ch) ch.innerHTML = srcChips();
  const st = $('#srcStats'); if (st) st.innerHTML = srcStats();
}
A.srcSearch = el => { SRC.q = el.value; renderSrcGrid(); };
A.srcFilter = el => { SRC.filter = el.dataset.v; renderSrcGrid(); };
A.srcCat = el => { SRC.cat = el.value; renderSrcGrid(); };
A.syncSource = async el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id); s.syncing = true; renderSrcGrid();
  await wait(1600 + Math.random() * 800);
  s.syncing = false; s.sync = 0; const add = Math.round(s.records * 0.0021); s.records += add; renderSrcGrid();
  toast(`${s.label || s.name} synced`, { sub: `${fmt.num(add)} new rows · ${s.tables} tables up to date` }); addAudit('Source synced', s.label || s.name);
};
A.syncAll = async () => {
  const list = D.sourceCatalog.filter(s => s.status === 'connected'); list.forEach(s => s.syncing = true); renderSrcGrid();
  toast(`Syncing ${list.length} sources`, { type: 'info', sub: 'Incremental sync started' });
  for (const s of list) { await wait(260 + Math.random() * 300); s.syncing = false; s.sync = 0; if ($('#srcGrid')) renderSrcGrid(); }
  toast('All sources up to date', { sub: `${list.length} connections synced successfully` });
};
A.srcMenu = el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id);
  pop(el, `<div class="pop-h">${esc(s.label || s.name)}</div><button class="mi" data-a="srcConfigure" data-id="${s.id}">${ic('settings')}Configure</button><button class="mi" data-a="go" data-to="lakehouse">${ic('layers')}View ingested tables</button><button class="mi" data-a="go" data-to="pipelines">${ic('workflow')}Pipelines using this source</button><div class="pop-sep"></div><button class="mi danger" data-a="disconnectSource" data-id="${s.id}">${ic('trash')}Disconnect</button>`, { align: 'right', width: 240 });
};
A.srcConfigure = el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id);
  modal({ title: 'Configure ' + esc(s.label || s.name), sub: s.conn, body: `<div class="form-grid">${fieldHTML('Connection name', `<input class="input" name="cname" value="${esc(s.label || s.name + ' — Production')}">`, { cls: 'full' })}${fieldHTML('Sync schedule', selectHTML('sched', ['Real-time (CDC)', 'Every 15 minutes', 'Hourly', 'Daily at 02:00'], 'Every 15 minutes'))}${fieldHTML('Destination', selectHTML('dest', ['Bronze layer', 'Silver layer'], 'Bronze layer'))}</div><div class="note mt16">${ic('lock')}<span>Credentials are stored in the workspace vault and are never displayed.</span></div>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="saveSrcCfg" data-id="${s.id}">Save changes</button></div>` });
};
A.saveSrcCfg = el => { const s = D.sourceCatalog.find(x => x.id === el.dataset.id); const n = $('.modal [name=cname]').value.trim(); if (n) s.label = n; closeModal(); renderSrcGrid(); toast('Connection updated', { sub: s.label || s.name }); addAudit('Source configured', s.label || s.name); };
A.disconnectSource = el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id);
  modal({ title: 'Disconnect ' + esc(s.label || s.name) + '?', size: 'sm', body: `<p class="t2">Syncing will stop and downstream pipelines that read from this source will be paused. Ingested data in the lakehouse is kept.</p>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-danger" style="border-color:var(--border)" data-a="confirmDisconnect" data-id="${s.id}">${ic('trash')}Disconnect</button></div>` });
};
A.confirmDisconnect = el => { const s = D.sourceCatalog.find(x => x.id === el.dataset.id); s.status = 'off'; s.sync = null; s.tables = 0; s.records = 0; closeModal(); renderSrcGrid(); renderSidebar(); toast(`${s.name} disconnected`, { type: 'warn' }); addAudit('Source disconnected', s.name); };

/* ---------- Resolve "needs attention" ---------- */
A.resolveSource = el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id);
  const isCred = s.id === 'mssql';
  modal({ title: 'Resolve: ' + esc(s.name), sub: esc(s.issue), body: isCred
    ? `<div class="form-grid">${fieldHTML('Service account', '<input class="input" name="acct" value="svc_yadroo_wms" readonly>')}${fieldHTML('New password', '<input class="input" type="password" name="pw" placeholder="Demo — any value works">', { msg: 'Enter the rotated password (demo).' })}</div><div class="note mt16">${ic('info')}<span>Tip: enable automatic rotation via your secret manager to avoid expiry.</span></div><div class="conn-log mt16 hide" id="resLog"></div>`
    : `<p class="t2" style="font-size:13.5px">YADROO detected a renamed column and suggests this mapping:</p><div class="card mt12" style="box-shadow:none;padding:14px"><div class="row between mono" style="font-size:12.5px"><span>"Q4 target"</span>${ic('arrowRight')}<span class="blue-t">target_q4</span><span class="badge b-ai">${ic('sparkles')}98% match</span></div></div><div class="conn-log mt16 hide" id="resLog"></div>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="doResolve" data-id="${s.id}">${isCred ? 'Rotate & test' : 'Apply mapping'}</button></div>` });
};
A.doResolve = async el => {
  const s = D.sourceCatalog.find(x => x.id === el.dataset.id), m = $('.modal');
  if (s.id === 'mssql' && !validate(m, [['pw', v => v.length > 0]])) return;
  el.classList.add('loading'); const log = $('#resLog'); log.classList.remove('hide'); log.innerHTML = '';
  const lines = s.id === 'mssql' ? ['Updating vault secret…', 'Connecting to wms-sql01.novaretail.local:1433…', 'Authentication succeeded', 'Read permissions verified on 58 tables', 'Resuming incremental sync'] : ['Applying column mapping…', 'Validating 9 sheets…', 'Schema contract updated (v7)', 'Re-syncing affected rows'];
  for (const l of lines) { await wait(420); log.innerHTML += `<div><span class="ok">✓</span> ${esc(l)}</div>`; }
  await wait(300); s.status = 'connected'; s.sync = 0; delete s.issue; closeModal(); renderSrcGrid(); renderSidebar();
  toast(`${s.name} is healthy again`, { sub: s.id === 'mssql' ? 'Retry the Inventory Transformation pipeline to refresh stock data' : 'Schema drift resolved', action: s.id === 'mssql' ? () => go('pipelines') : null, actionLabel: 'Open pipelines' });
  addAudit('Source credentials rotated', s.name);
};

/* ---------- Connect data source wizard ---------- */
A.openConnect = el => {
  CONN.step = 1; CONN.form = {};
  CONN.src = el && el.dataset && el.dataset.id ? el.dataset.id : null;
  if (CONN.src) CONN.step = 2;
  modal({ title: 'Connect a data source', sub: 'Demo mode — no real credentials are requested or stored.', size: 'lg', body: '', foot: '' });
  renderConn();
};
function connSteps() {
  const st = [['1', 'Choose source'], ['2', 'Configure'], ['3', 'Test connection'], ['4', 'Done']];
  return `<div class="steps">${st.map(([n, l], i) => `${i ? '<span class="st-line"></span>' : ''}<span class="st ${CONN.step === i + 1 ? 'on' : CONN.step > i + 1 ? 'done' : ''}"><i>${CONN.step > i + 1 ? '✓' : n}</i>${l}</span>`).join('')}</div>`;
}
function connFields(s) {
  const k = s.kind;
  if (k === 'db') return [['host', 'Host', 'db.example.internal', 'full'], ['port', 'Port', s.id === 'mssql' ? '1433' : s.id === 'mysql' ? '3306' : '5432'], ['database', 'Database', 'analytics'], ['user', 'Username', 'svc_yadroo'], ['password', 'Password', 'Demo placeholder', '', 'password']];
  if (k === 'saas') return [['instance', s.id === 'rest' ? 'Base URL' : 'Instance / account URL', s.id === 'rest' ? 'https://api.example.com/v2' : 'https://company.example.com', 'full'], ['client', s.id === 'rest' ? 'Auth header' : 'Client ID', s.id === 'rest' ? 'Bearer ••••' : 'yadroo-connector'], ['secret', 'Client secret', 'Demo placeholder', '', 'password']];
  if (k === 'file') return [['path', 'Location', s.id === 'gsheets' ? 'Shared drive / Regional targets' : 'sftp://files.example.uz/exports/', 'full'], ['format', 'Format', s.id === 'csv' ? 'CSV (UTF-8)' : 'XLSX'], ['delim', 'Header row', '1']];
  return [['account', s.id === 'bq' ? 'Project ID' : s.id === 's3' ? 'Bucket' : 'Account', s.id === 'bq' ? 'nova-analytics' : s.id === 's3' ? 's3://nova-archive' : 'xy12345.eu-central-1', 'full'], ['dataset', s.id === 's3' ? 'Prefix' : 'Dataset / warehouse', s.id === 's3' ? 'parquet/sales/' : 'ANALYTICS'], ['key', s.id === 's3' ? 'IAM role ARN' : 'Service account key', 'Demo placeholder', '', 'password']];
}
function connTypes(s) { return { db: ['Direct connection (TLS)', 'SSH tunnel', 'Private link'], saas: ['OAuth 2.0', 'API key'], file: ['Scheduled file sync', 'SFTP', 'Manual upload'], wh: ['Service account', 'Key pair', 'Secure share'] }[s.kind]; }
function renderConn() {
  const all = D.sourceCatalog;
  if (CONN.step === 1) {
    setModal({ body: `${connSteps()}<div class="input-ic mb16">${ic('search')}<input class="input" placeholder="Search 15 connectors…" data-in="connSearch" aria-label="Search connectors"></div><div class="src-pick" id="connPick">${connPickList('')}</div>`,
      foot: `<span class="muted" style="font-size:12.5px">${CONN.src ? 'Selected: <b class="t2">' + esc(all.find(s => s.id === CONN.src).name) + '</b>' : 'Select a connector to continue'}</span><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="connNext" ${CONN.src ? '' : 'disabled'}>Continue${ic('arrowRight')}</button></div>` });
    return;
  }
  const s = all.find(x => x.id === CONN.src);
  if (CONN.step === 2) {
    const f = CONN.form;
    setModal({ body: `${connSteps()}<div class="row mb16" style="gap:12px"><div class="mono-tile ${s.kind}">${esc(s.short)}</div><div><b style="font-weight:500">${esc(s.name)}</b><div class="muted" style="font-size:12.5px">${esc(s.cat)} · ${esc(s.conn)}</div></div><button class="link-btn ml-auto" data-a="connFillDemo">${ic('wand')}Fill demo values</button></div>
      <form class="form-grid" id="connForm" onsubmit="return false">
        ${fieldHTML('Connection name', `<input class="input" name="cname" value="${esc(f.cname || (s.status === 'off' ? s.name + ' — Production' : s.name + ' — Secondary'))}">`, { cls: 'full', msg: 'Give this connection a name (min. 3 characters).' })}
        ${fieldHTML('Connection type', selectHTML('ctype', connTypes(s), f.ctype || connTypes(s)[0]))}
        ${fieldHTML('Sync schedule', selectHTML('sched', ['Real-time (CDC)', 'Every 15 minutes', 'Hourly', 'Daily at 02:00'], f.sched || 'Every 15 minutes'))}
        ${connFields(s).map(([n, l, ph, cls, type]) => fieldHTML(l, `<input class="input" name="${n}" type="${type || 'text'}" placeholder="${esc(ph)}" value="${esc(f[n] || '')}" autocomplete="off">`, { cls: cls || '' })).join('')}
      </form><div class="note mt16">${ic('lock')}<span>Demo environment: values are simulated and discarded. In production, secrets go to the workspace vault (AES-256) and are never displayed again.</span></div>`,
      foot: `<button class="btn btn-ghost" data-a="connBack">${ic('arrowLeft')}Back</button><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="connTest">${ic('zap')}Test connection</button></div>` });
    return;
  }
  if (CONN.step === 3) {
    setModal({ body: `${connSteps()}<div class="row mb16" style="gap:12px"><div class="mono-tile ${s.kind}">${esc(s.short)}</div><div><b style="font-weight:500">${esc(CONN.form.cname)}</b><div class="muted" style="font-size:12.5px">${esc(CONN.form.ctype)} · ${esc(CONN.form.sched)}</div></div><span class="badge b-blue b-run ml-auto" id="connBadge"><i class="bd"></i>Testing</span></div><div class="conn-log" id="connLog"></div>`,
      foot: `<button class="btn btn-ghost" data-a="connBack">${ic('arrowLeft')}Edit configuration</button><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="connFinish" id="connFinish" disabled>${ic('check')}Connect & start sync</button></div>` });
    runConnTest(s);
    return;
  }
  const tables = CONN.result.tables;
  setModal({ body: `${connSteps()}<div class="success-hero"><div class="sh-ic">${ic('check')}</div><h3>${esc(CONN.form.cname)} is connected</h3><p class="muted mt8">${tables} tables discovered · initial sync started into the Bronze layer.</p></div>
    <div class="grid g3 mt20" style="gap:10px"><div class="mini-stat"><small>Tables</small><b>${tables}</b></div><div class="mini-stat"><small>Estimated rows</small><b>${fmt.compact(CONN.result.rows)}</b></div><div class="mini-stat"><small>Schedule</small><b style="font-size:13px">${esc(CONN.form.sched)}</b></div></div>
    <div class="mini-lineage mt20"><span class="ml-node cur">${esc(s.name)}</span><span class="ml-arrow">→</span><span class="ml-node">bronze.${s.id}_raw</span><span class="ml-arrow">→</span><span class="ml-node">Pipeline (suggested)</span></div>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Done</button><button class="btn btn-primary" data-a="connToPipeline">${ic('workflow')}Build a pipeline</button></div>` });
}
function connPickList(q) {
  q = q.toLowerCase();
  const l = D.sourceCatalog.filter(s => !q || (s.name + s.cat).toLowerCase().includes(q));
  return l.length ? l.map(s => `<button class="src-opt ${CONN.src === s.id ? 'on' : ''}" data-a="connPick" data-id="${s.id}"><span class="mono-tile sm ${s.kind}">${esc(s.short)}</span><span>${esc(s.name)}<small>${esc(s.cat)}${s.status !== 'off' ? ' · in use' : ''}</small></span></button>`).join('') : `<div style="grid-column:1/-1">${emptyState('search', 'No connector found', 'Use REST API or CSV / JSON for custom systems.')}</div>`;
}
A.connSearch = el => { $('#connPick').innerHTML = connPickList(el.value); };
A.connPick = el => { CONN.src = el.dataset.id; renderConn(); };
A.connNext = () => { if (CONN.src) { CONN.step = 2; renderConn(); } };
A.connBack = () => { CONN.step = Math.max(1, CONN.step - 1); renderConn(); };
A.connFillDemo = () => {
  const s = D.sourceCatalog.find(x => x.id === CONN.src), form = $('#connForm');
  const demo = { host: s.id + '.novaretail.local', port: s.id === 'mssql' ? '1433' : s.id === 'mysql' ? '3306' : '5432', database: 'nova_prod', user: 'svc_yadroo', password: 'demo-••••••', instance: s.id === 'rest' ? 'https://api.example.com/v2' : 'https://novaretail.' + s.id + '.example.com', client: 'yadroo-connector', secret: 'demo-••••••', path: 'sftp://files.novaretail.uz/exports/', format: 'CSV (UTF-8)', delim: '1', account: s.id === 'bq' ? 'nova-analytics' : 'nova-' + s.id, dataset: 'ANALYTICS', key: 'demo-••••••' };
  $$('input', form).forEach(i => { if (!i.value && demo[i.name] != null) i.value = demo[i.name]; i.closest('.field').classList.remove('err'); });
};
A.connTest = () => {
  const form = $('#connForm'), s = D.sourceCatalog.find(x => x.id === CONN.src);
  const rules = [['cname', v => v.length >= 3]].concat(connFields(s).map(([n, l]) => [n, v => v.length > 0, l + ' is required.']));
  if (s.kind === 'db') rules.push(['port', v => /^\d{2,5}$/.test(v), 'Port must be a number.']);
  if (!validate(form, rules)) { toast('Please complete the required fields', { type: 'error', sub: 'Or use “Fill demo values”' }); return; }
  $$('input,select', form).forEach(i => CONN.form[i.name] = i.value.trim());
  CONN.step = 3; renderConn();
};
async function runConnTest(s) {
  const log = $('#connLog'); const host = CONN.form.host || CONN.form.instance || CONN.form.path || CONN.form.account || s.name;
  const tables = s.tables || Math.round(24 + Math.random() * 90), rows = s.records || Math.round(2e6 + Math.random() * 18e6);
  CONN.result = { tables, rows };
  const steps = [['Resolving ' + host + '…', 'Resolved · 10.24.6.' + Math.floor(Math.random() * 200)], ['Checking network reachability…', 'Reachable · latency ' + Math.round(14 + Math.random() * 30) + ' ms'], ['Negotiating TLS 1.3…', 'Encrypted channel established'], ['Authenticating (' + CONN.form.ctype + ')…', 'Credentials accepted'], ['Discovering schemas…', tables + ' tables in ' + Math.max(1, Math.round(tables / 30)) + ' schemas'], ['Verifying read-only permissions…', 'SELECT granted · no write access requested'], ['Estimating volume…', '~' + fmt.compact(rows) + ' rows · first sync ≈ ' + Math.max(3, Math.round(rows / 2e6)) + ' min']];
  log.innerHTML = '';
  for (const [a, b] of steps) {
    if (!$('#connLog')) return;
    log.insertAdjacentHTML('beforeend', `<div class="cur-line"><span class="dim">${fmt.time()}</span> ${esc(a)}</div>`);
    await wait(330 + Math.random() * 260);
    if (!$('#connLog')) return;
    log.lastElementChild.innerHTML = `<span class="dim">${fmt.time()}</span> <span class="ok">✓</span> ${esc(b)}`;
  }
  log.insertAdjacentHTML('beforeend', `<div class="ok" style="margin-top:6px">Connection test passed — ready to connect.</div>`);
  $('#connBadge').outerHTML = `<span class="badge b-pos ml-auto"><i class="bd"></i>Test passed</span>`;
  $('#connFinish').disabled = false;
}
A.connFinish = el => {
  el.classList.add('loading');
  setTimeout(() => {
    const s = D.sourceCatalog.find(x => x.id === CONN.src);
    if (s.status === 'off') Object.assign(s, { status: 'connected', sync: 0, tables: CONN.result.tables, records: CONN.result.rows, label: CONN.form.cname !== s.name + ' — Production' ? CONN.form.cname : null });
    else D.sourceCatalog.push(Object.assign({}, s, { id: s.id + '_' + Math.random().toString(36).slice(2, 5), label: CONN.form.cname, status: 'connected', sync: 0, issue: null, tables: CONN.result.tables, records: CONN.result.rows }));
    addAudit('Data source connected', CONN.form.cname);
    notify({ icon: 'plug', tone: 'pos', title: `${CONN.form.cname} connected`, sub: 'Initial sync started · just now', route: 'sources' });
    CONN.step = 4; renderConn(); renderSrcGrid(); renderSidebar();
    toast('Data source connected', { sub: `${CONN.form.cname} · syncing ${CONN.result.tables} tables` });
  }, 700);
};
A.connToPipeline = () => { closeModal(); go('pipelines'); };

export { SRC, CONN, STATUS_B, addAudit, srcStats, srcChips, srcCard, renderSrcGrid, connSteps, connFields, connTypes, renderConn, connPickList, runConnTest };
