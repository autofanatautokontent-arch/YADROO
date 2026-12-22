import { G } from '../core/registry.js';
import { $, $$, LS, clamp, esc, uid } from '../core/utils.js';
import { ic, logoMark } from '../core/icons.js';
import { S, WORKSPACES, curWS } from '../core/state.js';
import { A } from '../core/actions.js';
import { toast } from '../core/toasts.js';
import { closeDrawer, closeModal, closePop, hideTip, modal, pop } from '../core/overlays.js';
import { emptyState, fieldHTML, selectHTML, validate } from '../core/table.js';
import { langSeg, tr } from '../i18n/i18n.js';
import { pruneCharts } from '../core/charts.js';
import { D } from '../data/demo-nova-retail.js';
import { T } from '../data/industry-packs.js';
import { P, curRole } from '../data/retail-nova-retail.js';
import { MVP } from '../core/mvp.js';
import { curPlan, hasFeature } from '../core/plan.js';

/* ==========================================================================
   Application shell — sidebar, top bar, router, menus, search, palette
   ========================================================================== */
const PAGES = {};
const NAV = [
  { sec: null, items: [['overview', 'Overview', 'overview']] },
  { sec: 'Data', items: [['sources', 'Data Sources', 'plug'], ['pipelines', 'Pipelines', 'workflow'], ['lakehouse', 'Lakehouse', 'layers']] },
  { sec: 'Analytics', items: [['sql', 'SQL Workspace', 'terminal'], ['dashboards', 'Dashboards', 'chart']] },
  { sec: 'Intelligence', items: [['ai', 'AI Intelligence', 'sparkles']] },
  { sec: ['Expansion', 'Kengayish', 'Расширение'], items: [['fil', 'FIL', 'mapPin']] },
  { sec: 'Trust', items: [['catalog', 'Data Catalog', 'book'], ['quality', 'Data Quality', 'badge'], ['governance', 'Governance', 'shieldLock']] },
  { sec: 'Workspace', items: [['alerts', 'Alerts & Telegram', 'bell'], ['settings', 'Settings', 'settings']] }
];
const NAV_FLAT = NAV.flatMap(g => g.items);
/* Rahbar (executive) mode: 5 plain-language sections; technical modules stay reachable in Mutaxassis mode */
const NAV_EXEC = [
  { sec: null, items: [['overview', ['Home', 'Bosh sahifa', 'Главная'], 'overview'], ['dashboards', ['Reports', 'Hisobotlar', 'Отчёты'], 'chart'], ['ai', ['AI Assistant', 'AI yordamchi', 'ИИ-ассистент'], 'sparkles'], ['sources', ['Connections', 'Ulanishlar', 'Подключения'], 'plug'], ['alerts', ['Telegram alerts', 'Telegram ogohlantirish', 'Telegram-уведомления'], 'bell']] },
  { sec: ['Expansion', 'Kengayish', 'Расширение'], items: [['fil', ['Branch expansion (FIL)', 'Filial ochish (FIL)', 'Открытие филиала (FIL)'], 'mapPin']] },
  { sec: ['Workspace', 'Ish maydoni', 'Рабочее пространство'], items: [['roi', ['ROI calculator', 'ROI hisob-kitobi', 'Расчёт ROI'], 'calculator'], ['settings', ['Settings', 'Sozlamalar', 'Настройки'], 'settings']] }
];
const TECH_PAGES = ['pipelines', 'lakehouse', 'sql', 'catalog', 'quality', 'governance'];
const isExec = () => S.mode === 'exec';
/* In MVP mode the company, user and business pages stay the same in both modes;
   Expert mode only adds the technical tools on top. */
const BIZ_PAGES = ['overview', 'dashboards', 'ai', 'alerts', 'fil'];
const biz = () => isExec() || MVP;
const bizPage = id => (isExec() || (MVP && BIZ_PAGES.includes(id))) && G.XP[id];
const pageTitle = (id, page) => bizPage(id) ? T(G.XP[id].title) : page.title;
const lbl = x => Array.isArray(x) ? T(x) : x;
function modeSwitch() {
  return `<div class="mode-card" data-noi18n><div class="mc-lbl">${T(['View mode', 'Koʻrinish rejimi', 'Режим просмотра'])}</div><div class="mode-seg" role="tablist" aria-label="View mode">
    <button class="${isExec() ? 'on' : ''}" data-a="setMode" data-v="exec" data-tip="${T(['Simple view for executives', 'Rahbarlar uchun sodda koʻrinish', 'Простой вид для руководителя'])}">${ic('overview')}<span>${T(['Executive', 'Rahbar', 'Директор'])}</span></button>
    <button class="${!isExec() ? 'on' : ''}" data-a="setMode" data-v="pro" data-tip="${T(['All technical tools for data teams', 'Data jamoasi uchun barcha texnik vositalar', 'Все технические инструменты'])}">${ic('terminal')}<span>${T(['Expert', 'Mutaxassis', 'Эксперт'])}</span></button></div></div>`;
}

