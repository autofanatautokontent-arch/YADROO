import { G } from '../../core/registry.js';
import { $, $$, esc, fmt, seeded, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal, pop } from '../../core/overlays.js';
import { fieldHTML, selectHTML, table } from '../../core/table.js';
import { tr } from '../../i18n/i18n.js';
import { chart } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { T, W } from '../../data/industry-packs.js';
import { PAGES, go, renderSidebar } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';

/* ==========================================================================
   MODULE: Pipelines — list, visual builder, simulated execution
   ========================================================================== */
const PL = { name: 'Retail Sales → Silver', nodes: [], edges: [], sel: null, running: false, logs: [], linkFrom: null, version: 14, lastRun: null };
const PSTAT = {
  completed: `<span class="badge b-pos"><i class="bd"></i>Completed</span>`,
  running: `<span class="badge b-blue b-run"><i class="bd"></i>Running</span>`,
  failed: `<span class="badge b-neg">${ic('xCircle')}Failed</span>`,
  scheduled: `<span class="badge b-out">${ic('clock')}Scheduled</span>`
};
function initFlow(flow) {
  PL.nodes = flow.map((n, i) => Object.assign({ id: 'n' + i + Math.random().toString(36).slice(2, 5), x: 28 + i * 214, y: 150, state: '' }, JSON.parse(JSON.stringify(n))));
  PL.edges = PL.nodes.slice(1).map((n, i) => [PL.nodes[i].id, n.id]);
  PL.sel = null;
}
initFlow(D.defaultFlow);

