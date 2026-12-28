import { $, $$, esc } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { modal } from '../../core/overlays.js';
import { fieldHTML, validate } from '../../core/table.js';
import { T } from '../../data/industry-packs.js';
import { P } from '../../data/retail-nova-retail.js';
import { route } from '../../layout/shell.js';
import { minsAgo } from './core.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   CONNECTIONS + 3-step wizard
   ========================================================================== */
const SYS_ALL = [['iiko', 'qsr'], ['R-Keeper', 'qsr'], ['Poster', 'qsr'], ['Jowi', 'qsr'], ['Uzum Tezkor', 'qsr'], ['Yandex Eats', 'qsr'], ['Smartup', 'fmcg'], ['Sales Doctor', 'fmcg'], ['Asl belgisi', 'fmcg'], ['Billz', 'retail'], ['MoySklad', 'retail'], ['Uzum Market', 'retail'], ['Bitrix24', 'retail'], ['1C', 'all'], ['Excel', 'all'], ['Google Sheets', 'all']];
const SYS_COLOR = { iiko: '#E8541E', 'R-Keeper': '#D62F2F', Poster: '#3B82F6', Jowi: '#16A34A', 'Uzum Tezkor': '#7C3AED', 'Yandex Eats': '#F5B400', Smartup: '#0EA5E9', 'Sales Doctor': '#059669', 'Asl belgisi': '#0F766E', Billz: '#2563EB', MoySklad: '#0284C7', 'Uzum Market': '#7C3AED', Bitrix24: '#0EA5E9', '1C': '#DC2626', Excel: '#15803D', 'Google Sheets': '#16A34A' };
const sysTile = (n, size = 40) => `<span class="sys-tile" style="--sc:${SYS_COLOR[n] || '#0056FF'};width:${size}px;height:${size}px">${esc(n.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())}</span>`;
function renderXSources(v) {
  const p = P(), c = p.connectors, n = s => c.filter(x => x[2] === s).length;
  v.innerHTML = `<div class="xp" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('plug')}${esc(p.company)} · ${T(p.short)}</div><h1>${T(['Connections', 'Ulanishlar', 'Подключения'])}</h1><p>${T(['Local systems your business already uses. Connect one in 3 steps — YADROO keeps it in sync.', 'Biznesingiz allaqachon ishlatayotgan mahalliy tizimlar. 3 qadamda ulang — YADROO ularni avtomatik yangilab turadi.', 'Местные системы, которыми уже пользуется бизнес. Подключите за 3 шага — YADROO синхронизирует их.'])}</p></div>
      <div class="ph-actions"><button class="btn btn-primary" data-a="xConnect" id="connectBtn">${ic('plus')}${T(['Connect a system', 'Tizim ulash', 'Подключить систему'])}</button></div></div>
    <div class="grid g3 mb16">${[[T(p.sample ? ['Shown in the demo', 'Demoda koʻrsatilgan', 'Показано в демо'] : ['Connected', 'Ulangan', 'Подключено']), n('ok'), 'checkCircle', 'pos-text'], [T(['Needs attention', 'Eʼtibor talab qiladi', 'Требует внимания']), n('warn'), 'alert', 'orange-text'], [T(['Not connected', 'Ulanmagan', 'Не подключено']), n('off'), 'plug', 'muted']].map(([l, val, i, col]) => `<div class="card" style="padding:14px 16px"><div class="row between"><span class="muted" style="font-size:12.5px">${l}</span><span style="color:var(--${col})">${ic(i)}</span></div><div style="font-size:22px;font-weight:500;margin-top:4px" class="tnum">${val}</div></div>`).join('')}</div>
    <div class="src-grid" id="srcGrid">${c.map((s, i) => xSrcCard(s, i)).join('')}</div>
    <div class="note mt16">${ic('info')}<span>${T(p.connNote || mv(['Integrations are set up together with each vendor (API access and partnership). YADROO only reads data.', 'Integratsiya har bir tizim egasi bilan kelishilgan holda (API va hamkorlik) sozlanadi. YADROO faqat oʻqiydi.', 'Интеграции настраиваются вместе с каждым вендором (API и партнёрство). YADROO только читает данные.'], 0) || ['Demo: real integrations are set up together with each vendor (API access and partnership).', 'Demo: haqiqiy integratsiya har bir tizim egasi bilan kelishilgan holda (API va hamkorlik) sozlanadi.', 'Демо: реальные интеграции настраиваются вместе с каждым вендором (API и партнёрство).'])}</span></div>
  </div>`;
}
function xSrcCard(s, i) {
  const [name, cat, st] = s, sample = P().sample && st === 'ok';
  const badge = sample ? `<span class="badge">${T(['Sample data', 'Namuna maʼlumot', 'Пример данных'])}</span>` : st === 'ok' ? `<span class="badge b-pos"><span class="sd ok"></span>${T(['Connected', 'Ulangan', 'Подключено'])}</span>` : st === 'warn' ? `<span class="badge b-warn">${ic('alert')}${T(['Needs attention', 'Eʼtibor talab qiladi', 'Требует внимания'])}</span>` : `<span class="badge">${T(['Not connected', 'Ulanmagan', 'Не подключено'])}</span>`;
  const act = st === 'ok' && !sample ? `<button class="btn btn-sm" data-a="xSync" data-i="${i}">${ic('refresh')}${T(['Sync now', 'Hozir yangilash', 'Синхронизировать'])}</button>` : st === 'warn' ? `<button class="btn btn-cta btn-sm" data-a="xFix" data-i="${i}">${ic('wand')}${T(['Fix', 'Tuzatish', 'Исправить'])}</button>` : `<button class="btn btn-primary btn-sm" data-a="xConnect" data-sys="${esc(name)}">${ic('plus')}${T(['Connect', 'Ulash', 'Подключить'])}</button>`;
  return `<div class="card src-card"><div class="src-top">${sysTile(name)}<div style="min-width:0;flex:1"><h4>${esc(name)}</h4><small>${T(cat)}</small></div></div><div class="row between">${badge}</div>
    ${st === 'ok' && !sample ? `<div class="src-stats xs1"><div><small>${T(['Last sync', 'Oxirgi yangilanish', 'Последняя синхронизация'])}</small><b>${minsAgo([3, 6, 9, 12, 2, 5, 15][i % 7])}</b></div></div>` : st === 'warn' ? `<div class="note warn" style="font-size:12.5px;padding:10px 12px">${ic('alert')}<span>${T(['Access token expires in 3 days. Renew it to keep data flowing.', 'Kirish tokeni 3 kunda tugaydi. Maʼlumot toʻxtamasligi uchun yangilang.', 'Токен доступа истекает через 3 дня. Обновите его.'])}</span></div>` : `<div class="muted" style="font-size:12.5px">${T(['Takes about 5 minutes', 'Taxminan 5 daqiqa', 'Около 5 минут'])}</div>`}
    <div class="src-foot">${act}</div></div>`;
}
A.xSync = el => { const b = el; b.disabled = true; b.innerHTML = `<span class="spinner"></span>${T(['Syncing…', 'Yangilanmoqda…', 'Синхронизация…'])}`; setTimeout(() => { route(); toast(T(['Sync completed', 'Yangilash tugadi', 'Синхронизация завершена']), { sub: P().connectors[+el.dataset.i][0] }); }, 1200); };
A.xFix = el => { const c = P().connectors[+el.dataset.i]; c[2] = 'ok'; route(); toast(T(['Token renewed', 'Token yangilandi', 'Токен обновлён']), { sub: c[0] + ' · ' + T(['connected', 'ulandi', 'подключено']) }); };
const WZ = { step: 1, sys: null };
A.xConnect = el => { WZ.sys = el && el.dataset && el.dataset.sys || null; WZ.step = WZ.sys ? 2 : 1; wizard(); };
function wizard() {
  const p = P(), steps = [T(['Choose system', 'Tizimni tanlang', 'Выберите систему']), T(['Access', 'Kirish', 'Доступ']), T(['Check & done', 'Tekshiruv va tayyor', 'Проверка и готово'])];
  const head = `<div class="wz-steps">${steps.map((s, i) => `<span class="${WZ.step === i + 1 ? 'on' : WZ.step > i + 1 ? 'done' : ''}"><i>${WZ.step > i + 1 ? ic('check') : i + 1}</i>${s}</span>`).join('')}</div>`;
  let body = '', foot = '';
  if (WZ.step === 1) {
    const list = SYS_ALL.filter(([, ind]) => ind === p.id || ind === 'all').concat(SYS_ALL.filter(([, ind]) => ind !== p.id && ind !== 'all'));
    body = `<div class="wz-grid">${list.map(([n, ind]) => `<button class="wz-sys ${WZ.sys === n ? 'on' : ''}" data-a="wzPick" data-sys="${esc(n)}">${sysTile(n, 34)}<span>${esc(n)}</span>${ind === p.id ? `<small class="badge b-blue">${T(p.short)}</small>` : ''}</button>`).join('')}</div>`;
    foot = `<div class="right"><button class="btn" data-a="closeModal">${T(['Cancel', 'Bekor qilish', 'Отмена'])}</button><button class="btn btn-primary" data-a="wzNext" ${WZ.sys ? '' : 'disabled'}>${T(['Next', 'Keyingi', 'Далее'])}${ic('arrowRight')}</button></div>`;
  } else if (WZ.step === 2) {
    const sheet = /Excel|Sheets/.test(WZ.sys);
    body = `<div class="col gap12"><div class="row" style="gap:12px">${sysTile(WZ.sys, 40)}<div><b style="font-weight:500">${esc(WZ.sys)}</b><div class="muted" style="font-size:12.5px">${sheet ? T(['Link to a sheet with plans or budgets', 'Reja yoki byudjet jadvaliga havola', 'Ссылка на таблицу с планами']) : T(['Read-only API access', 'Faqat oʻqish uchun API ruxsati', 'API-доступ только для чтения'])}</div></div></div>
      ${fieldHTML(sheet ? T(['Sheet link', 'Jadval havolasi', 'Ссылка на таблицу']) : T(['API key', 'API kalit', 'API-ключ']), `<input class="input" name="wzKey" placeholder="${sheet ? 'https://docs.google.com/…' : 'xxxx-xxxx-xxxx'}">`, { msg: T(['Enter a value or use demo data.', 'Qiymat kiriting yoki demo maʼlumotdan foydalaning.', 'Введите значение или используйте демо.']) })}
      ${sheet ? '' : fieldHTML(T(['Account / organisation ID', 'Hisob / tashkilot ID', 'ID аккаунта / организации']), `<input class="input" name="wzOrg" placeholder="${mv(P().company.toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'nova-demo')}">`)}
      <label class="row" style="gap:8px;font-size:13px"><input type="checkbox" class="chk" checked> ${T(['All', 'Barcha', 'Все']) + ' ' + T(p.unitsWord).toLowerCase()} (${p.units.length})</label>
      <div class="note">${ic('shield')}<span>${mv(T(['Keys are encrypted. YADROO only reads data, it never changes your system.', 'Kalitlar shifrlanadi. YADROO faqat oʻqiydi, tizimingizni hech qachon oʻzgartirmaydi.', 'Ключи шифруются. YADROO только читает данные и никогда не меняет вашу систему.']), '') || T(['Demo: nothing is sent or stored. YADROO only reads data, it never changes your system.', 'Demo: hech narsa yuborilmaydi va saqlanmaydi. YADROO faqat oʻqiydi, tizimingizni oʻzgartirmaydi.', 'Демо: ничего не отправляется и не хранится. YADROO только читает данные.'])}</span></div></div>`;
    foot = `<button class="btn btn-ghost" data-a="wzDemo">${ic('wand')}${mv(T(['Autofill', 'Avto toʻldirish', 'Автозаполнение']), T(['Fill demo data', 'Demo maʼlumot', 'Демо-данные']))}</button><div class="right"><button class="btn" data-a="wzBack">${T(['Back', 'Orqaga', 'Назад'])}</button><button class="btn btn-primary" data-a="wzNext">${T(['Check connection', 'Ulanishni tekshirish', 'Проверить'])}${ic('arrowRight')}</button></div>`;
  } else {
    const checks = [T(['Reaching the server', 'Serverga ulanish', 'Соединение с сервером']), T(['Checking access rights', 'Ruxsatlarni tekshirish', 'Проверка прав доступа']), T([`Finding ${T(p.unitsWord).toLowerCase()} and products`, `${T(p.unitsWord)} va mahsulotlarni topish`, `Поиск: ${T(p.unitsWord).toLowerCase()} и товары`]), T(['First sync', 'Birinchi yangilash', 'Первая синхронизация'])];
    body = `<div class="wz-checks" id="wzChecks">${checks.map((c, i) => `<div class="wz-ck" data-i="${i}"><span class="spinner"></span>${c}</div>`).join('')}</div><div id="wzDone"></div>`;
    foot = `<div class="right"><button class="btn btn-primary" data-a="closeModal" id="wzClose" disabled>${T(['Done', 'Tayyor', 'Готово'])}</button></div>`;
  }
  modal({ title: T(['Connect a system', 'Tizim ulash', 'Подключить систему']), sub: T(['3 steps · about 5 minutes', '3 qadam · taxminan 5 daqiqa', '3 шага · около 5 минут']), body: `<div data-noi18n>${head}${body}</div>`, foot: `<div data-noi18n class="row between" style="width:100%">${foot}</div>` });
  if (WZ.step === 3) runChecks();
}
A.wzPick = el => { WZ.sys = el.dataset.sys; $$('.wz-sys').forEach(b => b.classList.toggle('on', b.dataset.sys === WZ.sys)); const n = $('.modal [data-a="wzNext"]'); if (n) n.disabled = false; };
A.wzBack = () => { WZ.step = 1; wizard(); };
A.wzDemo = () => { const sl = mv(P().company.toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'nova'), k = $('[name=wzKey]'); if (k) k.value = /Excel|Sheets/.test(WZ.sys) ? `https://docs.google.com/spreadsheets/d/${sl}-plan-2026` : sl + '-7f3c-92ad-41e8'; const o = $('[name=wzOrg]'); if (o) o.value = mv(sl, 'nova-demo'); };
A.wzNext = () => {
  if (WZ.step === 2) { const m = $('.modal'); if (!validate(m, [['wzKey', v => v.length > 3, T(['Enter a value or use demo data.', 'Qiymat kiriting yoki demo maʼlumotdan foydalaning.', 'Введите значение или используйте демо.'])]])) return; }
  WZ.step++; wizard();
};
function runChecks() {
  const cks = $$('#wzChecks .wz-ck');
  cks.forEach((c, i) => setTimeout(() => { if (!c.isConnected) return; c.classList.add('ok'); c.querySelector('.spinner').outerHTML = `<span class="wz-ok">${ic('check')}</span>`; if (i === cks.length - 1) {
    const p = P(), ex = p.connectors.find(x => x[0] === WZ.sys);
    if (ex) ex[2] = 'ok'; else p.connectors.push([WZ.sys, ['Data source', 'Maʼlumot manbasi', 'Источник данных'], 'ok']);
    const d = $('#wzDone'); if (d) d.innerHTML = `<div class="note pos-note mt12">${ic('checkCircle')}<span><b>${esc(WZ.sys)} ${T(['is connected', 'ulandi', 'подключена'])}.</b> ${T(['First data arrives in 5–10 minutes. Reports update automatically.', 'Birinchi maʼlumotlar 5–10 daqiqada keladi. Hisobotlar avtomatik yangilanadi.', 'Первые данные придут через 5–10 минут. Отчёты обновятся автоматически.'])}</span></div>`;
    const b = $('#wzClose'); if (b) b.disabled = false;
    if (S.route === 'sources') { const g = $('#srcGrid'); if (g) g.innerHTML = p.connectors.map((s, j) => xSrcCard(s, j)).join(''); }
  } }, 550 * (i + 1)));
}

export { SYS_ALL, SYS_COLOR, sysTile, renderXSources, xSrcCard, WZ, wizard, runChecks };