function navExtra(id) {
  if (id === 'fil') return hasFeature('fil') ? '' : `<em class="nav-lock" data-tip="${T(['Opens on the Pro plan', 'Pro tarifida ochiladi', 'Открывается на тарифе Pro'])}">${ic('lock')}</em>`;
  if (isExec()) return id === 'ai' ? '<span class="nav-badge">AI</span>' : '';
  if (id === 'sources') return `<span class="nav-count">${D.sourceCatalog.filter(s => s.status !== 'off').length}</span>`;
  if (id === 'pipelines' && D.pipelines.some(p => p.status === 'failed')) return '<span class="nav-dot" title="1 failed pipeline"></span>';
  if (id === 'ai') return '<span class="nav-badge">AI</span>';
  if (id === 'quality') { const n = D.incidents.filter(i => i.status !== 'Resolved').length; return n ? `<span class="nav-count">${n}</span>` : ''; }
  return '';
}
function renderSidebar() {
  const ws = curWS();
  $('#sidebar').innerHTML = `
  <div class="sb-head"><a class="brand" href="#/overview" aria-label="YADROO Data — Overview">${logoMark(28)}<span class="brand-word" data-noi18n>YADROO<span>DATA</span></span></a></div>
  <nav class="sb-nav">${(isExec() ? NAV_EXEC : NAV).map(g => `${g.sec ? `<div class="sb-sec">${lbl(g.sec)}</div>` : ''}${g.items.map(([id, label, icon]) => (bizPage(id) ? [id, G.XP[id].title, icon] : [id, label, icon])).map(([id, label, icon]) => `<a class="nav-item ${S.route === id ? 'active' : ''}" href="#/${id}" data-nav="${id}" data-tip="${lbl(label)}">${ic(icon)}<span>${lbl(label)}</span>${navExtra(id)}</a>`).join('')}`).join('')}</nav>
  <div class="sb-foot">
    ${modeSwitch()}
    ${isExec() ? '' : `<div class="plan-card"><div class="pc-top"><b data-noi18n>${T(['Plan', 'Tarif', 'Тариф'])}: ${curPlan().name}</b><span>${ws.env}</span></div><div class="pc-bar"><i style="width:68%"></i></div><div class="pc-sub"><span>Compute 68% used</span><span>86/120 seats</span></div></div>`}
    ${isExec() ? '' : `<button class="sb-help" data-a="openHelp" data-tip="Help center">${ic('help')}<span>Help center</span></button>`}
    ${biz() ? `<button class="ws-btn" data-a="indMenu" data-tip="${T(['Change industry', 'Sohani almashtirish', 'Сменить отрасль'])}" data-noi18n><div class="ws-logo">${P().logo}</div><div class="ws-meta"><b>${esc(P().company)}</b><small>${T(P().name)}</small></div>${ic('chevsUD', 'chev')}</button>
    <button class="me-btn" data-a="userMenu" data-tip="${esc(G.meName())}" data-noi18n><div class="avatar me">${G.meInit()}</div><div class="me-meta"><b>${esc(G.meName())}</b><small>${T(curRole().l)}</small></div>${ic('more', 'chev')}</button>` : `<button class="ws-btn" data-a="wsMenu" data-tip="Switch workspace"><div class="ws-logo">${ws.logo}</div><div class="ws-meta"><b>${esc(ws.name)}</b><small>${esc(ws.org)} · ${ws.env}</small></div>${ic('chevsUD', 'chev')}</button>
    <button class="me-btn" data-a="userMenu" data-tip="${esc(S.user.name)}"><div class="avatar me">${S.user.initials}</div><div class="me-meta"><b>${esc(S.user.name)}</b><small>${esc(S.user.role)}</small></div>${ic('more', 'chev')}</button>`}
  </div>`;
}
function unreadCount() { return D.notifs.filter(n => n.unread).length; }
function renderTopbar() {
  const ws = curWS(), n = biz() ? G.X.unread : unreadCount();
  $('#topbar').innerHTML = `
  <button class="icon-btn" data-a="toggleSidebar" aria-label="Toggle navigation" data-tip="Toggle sidebar"><span class="tb-ic-d">${ic('panelLeft')}</span><span class="tb-ic-m">${ic('menu')}</span></button>
  <nav class="crumbs" aria-label="Breadcrumb">
    ${biz() ? G.indButton() : `<button class="crumb-ws" data-a="wsMenu"><span class="ws-logo">${ws.logo}</span><span class="ws-name">${esc(ws.name)}</span>${ws.id !== 'prod' ? `<span class="env-badge">${ws.env}</span>` : ''}${ic('chevDown', 'chev')}</button>`}
    <span class="crumb-sep first">/</span><span class="crumb-page" id="crumbPage"></span><span class="crumb-sep sub" id="crumbSep2">/</span><span class="crumb-sub" id="crumbSub"></span>
  </nav>
  <div class="tb-spacer"></div>
  <div class="gsearch" id="gsearch">${ic('search')}<input id="gsInput" type="search" placeholder="${biz() ? T(['Search reports, units…', 'Hisobot, filial qidirish…', 'Поиск отчётов…']) : 'Search data, dashboards…'}" data-in="gsearch" autocomplete="off" aria-label="Global search"><span class="kbd">/</span><div id="gsResults" class="gs-results hide"></div></div>
  ${G.syncChip ? G.syncChip() : ''}${biz() ? G.curSeg() : ''}${langSeg()}
  ${isExec() ? '' : `<button class="icon-btn" data-a="openPalette" data-tip="Command palette  ⌘K" aria-label="Command palette">${ic('command')}</button>`}
  <button class="icon-btn tb-hide-m" data-a="toggleTheme" data-tip="Toggle light / dark" aria-label="Toggle theme" id="themeBtn">${ic(S.theme === 'dark' ? 'sun' : 'moon')}</button>
  <button class="icon-btn" data-a="notifMenu" data-tip="Notifications" aria-label="Notifications" id="bellBtn">${ic('bell')}${n ? `<span class="dot">${n}</span>` : ''}</button>
  ${isExec() ? '' : `<button class="icon-btn tb-hide-m" data-a="openHelp" data-tip="Help" aria-label="Help">${ic('help')}</button>`}
  <button class="tb-avatar" data-a="userMenu" aria-label="Account menu"><div class="avatar me">${G.meInit()}</div></button>`;
  const gi = $('#gsInput');
  gi.addEventListener('focus', () => A.gsearch(gi));
  gi.addEventListener('blur', () => setTimeout(() => $('#gsResults') && $('#gsResults').classList.add('hide'), 180));
  gi.addEventListener('keydown', e => { if (e.key === 'Enter') { const f = $('#gsResults .mi'); if (f) f.click(); gi.blur(); } if (e.key === 'Escape') gi.blur(); });
  setCrumb();
}
function setCrumb(page, sub) {
  if (page != null) { S.crumb = [page, sub || '']; }
  const [p, s] = S.crumb || ['Overview', ''];
  const cp = $('#crumbPage'); if (!cp) return;
  cp.textContent = p; $('#crumbSub').textContent = s; $('#crumbSep2').style.display = s ? '' : 'none';
}

