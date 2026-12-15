import { G } from '../../core/registry.js';
import { $, esc } from '../../core/utils.js';
import { IC, ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal } from '../../core/overlays.js';
import { fieldHTML, selectHTML, validate } from '../../core/table.js';
import { langSeg } from '../../i18n/i18n.js';
import { RATE, T, nnum } from '../../data/industry-packs.js';
import { IND, P } from '../../data/retail-nova-retail.js';
import { PAGES, isExec, lbl, route } from '../../layout/shell.js';
import { X, curSeg, xNotifMenu, xSearch, xUserMenu, xt } from './core.js';
import { renderExecHome } from './home.js';
import { REPORTS, renderReport, renderReports } from './reports.js';
import { renderXAI } from './ai-assistant.js';
import { renderXSources } from './connections.js';
import { renderAlerts } from './alerts-telegram.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   SETTINGS (executive)
   ========================================================================== */
const PERMS = [['See all units', 'Barcha boʻlimlarni koʻrish', 'Видеть все подразделения'], ['Only own unit', 'Faqat oʻz boʻlimi', 'Только своё подразделение'], ['Profit and margin', 'Foyda va marja', 'Прибыль и маржа'], ['Download reports', 'Hisobotlarni yuklab olish', 'Скачивать отчёты'], ['AI assistant', 'AI yordamchi', 'ИИ-ассистент'], ['Telegram alerts', 'Telegram ogohlantirishlar', 'Telegram-уведомления'], ['Settings & users', 'Sozlamalar va foydalanuvchilar', 'Настройки и пользователи']];
const PERM_DEF = { owner: [1, 0, 1, 1, 1, 1, 1], manager: [0, 1, 0, 1, 1, 1, 0], rep: [0, 1, 0, 0, 1, 1, 0] };
function renderXSettings(v) {
  const p = P();
  X.uBy = X.uBy || {}; const users = X.uBy[p.id] = X.uBy[p.id] || (p.users || [['Aziza Karimova', 'owner', 'aziza.k'], ['Sardor Nazarov', 'manager', 'sardor.n'], ['Dilnoza Yusupova', 'manager', 'dilnoza.y'], ['Rustam Abdullaev', 'manager', 'rustam.a']]).map(u => u.slice());
  v.innerHTML = `<div class="xp" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('settings')}${esc(p.company)}</div><h1>${T(['Settings', 'Sozlamalar', 'Настройки'])}</h1><p>${mv(T(['Currency, language, roles and users.', 'Valyuta, til, rollar va foydalanuvchilar.', 'Валюта, язык, роли и пользователи.']), '') || T(['Industry, currency, language, roles and users.', 'Soha, valyuta, til, rollar va foydalanuvchilar.', 'Отрасль, валюта, язык, роли и пользователи.'])}</p></div></div>
    <div class="col gap16">
    <div class="card"><div class="card-h"><div><h3>${T(['Industry', 'Soha', 'Отрасль'])}</h3><div class="sub">${T(['YADROO loads ready reports, metrics, AI questions and alerts for your industry.', 'YADROO sohangiz uchun tayyor hisobotlar, koʻrsatkichlar, AI savollar va ogohlantirishlarni yuklaydi.', 'YADROO загружает готовые отчёты, показатели, вопросы ИИ и уведомления для вашей отрасли.'])}</div></div></div>
      <div class="card-b xind">${Object.values(IND).map(x => `<button class="xind-opt ${x.id === S.industry ? 'on' : ''}" data-a="setIndustry" data-v="${x.id}"><span class="xind-ic">${ic(x.icon)}</span><b>${T(x.name)}</b><small>${T(x.pitch)}</small><span class="muted" style="font-size:12px">${x.pilot ? T(['Pilot client', 'Pilot mijoz', 'Пилотный клиент']) : T(['Demo company', 'Demo kompaniya', 'Демо-компания'])}: ${esc(x.company)}</span>${x.id === S.industry ? `<span class="badge b-blue xind-on">${ic('check')}${T(['Selected', 'Tanlangan', 'Выбрано'])}</span>` : ''}</button>`).join('')}</div></div>
    <div class="grid g2"><div class="card"><div class="card-h"><div><h3>${T(['Currency', 'Valyuta', 'Валюта'])}</h3><div class="sub">${T(['Rate', 'Kurs', 'Курс'])}: 1 USD = ${nnum(RATE)} ${T(['UZS', 'soʻm', 'сум'])} · CBU, 05.12.2026</div></div>${curSeg()}</div></div>
      <div class="card"><div class="card-h"><div><h3>${T(['Language', 'Til', 'Язык'])}</h3><div class="sub">${T(['Uzbek, Russian and English', 'Oʻzbek, rus va ingliz tillari', 'Узбекский, русский и английский'])}</div></div>${langSeg()}</div></div></div>
    <div class="card"><div class="card-h"><div><h3>${T(['Roles and permissions', 'Rollar va ruxsatlar', 'Роли и права'])}</h3><div class="sub">${T(['Each person sees only what their role allows.', 'Har kim faqat roliga ruxsat etilganini koʻradi.', 'Каждый видит только то, что разрешено его роли.'])}</div></div></div>
      ${xt([{ l: ['Permission', 'Ruxsat', 'Право'] }, ...p.roles.map(r => ({ l: r.l, r: 1 }))], PERMS.map((pm, i) => [T(pm), ...p.roles.map(r => `<button class="perm ${PERM_DEF[r.id][i] ? 'on' : ''}" data-a="xPerm" aria-label="toggle">${ic(PERM_DEF[r.id][i] ? 'check' : 'x')}</button>`)]))}</div>
    <div class="card"><div class="card-h"><div><h3>${T(['Users', 'Foydalanuvchilar', 'Пользователи'])}</h3></div><button class="btn btn-sm btn-primary" data-a="xInvite">${ic('plus')}${T(['Invite', 'Taklif qilish', 'Пригласить'])}</button></div>
      ${xt([{ l: ['Name', 'Ism', 'Имя'] }, { l: ['Role', 'Rol', 'Роль'] }, { l: ['Telegram', 'Telegram', 'Telegram'] }], users.map(u => [`<div class="row" style="gap:10px"><span class="avatar" style="width:28px;height:28px;font-size:11px">${u[3] || lbl(u[0]).split(' ').map(x => x[0]).join('').slice(0, 2)}</span>${esc(lbl(u[0]))}</div>`, T((p.roles.find(r => r.id === u[1]) || p.roles[p.roles.length - 1]).l), '@' + esc(u[2])]))}</div>
    <div class="card"><div class="card-h"><div><h3>${T(['Expert mode', 'Mutaxassis rejimi', 'Режим эксперта'])}</h3><div class="sub">${T(['Pipelines, lakehouse, SQL, catalog and governance for the data team.', 'Data jamoasi uchun pipeline, lakehouse, SQL, katalog va boshqaruv.', 'Пайплайны, lakehouse, SQL, каталог и управление для data-команды.'])}</div></div><button class="btn" data-a="setMode" data-v="pro">${ic('terminal')}${T(['Open Expert mode', 'Mutaxassis rejimini ochish', 'Открыть режим эксперта'])}</button></div></div>
    </div></div>`;
}
A.xPerm = el => { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.innerHTML = ic(on ? 'check' : 'x'); toast(T(['Permission updated', 'Ruxsat yangilandi', 'Право обновлено']), { type: 'info' }); };
A.xInvite = () => {
  const p = P();
  modal({ title: T(['Invite user', 'Foydalanuvchini taklif qilish', 'Пригласить пользователя']), size: 'sm', body: `<div data-noi18n class="col gap12">${fieldHTML(T(['Name', 'Ism', 'Имя']), '<input class="input" name="invName" placeholder="Malika Ergasheva">', { msg: T(['Enter a name.', 'Ismni kiriting.', 'Введите имя.']) })}${fieldHTML('Telegram', '<input class="input" name="invTg" placeholder="@username">')}${fieldHTML(T(['Role', 'Rol', 'Роль']), selectHTML('invRole', p.roles.map(r => [r.id, T(r.l)]), p.roles[1].id))}</div>`, foot: `<div class="right" data-noi18n><button class="btn" data-a="closeModal">${T(['Cancel', 'Bekor qilish', 'Отмена'])}</button><button class="btn btn-primary" data-a="xInviteOk">${T(['Send invite', 'Taklif yuborish', 'Отправить'])}</button></div>` });
};
A.xInviteOk = () => { const m = $('.modal'); if (!validate(m, [['invName', v => v.length > 1, T(['Enter a name.', 'Ismni kiriting.', 'Введите имя.'])]])) return; const n = $('[name=invName]', m).value.trim(), tg = ($('[name=invTg]', m).value.trim() || n.toLowerCase().split(' ')[0]).replace('@', ''), r = $('[name=invRole]', m).value; X.uBy[P().id].push([n, r, tg]); closeModal(); route(); toast(T(['Invite sent via Telegram (demo)', 'Taklif Telegram orqali yuborildi (demo)', 'Приглашение отправлено в Telegram (демо)']), { sub: n }); };