PAGES.pipelines = {
  title: 'Pipelines',
  render(v) {
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('workflow')}Data</div><h1>Pipelines</h1><p>Turn raw data into clean, structured, analytics-ready datasets.</p></div>
      <div class="ph-actions"><button class="btn" data-a="go" data-to="lakehouse">${ic('layers')}View lakehouse</button><button class="btn btn-primary" data-a="newPipeline">${ic('plus')}New pipeline</button></div></div>
    <div class="grid g4 mb16">${[['Runs today', '412', 'activity'], ['Success rate (7d)', '98.6%', 'checkCircle'], ['Rows processed today', '4.21M', 'database'], ['Avg. duration', '2m 18s', 'clock']].map(([l, val, i]) => `<div class="card" style="padding:14px 16px"><div class="row between"><span class="muted" style="font-size:12.5px">${l}</span><span class="faint">${ic(i)}</span></div><div style="font-size:22px;font-weight:500;letter-spacing:-.02em;margin-top:4px" class="tnum">${val}</div></div>`).join('')}</div>
    <div class="card mb16"><div class="card-h"><div><h3>All pipelines</h3><div class="sub">Click a pipeline to see its latest execution</div></div><div class="chips" id="plChips"></div></div><div id="plTable"></div></div>
    <div class="card" id="builderCard">
      <div class="card-h" style="border-bottom:1px solid var(--border);padding-bottom:14px">
        <div class="row" style="gap:10px;min-width:0;flex:1"><span class="thumb" style="background:var(--blue-wash);color:var(--blue-text)">${ic('workflow')}</span><div style="min-width:0;flex:1"><input class="dv-title" style="font-size:16px;min-width:0;width:100%;max-width:340px" value="${esc(tr(PL.name))}" data-in="plName" aria-label="Pipeline name"><div class="sub">Visual pipeline builder · drag nodes · click an output port then an input port to connect</div></div></div>
        <div class="row wrap"><span class="badge b-out" id="plVer">Draft · v${PL.version}</span><button class="btn btn-sm" data-a="addNodeMenu">${ic('plus')}Add node</button><button class="btn btn-sm" data-a="removeNode" id="rmNodeBtn">${ic('trash')}Remove</button><button class="btn btn-sm" data-a="savePipeline">${ic('save')}Save</button><button class="btn btn-primary btn-sm" data-a="runBuilder" id="runBtn">${ic('play')}Run pipeline</button></div>
      </div>
      <div class="pl-builder"><div class="canvas" id="canvas"><div class="canvas-in" id="canvasIn"></div></div><div class="node-cfg" id="nodeCfg"></div></div>
      <div id="runSummary" class="hide" style="padding:14px 20px;border-top:1px solid var(--border)"></div>
      <div class="console" id="console" aria-live="polite"></div>
    </div>`;
    renderPlTable(); renderCanvas(); renderNodeCfg(); renderConsole();
    if (PL.lastRun) showRunSummary(PL.lastRun);
  }
};
let PLF = 'all';
function renderPlTable() {
  const el = $('#plTable'); if (!el) return;
  const cnt = s => s === 'all' ? D.pipelines.length : D.pipelines.filter(p => p.status === s).length;
  $('#plChips').innerHTML = [['all', 'All'], ['running', 'Running'], ['completed', 'Completed'], ['failed', 'Failed'], ['scheduled', 'Scheduled']].map(([k, l]) => `<button class="chip ${PLF === k ? 'on' : ''}" data-a="plFilter" data-v="${k}">${l}<span class="cnt">${cnt(k)}</span></button>`).join('');
  el.innerHTML = table('pipelines', { keep: true, rows: D.pipelines.filter(p => PLF === 'all' || p.status === PLF), onRow: 'plDetail', emptyIcon: 'workflow', emptyTitle: 'No pipelines in this state', cols: [
    { k: 'name', label: 'Pipeline', f: p => `<div class="cell-main"><div class="thumb">${ic('workflow')}</div><div><b>${esc(p.name)}</b><small>${esc(p.owner)}</small></div></div>` },
    { k: 'src', label: 'Source → Destination', f: p => `<div class="t2">${esc(p.src)}</div><div class="mono muted" style="font-size:11.5px">→ ${esc(p.dst)}</div>` },
    { k: 'last', label: 'Last run', f: p => p.status === 'running' && p.last < 1 ? '<span class="t2">Now</span>' : fmt.ago(p.last), sv: p => -p.last },
    { k: 'status', label: 'Status', f: p => PSTAT[p.status] },
    { k: 'dur', label: 'Duration', r: 1, f: p => p.status === 'running' && !p.dur ? '<span class="muted">streaming</span>' : fmt.dur(p.dur) },
    { k: 'rows', label: 'Records', r: 1, f: p => `<span class="tnum">${fmt.num(p.rows)}</span>` },
    { k: 'sched', label: 'Schedule', f: p => `<span class="t2">${esc(p.sched)}</span>${p.next ? `<div class="muted" style="font-size:11.5px">Next ${p.next}</div>` : ''}` },
    { k: 'act', label: '', sort: false, f: p => `<button class="btn btn-sm ${p.status === 'failed' ? 'btn-cta' : ''}" data-a="runPipeline" data-id="${p.id}" ${p.status === 'running' ? 'disabled' : ''}>${p.status === 'failed' ? ic('refresh') + 'Retry' : ic('play') + 'Run'}</button>` }
  ] });
}
A.plFilter = el => { PLF = el.dataset.v; renderPlTable(); };

/* ---------- Canvas ---------- */
function topoOrder() {
  const inc = {}; PL.nodes.forEach(n => inc[n.id] = 0); PL.edges.forEach(([, b]) => inc[b] = (inc[b] || 0) + 1);
  const q = PL.nodes.filter(n => !inc[n.id]).map(n => n.id), out = [];
  while (q.length) { const id = q.shift(); out.push(id); PL.edges.filter(e => e[0] === id).forEach(([, b]) => { inc[b]--; if (!inc[b]) q.push(b); }); }
  PL.nodes.forEach(n => { if (!out.includes(n.id)) out.push(n.id); });
  return out.map(id => PL.nodes.find(n => n.id === id));
}
function renderCanvas() {
  const cin = $('#canvasIn'); if (!cin) return;
  const W = Math.max(...PL.nodes.map(n => n.x + 220), 600), H = Math.max(...PL.nodes.map(n => n.y + 120), 400);
  cin.style.width = W + 'px'; cin.style.height = H + 'px';
  cin.innerHTML = `<svg class="edges" width="${W}" height="${H}" id="edgeSvg"></svg>` + PL.nodes.map(n => {
    const T = D.nodeTypes[n.t];
    const stIc = n.state === 'running' ? '<span class="spinner"></span>' : n.state === 'ok' ? `<span class="pos">${ic('checkCircle')}</span>` : n.state === 'fail' ? `<span class="neg">${ic('xCircle')}</span>` : n.state === 'warn' ? `<span style="color:var(--orange-text)">${ic('alert')}</span>` : '';
    return `<div class="node ${PL.sel === n.id ? 'sel' : ''} ${n.state === 'running' ? 'running' : n.state === 'ok' || n.state === 'warn' ? 'ok' : n.state === 'fail' ? 'fail' : ''}" data-node="${n.id}" style="left:${n.x}px;top:${n.y}px" tabindex="0" role="button" aria-label="${esc(T.label)}: ${esc(n.name)}">
      <span class="port in" data-port="in" title="Input"></span><span class="port out" data-port="out" title="Output — click, then click another node's input"></span>
      <div class="nt"><span class="nic">${ic(T.icon)}</span>${T.label}</div><span class="ns">${stIc}</span>
      <div class="nn">${esc(n.name)}</div><div class="nd">${esc(n.d || '')}</div>
      <div class="prog ${n.state === 'running' || n.state === 'ok' || n.state === 'warn' ? '' : 'hide'}"><i style="width:${n.state === 'ok' || n.state === 'warn' ? 100 : (n.prog || 0)}%"></i></div></div>`;
  }).join('');
  drawEdges(); bindCanvas();
}
function drawEdges() {
  const svg = $('#edgeSvg'); if (!svg) return;
  svg.innerHTML = PL.edges.map(([a, b]) => {
    const A1 = PL.nodes.find(n => n.id === a), B = PL.nodes.find(n => n.id === b); if (!A1 || !B) return '';
    const ea = $(`[data-node="${a}"]`), eb = $(`[data-node="${b}"]`);
    const ha = ea ? ea.offsetHeight : 92, hb = eb ? eb.offsetHeight : 92;
    const x1 = A1.x + 176, y1 = A1.y + ha / 2, x2 = B.x, y2 = B.y + hb / 2, dx = Math.max(40, Math.abs(x2 - x1) / 2);
    const cls = A1.state === 'running' || B.state === 'running' ? 'flow' : (A1.state === 'ok' || A1.state === 'warn') && (B.state === 'ok' || B.state === 'warn' || B.state === 'running') ? 'done' : '';
    return `<path class="edge ${cls}" d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}"/><circle cx="${x2}" cy="${y2}" r="0"/>`;
  }).join('');
}
function bindCanvas() {
  $$('#canvasIn .node').forEach(el => {
    const id = el.dataset.node;
    el.addEventListener('pointerdown', e => {
      const port = e.target.closest('[data-port]');
      if (port) { e.stopPropagation(); return portClick(id, port.dataset.port, port); }
      const n = PL.nodes.find(x => x.id === id), sx = e.clientX, sy = e.clientY, ox = n.x, oy = n.y; let moved = false;
      el.setPointerCapture(e.pointerId);
      const mv = ev => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; n.x = Math.max(8, ox + dx); n.y = Math.max(8, oy + dy); el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; drawEdges(); };
      const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); if (!moved) selectNode(id); else { const cin = $('#canvasIn'); cin.style.width = Math.max(...PL.nodes.map(q => q.x + 220), 600) + 'px'; cin.style.height = Math.max(...PL.nodes.map(q => q.y + 120), 400) + 'px'; $('#edgeSvg').setAttribute('width', cin.style.width); $('#edgeSvg').setAttribute('height', cin.style.height); } };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') selectNode(id); if (e.key === 'Delete' || e.key === 'Backspace') { PL.sel = id; A.removeNode(); } });
  });
  const cv = $('#canvas');
  cv.onpointerdown = e => { if (e.target === cv || e.target.id === 'canvasIn' || e.target.id === 'edgeSvg') { PL.sel = null; PL.linkFrom = null; $$('.node').forEach(n => n.classList.remove('sel')); renderNodeCfg(); } };
}
function portClick(id, kind, portEl) {
  if (kind === 'out') { PL.linkFrom = id; $$('.port').forEach(p => p.style.boxShadow = ''); portEl.style.boxShadow = '0 0 0 4px var(--blue-wash-2)'; toast('Select an input port to connect', { type: 'info', sub: 'Click the left port of the target node', timeout: 2400 }); return; }
  if (kind === 'in' && PL.linkFrom && PL.linkFrom !== id) {
    if (!PL.edges.some(e => e[0] === PL.linkFrom && e[1] === id)) { PL.edges.push([PL.linkFrom, id]); toast('Nodes connected', { type: 'info', timeout: 2000 }); markDirty(); }
    PL.linkFrom = null; renderCanvas();
  }
}
function selectNode(id) { PL.sel = id; $$('.node').forEach(n => n.classList.toggle('sel', n.dataset.node === id)); renderNodeCfg(); }
function renderNodeCfg() {
  const el = $('#nodeCfg'); if (!el) return;
  const n = PL.nodes.find(x => x.id === PL.sel);
  const rm = $('#rmNodeBtn'); if (rm) rm.disabled = !n;
  if (!n) {
    el.innerHTML = `<div><div class="sec-title">Pipeline settings</div><div class="sec-sub">Select a node to configure it.</div></div>
    ${fieldHTML('Schedule', selectHTML('plSched', ['Every 15 minutes', 'Hourly', 'Daily at 02:00', 'On new data (event)'], 'Every 15 minutes', 'data-ch="plDirty"'))}
    ${fieldHTML('Compute', selectHTML('plCompute', ['Serverless · Small', 'Serverless · Medium', 'Dedicated · Large'], 'Serverless · Small', 'data-ch="plDirty"'))}
    ${fieldHTML('Retries on failure', selectHTML('plRetry', ['0', '1', '3', '5'], '3', 'data-ch="plDirty"'))}
    <label class="row between" style="font-size:13px"><span>Alert owners on failure</span><span class="switch"><input type="checkbox" checked data-ch="plDirty" aria-label="Alert on failure"><i></i></span></label>
    <div class="divider" style="margin:4px 0"></div>
    <div class="col gap4" style="font-size:12.5px"><div class="row between"><span class="muted">Nodes</span><b style="font-weight:500">${PL.nodes.length}</b></div><div class="row between"><span class="muted">Connections</span><b style="font-weight:500">${PL.edges.length}</b></div><div class="row between"><span class="muted">Owner</span><b style="font-weight:500">Timur Rakhimov</b></div><div class="row between"><span class="muted">Last saved</span><b style="font-weight:500">${PL.saved ? 'just now' : '2 days ago'}</b></div></div>`;
    return;
  }
  const T = D.nodeTypes[n.t];
  el.innerHTML = `<div class="row between"><div><div class="eyebrow" style="margin:0">${ic(T.icon)}${T.label} node</div></div><button class="btn btn-ghost btn-xs btn-icon" data-a="deselectNode" aria-label="Close">${ic('x')}</button></div>
    ${fieldHTML('Name', `<input class="input" value="${esc(tr(n.name))}" data-in="nodeName">`)}
    ${fieldHTML('Description', `<input class="input" value="${esc(tr(n.d || ''))}" data-in="nodeDesc">`)}
    ${Object.entries(n.cfg || {}).map(([k, val]) => fieldHTML(k.charAt(0).toUpperCase() + k.slice(1), k === 'sql' ? `<textarea class="textarea mono" data-in="nodeCfg" data-key="${k}" rows="4">${esc(tr(val))}</textarea>` : `<input class="input" value="${esc(tr(val))}" data-in="nodeCfg" data-key="${k}">`)).join('')}
    <div class="row"><button class="btn btn-sm" data-a="testNode">${ic('zap')}Preview output</button><button class="btn btn-sm btn-danger" data-a="removeNode">${ic('trash')}Delete</button></div>
    <div id="nodePrev"></div>`;
}
function markDirty() { const b = $('#plVer'); if (b) { b.textContent = 'Unsaved changes'; b.className = 'badge b-warn'; } }
A.plDirty = () => markDirty();
A.plName = el => { PL.name = el.value; markDirty(); };
A.deselectNode = () => { PL.sel = null; $$('.node').forEach(n => n.classList.remove('sel')); renderNodeCfg(); };
A.nodeName = el => { const n = PL.nodes.find(x => x.id === PL.sel); n.name = el.value; const ne = $(`[data-node="${n.id}"] .nn`); if (ne) ne.textContent = el.value; markDirty(); };
A.nodeDesc = el => { const n = PL.nodes.find(x => x.id === PL.sel); n.d = el.value; const ne = $(`[data-node="${n.id}"] .nd`); if (ne) ne.textContent = el.value; markDirty(); };
A.nodeCfg = el => { const n = PL.nodes.find(x => x.id === PL.sel); n.cfg[el.dataset.key] = el.value; markDirty(); };
A.testNode = async el => {
  el.classList.add('loading'); await wait(700); el.classList.remove('loading');
  const n = PL.nodes.find(x => x.id === PL.sel);
  $('#nodePrev').innerHTML = `<div class="sec-sub" style="margin-bottom:6px">Sample output · 3 of ${fmt.num(184220)} rows</div><div class="tbl-wrap" style="border:1px solid var(--border);border-radius:9px"><table class="tbl compact"><thead><tr><th>branch_id</th><th>sku</th><th class="r">revenue</th></tr></thead><tbody><tr><td class="mono">NR-01</td><td class="mono">HA-1187</td><td class="r mono">79.90</td></tr><tr><td class="mono">NR-08</td><td class="mono">GR-0312</td><td class="r mono">9.00</td></tr><tr><td class="mono">NR-03</td><td class="mono">EL-2041</td><td class="r mono">49.99</td></tr></tbody></table></div>`;
  toast(`${n.name}: preview ready`, { type: 'info', timeout: 2000 });
};
A.addNodeMenu = el => {
  pop(el, `<div class="pop-h">Add node</div>${Object.entries(D.nodeTypes).map(([k, t]) => `<button class="mi" data-a="addNode" data-t="${k}">${ic(t.icon)}${t.label}</button>`).join('')}`, { width: 220 });
};
A.addNode = el => {
  const t = el.dataset.t, T = D.nodeTypes[t];
  const presets = { source: ['PostgreSQL · E-commerce', 'orders, order_items', { connection: 'pg-ecom-prod' }], ingest: ['Batch load', 'Full refresh nightly', { mode: 'Full refresh' }], transform: ['Enrich with catalog', 'Join product attributes', { sql: 'LEFT JOIN silver.product_catalog USING (sku)' }], join: ['Join customers', 'customer_id → profiles', { key: 'customer_id', type: 'Left join' }], aggregate: ['Daily rollup', 'Group by date, branch', { groupBy: 'order_date, branch_id', metrics: 'SUM(revenue), COUNT(*)' }], validate: ['Freshness check', 'Max lag 60 min', { rules: 'freshness < 60 min', onFail: 'Alert only' }], dest: ['gold.sales_daily', 'Lakehouse · Gold', { table: 'gold.sales_daily', write: 'Merge (upsert)' }] }[t];
  const node = { id: 'n' + Math.random().toString(36).slice(2, 8), t, name: presets[0], d: presets[1], cfg: presets[2], state: '' };
  const afterId = PL.sel || (PL.nodes.length > 1 ? PL.nodes[PL.nodes.length - 2].id : (PL.nodes[0] && PL.nodes[0].id));
  const after = PL.nodes.find(n => n.id === afterId);
  if (after) {
    const outs = PL.edges.filter(e => e[0] === after.id);
    PL.edges = PL.edges.filter(e => e[0] !== after.id).concat([[after.id, node.id]], outs.map(e => [node.id, e[1]]));
    const idx = PL.nodes.indexOf(after); PL.nodes.splice(idx + 1, 0, node);
    // shift downstream nodes right to make room
    node.x = after.x + 214; node.y = after.y;
    const shiftFrom = PL.nodes.slice(idx + 2); shiftFrom.forEach(n => { if (n.x >= node.x - 10) n.x += 214; });
  } else { node.x = 28; node.y = 150; PL.nodes.push(node); }
  PL.sel = node.id; renderCanvas(); renderNodeCfg(); markDirty();
  toast(`${T.label} node added`, { type: 'info', timeout: 2000 });
  const c = $('#canvas'); if (c) c.scrollTo({ left: node.x - 120, behavior: 'smooth' });
};
A.removeNode = () => {
  const n = PL.nodes.find(x => x.id === PL.sel); if (!n) return;
  if (PL.nodes.length <= 2) { toast('A pipeline needs at least a source and a destination', { type: 'error' }); return; }
  const ins = PL.edges.filter(e => e[1] === n.id).map(e => e[0]), outs = PL.edges.filter(e => e[0] === n.id).map(e => e[1]);
  PL.edges = PL.edges.filter(e => e[0] !== n.id && e[1] !== n.id);
  ins.forEach(a => outs.forEach(b => { if (!PL.edges.some(e => e[0] === a && e[1] === b)) PL.edges.push([a, b]); }));
  PL.nodes = PL.nodes.filter(x => x !== n); PL.sel = null;
  renderCanvas(); renderNodeCfg(); markDirty(); toast(`Removed “${n.name}”`, { type: 'info', timeout: 2200 });
};
A.savePipeline = el => {
  el.classList.add('loading');
  setTimeout(() => { el.classList.remove('loading'); PL.version++; PL.saved = true; const b = $('#plVer'); b.className = 'badge b-pos'; b.innerHTML = `${ic('check')}Saved · v${PL.version}`; toast('Pipeline saved', { sub: `${PL.name} · version ${PL.version} · ${PL.nodes.length} nodes` }); addAudit('Pipeline saved', PL.name); renderNodeCfg(); }, 600);
};
A.newPipeline = () => {
  PL.name = 'Untitled pipeline'; PL.version = 1; PL.lastRun = null; PL.logs = [];
  initFlow([D.defaultFlow[0], D.defaultFlow[4]].map(n => Object.assign({}, n, { name: n.t === 'source' ? 'Choose a source' : 'Choose a destination', d: 'Click to configure' })));
  PL.edges = [];
  if (S.route !== 'pipelines') go('pipelines'); else PAGES.pipelines.render($('#view'));
  setTimeout(() => { $('#builderCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('New pipeline started', { type: 'info', sub: 'Add nodes, then connect output → input ports' }); }, 120);
};

/* ---------- Simulated execution ---------- */
function log(cls, text) { PL.logs.push({ t: fmt.time(), cls, text }); const c = $('#console'); if (!c) return; c.insertAdjacentHTML('beforeend', `<div><span class="ts">${PL.logs[PL.logs.length - 1].t}</span> <span class="${cls}">${esc(text)}</span></div>`); c.scrollTop = c.scrollHeight; }
function renderConsole() {
  const c = $('#console'); if (!c) return;
  c.innerHTML = PL.logs.length ? PL.logs.map(l => `<div><span class="ts">${l.t}</span> <span class="${l.cls}">${esc(l.text)}</span></div>`).join('') : `<div class="ts">// Execution logs appear here. Click “Run pipeline” to execute the flow above.</div><div class="cur"></div>`;
  c.scrollTop = c.scrollHeight;
}
PL.runBuilder = async function () {
  if (PL.running) return;
  if (S.route !== 'pipelines') { go('pipelines'); await wait(250); }
  if (!PL.edges.length && PL.nodes.length > 1) { toast('Connect the nodes before running', { type: 'error', sub: 'Click an output port, then an input port' }); return; }
  PL.running = true; PL.logs = []; renderConsole();
  const btn = $('#runBtn'); if (btn) { btn.classList.add('loading'); }
  $('#runSummary').classList.add('hide');
  PL.nodes.forEach(n => { n.state = ''; n.prog = 0; }); renderCanvas();
  const order = topoOrder(), t0 = performance.now(), start = new Date();
  let rows = 184220, rejected = 0;
  log('inf', `▶ Run #${2841 + PL.version} started · ${PL.name} · compute: Serverless · Small`);
  for (const n of order) {
    n.state = 'running'; n.prog = 0; renderCanvas(); selectNode(n.id);
    const steps = nodeLog(n, rows);
    for (let i = 0; i < steps.length; i++) {
      await wait(260 + Math.random() * 240);
      n.prog = Math.round(((i + 1) / steps.length) * 100);
      const bar = $(`[data-node="${n.id}"] .prog i`); if (bar) bar.style.width = n.prog + '%';
      log(steps[i][0], steps[i][1]);
    }
    if (n.t === 'validate') { rejected = 312; rows -= rejected; n.state = 'warn'; } else n.state = 'ok';
    renderCanvas();
  }
  const dur = (performance.now() - t0) / 1000 * 18;
  log('ok', `✓ Run completed in ${fmt.dur(dur)} · ${fmt.num(rows)} rows written · ${fmt.num(rejected)} quarantined · 0 errors`);
  PL.running = false; if ($('#runBtn')) $('#runBtn').classList.remove('loading');
  PL.lastRun = { start, dur, rows, rejected, errors: 0 };
  showRunSummary(PL.lastRun);
  const p = D.pipelines[0]; Object.assign(p, { last: 0, status: 'completed', dur: Math.round(dur), rows: rows + rejected }); renderPlTable();
  addAudit('Pipeline run', PL.name);
  toast('Pipeline run completed', { sub: `${fmt.num(rows)} rows ready in silver.sales_transactions`, action: () => go('lakehouse/silver.sales_transactions'), actionLabel: 'View processed data' });
};
function nodeLog(n, rows) {
  const M = {
    source: [['inf', `[${n.name}] opening connection pool (24 branch shards)`], ['', `[${n.name}] reading changes since watermark 2026-11-24 14:45:00`], ['ok', `[${n.name}] ${fmt.num(rows)} changed rows detected`]],
    ingest: [['', `[${n.name}] streaming to bronze in batches of 50,000`], ['', `[${n.name}] batch 4/4 committed · 412 MB compressed`], ['ok', `[${n.name}] ingestion complete`]],
    transform: [['', `[${n.name}] normalizing SKU codes (18,640 catalog matches)`], ['', `[${n.name}] converting UZS → USD at CBU rate 12,742.50`], ['', `[${n.name}] deduplicating receipts · 1,108 duplicates removed`], ['ok', `[${n.name}] transformation complete`]],
    join: [['', `[${n.name}] broadcast join on customer_id`], ['ok', `[${n.name}] 98.7% match rate`]],
    aggregate: [['', `[${n.name}] grouping by order_date, branch_id`], ['ok', `[${n.name}] 720 aggregate rows produced`]],
    validate: [['', `[${n.name}] evaluating 6 quality rules`], ['ok', `[${n.name}] customer_id not null · pass 99.9%`], ['wr', `[${n.name}] revenue > 0 · 312 rows failed → quarantined to _quarantine.sales`], ['ok', `[${n.name}] sku exists in catalog · pass 100%`]],
    dest: [['', `[${n.name}] MERGE INTO ${n.cfg && n.cfg.table ? n.cfg.table : n.name} ON transaction_id`], ['', `[${n.name}] optimizing files · Z-order by (order_date, branch_id)`], ['ok', `[${n.name}] ${fmt.num(rows - 312)} rows upserted · table version 1,842`]]
  };
  return M[n.t] || [['ok', `[${n.name}] done`]];
}
function showRunSummary(r) {
  const el = $('#runSummary'); if (!el) return;
  el.classList.remove('hide');
  el.innerHTML = `<div class="row between mb16" style="margin-bottom:10px"><div class="row"><span class="badge b-pos">${ic('checkCircle')}Last run succeeded</span><span class="muted" style="font-size:12.5px">Started ${r.start.toLocaleTimeString('en-US', { hour12: false })}</span></div><button class="btn btn-sm" data-a="go" data-to="lakehouse/silver.sales_transactions">${ic('table')}View processed data</button></div>
  <div class="run-sum"><div><small>Start time</small><b>${r.start.toLocaleTimeString('en-US', { hour12: false })}</b></div><div><small>Duration</small><b>${fmt.dur(r.dur)}</b></div><div><small>Rows processed</small><b>${fmt.num(r.rows + r.rejected)}</b></div><div><small>Rows rejected</small><b style="color:var(--orange-text)">${fmt.num(r.rejected)}</b></div><div><small>Errors</small><b>${r.errors}</b></div></div>`;
}
A.runBuilder = () => PL.runBuilder();

/* ---------- Run from list + execution modal ---------- */
A.runPipeline = async el => {
  const p = D.pipelines.find(x => x.id === el.dataset.id);
  closeModal();
  p.status = 'running'; p.last = 0; renderPlTable();
  toast(`${p.name} started`, { type: 'info', sub: 'Run queued on Serverless · Small' });
  await wait(2200 + Math.random() * 1200);
  const wmsOk = D.sourceCatalog.find(s => s.id === 'mssql').status === 'connected';
  if (p.id === 'p3' && !wmsOk) {
    p.status = 'failed'; p.dur = 31; p.rows = 0; renderPlTable();
    toast(`${p.name} failed`, { type: 'error', sub: 'Authentication error on SQL Server — resolve the data source first', action: () => go('sources'), actionLabel: 'Resolve source' });
    addAudit('Pipeline run', p.name, 'failed', 'Scheduler'); return;
  }
  p.status = 'completed'; p.dur = Math.round(60 + Math.random() * 180); p.rows = p.rows || Math.round(400000 + Math.random() * 90000); delete p.error;
  if (p.id === 'p3') { const inc = D.incidents.find(i => i.id === 'i1'); if (inc) inc.status = 'Resolved'; const r8 = D.rules.find(r => r.id === 'r8'); if (r8) { r8.pass = 100; r8.failed = 0; r8.fail = false; } renderSidebar(); }
  renderPlTable(); renderSidebar();
  toast(`${p.name} completed`, { sub: `${fmt.num(p.rows)} records · ${fmt.dur(p.dur)}` }); addAudit('Pipeline run', p.name);
};
A.plDetail = el => {
  const p = D.pipelines.find(x => x.id === el.dataset.id), failed = p.status === 'failed';
  const start = new Date(Date.now() - p.last * 60000), rej = failed ? 0 : Math.round(p.rows * 0.0017), errs = failed ? 3 : 0;
  const lines = failed ? [['inf', `Run #2838 started · trigger: schedule (${p.sched})`], ['', 'Connecting to wms-sql01.novaretail.local:1433'], ['er', 'ERROR ' + p.error], ['wr', 'Retry 1/3 in 10s…'], ['er', 'ERROR ' + p.error], ['wr', 'Retry 2/3 in 30s…'], ['er', 'ERROR ' + p.error], ['er', 'Run failed after 3 attempts · downstream gold.inventory_snapshot is stale']]
    : [['inf', `Run started · trigger: ${p.sched === 'Streaming' ? 'stream' : 'schedule (' + p.sched + ')'}`], ['', `Reading from ${p.src}`], ['ok', `${fmt.num(p.rows)} rows read`], ['', 'Applying transformations (4 steps)'], ['ok', `Quality gate passed · ${fmt.num(rej)} rows quarantined`], ['ok', `Written to ${p.dst}`], ['ok', `Run completed in ${fmt.dur(p.dur || 74)}`]];
  modal({ title: esc(p.name), sub: `${esc(p.src)} → <span class="mono">${esc(p.dst)}</span>`, size: 'lg', body: `
    <div class="row mb16" style="margin-bottom:14px">${PSTAT[p.status]}<span class="muted" style="font-size:12.5px">Owner ${esc(p.owner)} · ${esc(p.sched)}</span></div>
    ${failed ? `<div class="err-box mb16" style="margin-bottom:14px">${ic('alertCircle')}<div><b>Authentication failed</b>${esc(p.error)}. The SQL Server data source needs attention — rotate the service account password, then retry.</div></div>` : ''}
    <div class="run-sum"><div><small>Start time</small><b>${start.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}</b></div><div><small>Duration</small><b>${p.status === 'running' && !p.dur ? 'Streaming' : fmt.dur(p.dur)}</b></div><div><small>Rows processed</small><b>${fmt.num(p.rows)}</b></div><div><small>Rows rejected</small><b>${fmt.num(rej)}</b></div><div><small>Errors</small><b class="${errs ? 'neg' : ''}">${errs}</b></div></div>
    <div class="sec-title mt20" style="margin-bottom:8px">Execution logs</div>
    <div class="console" style="border-radius:12px;height:210px">${lines.map((l, i) => `<div><span class="ts">${new Date(start.getTime() + i * 9000).toLocaleTimeString('en-US', { hour12: false })}</span> <span class="${l[0]}">${esc(l[1])}</span></div>`).join('')}</div>
    <div class="sec-title mt20" style="margin-bottom:4px">Run history · last 14 runs</div><div class="chart" id="runHist"></div>`,
    foot: `<button class="btn" data-a="openPlInBuilder">${ic('workflow')}Open in builder</button><div class="right"><button class="btn" data-a="closeModal">Close</button><button class="btn ${failed ? 'btn-cta' : 'btn-primary'}" data-a="runPipeline" data-id="${p.id}" ${p.status === 'running' ? 'disabled' : ''}>${ic(failed ? 'refresh' : 'play')}${failed ? 'Retry' : 'Run now'}</button></div>` });
  const r = seeded(p.rows + 3), hist = Array.from({ length: 14 }, (_, i) => Math.round((p.dur || 90) * (0.8 + r() * 0.4)));
  const cols = hist.map((_, i) => failed && i >= 12 ? 'var(--neg)' : 'var(--c1)');
  if (failed) { hist[12] = 46; hist[13] = 48; }
  setTimeout(() => chart('#runHist', 'bar', { labels: hist.map((_, i) => '#' + (2825 + i)), series: [{ name: 'Duration', data: hist, color: 'var(--c1)' }], colors: cols, height: 150, yFmt: v => Math.round(v / 60) + 'm', tipFmt: v => fmt.dur(v), xGap: 60, tipExtra: i => `<div class='tt-r'><span class='tt-k'>Status</span><b>${failed && i >= 12 ? 'Failed' : 'Succeeded'}</b></div>` }), 20);
};
A.openPlInBuilder = () => { closeModal(); const b = $('#builderCard'); if (b) b.scrollIntoView({ behavior: 'smooth' }); };

export { PL, PSTAT, initFlow, PLF, renderPlTable, topoOrder, renderCanvas, drawEdges, bindCanvas, portClick, selectNode, renderNodeCfg, markDirty, log, renderConsole, nodeLog, showRunSummary };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { PL, log });