/* ---------- Router ---------- */
function route() {
  let h = location.hash.replace(/^#\/?/, '');
  try { h = decodeURIComponent(h); } catch (e) { /* keep raw */ }
  const [id0, ...params] = (h || 'overview').split('/');
  const id = (PAGES[id0] || (isExec() && G.XP[id0])) ? id0 : 'overview';
  S.route = id; S.params = params;
  closePop(); closeDrawer(); hideTip(); if (!S.keepModal) closeModal(true);
  const v = $('#view'); const page = bizPage(id) || PAGES[id];
  v.className = 'view' + (page.full ? ' full' : '');
  v.style.animation = 'none'; void v.offsetHeight; v.style.animation = '';
  v.innerHTML = '';
  page.render(v, params);
  pruneCharts();
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.nav === id));
  setCrumb(pageTitle(id, page), page.crumb ? page.crumb(params) : '');
  document.title = tr(pageTitle(id, page)) + ' · YADROO Data';
  if (isExec() && TECH_PAGES.includes(id)) v.insertAdjacentHTML('afterbegin', `<div class="note tech-note">${ic('info')}<div data-noi18n><b>${T(['This is a technical section', 'Bu texnik boʻlim', 'Это технический раздел'])}</b><span>${T(['It is built for the data team. Switch to Expert mode to see all tools in the menu.', 'U data jamoasi uchun. Barcha vositalarni menyuda koʻrish uchun Mutaxassis rejimiga oʻting.', 'Раздел для data-команды. Включите режим эксперта, чтобы видеть все инструменты.'])}</span></div><button class="btn btn-sm" data-a="setMode" data-v="pro" data-noi18n>${T(['Switch to Expert', 'Mutaxassis rejimiga oʻtish', 'Режим эксперта'])}</button></div>`);
  window.scrollTo(0, 0);
  A.closeMobileNav();
}
A.setMode = el => {
  const m = el.dataset.v; if (m === S.mode) return;
  S.mode = m; LS.set('mode', m); document.documentElement.dataset.mode = m; G.applyBrand();
  renderSidebar(); renderTopbar();
  if (m === 'exec' && TECH_PAGES.includes(S.route)) go('overview'); else route();
  toast(m === 'exec' ? T(['Executive mode', 'Rahbar rejimi', 'Режим руководителя']) : T(['Expert mode', 'Mutaxassis rejimi', 'Режим эксперта']), { type: 'info', sub: m === 'exec' ? T(['Simple menu for your industry.', 'Sohangiz uchun sodda menyu.', 'Простое меню для вашей отрасли.']) : T(['All technical tools are now in the menu.', 'Barcha texnik vositalar endi menyuda.', 'Все технические инструменты теперь в меню.']) });
};
function go(path) { const t = '#/' + path; if (location.hash === t) route(); else location.hash = t; }
window.addEventListener('hashchange', route);
A.go = el => go(el.dataset.to);