/* ---------- exec page registry (used by the router) ---------- */
const XP = {
  overview: { title: ['Home', 'Bosh sahifa', 'Главная'], render: renderExecHome },
  dashboards: { title: ['Reports', 'Hisobotlar', 'Отчёты'], render: (v, params) => params && params[0] ? renderReport(v, params[0]) : renderReports(v), crumb: params => { const r = params && params[0] && REPORTS[S.industry].find(x => x.id === params[0]); return r ? T(r.t) : ''; } },
  ai: { title: ['AI Assistant', 'AI yordamchi', 'ИИ-ассистент'], render: renderXAI },
  sources: { title: ['Connections', 'Ulanishlar', 'Подключения'], render: renderXSources },
  alerts: { title: ['Alerts', 'Ogohlantirishlar', 'Уведомления'], render: renderAlerts },
  settings: { title: ['Settings', 'Sozlamalar', 'Настройки'], render: renderXSettings }
};
PAGES.alerts = { title: 'Alerts & Telegram', render: renderAlerts };

/* ---------- extra icons ---------- */
Object.assign(IC, {
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.6-.6.7.7 0 0 0-.8 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.6-.6.7.7 0 0 0-.8 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.6-.6.7.7 0 0 0-.8 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.6-.6.7.7 0 0 0-.8 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  percent: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>'
});

/* ---------- wrap shell actions for executive mode ---------- */
{ const nm0 = A.notifMenu, um0 = A.userMenu, gs0 = A.gsearch, ws0 = A.wsMenu;
  A.notifMenu = el => isExec() ? xNotifMenu(el) : nm0(el);
  A.userMenu = el => isExec() ? xUserMenu(el) : um0(el);
  A.gsearch = el => isExec() ? xSearch(el) : gs0(el);
  A.wsMenu = el => isExec() ? A.indMenu(el) : ws0(el); }

export { PERMS, PERM_DEF, renderXSettings, XP };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { XP });
