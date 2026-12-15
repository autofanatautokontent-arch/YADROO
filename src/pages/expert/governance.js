import { $, esc, fmt, uid } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal, pop } from '../../core/overlays.js';
import { TBL, downloadFile, fieldHTML, refreshTable, selectHTML, table, toCSV, validate } from '../../core/table.js';
import { D } from '../../data/demo-nova-retail.js';
import { PAGES, go } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';

/* ==========================================================================
   MODULE: Governance & Security
   ========================================================================== */
const GOV = { auditF: 'all', auditQ: '', permDirty: false, linSel: null };
const GOV_TABS = [['users', 'Users', 'users'], ['roles', 'Roles & permissions', 'key'], ['groups', 'Groups & ownership', 'building'], ['policies', 'Access policies', 'shieldLock'], ['audit', 'Audit log', 'history'], ['lineage', 'Data lineage', 'network']];
PAGES.governance = {
  title: 'Governance',
  crumb: p => (GOV_TABS.find(t => t[0] === p[0]) || [])[1] || '',
  render(v, params) {
    const tab = GOV_TABS.some(t => t[0] === params[0]) ? params[0] : 'users';
    v.innerHTML = `
    <div class="ph"><div><div class="eyebrow">${ic('shieldLock')}Trust</div><h1>Governance</h1><p>Trusted, traceable and governed data — who can see what, and where every number comes from.</p></div>
      <div class="ph-actions"><button class="btn" data-a="go" data-to="governance/audit">${ic('history')}Audit log</button><button class="btn btn-primary" data-a="addUser">${ic('userPlus')}Add user</button></div></div>
    <div class="grid g4 mb16">${[['Users', D.users.length, `${D.users.filter(u => u.status === 'Active').length} active · ${D.users.filter(u => !u.mfa).length} without MFA`, 'users'], ['Roles', D.roles.length, 'Least-privilege by default', 'key'], ['Active policies', D.policies.filter(p => p.on).length, `${D.policies.length} defined`, 'shieldLock'], ['Audit events (24h)', '312', '2 denied · 1 failed sign-in', 'history']].map(([l, val, sub, i]) => `<div class="card" style="padding:14px 16px"><div class="row between"><span class="muted" style="font-size:12.5px">${l}</span><span class="faint">${ic(i)}</span></div><div style="font-size:22px;font-weight:500;margin-top:4px" class="tnum">${val}</div><div class="muted" style="font-size:12px">${sub}</div></div>`).join('')}</div>
    <div class="tabs">${GOV_TABS.map(([k, l, i]) => `<button class="${tab === k ? 'on' : ''}" data-a="go" data-to="governance/${k}">${ic(i)}${l}</button>`).join('')}</div>
    <div id="govBody"></div>`;
    ({ users: govUsers, roles: govRoles, groups: govGroups, policies: govPolicies, audit: govAudit, lineage: govLineage })[tab]();
  }
};
/* ---------- Users ---------- */
function govUsers() {
  $('#govBody').innerHTML = `<div class="card"><div class="card-h"><div><h3>Users</h3><div class="sub">Change a role inline — every change is written to the audit log</div></div><div class="input-ic" style="width:240px">${ic('search')}<input class="input sm" placeholder="Search users…" data-in="userSearch" aria-label="Search users"></div></div><div id="usersTbl"></div></div>`;
  renderUsers('');
}
function renderUsers(q) {
  q = (q || '').toLowerCase();
  $('#usersTbl').innerHTML = table('users', { keep: true, rows: D.users.filter(u => !q || (u.name + u.email + u.role + u.group).toLowerCase().includes(q)), pageSize: 10, sortK: 'last', dir: 1, cols: [
    { k: 'name', label: 'User', f: u => `<div class="cell-main"><span class="avatar ${u.name === S.user.name ? 'me' : ''}">${u.initials}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>` },
    { k: 'title', label: 'Title', f: u => `<span class="t2">${esc(u.title)}</span>` },
    { k: 'role', label: 'Role', f: u => u.name === S.user.name ? `<span class="badge b-blue">${u.role}</span>` : `<select class="select sm" style="width:150px" data-ch="userRole" data-id="${u.id}" aria-label="Role for ${esc(u.name)}">${D.roles.map(r => `<option value="${r}" ${r === u.role ? 'selected' : ''}>${r}</option>`).join('')}</select>` },
    { k: 'group', label: 'Group' },
    { k: 'last', label: 'Last active', f: u => u.status === 'Invited' ? '<span class="muted">Pending invite</span>' : fmt.ago(u.last) },
    { k: 'mfa', label: 'MFA', f: u => u.mfa ? `<span class="badge b-pos">${ic('check')}On</span>` : `<span class="badge b-warn">${ic('alert')}Off</span>` },
    { k: 'status', label: 'Status', f: u => `<span class="badge ${u.status === 'Active' ? 'b-pos' : u.status === 'Suspended' ? 'b-neg' : 'b-out'}">${u.status}</span>` },
    { k: 'x', label: '', sort: false, f: u => u.name === S.user.name ? '' : `<button class="btn btn-ghost btn-sm btn-icon" data-a="userMenuRow" data-id="${u.id}" aria-label="User actions">${ic('more')}</button>` }
  ] });
}
A.userSearch = el => renderUsers(el.value);
A.userRole = el => { const u = D.users.find(x => x.id === el.dataset.id), old = u.role; u.role = el.value; toast('Role updated', { sub: `${u.name}: ${old} → ${u.role}` }); addAudit('Role assigned', `${u.name} → ${u.role}`); };
A.userMenuRow = el => { const u = D.users.find(x => x.id === el.dataset.id); pop(el, `<div class="pop-h">${esc(u.name)}</div>${u.status === 'Invited' ? `<button class="mi" data-a="userAct" data-id="${u.id}" data-v="resend">${ic('mail')}Resend invitation</button>` : ''}<button class="mi" data-a="userAct" data-id="${u.id}" data-v="mfa">${ic('lock')}Require MFA reset</button><button class="mi" data-a="go" data-to="governance/audit">${ic('history')}View activity</button><div class="pop-sep"></div><button class="mi danger" data-a="userAct" data-id="${u.id}" data-v="${u.status === 'Suspended' ? 'restore' : 'suspend'}">${ic(u.status === 'Suspended' ? 'unlock' : 'xCircle')}${u.status === 'Suspended' ? 'Restore access' : 'Suspend user'}</button>`, { align: 'right', width: 220 }); };
A.userAct = el => {
  const u = D.users.find(x => x.id === el.dataset.id), a = el.dataset.v;
  if (a === 'suspend') { u.status = 'Suspended'; toast('User suspended', { type: 'warn', sub: `${u.name} · sessions revoked` }); addAudit('User suspended', u.name); }
  if (a === 'restore') { u.status = 'Active'; toast('Access restored', { sub: u.name }); addAudit('User restored', u.name); }
  if (a === 'mfa') { u.mfa = true; toast('MFA reset required at next sign-in', { type: 'info', sub: u.name }); addAudit('MFA reset', u.name); }
  if (a === 'resend') { toast('Invitation re-sent', { type: 'info', sub: u.email }); }
  refreshTable('users');
};
A.addUser = () => {
  modal({ title: 'Add user', sub: 'Invite a teammate to YADROO Demo Enterprise. They sign in with company SSO.', body: `<div class="form-grid">${fieldHTML('Full name', '<input class="input" name="uname" placeholder="e.g. Laylo Tosheva">', { msg: 'Enter the person’s full name.' })}${fieldHTML('Work email', '<input class="input" name="uemail" placeholder="name@novaretail.uz">', { msg: 'Use a valid @novaretail.uz email address.' })}${fieldHTML('Role', selectHTML('urole', D.roles, 'Business User'))}${fieldHTML('Group', selectHTML('ugroup', D.groups.map(g => g.name), 'Regional Managers'))}${fieldHTML('Job title', '<input class="input" name="utitle" placeholder="e.g. Regional Manager — Fergana">', { cls: 'full' })}</div>
    <div class="note mt16">${ic('info')}<span>Role grants capabilities; group grants data access. Regional Managers only see rows for their own region.</span></div>`,
    foot: `<label class="row" style="font-size:13px;gap:8px"><input type="checkbox" class="chk" checked name="usend">Send invitation email</label><div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="saveUser">${ic('userPlus')}Add user</button></div>` });
};
A.saveUser = () => {
  const m = $('.modal');
  if (!validate(m, [['uname', v => v.split(' ').filter(Boolean).length >= 2], ['uemail', v => /^[^\s@]+@novaretail\.uz$/i.test(v)]])) return;
  const name = $('[name=uname]', m).value.trim(), email = $('[name=uemail]', m).value.trim().toLowerCase();
  if (D.users.some(u => u.email === email)) { const f = $('[name=uemail]', m).closest('.field'); f.classList.add('err'); f.querySelector('.msg').textContent = 'A user with this email already exists.'; return; }
  const u = { id: uid('u'), name, email, role: $('[name=urole]', m).value, group: $('[name=ugroup]', m).value, title: $('[name=utitle]', m).value.trim() || '—', last: 0, status: 'Invited', mfa: false, initials: name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase() };
  D.users.push(u); closeModal(); addAudit('User invited', `${name} → ${u.role}`);
  if (S.route === 'governance' && (!S.params[0] || S.params[0] === 'users')) { TBL.users.sortK = 'last'; renderUsers(''); } else go('governance/users');
  toast('User added', { sub: `${name} · ${u.role} · invitation sent` });
};
/* ---------- Roles & permission matrix ---------- */
function govRoles() {
  $('#govBody').innerHTML = `<div class="card"><div class="card-h"><div><h3>Permission matrix</h3><div class="sub">Click a cell to grant or revoke. Admin permissions are locked.</div></div><div class="row" id="permBar">${GOV.permDirty ? permSaveBar() : '<span class="badge b-pos">' + ic('check') + 'All changes saved</span>'}</div></div>
    <div class="tbl-wrap"><table class="tbl perm-tbl"><thead><tr><th>Capability</th>${D.roles.map(r => `<th>${r}<div class="muted" style="font-weight:400;font-size:11px">${D.users.filter(u => u.role === r).length} users</div></th>`).join('')}</tr></thead><tbody>
    ${D.perms.map((p, pi) => `<tr><td class="strong">${p.label}</td>${p.v.map((on, ri) => `<td><button class="perm-cell ${on ? 'on' : ''} ${ri === 0 ? 'lock' : ''}" data-a="togglePerm" data-p="${pi}" data-r="${ri}" aria-label="${p.label} for ${D.roles[ri]}: ${on ? 'granted' : 'not granted'}" ${ri === 0 ? 'data-tip="Admin permissions are locked"' : ''}>${ic('check')}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
    <div class="grid g3 mt16">${[['Data Engineer', 'Builds and runs pipelines, manages sources and certifies datasets.'], ['Data Analyst', 'Queries data, builds dashboards and owns semantic metrics.'], ['Business User', 'Views dashboards and asks YADROO Intelligence within their data scope.']].map(([r, d]) => `<div class="card" style="padding:16px"><b style="font-weight:500">${r}</b><p class="muted" style="font-size:12.5px;margin-top:4px">${d}</p></div>`).join('')}</div>`;
}
const permSaveBar = () => `<span class="badge b-warn">Unsaved changes</span><button class="btn btn-sm" data-a="discardPerms">Discard</button><button class="btn btn-primary btn-sm" data-a="savePerms">${ic('save')}Save changes</button>`;
A.togglePerm = el => {
  const ri = +el.dataset.r; if (ri === 0) { toast('Admin permissions cannot be changed', { type: 'error', timeout: 2200 }); return; }
  if (!GOV.permBackup) GOV.permBackup = JSON.stringify(D.perms.map(p => p.v));
  const p = D.perms[+el.dataset.p]; p.v[ri] = p.v[ri] ? 0 : 1; el.classList.toggle('on', !!p.v[ri]);
  GOV.permDirty = true; $('#permBar').innerHTML = permSaveBar();
};
A.savePerms = el => { el.classList.add('loading'); setTimeout(() => { GOV.permDirty = false; GOV.permBackup = null; $('#permBar').innerHTML = `<span class="badge b-pos">${ic('check')}All changes saved</span>`; toast('Permissions updated', { sub: 'Changes apply to new sessions within 60 seconds' }); addAudit('Permissions changed', 'Permission matrix'); }, 500); };
A.discardPerms = () => { const b = JSON.parse(GOV.permBackup); D.perms.forEach((p, i) => p.v = b[i]); GOV.permDirty = false; GOV.permBackup = null; govRoles(); toast('Changes discarded', { type: 'info', timeout: 1800 }); };
/* ---------- Groups & ownership ---------- */
function govGroups() {
  $('#govBody').innerHTML = `<div class="grid g3">${D.groups.map(g => `<div class="card" style="padding:16px"><div class="row" style="gap:10px"><span class="thumb">${ic(g.icon)}</span><div><b style="font-weight:500">${g.name}</b><div class="muted" style="font-size:12px">${D.users.filter(u => u.group === g.name).length} members</div></div></div><p class="t2" style="font-size:13px;margin-top:10px">${g.desc}</p><div class="row between mt12" style="font-size:12px"><span class="tag">${g.access}</span><span class="row" style="gap:-4px">${D.users.filter(u => u.group === g.name).slice(0, 4).map(u => `<span class="avatar sm" style="margin-left:-6px;border:2px solid var(--surface)">${u.initials}</span>`).join('')}</span></div></div>`).join('')}</div>
  <div class="card mt16"><div class="card-h"><div><h3>Data ownership</h3><div class="sub">Every domain has an accountable owner and a steward</div></div></div>${table('owners', { rows: [['Sales', 'Dilnoza Yusupova', 'Bekzod Tursunov', 4, 'Certified'], ['Finance', 'Shahnoza Kadirova', 'Nodira Saidova', 2, 'Certified'], ['Inventory', 'Rustam Abdullaev', 'Timur Rakhimov', 2, 'Certified'], ['Marketing', 'Malika Ergasheva', 'Jasur Alimov', 1, 'Certified'], ['Customers', 'Dilnoza Yusupova', 'Bekzod Tursunov', 2, 'PII · restricted']].map((r, i) => ({ id: 'o' + i, dom: r[0], own: r[1], stew: r[2], n: r[3], st: r[4] })), cols: [{ k: 'dom', label: 'Domain', f: r => `<b style="font-weight:500">${r.dom}</b>` }, { k: 'own', label: 'Owner' }, { k: 'stew', label: 'Steward' }, { k: 'n', label: 'Datasets', r: 1 }, { k: 'st', label: 'Status', f: r => `<span class="badge ${r.st.startsWith('PII') ? 'b-warn' : 'b-pos'}">${r.st}</span>` }] })}</div>`;
}
/* ---------- Policies ---------- */
function govPolicies() {
  $('#govBody').innerHTML = `<div class="row between mb16" style="margin-bottom:14px"><span class="muted" style="font-size:13px">Policies are enforced in SQL, dashboards, exports and AI answers alike.</span><button class="btn btn-sm" data-a="newPolicy">${ic('plus')}New policy</button></div><div class="col gap12" id="polList">${D.policies.map(policyCard).join('')}</div>`;
}
function policyCard(p) { return `<div class="card" style="padding:16px;display:flex;gap:14px;align-items:center"><span class="thumb" style="${p.on ? 'background:var(--blue-wash);color:var(--blue-text)' : ''}">${ic(p.type === 'AI guardrail' ? 'sparkles' : p.type === 'Column masking' ? 'eye' : p.type === 'Row filter' ? 'filter' : p.type === 'Export control' ? 'download' : p.type === 'Authentication' ? 'lock' : 'clock')}</span><div style="flex:1;min-width:0"><div class="row wrap"><b style="font-weight:500">${esc(p.name)}</b><span class="badge ${p.type === 'AI guardrail' ? 'b-ai' : 'b-out'}">${p.type}</span></div><div class="muted" style="font-size:12.5px;margin-top:3px"><span class="mono">${esc(p.scope)}</span> · ${esc(p.applies)}</div></div><span class="badge ${p.on ? 'b-pos' : 'b-out'}">${p.on ? 'Enforced' : 'Disabled'}</span><span class="switch"><input type="checkbox" ${p.on ? 'checked' : ''} data-ch="togglePolicy" data-id="${p.id}" aria-label="Toggle ${esc(p.name)}"><i></i></span></div>`; }
A.togglePolicy = el => { const p = D.policies.find(x => x.id === el.dataset.id); p.on = el.checked; $('#polList').innerHTML = D.policies.map(policyCard).join(''); toast(`Policy ${p.on ? 'enforced' : 'disabled'}`, { type: p.on ? 'success' : 'warn', sub: p.name }); addAudit('Policy updated', p.name); };
A.newPolicy = () => {
  modal({ title: 'New access policy', body: `<div class="form-grid">${fieldHTML('Policy name', '<input class="input" name="pname" placeholder="e.g. Mask supplier costs">', { cls: 'full', msg: 'Name is required.' })}${fieldHTML('Type', selectHTML('ptype', ['Column masking', 'Row filter', 'Export control', 'Access expiry', 'AI guardrail', 'Authentication'], 'Column masking'))}${fieldHTML('Applies to', selectHTML('papp', ['All roles except Admin', 'Business User', 'Data Analyst', 'Regional Managers', 'All users'], 'All roles except Admin'))}${fieldHTML('Scope', '<input class="input mono" name="pscope" placeholder="silver.product_catalog.unit_cost">', { cls: 'full', msg: 'Specify a table, column or feature.' })}</div>`, foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="savePolicy">Create policy</button></div>` });
};
A.savePolicy = () => { const m = $('.modal'); if (!validate(m, [['pname', v => v.length > 2], ['pscope', v => v.length > 2]])) return; const p = { id: uid('pol'), name: $('[name=pname]', m).value.trim(), type: $('[name=ptype]', m).value, scope: $('[name=pscope]', m).value.trim(), applies: $('[name=papp]', m).value, on: true }; D.policies.unshift(p); closeModal(); govPolicies(); toast('Policy created and enforced', { sub: p.name }); addAudit('Policy created', p.name); };
/* ---------- Audit log ---------- */
function govAudit() {
  $('#govBody').innerHTML = `<div class="card"><div class="card-h"><div><h3>Audit log</h3><div class="sub">Immutable record of access, data and administrative events · retained 400 days</div></div><div class="row wrap">${selectHTML('af', [['all', 'All events'], ['access', 'Access & sign-in'], ['data', 'Data & queries'], ['ai', 'AI'], ['admin', 'Administration']], GOV.auditF, 'data-ch="auditFilter" aria-label="Event type"').replace('class="select"', 'class="select sm" style="width:auto"')}<div class="input-ic" style="width:200px">${ic('search')}<input class="input sm" placeholder="Search…" value="${esc(GOV.auditQ)}" data-in="auditSearch" aria-label="Search audit log"></div><button class="btn btn-sm" data-a="exportAudit">${ic('download')}Export</button></div></div><div id="auditTbl"></div></div>`;
  renderAudit();
}
function auditType(a) { return /sign-in|access|export|denied/i.test(a.action) ? 'access' : /ai /i.test(a.action) ? 'ai' : /role|policy|permission|user|mfa|incident/i.test(a.action) ? 'admin' : 'data'; }
function auditRows() { const q = GOV.auditQ.toLowerCase(); return D.audit.filter(a => (GOV.auditF === 'all' || auditType(a) === GOV.auditF) && (!q || (a.user + a.action + a.res).toLowerCase().includes(q))); }
function renderAudit() {
  const el = $('#auditTbl'); if (!el) return;
  el.innerHTML = table('audit', { rows: auditRows(), pageSize: 10, sortK: 'ts', emptyIcon: 'history', emptyTitle: 'No events match', cols: [
    { k: 'ts', label: 'Time', f: a => `<span class="tnum t2">${fmt.stamp(a.ts)}</span>`, sv: a => a.ts.getTime() },
    { k: 'user', label: 'Actor', f: a => `<span class="row"><span class="avatar sm ${a.user === 'YADROO Intelligence' ? '' : ''}" style="${a.user === 'YADROO Intelligence' ? 'background:linear-gradient(135deg,#8B5CF6,#0056FF)' : ''}">${a.user === 'YADROO Intelligence' ? ic('sparkles') : a.user.split(' ').map(x => x[0]).join('').slice(0, 2)}</span>${esc(a.user)}</span>` },
    { k: 'action', label: 'Action', f: a => `<span class="strong">${esc(a.action)}</span>` },
    { k: 'res', label: 'Resource', f: a => `<span class="mono t2" style="font-size:12px">${esc(a.res)}</span>` },
    { k: 'ip', label: 'IP address', f: a => `<span class="mono muted" style="font-size:12px">${a.ip}</span>` },
    { k: 'result', label: 'Result', f: a => `<span class="badge ${a.result === 'ok' ? 'b-pos' : a.result === 'denied' ? 'b-warn' : 'b-neg'}">${a.result === 'ok' ? 'Success' : a.result === 'denied' ? 'Denied' : 'Failed'}</span>` }
  ] });
}
A.auditFilter = el => { GOV.auditF = el.value; renderAudit(); };
A.auditSearch = el => { GOV.auditQ = el.value; renderAudit(); };
A.exportAudit = () => { const rows = auditRows(); downloadFile('yadroo_audit_log.csv', toCSV([{ k: 'ts', label: 'timestamp', csv: r => r.ts.toISOString() }, { k: 'user', label: 'actor' }, { k: 'action', label: 'action' }, { k: 'res', label: 'resource' }, { k: 'ip', label: 'ip' }, { k: 'result', label: 'result' }], rows)); toast('Audit log exported', { sub: `${rows.length} events · yadroo_audit_log.csv` }); addAudit('Export requested', 'Audit log'); };
/* ---------- Lineage ---------- */
const LIN = {
  cols: ['Sources', 'Pipelines', 'Datasets', 'Dashboards', 'AI'],
  nodes: [
    ['s1', 0, '1C ERP', 'ERP · OData', 'plug'], ['s2', 0, 'MySQL · POS', '24 branches · CDC', 'plug'], ['s3', 0, 'HubSpot CRM', 'REST · OAuth', 'plug'], ['s4', 0, 'SQL Server · WMS', 'Needs attention', 'plug', 'warn'], ['s5', 0, 'Marketing APIs', 'Meta · Google · Telegram', 'plug'],
    ['p1', 1, 'Retail Sales Ingestion', 'Every 15 min', 'workflow'], ['p2', 1, 'Customer Data Sync', 'Hourly', 'workflow'], ['p3', 1, 'Inventory Transformation', 'Failed 22 min ago', 'workflow', 'fail'], ['p4', 1, 'Marketing Attribution', 'Daily 02:00', 'workflow'], ['p5', 1, 'Financial Reporting', 'Daily 06:00', 'workflow'],
    ['d1', 2, 'silver.sales_transactions', 'Silver · 182.9M rows', 'table'], ['d2', 2, 'silver.customer_profiles', 'Silver · PII masked', 'table'], ['d3', 2, 'gold.sales_daily', 'Gold · certified', 'table'], ['d4', 2, 'gold.inventory_snapshot', 'Gold · stale', 'table', 'warn'], ['d5', 2, 'gold.marketing_campaigns', 'Gold · certified', 'table'], ['d6', 2, 'gold.branch_performance', 'Gold · certified', 'table'],
    ['b1', 3, 'Executive Overview', 'Dashboard', 'chart'], ['b2', 3, 'Retail Performance', 'Dashboard', 'chart'], ['b3', 3, 'Inventory Intelligence', 'Dashboard', 'chart'], ['b4', 3, 'Marketing ROI', 'Dashboard', 'chart'], ['b5', 3, 'Financial Overview', 'Dashboard', 'chart'],
    ['a1', 4, 'YADROO Intelligence', 'Certified data only', 'sparkles']
  ],
  edges: [['s1', 'p5'], ['s2', 'p1'], ['s3', 'p2'], ['s4', 'p3'], ['s5', 'p4'], ['p1', 'd1'], ['p2', 'd2'], ['d1', 'd3'], ['d2', 'd3'], ['p3', 'd4'], ['p4', 'd5'], ['p5', 'd6'], ['d1', 'd6'], ['d3', 'b1'], ['d3', 'b2'], ['d6', 'b2'], ['d4', 'b3'], ['d5', 'b4'], ['d6', 'b5'], ['d3', 'b5'], ['d3', 'a1'], ['d4', 'a1'], ['d5', 'a1'], ['d6', 'a1'], ['d2', 'a1']]
};
function govLineage() {
  $('#govBody').innerHTML = `<div class="card"><div class="card-h"><div><h3>End-to-end lineage</h3><div class="sub">Source → Pipeline → Dataset → Dashboard → AI Assistant · click any node to trace it</div></div><div class="row"><button class="btn btn-sm" data-a="linReset">${ic('refresh')}Reset</button><button class="btn btn-sm" data-a="linImpact">${ic('alert')}Show impact of WMS failure</button></div></div>
    <div class="lin-wrap" style="padding:0 20px 20px"><div class="lin-canvas" id="linCanvas"></div></div>
    <div id="linInfo" style="border-top:1px solid var(--border);padding:14px 20px"></div></div>`;
  drawLineage(); linInfo();
}
function drawLineage() {
  const c = $('#linCanvas'); if (!c) return;
  const colX = i => 8 + i * 212, nodeH = 52, gap = 14, H = 440, pos = {};
  LIN.cols.forEach((_, ci) => { const list = LIN.nodes.filter(n => n[1] === ci), tot = list.length * nodeH + (list.length - 1) * gap, y0 = 30 + (H - 30 - tot) / 2; list.forEach((n, i) => pos[n[0]] = { x: colX(ci), y: y0 + i * (nodeH + gap) }); });
  const hl = linTrace(GOV.linSel);
  c.classList.toggle('focus', !!GOV.linSel);
  c.innerHTML = LIN.cols.map((h, i) => `<div class="lin-col-h" style="left:${colX(i)}px">${h}</div>`).join('') +
    `<svg class="lin-edges" width="1060" height="${H}">${LIN.edges.map(([a, b]) => { const p = pos[a], q = pos[b], x1 = p.x + 184, y1 = p.y + nodeH / 2, x2 = q.x, y2 = q.y + nodeH / 2; return `<path class="${hl.edges.has(a + '>' + b) ? 'hl' : ''}" d="M${x1},${y1} C${x1 + 16},${y1} ${x2 - 16},${y2} ${x2},${y2}"/>`; }).join('')}</svg>` +
    LIN.nodes.map(n => `<div class="lin-node ${n[0] === GOV.linSel ? 'sel' : hl.nodes.has(n[0]) ? 'hl' : ''} ${n[1] === 4 ? 'ai' : ''}" data-a="linSelect" data-id="${n[0]}" style="left:${pos[n[0]].x}px;top:${pos[n[0]].y}px" role="button" tabindex="0"><b>${esc(n[2])}</b><small>${n[5] ? `<span class="${n[5] === 'fail' ? 'neg' : ''}" style="${n[5] === 'warn' ? 'color:var(--orange-text)' : ''}">${ic(n[5] === 'fail' ? 'xCircle' : 'alert')}</span>` : ic(n[4])}${esc(n[3])}</small></div>`).join('');
}
function linTrace(id) {
  const nodes = new Set(), edges = new Set(); if (!id) return { nodes, edges };
  const walk = (cur, dir) => LIN.edges.forEach(([a, b]) => { if (dir > 0 && a === cur && !edges.has(a + '>' + b)) { edges.add(a + '>' + b); nodes.add(b); walk(b, 1); } if (dir < 0 && b === cur && !edges.has(a + '>' + b)) { edges.add(a + '>' + b); nodes.add(a); walk(a, -1); } });
  walk(id, 1); walk(id, -1); return { nodes, edges };
}
function linInfo() {
  const el = $('#linInfo'); if (!el) return;
  if (!GOV.linSel) { el.innerHTML = `<div class="row" style="gap:10px;font-size:13px">${ic('info')}<span class="t2">Select a node to see everything upstream and downstream of it. YADROO traces lineage automatically from pipeline SQL — no manual documentation.</span></div>`; return; }
  const n = LIN.nodes.find(x => x[0] === GOV.linSel), t = linTrace(GOV.linSel), up = LIN.nodes.filter(x => t.nodes.has(x[0]) && x[1] < n[1]), down = LIN.nodes.filter(x => t.nodes.has(x[0]) && x[1] > n[1]);
  el.innerHTML = `<div class="grid g3" style="gap:20px"><div><div class="eyebrow" style="margin-bottom:4px">${LIN.cols[n[1]]}</div><b style="font-weight:500;font-size:15px">${esc(n[2])}</b><div class="muted" style="font-size:12.5px">${esc(n[3])}</div>${n[5] ? `<div class="note warn mt8" style="font-size:12.5px;padding:8px 10px">${ic('alert')}<span>${n[5] === 'fail' ? 'Last run failed — downstream data is stale.' : 'Health issue detected upstream of consumers.'}</span></div>` : ''}</div>
    <div><div class="lbl" style="margin-bottom:6px">Upstream (${up.length})</div><div class="row wrap gap4">${up.map(x => `<span class="ml-node">${esc(x[2])}</span>`).join('') || '<span class="muted" style="font-size:12.5px">Origin node</span>'}</div></div>
    <div><div class="lbl" style="margin-bottom:6px">Downstream impact (${down.length})</div><div class="row wrap gap4">${down.map(x => `<span class="ml-node">${esc(x[2])}</span>`).join('') || '<span class="muted" style="font-size:12.5px">End consumer</span>'}</div></div></div>`;
}
A.linSelect = el => { GOV.linSel = GOV.linSel === el.dataset.id ? null : el.dataset.id; drawLineage(); linInfo(); };
A.linReset = () => { GOV.linSel = null; drawLineage(); linInfo(); };
A.linImpact = () => { GOV.linSel = 's4'; drawLineage(); linInfo(); toast('Impact analysis', { type: 'warn', sub: 'WMS failure affects 1 pipeline, 1 dataset, 1 dashboard and AI answers' }); };

export { GOV, GOV_TABS, govUsers, renderUsers, govRoles, permSaveBar, govGroups, govPolicies, policyCard, govAudit, auditType, auditRows, renderAudit, LIN, govLineage, drawLineage, linTrace, linInfo };