/* ---------- Sidebar, theme ---------- */
A.toggleSidebar = () => {
  const app = $('#app');
  if (innerWidth <= 900) { if (app.classList.contains('drawer-open')) return A.closeMobileNav(); app.classList.add('drawer-open'); const s = document.createElement('div'); s.className = 'sb-scrim'; s.onclick = A.closeMobileNav; document.body.appendChild(s); return; }
  S.collapsed = !S.collapsed; app.classList.toggle('collapsed', S.collapsed); LS.set('collapsed', S.collapsed); hideTip();
};
A.closeMobileNav = () => { $('#app').classList.remove('drawer-open'); $$('.sb-scrim').forEach(s => s.remove()); };
function applyTheme(t) {
  S.theme = t; document.documentElement.dataset.theme = t; LS.set('theme', t);
  const b = $('#themeBtn'); if (b) b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon');
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = t === 'dark' ? '#0A0F1F' : '#F1F5FF';
  $$('[data-theme-opt]').forEach(o => o.classList.toggle('on', o.dataset.themeOpt === t));
  const sw = $('#themeSwitch'); if (sw) sw.checked = t === 'dark';
}
A.toggleTheme = () => { applyTheme(S.theme === 'dark' ? 'light' : 'dark'); toast(S.theme === 'dark' ? 'Dark mode on' : 'Light mode on', { type: 'info' }); };
A.setTheme = el => applyTheme(el.dataset.themeOpt);

