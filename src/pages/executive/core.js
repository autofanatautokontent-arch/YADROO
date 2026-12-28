import { G } from '../../core/registry.js';
import { $, LS, esc, fmt } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeDrawer, closeModal, closePop, pop } from '../../core/overlays.js';
import { RATE, T, dec, money, moneyAxis, nnum, pctf, unitName } from '../../data/industry-packs.js';
import { IND, P, curRole, planPct } from '../../data/retail-nova-retail.js';
import { biz, go, isExec, renderSidebar, renderTopbar, route } from '../../layout/shell.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   Executive (Rahbar) mode — industry packs QSR · FMCG · Retail
   Pages render trilingual content directly (T([en, uz, ru])) inside
   [data-noi18n] roots, so the dictionary translator does not touch them.
   ========================================================================== */
const X = { unread: 3, msgs: {}, busy: false, rep: { per: 'm', unit: 'all' }, tg: { time: '08:00', days: 'all', items: { sales: 1, plan: 1, rank: 1, alerts: 1, ai: 1 }, extra: [] }, users: null };
const PERF = { m: 1, pm: 0.95, q: 2.92 };
const fmtBy = u => u === 'money' ? (v => money(v)) : u === 'pct' ? (v => pctf(v)) : (v => nnum(v));
const axisBy = u => u === 'money' ? moneyAxis : u === 'pct' ? (v => dec(v, 0) + '%') : (v => fmt.compact(v, 0));
function xdelta(d, inv) {
  const good = inv ? d <= 0 : d >= 0;
  return `<span class="delta ${good ? 'up' : 'down'}">${ic(d >= 0 ? 'arrowUpRight' : 'arrowDownRight')}${d >= 0 ? '+' : '−'}${dec(Math.abs(d), 1)}%</span>`;
}
const roleF = () => curRole().f;
const meName = () => (biz() && P().user) ? T(P().user.name) : S.user.name;
const meInit = () => (biz() && P().user) ? P().user.initials : S.user.initials;
function applyBrand() { const b = isExec() && P().brand; if (b) document.documentElement.dataset.brand = b; else delete document.documentElement.dataset.brand; }
const sysChips = s => s ? `<span class="ins-sys">${ic('link')}${s.map(esc).join(' + ')}</span>` : '';
const pilotStrip = p => p.pilot ? `<div class="pilot-strip"><span class="ps-l">${ic('link')}${T(p.sample ? ['Systems to connect', 'Ulanadigan tizimlar', 'Подключаемые системы'] : ['Connected systems', 'Ulangan tizimlar', 'Подключённые системы'])}</span>${p.connectors.filter(c => c[2] === 'ok').map(c => `<span class="ps-sys"><span class="sd ${p.sample ? '' : 'ok'}"></span>${esc(c[0])}</span>`).join('')}<span class="ps-note">${ic('info')}${!p.sample && mv(T(['Read-only connection · updated every 15 min', 'Faqat oʻqish rejimida · har 15 daqiqada yangilanadi', 'Только чтение · обновление каждые 15 мин']), '') || T(['Sample numbers — real ones appear once the systems are connected', 'Namuna raqamlar — tizimlar ulangach haqiqiy raqamlar chiqadi', 'Примерные цифры — реальные появятся после подключения систем'])}</span></div>` : '';
const kval = k => (k.scale ? k.val * roleF() : k.val), kprev = k => (k.scale ? k.prev * roleF() : k.prev);
const kfmt = (k, v) => k.type === 'money' ? money(v) : k.type === 'pct' ? pctf(v) : nnum(v);
const TONE = { high: 'b-neg', med: 'b-warn', low: 'b-blue', opp: 'b-pos' };
const SEV = { high: ['High', 'Yuqori', 'Высокий'], med: ['Medium', 'Oʻrtacha', 'Средний'], low: ['Low', 'Past', 'Низкий'], opp: ['Opportunity', 'Imkoniyat', 'Возможность'] };
const xt = (cols, rows) => `<div class="tbl-scroll"><table class="tbl xtbl"><thead><tr>${cols.map(c => `<th class="${c.r ? 'r' : ''}">${T(c.l || c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${cols[i] && cols[i].r ? 'r tnum' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function xhbars(items, unit, o = {}) {
  const f = fmtBy(unit), max = Math.max(...items.map(i => i[1]));
  return `<div class="xbars">${items.map(([l, v], i) => `<div class="xb ${o.hl === i ? 'hl' : ''}"><span class="xb-l">${esc(l)}</span><span class="xb-t"><i style="width:${(v / max * 100).toFixed(1)}%;${o.color ? `background:${o.color}` : ''}"></i></span><b class="tnum">${f(v)}</b></div>`).join('')}</div>`;
}
const progColor = p => p >= 100 ? 'pos' : p >= 90 ? 'blue' : 'warn';
function progRows(units, o = {}) {
  return `<div class="xprog">${units.map(u => { const p = planPct(u); return `<div class="xp-row ${o.hl === u.id ? 'hl' : ''}"><span class="xp-n">${esc(unitName(u))}</span><span class="xp-bar"><i class="${progColor(p)}" style="width:${Math.min(p, 120) / 1.2}%"></i><em style="left:${100 / 1.2}%"></em></span><b class="tnum ${progColor(p)}-t">${dec(p, 0)}%</b></div>`; }).join('')}</div>`;
}

/* ---------- Shell pieces used by 30-shell.js ---------- */
function indButton() {
  const p = P();
  return `<button class="crumb-ws ind-btn" data-a="indMenu" data-noi18n><span class="ws-logo">${p.logo}</span><span class="ws-name">${esc(p.company)}</span><span class="ind-chip">${ic(p.icon)}${T(p.short)}</span>${ic('chevDown', 'chev')}</button>`;
}
const curSeg = () => `<div class="seg cur-seg" role="group" aria-label="Currency" data-noi18n><button class="${S.cur === 'uzs' ? 'on' : ''}" data-a="setCur" data-v="uzs">${T(['UZS', 'soʻm', 'сум'])}</button><button class="${S.cur === 'usd' ? 'on' : ''}" data-a="setCur" data-v="usd">$</button></div>`;
A.indMenu = el => {
  const opt = p => `<button class="mi ind-opt ${p.id === S.industry ? 'on' : ''}" data-a="setIndustry" data-v="${p.id}"><span class="ws-logo ${p.brand ? 'b-' + p.brand : ''}">${p.logo}</span><span style="min-width:0;flex:1"><span style="display:block;color:var(--text);font-weight:500">${p.pilot ? esc(p.company) + ' · ' + T(p.name) : T(p.name) + ' · ' + T(p.short)}${p.pilot ? ' <span class="badge b-pos pilot-b">Pilot</span>' : ''}</span><small class="muted">${p.pilot ? T(p.about) : esc(p.company) + ' — ' + T(p.about)}</small></span><span class="mi-r">${p.id === S.industry ? ic('check') : ''}</span></button>`;
  const all = Object.values(IND), pil = all.filter(p => p.pilot), dem = all.filter(p => !p.pilot);
  pop(el, `<div data-noi18n>${pil.length ? `<div class="pop-h">${T(['Pilot clients', 'Pilot mijozlar', 'Пилотные клиенты'])}</div>${pil.map(opt).join('')}<div class="pop-sep"></div>` : ''}<div class="pop-h">${T(mv(['Other industries', 'Boshqa sohalar', 'Другие отрасли'], ['Demo industries', 'Demo sohalar', 'Демо-отрасли']))}</div>${dem.map(opt).join('')}
    <div class="pop-sep"></div><div class="pop-note">${T(['Phase 1 focus: QSR, FMCG and retail. More industries come in phase 2.', '1-bosqich fokusi: QSR, FMCG va retail. Boshqa sohalar 2-bosqichda.', 'Фокус 1-го этапа: QSR, FMCG и ритейл. Другие отрасли — на 2-м этапе.'])}</div></div>`, { width: 380 });
};
A.setIndustry = el => {
  const id = el.dataset.v; if (!IND[id]) return;
  const changed = id !== S.industry;
  S.industry = id; LS.set('industry2', id); S.role = 'owner'; LS.set('role', 'owner'); X.rep.unit = 'all'; applyBrand();
  closePop(); renderSidebar(); renderTopbar();
  if (S.route === 'dashboards' && S.params[0]) go('dashboards'); else route();
  if (changed) toast(T(['Industry: ', 'Soha: ', 'Отрасль: ']) + T(P().name), { type: 'info', sub: P().company + ' — ' + T(P().about) });
};
A.setCur = el => { S.cur = el.dataset.v; LS.set('cur', S.cur); renderTopbar(); route(); toast(S.cur === 'usd' ? T(['Amounts in US dollars', 'Summalar AQSh dollarida', 'Суммы в долларах США']) : T(['Amounts in UZS', 'Summalar soʻmda', 'Суммы в сумах']), { type: 'info', sub: T(['Rate', 'Kurs', 'Курс']) + ': 1 USD = ' + nnum(RATE) + ' ' + T(['UZS', 'soʻm', 'сум']) + ' (CBU, 05.12.2026)' }); };
A.setRole = el => { S.role = el.dataset.v; LS.set('role', S.role); route(); };

/* ---------- Exec notifications / user menu / search ---------- */
function xNotifMenu(el) {
  const p = P(), items = p.insights.slice(0, 3).map((n, i) => ({ ...n, i, time: [12, 48, 180][i] }));
  const warn = p.connectors.find(c => c[2] === 'warn');
  pop(el, `<div data-noi18n><div class="row between" style="padding:8px 10px 6px"><b style="font-weight:500">${T(['Notifications', 'Bildirishnomalar', 'Уведомления'])}</b><button class="link-btn" data-a="xMarkRead" data-keep="1">${T(['Mark all as read', 'Hammasini oʻqilgan deb belgilash', 'Отметить все прочитанными'])}</button></div>
  <div style="max-height:380px;overflow:auto">${items.map(n => `<button class="mi" data-a="xOpenInsight" data-i="${n.i}" style="align-items:flex-start;gap:12px;padding:10px"><span class="badge ${TONE[n.sev]}" style="width:30px;height:30px;padding:0;justify-content:center;border-radius:9px;flex-shrink:0">${ic(n.icon)}</span><span style="flex:1;min-width:0"><span style="display:block;color:var(--text);font-weight:${X.unread > n.i ? 500 : 400};white-space:normal;line-height:1.4">${T(n.title)}</span><small class="muted">${T(n.impact)} · ${minsAgo(n.time)}</small></span></button>`).join('')}
  ${warn ? `<button class="mi" data-a="go" data-to="sources" style="align-items:flex-start;gap:12px;padding:10px"><span class="badge b-warn" style="width:30px;height:30px;padding:0;justify-content:center;border-radius:9px;flex-shrink:0">${ic('plug')}</span><span style="flex:1;min-width:0"><span style="display:block;color:var(--text);white-space:normal;line-height:1.4">${warn[0]}: ${T(['needs attention', 'eʼtibor talab qiladi', 'требует внимания'])}</span><small class="muted">${T(['Connections', 'Ulanishlar', 'Подключения'])}</small></span></button>` : ''}</div>
  <div class="pop-sep"></div><button class="mi" data-a="go" data-to="alerts">${ic('bell')}${T(['Telegram alerts settings', 'Telegram ogohlantirish sozlamalari', 'Настройки Telegram-уведомлений'])}</button></div>`, { width: 380, align: 'right' });
}
const minsAgo = m => m < 60 ? T([`${m} min ago`, `${m} daqiqa oldin`, `${m} мин назад`]) : T([`${Math.round(m / 60)} h ago`, `${Math.round(m / 60)} soat oldin`, `${Math.round(m / 60)} ч назад`]);
A.xMarkRead = () => { X.unread = 0; closePop(); renderTopbar(); toast(T(['All notifications marked as read', 'Barcha bildirishnomalar oʻqildi', 'Все уведомления прочитаны']), { type: 'info' }); };
A.xOpenInsight = el => { closePop(); G.xInsightDrawer(P().insights[+el.dataset.i]); };
function xUserMenu(el) {
  pop(el, `<div data-noi18n><div style="display:flex;gap:10px;align-items:center;padding:10px 10px 8px"><div class="avatar me">${meInit()}</div><div><b style="font-weight:500;display:block">${esc(meName())}</b><small class="muted">${T(curRole().l)} · ${esc(P().company)}</small></div></div><div class="pop-sep"></div>
  <button class="mi" data-a="go" data-to="settings">${ic('settings')}${T(['Settings', 'Sozlamalar', 'Настройки'])}</button>
  <button class="mi" data-a="go" data-to="alerts">${ic('bell')}${T(['Telegram alerts', 'Telegram ogohlantirishlar', 'Telegram-уведомления'])}</button>
  <button class="mi" data-a="toggleTheme">${ic(S.theme === 'dark' ? 'sun' : 'moon')}${S.theme === 'dark' ? T(['Light mode', 'Yorugʻ rejim', 'Светлая тема']) : T(['Dark mode', 'Tungi rejim', 'Тёмная тема'])}</button>
  <button class="mi" data-a="startTour">${ic('play')}${mv(T(['Quick product tour', 'Qisqa tanishtiruv', 'Краткий обзор']), T(['Start guided demo', 'Yoʻriqnomali demoni boshlash', 'Запустить демо-тур']))}</button>
  <button class="mi" data-a="setMode" data-v="pro">${ic('terminal')}${T(['Switch to Expert mode', 'Mutaxassis rejimiga oʻtish', 'Перейти в режим эксперта'])}</button>
  ${mv('', `<div class="pop-sep"></div><button class="mi danger" data-a="signOut">${ic('logout')}${T(['Sign out', 'Chiqish', 'Выйти'])}</button>`)}</div>`, { width: 270, align: 'right' });
}
function xSearch(el) {
  const box = $('#gsResults'), q = el.value.trim().toLowerCase(), p = P();
  const reps = G.REPORTS[p.id].filter(r => !q || T(r.t).toLowerCase().includes(q) || T(r.d).toLowerCase().includes(q)).slice(0, 5);
  const qs = p.questions.filter(x => !q || T(x.q).toLowerCase().includes(q)).slice(0, 3);
  const units = q ? p.units.filter(u => unitName(u).toLowerCase().includes(q)).slice(0, 3) : [];
  let h = '';
  if (reps.length) h += `<div class="pop-h">${T(['Reports', 'Hisobotlar', 'Отчёты'])}</div>` + reps.map(r => `<button class="mi" data-a="go" data-to="dashboards/${r.id}">${ic(r.icon)}<span>${T(r.t)}</span></button>`).join('');
  if (units.length) h += `<div class="pop-h">${T(p.unitsWord)}</div>` + units.map(u => `<button class="mi" data-a="go" data-to="dashboards/${G.REPORTS[p.id].find(r => r.plan).id}">${ic('mapPin')}<span>${esc(unitName(u))}</span><span class="mi-r tnum">${dec(planPct(u), 0)}%</span></button>`).join('');
  if (qs.length) h += `<div class="pop-h">${T(['Ask AI', 'AIʼdan soʻrang', 'Спросить ИИ'])}</div>` + qs.map(x => `<button class="mi" data-a="xAskGo" data-q="${esc(T(x.q))}">${ic('sparkles')}<span>${esc(T(x.q))}</span></button>`).join('');
  if (!h) h = `<div class="empty" style="padding:22px 12px"><div class="e-ic">${ic('search')}</div><h4>${T(['No matches', 'Hech narsa topilmadi', 'Ничего не найдено'])}</h4></div>`;
  if (q) h += `<div class="pop-sep"></div><button class="mi" data-a="xAskGo" data-q="${esc(el.value.trim())}">${ic('sparkles')}<span>${T(['Ask AI: ', 'AIʼdan soʻrash: ', 'Спросить ИИ: '])}“${esc(el.value.trim())}”</span></button>`;
  box.innerHTML = `<div data-noi18n>${h}</div>`; box.classList.remove('hide');
}
A.xAskGo = el => { const q = el.dataset.q; const gi = $('#gsInput'); if (gi) gi.value = ''; closeModal(true); closeDrawer(); go('ai'); setTimeout(() => G.xAsk(q), 300); };

export { X, PERF, fmtBy, axisBy, xdelta, roleF, meName, meInit, applyBrand, sysChips, pilotStrip, kval, kprev, kfmt, TONE, SEV, xt, xhbars, progColor, progRows, indButton, curSeg, xNotifMenu, minsAgo, xUserMenu, xSearch };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { X, meName, meInit, indButton, curSeg, applyBrand });