/* ---------- Workspace switcher ---------- */
A.wsMenu = el => {
  pop(el, `<div class="pop-h">Workspaces</div>${WORKSPACES.map(w => `<button class="mi ${w.id === S.workspace ? 'on' : ''}" data-a="switchWS" data-id="${w.id}"><span class="ws-logo" style="width:26px;height:26px;font-size:10px">${w.logo}</span><span style="min-width:0"><span style="display:block;color:var(--text);font-weight:500">${esc(w.name)}</span><small class="muted">${w.org} · ${w.env}</small></span><span class="mi-r">${w.id === S.workspace ? ic('check') : ''}</span></button>`).join('')}<div class="pop-sep"></div><button class="mi" data-a="newWorkspace">${ic('plus')}Create workspace</button><button class="mi" data-a="go" data-to="settings/workspace">${ic('settings')}Workspace settings</button>`, { width: 300 });
};
A.switchWS = el => {
  if (el.dataset.id === S.workspace) return;
  S.workspace = el.dataset.id; const w = curWS();
  renderSidebar(); renderTopbar(); route();
  toast(`Switched to ${w.name}`, { type: 'info', sub: `${w.env} environment · demo data shared across workspaces` });
};
A.newWorkspace = () => {
  modal({ title: 'Create workspace', sub: 'Workspaces isolate data, users and compute for a team or environment.', size: 'sm',
    body: `<div class="col gap12">${fieldHTML('Workspace name', '<input class="input" name="wsname" placeholder="e.g. Nova Retail — Finance">')}${fieldHTML('Environment', selectHTML('wsenv', ['Development', 'Staging', 'Sandbox'], 'Sandbox'))}</div>`,
    foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="createWorkspace">Create workspace</button></div>` });
};
A.createWorkspace = () => {
  const m = $('.modal'); if (!validate(m, [['wsname', v => v.length > 2, 'Enter at least 3 characters.']])) return;
  const name = $('[name=wsname]', m).value.trim(), env = $('[name=wsenv]', m).value;
  const id = uid('ws'); WORKSPACES.push({ id, name, org: 'Nova Retail Group', env, logo: name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'WS' });
  closeModal(); S.workspace = id; renderSidebar(); renderTopbar(); route();
  toast('Workspace created', { sub: `${name} · ${env}` });
};

/* ---------- User menu & sign-out ---------- */
A.userMenu = el => {
  pop(el, `<div style="display:flex;gap:10px;align-items:center;padding:10px 10px 8px"><div class="avatar me">${S.user.initials}</div><div><b style="font-weight:500;display:block">${esc(S.user.name)}</b><small class="muted">${esc(S.user.email)}</small></div></div><div class="pop-sep"></div>
  <button class="mi" data-a="go" data-to="settings/organization">${ic('user')}Profile & organization</button>
  <button class="mi" data-a="go" data-to="settings/notifications">${ic('bell')}Notification preferences</button>
  <button class="mi" data-a="toggleTheme">${ic(S.theme === 'dark' ? 'sun' : 'moon')}${S.theme === 'dark' ? 'Light' : 'Dark'} mode<span class="mi-r"><span class="kbd">⇧D</span></span></button>
  <button class="mi" data-a="setLang" data-v="${S.lang === 'uz' ? 'en' : 'uz'}" data-noi18n>${ic('globe')}${S.lang === 'uz' ? 'Switch to English' : 'Oʻzbek tiliga oʻtish'}<span class="mi-r">${S.lang === 'uz' ? 'EN' : 'UZ'}</span></button>
  <button class="mi" data-a="startTour">${ic('play')}Start guided demo</button>
  <button class="mi" data-a="openHelp">${ic('help')}Help & shortcuts</button>
  <div class="pop-sep"></div><button class="mi danger" data-a="signOut">${ic('logout')}Sign out</button>`, { width: 260, align: 'right' });
};
A.signOut = () => {
  const d = document.createElement('div'); d.className = 'signout';
  d.innerHTML = `${logoMark(56)}<h2 style="font-weight:500;font-size:22px;margin-top:8px">You've signed out of YADROO Data</h2><p>Your session for ${esc(curWS().name)} has ended securely.</p><button class="btn btn-primary" style="margin-top:8px" id="signBack">Sign back in as ${esc(S.user.first)}</button><p style="font-size:12px">Demo environment · SSO via Microsoft Entra ID</p>`;
  document.body.appendChild(d);
  $('#signBack').onclick = () => { d.remove(); toast(`Welcome back, ${S.user.first}`, { type: 'info', sub: 'Signed in with SSO · MFA verified' }); };
};
document.addEventListener('keydown', e => { if (e.shiftKey && e.key.toUpperCase() === 'D' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey) A.toggleTheme(); });

/* ---------- Notifications ---------- */
A.notifMenu = el => {
  const toneCls = { neg: 'b-neg', ai: 'b-ai', warn: 'b-warn', blue: 'b-blue', pos: 'b-pos' };
  pop(el, `<div class="row between" style="padding:8px 10px 6px"><b style="font-weight:500">Notifications</b><button class="link-btn" data-a="markRead" data-keep="1">Mark all as read</button></div>
  <div style="max-height:380px;overflow:auto">${D.notifs.map(n => `<button class="mi" data-a="openNotif" data-id="${n.id}" style="align-items:flex-start;gap:12px;padding:10px"><span class="badge ${toneCls[n.tone]}" style="width:30px;height:30px;padding:0;justify-content:center;border-radius:9px;flex-shrink:0">${ic(n.icon)}</span><span style="flex:1;min-width:0"><span style="display:block;color:var(--text);font-weight:${n.unread ? 500 : 400};white-space:normal;line-height:1.4">${esc(n.title)}</span><small class="muted">${esc(n.sub)}</small></span>${n.unread ? '<span style="width:8px;height:8px;border-radius:50%;background:var(--blue);margin-top:6px;flex-shrink:0"></span>' : ''}</button>`).join('')}</div>
  <div class="pop-sep"></div><button class="mi" data-a="go" data-to="settings/notifications">${ic('settings')}Notification settings</button>`, { width: 380, align: 'right' });
};
A.markRead = () => { D.notifs.forEach(n => n.unread = false); closePop(); renderTopbar(); toast('All notifications marked as read', { type: 'info' }); };
A.openNotif = el => { const n = D.notifs.find(x => x.id === el.dataset.id); n.unread = false; renderTopbar(); go(n.route); };
function notify(n) { D.notifs.unshift(Object.assign({ id: uid('n'), unread: true }, n)); renderTopbar(); }

/* ---------- Global search ---------- */
function searchIndex() {
  return [
    ...NAV_FLAT.map(([id, label, icon]) => ({ g: 'Pages', label, sub: 'Navigate', icon, to: id })),
    ...D.datasets.map(d => ({ g: 'Datasets', label: d.id, sub: d.desc, icon: 'table', to: 'lakehouse/' + d.id, mono: true })),
    ...D.dashboards.map(d => ({ g: 'Dashboards', label: d.title, sub: d.desc, icon: 'chart', to: 'dashboards/' + d.id })),
    ...D.metrics.map(m => ({ g: 'Metrics', label: m.name, sub: 'Certified metric · ' + m.val, icon: 'hash', to: 'catalog/metrics' })),
    ...D.sourceCatalog.map(s => ({ g: 'Data sources', label: s.name, sub: s.desc, icon: 'plug', to: 'sources' })),
    ...D.pipelines.map(p => ({ g: 'Pipelines', label: p.name, sub: p.src + ' → ' + p.dst, icon: 'workflow', to: 'pipelines' }))
  ];
}
function searchItems(q, limit = 12) {
  q = q.toLowerCase().trim(); if (!q) return [];
  return searchIndex().filter(i => (i.label + ' ' + i.sub).toLowerCase().includes(q)).slice(0, limit);
}
function groupedResults(items, act = 'go') {
  let g = '', html = '';
  items.forEach(i => { if (i.g !== g) { g = i.g; html += `<div class="pop-h">${g}</div>`; } html += `<button class="mi" data-a="${act}" data-to="${esc(i.to)}">${ic(i.icon)}<span style="min-width:0;flex:1"><span style="display:block;color:var(--text);${i.mono ? 'font-family:var(--mono);font-size:12.5px' : ''}">${esc(i.label)}</span><small class="muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(i.sub)}</small></span></button>`; });
  return html;
}
A.gsearch = el => {
  const box = $('#gsResults'), q = el.value.trim();
  if (!q) { box.innerHTML = `<div class="pop-h">Suggested</div>${groupedResults(searchIndex().filter(i => ['gold.sales_daily', 'Retail Performance', 'Gross Margin'].includes(i.label)).map(i => Object.assign({}, i, { g: 'Suggested' }))).replace('<div class="pop-h">Suggested</div>', '')}<div class="pop-sep"></div><button class="mi" data-a="askFromSearch" data-q="">${ic('sparkles')}<span>Ask YADROO Intelligence a question…</span></button>`; box.classList.remove('hide'); return; }
  const items = searchItems(q);
  box.innerHTML = (items.length ? groupedResults(items) : `<div class="empty" style="padding:22px 12px"><div class="e-ic">${ic('search')}</div><h4>No matches for “${esc(q)}”</h4><p>Try a dataset name, dashboard or metric.</p></div>`) + `<div class="pop-sep"></div><button class="mi" data-a="askFromSearch" data-q="${esc(q)}">${ic('sparkles')}<span>Ask YADROO Intelligence: “${esc(q)}”</span></button>`;
  box.classList.remove('hide');
};
A.askFromSearch = el => { const q = el.dataset.q; $('#gsInput').value = ''; go('ai'); if (q) setTimeout(() => G.AI.ask(q), 350); };

/* ---------- Command palette ---------- */
function paletteCommands() {
  return [
    ...NAV_FLAT.map(([id, label, icon]) => ({ g: 'Navigate', label: 'Go to ' + label, icon, run: () => go(id) })),
    { g: 'Actions', label: 'Connect a data source', icon: 'plug', run: () => { go('sources'); setTimeout(() => A.openConnect(), 200); } },
    { g: 'Actions', label: 'Run pipeline: Retail Sales Ingestion', icon: 'play', run: () => { go('pipelines'); setTimeout(() => G.PL.runBuilder(), 300); } },
    { g: 'Actions', label: 'Create dashboard', icon: 'plus', run: () => { go('dashboards'); setTimeout(() => A.newDashboard(), 200); } },
    { g: 'Actions', label: 'Ask YADROO Intelligence', icon: 'sparkles', run: () => { go('ai'); setTimeout(() => $('#aiInput') && $('#aiInput').focus(), 200); } },
    { g: 'Actions', label: 'New SQL query', icon: 'terminal', run: () => { go('sql'); setTimeout(() => G.SQL.newTab(), 200); } },
    { g: 'Actions', label: 'Add data quality rule', icon: 'badge', run: () => { go('quality'); setTimeout(() => { const el = $('#ruleBuilder'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250); } },
    { g: 'Actions', label: 'Invite user', icon: 'userPlus', run: () => { go('governance'); setTimeout(() => A.addUser(), 200); } },
    { g: 'Actions', label: 'Open data lineage', icon: 'network', run: () => go('governance/lineage') },
    { g: 'Workspace', label: 'Toggle light / dark mode', icon: 'moon', run: () => A.toggleTheme() },
    { g: 'Workspace', label: 'Collapse / expand sidebar', icon: 'panelLeft', run: () => A.toggleSidebar() },
    { g: 'Workspace', label: 'Start guided demo', icon: 'play', run: () => A.startTour() }
  ];
}
A.openPalette = () => {
  closePop();
  modal({ raw: true, cls: 'cmdk', body: `<div class="cmdk-in">${ic('search')}<input id="cmdkIn" placeholder="Type a command or search…" autocomplete="off" aria-label="Command"><span class="kbd">esc</span></div><div class="cmdk-list" id="cmdkList"></div><div class="cmdk-f"><span><span class="kbd">↑</span><span class="kbd">↓</span> navigate</span><span><span class="kbd">↵</span> select</span><span><span class="kbd">⌘K</span> toggle</span></div>` });
  const inp = $('#cmdkIn'); let sel = 0, list = [];
  const render = () => {
    const q = inp.value.toLowerCase().trim();
    const cmds = paletteCommands().filter(c => !q || c.label.toLowerCase().includes(q));
    const ents = q ? searchItems(q, 8).filter(i => i.g !== 'Pages').map(i => ({ g: i.g, label: i.label, sub: i.sub, icon: i.icon, run: () => go(i.to) })) : [];
    list = [...cmds, ...ents];
    if (q) list.push({ g: 'Ask AI', label: `Ask YADROO Intelligence: “${inp.value.trim()}”`, icon: 'sparkles', run: () => { go('ai'); setTimeout(() => G.AI.ask(inp.value.trim()), 350); } });
    sel = clamp(sel, 0, Math.max(0, list.length - 1));
    let g = '', html = '';
    list.forEach((c, i) => { if (c.g !== g) { g = c.g; html += `<div class="cmdk-g">${g}</div>`; } html += `<button class="mi ${i === sel ? 'kb' : ''}" data-i="${i}">${ic(c.icon)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.label)}</span>${i === sel ? '<span class="mi-r">↵</span>' : ''}</button>`; });
    $('#cmdkList').innerHTML = html || emptyState('search', 'No commands found', 'Try “dashboard”, “pipeline” or a dataset name.');
    const k = $('#cmdkList .kb'); if (k) k.scrollIntoView({ block: 'nearest' });
  };
  const exec = i => { const c = list[i]; if (!c) return; closeModal(); c.run(); };
  inp.addEventListener('input', () => { sel = 0; render(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); render(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
    if (e.key === 'Enter') { e.preventDefault(); exec(sel); }
  });
  $('#cmdkList').addEventListener('click', e => { const b = e.target.closest('.mi'); if (b) exec(+b.dataset.i); });
  render(); setTimeout(() => inp.focus(), 30);
};

/* ---------- Help center ---------- */
const HELP_ARTICLES = [
  { t: 'Connecting your first data source', c: 'Data', b: 'Open Data Sources → Connect source. Choose a connector, name the connection, fill the configuration and run “Test connection”. YADROO validates network access, credentials and schema permissions before the first sync. Credentials are stored in the workspace vault and never shown again.' },
  { t: 'Bronze, Silver and Gold layers explained', c: 'Lakehouse', b: 'Bronze keeps raw data exactly as received. Silver holds cleaned, deduplicated and standardized tables with conformed keys. Gold contains business-ready datasets and certified metrics that power dashboards and YADROO Intelligence.' },
  { t: 'How YADROO Intelligence grounds its answers', c: 'AI', b: 'YADROO Intelligence only answers from certified Gold datasets and semantic metrics you have access to. Every answer shows the datasets used, the metric definition or generated SQL, and a confidence label. Row-level and column-masking policies apply to AI answers exactly as they do to queries.' },
  { t: 'Creating and sharing dashboards', c: 'Analytics', b: 'Use Dashboards → New dashboard, pick a dataset and visualization, add widgets and save. Share with people or groups as Viewer or Editor. Shared dashboards respect each viewer’s data permissions.' },
  { t: 'Writing data quality rules', c: 'Trust', b: 'Rules check a column against a condition — not null, greater than, unique, exists in reference, regex or freshness. Critical rules can block a pipeline and quarantine failing rows.' },
  { t: 'Roles, groups and access policies', c: 'Governance', b: 'Roles grant capabilities (query, export, manage pipelines). Groups grant data access. Policies add column masking, row-level filters, export controls and AI guardrails on top.' }
];
A.openHelp = () => {
  closePop();
  modal({ title: 'Help center', sub: 'Guides, shortcuts and support for YADROO Data.', size: 'lg', body: `
    <div class="input-ic mb16">${ic('search')}<input class="input" placeholder="Search help articles…" data-in="helpSearch" aria-label="Search help"></div>
    <div class="grid g2" style="gap:20px"><div><div class="lbl mb16" style="margin-bottom:8px">Guides</div><div id="helpList">${helpList('')}</div></div>
    <div><div class="lbl" style="margin-bottom:8px">Keyboard shortcuts</div><div class="card" style="box-shadow:none">${[['⌘ K', 'Command palette'], ['/', 'Focus global search'], ['⇧ D', 'Toggle dark mode'], ['⌘ ↵', 'Run SQL query'], ['Enter', 'Send AI question'], ['Esc', 'Close dialogs']].map(([k, l]) => `<div class="row between" style="padding:9px 14px;border-top:1px solid var(--border);font-size:13px"><span class="t2">${l}</span><span class="kbd">${k}</span></div>`).join('')}</div>
    <div class="note mt16">${ic('play')}<div><b style="font-weight:500;display:block;color:var(--text)">Guided product demo</b>A 4-minute walkthrough of the full YADROO journey — from source to AI answer.<div class="mt8"><button class="btn btn-primary btn-sm" data-a="startTour">${ic('play')}Start guided demo</button></div></div></div></div></div>`,
    foot: `<span class="muted" style="font-size:12.5px">Enterprise support · 24/7 · avg. response 12 min</span><div class="right"><button class="btn" data-a="contactSupport">${ic('message')}Contact support</button></div>` });
};
function helpList(q) {
  const items = HELP_ARTICLES.map((a, i) => Object.assign({ i }, a)).filter(a => !q || (a.t + a.b + a.c).toLowerCase().includes(q.toLowerCase()));
  return items.length ? items.map(a => `<button class="mi" data-a="helpArticle" data-i="${a.i}" style="padding:10px">${ic('file')}<span style="flex:1;min-width:0"><span style="display:block;color:var(--text)">${esc(a.t)}</span><small class="muted">${a.c}</small></span>${ic('chevRight')}</button>`).join('') : emptyState('search', 'No articles found', 'Try another keyword or contact support.');
}
A.helpSearch = el => { $('#helpList').innerHTML = helpList(el.value); };
A.helpArticle = el => {
  const a = HELP_ARTICLES[+el.dataset.i];
  modal({ title: esc(a.t), sub: a.c + ' · 2 min read', body: `<p style="font-size:14px;line-height:1.7" class="t2">${esc(a.b)}</p><div class="note mt16">${ic('info')}<span>This guide reflects the demo workspace configuration for Nova Retail Group.</span></div>`, foot: `<button class="btn btn-ghost" data-a="openHelp">${ic('arrowLeft')}All guides</button><div class="right"><button class="btn" data-a="helpful">${ic('thumbUp')}Helpful</button></div>` });
};
A.helpful = () => { closeModal(); toast('Thanks for the feedback', { type: 'info' }); };
A.contactSupport = () => { closeModal(); toast('Support request created', { sub: 'Ticket YD-4821 · a specialist will reply within 15 minutes', type: 'info' }); };

export { biz, bizPage, PAGES, NAV, NAV_FLAT, NAV_EXEC, TECH_PAGES, isExec, pageTitle, lbl, modeSwitch, navExtra, renderSidebar, unreadCount, renderTopbar, setCrumb, route, go, applyTheme, notify, searchIndex, searchItems, groupedResults, paletteCommands, HELP_ARTICLES, helpList };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { renderSidebar, renderTopbar, route, lbl });
