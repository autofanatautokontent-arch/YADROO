import { G } from '../../core/registry.js';
import { $, $$, esc } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { chart } from '../../core/charts.js';
import { FEATURES, PLANS, curPlan, hasFeature, savePlan } from '../../core/plan.js';
import { T, dec, money, moneyAxis, nnum } from '../../data/industry-packs.js';
import { curRole } from '../../data/retail-nova-retail.js';
import { BRANCHES, FIL_PROJECT, MAP, MLN, RIVALS, ROADS, SITES } from '../../data/fil-demo.js';
import { PAGES, go, renderSidebar, route } from '../../layout/shell.js';
import { xt } from '../executive/core.js';
import { XP } from '../executive/settings.js';
import { BF, CELLS, TARGET, WEIGHTS, best, decide, defaults, evaluate, evaluateAll, money as calc, scenarios } from './model.js';

/* ==========================================================================
   FIL — where to open the next branch (Pro and Enterprise plans)
   #/fil · /expansion · /location-evaluation/<site> · /financial-simulator/<site> · /ai-advisor
   ========================================================================== */
const F = { sel: 'n1', cmp: ['n1', 'n4', 'n5'], w: { ...WEIGHTS }, layers: { people: 1, branches: 1, rivals: 1 }, inp: {}, zoom: 1, cx: 500, cy: 350, asked: [] };
const site = id => SITES.find(s => s.id === id);
const ev = id => evaluate(site(id), F.w);
const inputs = id => (F.inp[id] = F.inp[id] || defaults(ev(id)));
const result = id => { const e = ev(id), sc = scenarios(e, inputs(id)); return { e, sc, d: decide(e, sc) }; };
const mm = v => (v < 0 ? '−' : '') + money(Math.abs(v) * MLN); // v in mln UZS
const monthsT = n => n == null ? T(['over 5 years', '5 yildan koʻp', 'более 5 лет']) : n + ' ' + T(['mo.', 'oy', 'мес.']);

const DEC = {
  open: { b: 'b-pos', icon: 'checkCircle', l: ['Can open', 'Ochish mumkin', 'Можно открывать'] },
  review: { b: 'b-warn', icon: 'alert', l: ['Review again', 'Qayta koʻrish kerak', 'Нужно пересмотреть'] },
  no: { b: 'b-neg', icon: 'xCircle', l: ['Do not open', 'Ochmaslik kerak', 'Не открывать'] }
};
const decBadge = d => `<span class="badge ${DEC[d].b}">${ic(DEC[d].icon)}${T(DEC[d].l)}</span>`;
const lowConf = () => `<span class="badge b-warn">${T(['Low confidence', 'Past ishonch', 'Низкая уверенность'])}</span>`;
const sample = () => `<span class="badge b-warn fil-sample">${ic('info')}${T(['Sample data', 'Namuna maʼlumot', 'Пример данных'])}</span>`;
const FACT = {
  audience: ['Target audience', 'Maqsadli auditoriya', 'Целевая аудитория'],
  rivals: ['Low competition', 'Raqobat kamligi', 'Низкая конкуренция'],
  access: ['Easy to reach', 'Yetib borish qulayligi', 'Доступность'],
  rent: ['Rent level', 'Ijara arzonligi', 'Уровень аренды'],
  similar: ['Similar to the best branch', 'Eng yaxshi filialga oʻxshashlik', 'Сходство с лучшим филиалом']
};
const scoreCls = s => s >= 70 ? 'pos' : s >= 60 ? 'blue' : 'warn';

/* ---------- Frame: header, inner menu, plan and role checks ---------- */
const TABS = [
  ['', 'overview', ['Overview', 'Umumiy koʻrinish', 'Обзор']],
  ['expansion', 'mapPin', ['Find a location', 'Joy qidirish', 'Поиск места']],
  ['location-evaluation', 'target', ['Location score', 'Joy bahosi', 'Оценка места']],
  ['financial-simulator', 'calculator', ['Money calculation', 'Pul hisobi', 'Расчёт денег']],
  ['ai-advisor', 'sparkles', ['Assistant and decision', 'Yordamchi va qaror', 'Помощник и решение']]
];
const NEEDS_SITE = ['location-evaluation', 'financial-simulator'];
const path = (tab, id = F.sel) => 'fil' + (tab ? '/' + tab : '') + (NEEDS_SITE.includes(tab) ? '/' + id : '');
function frame(tab, title, text, body, actions = '') {
  return `<div class="xp fil" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('mapPin')}FIL · ${T(FIL_PROJECT.city)}${sample()}</div><h1>${T(title)}</h1><p>${T(text)}</p></div><div class="ph-actions">${actions}</div></div>
    <div class="tabs" role="tablist">${TABS.map(([id, icon, l]) => `<button role="tab" class="${id === tab ? 'on' : ''}" aria-selected="${id === tab}" data-a="go" data-to="${path(id)}">${ic(icon)}${T(l)}</button>`).join('')}</div>
    ${body}</div>`;
}
const siteSelect = tab => `<select class="select fil-pick" data-ch="filPick" data-tab="${tab}" aria-label="${T(['Location', 'Joy', 'Место'])}">${SITES.map(s => `<option value="${s.id}" ${s.id === F.sel ? 'selected' : ''}>${T(s.name)}</option>`).join('')}</select>`;
A.filPick = el => { F.sel = el.value; go(path(el.dataset.tab)); };

function renderLocked(v) {
  const names = FEATURES.fil.map(id => PLANS.find(p => p.id === id));
  const gets = [
    ['mapPin', ['Candidate locations on a map', 'Nomzod joylar xaritada', 'Места-кандидаты на карте'], ['Score of each place and the reasons behind it.', 'Har bir joyning bahosi va uning sabablari.', 'Оценка каждого места и её причины.']],
    ['merge', ['Effect on your own branches', 'Oʻz filiallaringizga taʼsiri', 'Влияние на ваши филиалы'], ['How much sales the new branch takes from the old ones.', 'Yangi filial eskilaridan qancha savdo olib qoʻyishi.', 'Сколько продаж новый филиал заберёт у старых.']],
    ['calculator', ['When the money comes back', 'Pul qachon qaytishi', 'Когда вернутся деньги'], ['Three cases: bad, average and good.', 'Uch holat: yomon, oʻrtacha va yaxshi.', 'Три сценария: плохой, средний и хороший.']]
  ];
  v.innerHTML = `<div class="xp fil" data-noi18n><div class="card fil-lock">
    <span class="fil-lock-ic">${ic('lock')}</span>
    <h1>${T(['FIL opens on the Pro plan', 'FIL Pro tarifida ochiladi', 'FIL открывается на тарифе Pro'])}</h1>
    <p>${T(['FIL shows where to open your next branch and whether the money comes back.', 'FIL keyingi filialni qayerda ochish va pul qaytishini koʻrsatadi.', 'FIL показывает, где открыть следующий филиал и вернутся ли деньги.'])} ${T(['Your plan now', 'Hozirgi tarifingiz', 'Ваш тариф'])}: <b>${curPlan().name}</b>.</p>
    <div class="fil-gets">${gets.map(([i, t, d]) => `<div>${ic(i)}<b>${T(t)}</b><small>${T(d)}</small></div>`).join('')}</div>
    <div class="row wrap fil-lock-cta">${names.map((p, i) => `<button class="btn ${i ? '' : 'btn-cta'}" data-a="setPlan" data-v="${p.id}">${ic('unlock')}${T([`Switch to ${p.name}`, `${p.name} tarifiga oʻtish`, `Перейти на ${p.name}`])} · ${p.price}</button>`).join('')}</div>
    <small class="muted">${T(['Prototype: the plan changes at once, no payment is taken.', 'Prototip: tarif darhol almashadi, toʻlov olinmaydi.', 'Прототип: тариф меняется сразу, оплата не списывается.'])}</small></div></div>`;
}
function renderFil(v, params = []) {
  if (!hasFeature('fil')) return renderLocked(v);
  if (curRole().id !== 'owner') {
    v.innerHTML = `<div class="xp fil" data-noi18n><div class="card fil-lock"><span class="fil-lock-ic">${ic('lock')}</span><h1>${T(['Only the owner sees FIL', 'FIL faqat rahbarga ochiq', 'FIL доступен только руководителю'])}</h1><p>${T(['It shows the profit of every branch.', 'Bu boʻlimda barcha filiallar foydasi koʻrinadi.', 'Здесь видна прибыль всех филиалов.'])}</p><div class="row wrap fil-lock-cta"><button class="btn btn-primary" data-a="setRole" data-v="owner">${T(['Switch to owner view', 'Rahbar koʻrinishiga oʻtish', 'Перейти к виду руководителя'])}</button></div></div></div>`;
    return;
  }
  const [tab, id] = params;
  if (site(id)) F.sel = id;
  ({ expansion: renderFinder, 'location-evaluation': renderSite, 'financial-simulator': renderMoney, 'ai-advisor': renderAdvisor }[tab] || renderOverview)(v);
}

/* ---------- 1. Overview ---------- */
function renderOverview(v) {
  const sum = k => BRANCHES.reduce((s, b) => s + b[k], 0), by = BRANCHES.slice().sort((a, b) => b.profit - a.profit);
  const all = SITES.map(s => result(s.id)).sort((a, b) => b.e.score - a.e.score), open = all.filter(r => r.d === 'open');
  const others = BRANCHES.filter(b => b !== best), avg = k => others.reduce((s, b) => s + BF[b.id][k], 0) / others.length, bf = BF[best.id];
  const kpi = (l, val, sub) => `<div class="card kpi exec-kpi"><div class="kpi-top"><span class="kpi-label">${T(l)}</span></div><div class="kpi-val">${val}</div><div class="kpi-meta"><span>${sub}</span></div></div>`;
  const why = [
    T([`${nnum(bf.audience)} target customers nearby, other branches have ${nnum(avg('audience'))} on average`, `Atrofida ${nnum(bf.audience)} maqsadli mijoz bor, boshqa filiallarda oʻrtacha ${nnum(avg('audience'))}`, `Рядом ${nnum(bf.audience)} целевых клиентов, у других в среднем ${nnum(avg('audience'))}`]),
    T([`Easy to reach: ${bf.access} out of 100, others ${dec(avg('access'), 0)}`, `Yetib borish qulay: 100 dan ${bf.access}, boshqalarda ${dec(avg('access'), 0)}`, `Доступность: ${bf.access} из 100, у других ${dec(avg('access'), 0)}`]),
    T([`It wins even with ${bf.rivals} competitors within 1 km, others have ${dec(avg('rivals'), 1)}`, `1 km ichida ${bf.rivals} ta raqobatchi boʻlsa ham oldinda, boshqalarda ${dec(avg('rivals'), 1)} ta`, `Лидирует даже при ${bf.rivals} конкурентах в радиусе 1 км, у других ${dec(avg('rivals'), 1)}`])
  ];
  v.innerHTML = frame('', ['Where to open the next branch', 'Keyingi filialni qayerda ochish kerak', 'Где открыть следующий филиал'], [`${FIL_PROJECT.company}: ${FIL_PROJECT.what[0].toLowerCase()}, 5 branches.`, `${FIL_PROJECT.company}: ${FIL_PROJECT.what[1].toLowerCase()}, 5 ta filial.`, `${FIL_PROJECT.company}: ${FIL_PROJECT.what[2].toLowerCase()}, 5 филиалов.`], `
    <div class="kpis k4">${kpi(['Branches', 'Filiallar', 'Филиалы'], BRANCHES.length, T(FIL_PROJECT.city) + ' ' + T(['region', 'viloyati', 'область']))}${kpi(['Sales per month', 'Oylik savdo', 'Продажи в месяц'], money(sum('rev')), T(['all branches', 'barcha filiallar', 'все филиалы']))}${kpi(['Profit per month', 'Oylik foyda', 'Прибыль в месяц'], money(sum('profit')), dec(sum('profit') / sum('rev') * 100) + '% ' + T(['of sales', 'savdodan', 'от продаж']))}${kpi(['Sites worth opening', 'Ochish mumkin boʻlgan joylar', 'Подходящие места'], `${open.length} / ${all.length}`, T(['by score and payback', 'baho va pul qaytishi boʻyicha', 'по оценке и окупаемости']))}</div>
    <div class="grid fil-two mt16">
      <div class="card"><div class="card-h"><div><h3>${T(['Your branches, by profit', 'Filiallaringiz, foyda boʻyicha', 'Ваши филиалы по прибыли'])}</h3><div class="sub">${T(['Per month', 'Oyiga', 'В месяц'])}</div></div></div>
        ${xt([{ l: ['Branch', 'Filial', 'Филиал'] }, { l: ['Sales', 'Savdo', 'Продажи'], r: 1 }, { l: ['Profit', 'Foyda', 'Прибыль'], r: 1 }, { l: ['Buyers', 'Xaridorlar', 'Покупатели'], r: 1 }, { l: ['Sales per m²', '1 m² savdosi', 'Продажи с м²'], r: 1 }], by.map(b => [esc(T(b.name)), money(b.rev), money(b.profit), nnum(b.buyers), money(b.rev / b.area)]))}</div>
      <div class="card"><div class="card-h"><div><h3>${T([`Why ${T(best.name)} is the best`, `Nega ${T(best.name)} eng yaxshi`, `Почему ${T(best.name)} лучший`])}</h3></div></div><ul class="roi-why">${why.map(w => `<li>${ic('check')}<span>${w}</span></li>`).join('')}</ul></div>
    </div>
    <div class="card mt16"><div class="card-h"><div><h3>${T(['Top 5 candidate locations', 'Eng yuqori baholi 5 ta nomzod joy', 'Топ-5 мест-кандидатов'])}</h3><div class="sub">${T(['A high score alone is not enough: the money must come back too.', 'Yuqori baho yetarli emas, pul ham qaytishi kerak.', 'Высокой оценки мало: деньги тоже должны вернуться.'])}</div></div><button class="btn btn-primary btn-sm" data-a="go" data-to="fil/expansion">${ic('mapPin')}${T(['Open the map', 'Xaritani ochish', 'Открыть карту'])}</button></div>${sitesTable(all.slice(0, 5))}</div>`);
}
function sitesTable(rows) {
  return xt([{ l: ['Location', 'Joy', 'Место'] }, { l: ['Score', 'Baho', 'Оценка'], r: 1 }, { l: ['Extra sales for the network', 'Tarmoqqa sof qoʻshimcha savdo', 'Чистый прирост сети'], r: 1 }, { l: ['Money back in', 'Pul qaytishi', 'Окупаемость'], r: 1 }, { l: ['Decision', 'Qaror', 'Решение'] }], rows.map(({ e, sc, d }) => [`<button class="link-btn" data-a="go" data-to="${path('location-evaluation', e.site.id)}">${T(e.site.name)}</button>`, `<b class="${scoreCls(e.score)}-t">${e.score ?? '—'}</b>`, mm(sc.base.netSales), monthsT(sc.base.payback), decBadge(d)]));
}

/* ---------- 2. Find a location: map, ranking, weights, comparison ---------- */
const PX = 100; // map units per km
const maxD = Math.max(...CELLS.map(c => c.d));
function mapSVG() {
  const L = F.layers, w = 1000 / F.zoom, h = 700 / F.zoom, r = 1 / Math.sqrt(F.zoom);
  F.cx = Math.max(w / 2, Math.min(1000 - w / 2, F.cx)); F.cy = Math.max(h / 2, Math.min(700 - h / 2, F.cy));
  const sel = site(F.sel);
  return `<svg id="filSvg" viewBox="${F.cx - w / 2} ${F.cy - h / 2} ${w} ${h}" role="group" aria-label="${T(['Schematic map', 'Sxematik xarita', 'Схематичная карта'])}">
    <rect width="1000" height="700" class="fm-bg"/>
    ${L.people ? `<g class="fm-heat">${CELLS.map(c => `<rect x="${c.left * PX}" y="${c.top * PX}" width="50.5" height="50.5" opacity="${(c.d / maxD * 0.62).toFixed(2)}"/>`).join('')}</g>` : ''}
    <g class="fm-roads">${ROADS.map(d => `<path d="${d}"/>`).join('')}</g>
    <circle class="fm-radius" cx="${sel.x * PX}" cy="${sel.y * PX}" r="150"/>
    ${L.rivals ? `<g class="fm-rival">${RIVALS.map(([x, y]) => `<path transform="translate(${x * PX} ${y * PX}) scale(${r})" d="M-6 -6L6 6M6 -6L-6 6"/>`).join('')}</g>` : ''}
    ${L.branches ? BRANCHES.filter(b => b.x != null).map(b => `<g class="fm-branch" transform="translate(${b.x * PX} ${b.y * PX}) scale(${r})"><rect x="-15" y="-15" width="30" height="30" rx="8"/><text y="5">${b.id.slice(1)}</text><title>${esc(T(b.name))}</title></g>`).join('') : ''}
    ${SITES.map(s => `<g class="fm-site ${s.id === F.sel ? 'on' : ''}" transform="translate(${s.x * PX} ${s.y * PX}) scale(${r})" data-a="filSel" data-id="${s.id}" role="button" tabindex="0" aria-label="${T(s.name)}"><circle r="${s.id === F.sel ? 21 : 17}"/><text y="5">${s.id.slice(1)}</text></g>`).join('')}
  </svg>`;
}
function sidePanel() {
  const { e, sc, d } = result(F.sel), on = F.cmp.includes(F.sel);
  const row = (l, val) => `<div class="fil-row"><span>${T(l)}</span><b class="tnum">${val}</b></div>`;
  return `<div class="card-h"><div><h3>${T(e.site.name)}</h3><div class="sub">${e.site.area} m²</div></div>${decBadge(d)}</div>
    <div class="card-b"><div class="fil-score"><b class="${scoreCls(e.score)}-t">${e.score ?? '—'}</b><span>/ 100</span></div>
    ${row(['Target customers within 1.5 km', '1,5 km ichida maqsadli mijoz', 'Целевые клиенты в 1,5 км'], nnum(e.f.audience))}${row(['Competitors within 1 km', '1 km ichida raqobatchi', 'Конкуренты в 1 км'], e.f.rivals)}${row(['Rent per month', 'Oylik ijara', 'Аренда в месяц'], money(e.site.rent))}${row(['Expected sales', 'Kutilayotgan savdo', 'Ожидаемые продажи'], `${money(e.sales.low, { short: 1 })} – ${money(e.sales.high)}`)}${row(['Money back in', 'Pul qaytishi', 'Окупаемость'], monthsT(sc.base.payback))}
    <div class="row" style="margin:10px 0 14px">${lowConf()}</div>
    <div class="col"><button class="btn btn-primary" data-a="go" data-to="${path('location-evaluation')}">${T(['See details', 'Batafsil koʻrish', 'Подробнее'])}${ic('arrowRight')}</button><button class="btn" data-a="filCmp" data-id="${F.sel}">${ic(on ? 'x' : 'plus')}${on ? T(['Remove from comparison', 'Solishtirishdan olish', 'Убрать из сравнения']) : T(['Add to comparison', 'Solishtirishga qoʻshish', 'Добавить к сравнению'])}</button></div></div>`;
}
function compareTable() {
  const rs = F.cmp.map(result);
  if (!rs.length) return `<div class="card-b muted">${T(['Pick up to 3 locations on the map.', 'Xaritadan 3 tagacha joy tanlang.', 'Выберите до 3 мест на карте.'])}</div>`;
  const line = (l, f) => [T(l), ...rs.map(f)];
  const good = rs.filter(r => r.sc.base.payback != null).sort((a, b) => a.sc.base.payback - b.sc.base.payback)[0];
  return xt([{ l: ['', '', ''] }, ...rs.map(r => ({ l: r.e.site.name, r: 1 }))], [
    line(['Score', 'Baho', 'Оценка'], r => r.e.score ?? '—'), line(['Target customers', 'Maqsadli mijoz', 'Целевые клиенты'], r => nnum(r.e.f.audience)), line(['Competitors', 'Raqobatchilar', 'Конкуренты'], r => r.e.f.rivals),
    line(['Visitor flow', 'Odam oqimi', 'Поток людей'], () => `<span class="muted">${T(['no data', 'maʼlumot yoʻq', 'нет данных'])}</span>`),
    line(['Sales of the new branch', 'Yangi filial savdosi', 'Продажи нового филиала'], r => mm(r.sc.base.sales)), line(['Taken from your own branches', 'Oʻz filiallaringizdan oʻtadi', 'Заберёт у ваших филиалов'], r => mm(-r.sc.base.moved)), line(['Profit per month', 'Oylik foyda', 'Прибыль в месяц'], r => mm(r.sc.base.profit)),
    line(['Investment', 'Boshlangʻich xarajat', 'Вложения'], r => mm(r.sc.base.invest)), line(['Money back in', 'Pul qaytishi', 'Окупаемость'], r => monthsT(r.sc.base.payback)), line(['Decision', 'Qaror', 'Решение'], r => decBadge(r.d))
  ]) + (good && rs.length > 1 ? `<div class="card-b"><div class="note">${ic('sparkles')}<span>${T([`${T(good.e.site.name)} returns the money fastest of these: ${monthsT(good.sc.base.payback)}.`, `Bular ichida pulni eng tez ${T(good.e.site.name)} qaytaradi: ${monthsT(good.sc.base.payback)}.`, `Быстрее всего деньги вернёт ${T(good.e.site.name)}: ${monthsT(good.sc.base.payback)}.`])}</span></div></div>` : '');
}
const rankList = () => evaluateAll(F.w).map(e => `<button class="fil-rank ${e.site.id === F.sel ? 'on' : ''}" data-a="filSel" data-id="${e.site.id}"><span>${T(e.site.name)}</span><i><em class="${scoreCls(e.score)}" style="width:${e.score || 0}%"></em></i><b class="tnum">${e.score ?? '—'}</b></button>`).join('');
function paintFinder() {
  if (!$('#filMap')) return;
  $('#filMap').innerHTML = mapSVG(); $('#filSide').innerHTML = sidePanel(); $('#filRank').innerHTML = rankList(); $('#filCmp').innerHTML = compareTable();
}
function renderFinder(v) {
  const layer = (k, l) => `<button class="fil-layer ${F.layers[k] ? 'on' : ''}" data-a="filLayer" data-k="${k}" aria-pressed="${!!F.layers[k]}"><i class="lg-${k}"></i>${T(l)}</button>`;
  v.innerHTML = frame('expansion', ['Find a location', 'Joy qidirish', 'Поиск места'], ['10 candidate locations. Click a number on the map.', '10 ta nomzod joy. Xaritadagi raqamni bosing.', '10 мест-кандидатов. Нажмите на номер на карте.'], `
    <div class="fil-grid">
      <div class="card fil-left"><div class="card-h"><div><h3>${T(['Ranking', 'Reyting', 'Рейтинг'])}</h3></div></div><div id="filRank" class="fil-ranks"></div>
        <div class="card-h"><div><h3>${T(['What matters to you', 'Siz uchun nima muhim', 'Что важно для вас'])}</h3></div><button class="link-btn" data-a="filReset">${T(['Reset', 'Asl holiga', 'Сбросить'])}</button></div>
        <div class="card-b fil-weights">${Object.keys(WEIGHTS).map(k => `<label><span>${T(FACT[k])}<b id="fw-${k}">${F.w[k]}</b></span><input type="range" min="0" max="50" step="5" value="${F.w[k]}" data-in="filW" data-k="${k}"></label>`).join('')}</div></div>
      <div class="card fil-mapcard"><div class="fil-layers">${layer('people', ['Residents', 'Aholi', 'Жители'])}${layer('branches', ['Your branches', 'Filiallaringiz', 'Ваши филиалы'])}${layer('rivals', ['Competitors', 'Raqobatchilar', 'Конкуренты'])}<button class="fil-layer off" data-a="filFlow"><i class="lg-flow"></i>${T(['Visitor flow: not connected', 'Odam oqimi: ulanmagan', 'Поток людей: не подключён'])}</button></div>
        <div class="fil-mapbox"><div id="filMap"></div><div class="fil-zoom"><button data-a="filZoom" data-v="1" aria-label="${T(['Zoom in', 'Yaqinlashtirish', 'Приблизить'])}">+</button><button data-a="filZoom" data-v="-1" aria-label="${T(['Zoom out', 'Uzoqlashtirish', 'Отдалить'])}">−</button></div></div>
        <div class="fil-mapnote">${ic('info')}${T(['Schematic map with sample data, not real addresses. Kogon and Gijduvan branches are outside it.', 'Sxematik xarita, namuna maʼlumot, haqiqiy manzillar emas. Kogon va Gʻijduvon filiallari xaritadan tashqarida.', 'Схематичная карта с примером данных, не реальные адреса. Филиалы в Кагане и Гиждуване вне карты.'])}</div></div>
      <div class="card fil-side" id="filSide"></div>
    </div>
    <div class="card mt16"><div class="card-h"><div><h3>${T(['Side by side', 'Yonma-yon solishtirish', 'Сравнение'])}</h3><div class="sub">${T(['Average case, per month', 'Oʻrtacha holat, oyiga', 'Средний сценарий, в месяц'])}</div></div></div><div id="filCmp"></div></div>`);
  paintFinder(); dragMap();
}
/* Drag to move the zoomed map; a drag must not count as a click on a marker */
function dragMap() {
  const box = $('#filMap'); let st = null;
  box.addEventListener('pointerdown', e => { if (F.zoom > 1) st = { x: e.clientX, y: e.clientY, cx: F.cx, cy: F.cy, moved: false }; });
  box.addEventListener('pointermove', e => {
    if (!st) return;
    const k = 1000 / F.zoom / box.clientWidth, dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.moved && Math.hypot(dx, dy) < 5) return;
    if (!st.moved) box.setPointerCapture(e.pointerId);
    st.moved = true; F.cx = st.cx - dx * k; F.cy = st.cy - dy * k; box.innerHTML = mapSVG();
  });
  const end = () => { st = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('pointerleave', () => { if (st && !st.moved) st = null; });
  box.addEventListener('keydown', e => { const g = e.target.closest('.fm-site'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.filSel(g); const n = $(`.fm-site[data-id="${F.sel}"]`); if (n) n.focus(); } });
}
A.filSel = el => { F.sel = el.dataset.id; paintFinder(); };
A.filLayer = el => { const k = el.dataset.k; F.layers[k] = F.layers[k] ? 0 : 1; el.classList.toggle('on', !!F.layers[k]); el.setAttribute('aria-pressed', !!F.layers[k]); $('#filMap').innerHTML = mapSVG(); };
A.filFlow = () => toast(T(['Visitor flow is not connected', 'Odam oqimi ulanmagan', 'Поток людей не подключён']), { type: 'info', sub: T(['It appears here once a data partner is connected. The score does not count it.', 'Maʼlumot hamkori ulangach shu yerda chiqadi. Hozir bahoga kirmaydi.', 'Появится после подключения партнёра. Сейчас в оценку не входит.']) });
A.filZoom = el => { F.zoom = Math.max(1, Math.min(4, F.zoom * (el.dataset.v > 0 ? 1.5 : 1 / 1.5))); if (F.zoom < 1.05) F.zoom = 1; const s = site(F.sel); if (el.dataset.v > 0) { F.cx = s.x * PX; F.cy = s.y * PX; } $('#filMap').innerHTML = mapSVG(); };
A.filW = el => { const k = el.dataset.k; F.w[k] = +el.value; $('#fw-' + k).textContent = el.value; paintFinder(); };
A.filReset = () => { F.w = { ...WEIGHTS }; $$('.fil-weights input').forEach(i => { i.value = F.w[i.dataset.k]; $('#fw-' + i.dataset.k).textContent = i.value; }); paintFinder(); };
A.filCmp = el => {
  const id = el.dataset.id;
  if (F.cmp.includes(id)) F.cmp = F.cmp.filter(x => x !== id);
  else if (F.cmp.length >= 3) return toast(T(['3 locations at most', 'Koʻpi bilan 3 ta joy', 'Не более 3 мест']), { type: 'info', sub: T(['Remove one first.', 'Avval bittasini olib tashlang.', 'Сначала уберите одно.']) });
  else F.cmp.push(id);
  paintFinder();
};

/* ---------- 3. Location score ---------- */
function renderSite(v) {
  const { e, sc, d } = result(F.sel), tot = Object.values(F.w).reduce((a, b) => a + b, 0);
  const near = e.imp.rows.slice().sort((a, b) => b.share - a.share), top = e.sales.top[0];
  v.innerHTML = frame('location-evaluation', ['Location score', 'Joy bahosi', 'Оценка места'], ['What the score is made of and what happens to your other branches.', 'Baho nimadan yigʻilgani va boshqa filiallaringizga nima boʻlishi.', 'Из чего складывается оценка и что будет с другими филиалами.'], `
    <div class="grid g2">
      <div class="card"><div class="card-h"><div><h3>${T(e.site.name)}</h3><div class="sub">${e.site.area} m² · ${T(['rent', 'ijara', 'аренда'])} ${money(e.site.rent)}</div></div>${decBadge(d)}</div><div class="card-b">
        <div class="fil-score big"><b class="${scoreCls(e.score)}-t">${e.score ?? '—'}</b><span>/ 100</span></div>
        ${Object.keys(WEIGHTS).map(k => `<div class="fil-fac"><span>${T(FACT[k])}</span><i><em class="${scoreCls(e.fc[k])}" style="width:${e.fc[k]}%"></em></i><b class="tnum">${dec(e.fc[k], 0)}</b><small>${T(['share', 'ulushi', 'доля'])} ${tot ? dec(F.w[k] / tot * 100, 0) : 0}%</small></div>`).join('')}
        <div class="fil-fac off"><span>${T(['Visitor flow', 'Odam oqimi', 'Поток людей'])}</span><i></i><b>—</b><small>${T(['not connected', 'ulanmagan', 'не подключён'])}</small></div>
        <p class="muted fil-small">${T(['Visitor flow has no source yet, so it is left out of the score, not counted as zero.', 'Odam oqimi manbasi hali yoʻq. U nol deb hisoblanmaydi, bahoga umuman kirmaydi.', 'Источника потока людей пока нет: он не считается нулём, а не входит в оценку.'])}</p></div></div>
      <div class="col gap16">
        <div class="card"><div class="card-h"><div><h3>${T(['Expected sales per month', 'Kutilayotgan oylik savdo', 'Ожидаемые продажи в месяц'])}</h3><div class="sub">${T(['From your 3 most similar branches', 'Eng oʻxshash 3 ta filialingiz boʻyicha', 'По 3 самым похожим филиалам'])}</div></div>${lowConf()}</div><div class="card-b"><div class="fil-range">${money(e.sales.low, { short: 1 })} – ${money(e.sales.high)}</div>
          ${e.sales.top.map(t => `<div class="fil-row"><span>${T(t.b.name)} · ${t.sim}% ${T(['similar', 'oʻxshash', 'сходство'])}</span><b class="tnum">${money(t.b.rev)}</b></div>`).join('')}
          <p class="muted fil-small">${T(['5 branches are too few for one exact forecast, so a range is shown.', '5 ta filial bitta aniq prognoz uchun kam, shuning uchun oraliq koʻrsatiladi.', '5 филиалов мало для точного прогноза, поэтому показан диапазон.'])}</p></div></div>
        <div class="card"><div class="card-h"><div><h3>${T(['Effect on your branches', 'Mavjud filiallaringizga taʼsiri', 'Влияние на ваши филиалы'])}</h3><div class="sub">${T(['Average case, per month', 'Oʻrtacha holat, oyiga', 'Средний сценарий, в месяц'])}</div></div></div><div class="card-b">
          <div class="fil-row"><span>${T(['Sales of the new branch', 'Yangi filial savdosi', 'Продажи нового филиала'])}</span><b class="tnum">${mm(sc.base.sales)}</b></div>
          ${near.length ? near.map(r => `<div class="fil-row"><span>${T(r.b.name)} · ${dec(r.km, 1)} km</span><b class="tnum neg-t">${mm(-sc.base.sales * r.share)}</b></div>`).join('') : `<div class="fil-row"><span>${T(['Your branches are far enough away', 'Filiallaringiz yetarlicha uzoqda', 'Ваши филиалы достаточно далеко'])}</span><b>0</b></div>`}
          <div class="fil-row total"><span>${T(['Extra sales for the whole network', 'Butun tarmoqqa sof qoʻshimcha savdo', 'Чистый прирост всей сети'])}</span><b class="tnum">${mm(sc.base.netSales)}</b></div>
          <p class="muted fil-small">${T(['Sample rule: the closer your branch, the more buyers move, up to 30%.', 'Namuna qoidasi: filial qancha yaqin boʻlsa, shuncha koʻp xaridor oʻtadi, 30% gacha.', 'Условное правило: чем ближе ваш филиал, тем больше покупателей перейдёт, до 30%.'])}</p></div></div>
      </div></div>
    <div class="note mt16">${ic('info')}<span>${T([`Closest match: ${T(top.b.name)}. Checking any address you type will work once real map data is connected.`, `Eng oʻxshash filial: ${T(top.b.name)}. Istalgan manzilni kiritib tekshirish haqiqiy xarita maʼlumoti ulangach ishlaydi.`, `Самый похожий: ${T(top.b.name)}. Проверка любого адреса заработает после подключения реальных данных.`])}</span></div>`,
    siteSelect('location-evaluation') + `<button class="btn btn-primary" data-a="go" data-to="${path('financial-simulator')}">${ic('calculator')}${T(['Money calculation', 'Pul hisobi', 'Расчёт денег'])}</button>`);
}

/* ---------- 4. Money ---------- */
const FIELDS = [
  ['sales', ['Sales per month', 'Oylik savdo', 'Продажи в месяц']], ['margin', ['Margin after goods cost', 'Tovar tannarxidan keyingi foyda', 'Маржа после себестоимости'], '%'],
  ['rent', ['Rent', 'Ijara', 'Аренда']], ['staff', ['Salaries', 'Ish haqi', 'Зарплаты']], ['other', ['Utilities, marketing, other', 'Kommunal, reklama va boshqa', 'Коммунальные, реклама, прочее']],
  ['repair', ['Renovation (once)', 'Taʼmir (bir marta)', 'Ремонт (разово)']], ['equip', ['Equipment (once)', 'Jihozlar (bir marta)', 'Оборудование (разово)']], ['stock', ['Opening stock (once)', 'Birinchi tovar (bir marta)', 'Первый товар (разово)']]
];
function renderMoney(v) {
  const i = inputs(F.sel);
  v.innerHTML = frame('financial-simulator', ['Money calculation', 'Pul hisobi', 'Расчёт денег'], ['Change any number and the result updates at once.', 'Istalgan raqamni oʻzgartiring, natija darhol yangilanadi.', 'Измените любое число, результат обновится сразу.'], `
    <div class="roi-grid"><div class="card"><div class="card-h"><div><h3>${T(site(F.sel).name)}</h3><div class="sub">${T(['Average case, before tax', 'Oʻrtacha holat, soliqdan oldin', 'Средний сценарий, до налогов'])}</div></div><button class="link-btn" data-a="filMoneyReset">${ic('refresh')}${T(['Reset', 'Asl holiga', 'Сбросить'])}</button></div>
      <div class="card-b roi-in">${FIELDS.map(([k, l, u]) => `<label class="roi-f"><span>${T(l)}</span><span class="roi-iw"><input class="input tnum" type="number" min="0" ${k === 'margin' ? 'max="100"' : ''} step="any" value="${i[k]}" data-in="filIn" data-k="${k}"><em>${u || T(['M UZS', 'mln soʻm', 'млн сум'])}</em></span></label>`).join('')}</div></div>
      <div class="card" id="filOut"></div></div>
    <div class="card mt16"><div class="card-h"><div><h3>${T(['When the money comes back', 'Pul qachon qaytadi', 'Когда вернутся деньги'])}</h3><div class="sub">${T(['Money left after investment, by month. Above zero means it has come back.', 'Xarajatdan keyin qolgan pul, oylar boʻyicha. Noldan yuqori boʻlsa, pul qaytgan.', 'Остаток после вложений по месяцам. Выше нуля: деньги вернулись.'])}</div></div></div><div class="card-b"><div class="chart" id="filChart"></div></div></div>
    <div class="note mt16">${ic('info')}<span>${T(['A new shop is assumed to reach normal sales in 6 months. Two months of rent are added as a deposit.', 'Yangi doʻkon odatdagi savdoga 6 oyda chiqadi deb olingan. Garov uchun 2 oylik ijara qoʻshilgan.', 'Предполагается выход на обычные продажи за 6 месяцев. Добавлен депозит: 2 месяца аренды.'])}</span></div>`,
    siteSelect('financial-simulator') + `<button class="btn btn-primary" data-a="go" data-to="fil/ai-advisor">${T(['See the decision', 'Qarorni koʻrish', 'Смотреть решение'])}${ic('arrowRight')}</button>`);
  paintMoney();
}
const SC = [['low', ['Bad', 'Yomon', 'Плохой'], 'var(--c2)'], ['base', ['Average', 'Oʻrtacha', 'Средний'], 'var(--c1)'], ['high', ['Good', 'Yaxshi', 'Хороший'], 'var(--pos)']];
function paintMoney() {
  const box = $('#filOut'); if (!box) return;
  const { sc, d } = result(F.sel), b = sc.base, line = (l, f) => [T(l), ...SC.map(([k]) => f(sc[k]))];
  const p = x => `<b class="${x.profit >= 0 ? 'pos-t' : 'neg-t'}">${mm(x.profit)}</b>`;
  box.innerHTML = `<div class="card-h"><div><h3>${T(['Result', 'Natija', 'Результат'])}</h3></div>${decBadge(d)}</div>
    <div class="roi-big"><div class="lbl">${T([`To get the money back in ${TARGET} months, this place must sell at least`, `Pul ${TARGET} oyda qaytishi uchun bu joy oyiga kamida shuncha savdo qilishi kerak`, `Чтобы вернуть деньги за ${TARGET} мес., место должно продавать минимум`])}</div><div class="rb-v tnum">${b.needed == null ? '—' : mm(b.needed)}</div><div class="muted">${T([`Your best branch sells ${money(best.rev)} now`, `Eng yaxshi filialingiz hozir ${money(best.rev)} savdo qilyapti`, `Ваш лучший филиал продаёт ${money(best.rev)}`])}</div></div>
    ${xt([{ l: ['Per month', 'Oyiga', 'В месяц'] }, ...SC.map(([, l]) => ({ l, r: 1 }))], [line(['Sales', 'Savdo', 'Продажи'], x => mm(x.sales)), line(['Taken from your branches', 'Oʻz filiallaringizdan oʻtadi', 'Заберёт у ваших филиалов'], x => mm(-x.moved)), line(['Costs', 'Xarajatlar', 'Расходы'], x => mm(x.opex)), line(['Profit', 'Foyda', 'Прибыль'], p), line(['Money back in', 'Pul qaytishi', 'Окупаемость'], x => monthsT(x.payback))])}
    <div class="card-b" style="padding-top:12px"><div class="fil-row"><span>${T(['Investment', 'Boshlangʻich xarajat', 'Вложения'])}</span><b class="tnum">${mm(b.invest)}</b></div><div class="fil-row"><span>${T(['Sales with no loss and no profit', 'Zarar ham, foyda ham boʻlmaydigan savdo', 'Точка безубыточности'])}</span><b class="tnum">${b.breakEven == null ? '—' : mm(b.breakEven)}</b></div></div>`;
  const n = 37, neg = v => (v < 0 ? '−' : '') + moneyAxis(Math.abs(v));
  chart('#filChart', 'line', { labels: Array.from({ length: n }, (_, m) => String(m)), series: SC.map(([k, l, color]) => ({ name: T(l), data: sc[k].cum.slice(0, n).map(x => x * MLN), color })), height: 280, yMin: Math.min(0, ...SC.flatMap(([k]) => sc[k].cum.slice(0, n))) * MLN, yFmt: neg, tipFmt: x => mm(x / MLN), aria: T(['Money left by month', 'Oylar boʻyicha qolgan pul', 'Остаток по месяцам']) });
}
A.filIn = el => { inputs(F.sel)[el.dataset.k] = Math.max(0, +el.value || 0); paintMoney(); };
A.filMoneyReset = () => { delete F.inp[F.sel]; renderMoney($('#view')); };

/* ---------- 5. Assistant and decision ---------- */
const ranked = () => SITES.map(s => result(s.id)).sort((a, b) => 'open,review,no'.indexOf(a.d) - 'open,review,no'.indexOf(b.d) || (a.sc.base.payback ?? 99) - (b.sc.base.payback ?? 99));
const QA = [
  [['Where should we open the next branch?', 'Keyingi filialni qayerda ochamiz?', 'Где открыть следующий филиал?'], () => {
    const r = ranked()[0], n = T(r.e.site.name), pb = monthsT(r.sc.base.payback);
    return r.d === 'no' ? T(['None of the 10 locations passes the check now.', 'Hozir 10 ta joydan birortasi tekshiruvdan oʻtmayapti.', 'Сейчас ни одно из 10 мест не проходит проверку.'])
      : T([`${n}. Score ${r.e.score}, money back in ${pb}, only ${mm(r.sc.base.moved)} moves from your own branches.`, `${n}. Bahosi ${r.e.score}, pul qaytishi ${pb}, oʻz filiallaringizdan atigi ${mm(r.sc.base.moved)} oʻtadi.`, `${n}. Оценка ${r.e.score}, окупаемость ${pb}, у ваших филиалов заберёт ${mm(r.sc.base.moved)}.`]);
  }],
  [['Why is a high-score location not recommended?', 'Nega bahosi yuqori joy tavsiya etilmayapti?', 'Почему место с высокой оценкой не рекомендуется?'], () => {
    const r = SITES.map(s => result(s.id)).filter(x => x.d !== 'open').sort((a, b) => b.e.score - a.e.score)[0];
    if (!r) return T(['All locations pass the check now.', 'Hozir barcha joylar tekshiruvdan oʻtdi.', 'Сейчас все места проходят проверку.']);
    const n = T(r.e.site.name);
    return T([`${n} scores ${r.e.score}, but ${mm(r.sc.base.moved)} of its sales come from your own branches and rent is ${money(r.e.site.rent)}. Money back in ${monthsT(r.sc.base.payback)}.`, `${n} bahosi ${r.e.score}, lekin savdosining ${mm(r.sc.base.moved)} qismi oʻz filiallaringizdan oʻtadi, ijarasi ${money(r.e.site.rent)}. Pul qaytishi: ${monthsT(r.sc.base.payback)}.`, `У ${n} оценка ${r.e.score}, но ${mm(r.sc.base.moved)} продаж перейдёт от ваших филиалов, аренда ${money(r.e.site.rent)}. Окупаемость: ${monthsT(r.sc.base.payback)}.`]);
  }],
  [['Which branch loses sales if we open here?', 'Bu joyni ochsak, qaysi filial savdosi kamayadi?', 'Какой филиал потеряет продажи?'], () => {
    const { e, sc } = result(F.sel), r = e.imp.rows.slice().sort((a, b) => b.share - a.share), n = T(e.site.name);
    return r.length ? `${n}: ` + r.map(x => `${T(x.b.name)} ${mm(-sc.base.sales * x.share)}`).join(', ') + '.' : T([`${n} is far from your branches, no loss is expected.`, `${n} filiallaringizdan uzoq, kamayish kutilmaydi.`, `${n} далеко от ваших филиалов, потерь не ожидается.`]);
  }],
  [['How much must this place sell?', 'Bu joy qancha savdo qilishi kerak?', 'Сколько должно продавать это место?'], () => {
    const { e, sc } = result(F.sel), b = sc.base, n = T(e.site.name);
    if (b.needed == null) return T(['Enter a margin above zero first.', 'Avval foyda foizini noldan yuqori kiriting.', 'Сначала укажите маржу выше нуля.']);
    return T([`${n}: at least ${mm(b.needed)} a month to return the money in ${TARGET} months. Similar branches suggest ${money(e.sales.low, { short: 1 })} – ${money(e.sales.high)}.`, `${n}: pul ${TARGET} oyda qaytishi uchun oyiga kamida ${mm(b.needed)}. Oʻxshash filiallar boʻyicha oraliq: ${money(e.sales.low, { short: 1 })} – ${money(e.sales.high)}.`, `${n}: минимум ${mm(b.needed)} в месяц, чтобы вернуть деньги за ${TARGET} мес. По похожим филиалам: ${money(e.sales.low, { short: 1 })} – ${money(e.sales.high)}.`]);
  }],
  [['What data is missing?', 'Qaysi maʼlumot yetishmayapti?', 'Каких данных не хватает?'], () => T(['Visitor flow near each location, real rent offers and competitor sales. Until then every answer has low confidence.', 'Har bir joy oldidagi odam oqimi, haqiqiy ijara takliflari va raqobatchilar savdosi. Ular kelguncha har bir javob past ishonchli.', 'Поток людей у каждого места, реальные ставки аренды и продажи конкурентов. До этого уверенность низкая.'])]
];
function report() {
  const { e, sc, d } = result(F.sel), b = sc.base, n = T(e.site.name);
  const keys = Object.keys(WEIGHTS).sort((x, y) => e.fc[y] - e.fc[x]), strong = keys[0], weak = keys.at(-1);
  const risk = e.imp.share >= 0.15 ? T([`${mm(b.moved)} of sales would come from your own branches.`, `Savdoning ${mm(b.moved)} qismi oʻz filiallaringizdan oʻtadi.`, `${mm(b.moved)} продаж перейдёт от ваших филиалов.`])
    : sc.low.profit < 0 ? T(['In the bad case the branch loses money every month.', 'Yomon holatda filial har oy zarar qiladi.', 'В плохом сценарии филиал убыточен.'])
      : T([`In the bad case the money comes back in ${monthsT(sc.low.payback)}.`, `Yomon holatda pul qaytishi: ${monthsT(sc.low.payback)}.`, `В плохом сценарии окупаемость: ${monthsT(sc.low.payback)}.`]);
  const li = (i, t) => `<li>${ic(i)}<span>${t}</span></li>`;
  return `<div class="card-h"><div><h3>${T(['Decision page', 'Rahbar qarori uchun xulosa', 'Итог для решения'])}</h3><div class="sub">${n} · ${e.site.area} m²</div></div>${siteSelect('ai-advisor')}</div>
    <div class="roi-big"><div class="row wrap">${decBadge(d)}${lowConf()}</div><div class="fil-range" style="margin-top:12px">${T(['Money back in', 'Pul qaytishi', 'Окупаемость'])}: ${monthsT(b.payback)}</div><div class="muted">${T(['Investment', 'Boshlangʻich xarajat', 'Вложения'])} ${mm(b.invest)} · ${T(['profit per month', 'oylik foyda', 'прибыль в месяц'])} ${mm(b.profit)}</div></div>
    <ul class="roi-why">${li('check', T([`Score ${e.score} out of 100. Strongest side: ${T(FACT[strong]).toLowerCase()}.`, `Baho: 100 dan ${e.score}. Eng kuchli tomoni: ${T(FACT[strong]).toLowerCase()}.`, `Оценка ${e.score} из 100. Сильная сторона: ${T(FACT[strong]).toLowerCase()}.`]))}${li('check', T([`Adds ${mm(b.netSales)} of new sales a month to the network.`, `Tarmoqqa oyiga ${mm(b.netSales)} sof qoʻshimcha savdo beradi.`, `Добавляет сети ${mm(b.netSales)} продаж в месяц.`]))}${li('info', T([`Weakest side: ${T(FACT[weak]).toLowerCase()} (${dec(e.fc[weak], 0)} out of 100).`, `Eng zaif tomoni: ${T(FACT[weak]).toLowerCase()} (100 dan ${dec(e.fc[weak], 0)}).`, `Слабая сторона: ${T(FACT[weak]).toLowerCase()} (${dec(e.fc[weak], 0)} из 100).`]))}</ul>
    <div class="card-b"><div class="note">${ic('alert')}<span><b>${T(['Main risk', 'Asosiy xavf', 'Главный риск'])}:</b> ${risk}</span></div><div class="note mt8">${ic('info')}<span><b>${T(['Missing', 'Yetishmayapti', 'Не хватает'])}:</b> ${T(['visitor flow at the location. Count it on site before signing the lease.', 'joy oldidagi odam oqimi. Ijara shartnomasidan oldin joyida sanab koʻring.', 'поток людей у места. Посчитайте на месте до подписания аренды.'])}</span></div>
      <p class="muted fil-small">${T([`Rule: open if the money returns within ${TARGET} months, the bad case has no loss and the score is 60 or more. Review if it returns within 36 months.`, `Qoida: pul ${TARGET} oy ichida qaytsa, yomon holatda zarar boʻlmasa va baho 60 dan past boʻlmasa, ochish mumkin. 36 oy ichida qaytsa, qayta koʻriladi.`, `Правило: открывать, если деньги вернутся за ${TARGET} мес., в плохом сценарии нет убытка и оценка от 60. До 36 мес.: пересмотреть.`])}</p></div>`;
}
const chatHTML = () => F.asked.length ? F.asked.map(i => `<div class="fil-q">${T(QA[i][0])}</div><div class="fil-a">${ic('sparkles')}<span>${QA[i][1]()}</span></div>`).join('') : `<div class="fil-a">${ic('sparkles')}<span>${T(['Pick a question below. Answers come from the numbers in this section.', 'Pastdagi savollardan birini tanlang. Javob shu boʻlimdagi raqamlardan hisoblanadi.', 'Выберите вопрос ниже. Ответ считается по цифрам этого раздела.'])}</span></div>`;
function renderAdvisor(v) {
  v.innerHTML = frame('ai-advisor', ['Assistant and decision', 'Yordamchi va qaror', 'Помощник и решение'], ['Ready questions and a one-page decision.', 'Tayyor savollar va bir sahifalik xulosa.', 'Готовые вопросы и решение на одной странице.'], `
    <div class="grid g2"><div class="card fil-chat"><div class="card-h"><div><h3>${T(['Ask FIL', 'FIL dan soʻrang', 'Спросите FIL'])}</h3></div></div><div class="card-b" id="filChat" aria-live="polite">${chatHTML()}</div><div class="card-b fil-qs">${QA.map(([q], i) => `<button data-a="filAsk" data-i="${i}">${T(q)}</button>`).join('')}</div></div>
    <div class="card" id="filReport">${report()}</div></div>`);
}
A.filAsk = el => { const i = +el.dataset.i; F.asked = [...F.asked.filter(x => x !== i), i]; $('#filChat').innerHTML = chatHTML(); $('#filChat').scrollTop = 1e5; };

/* ---------- Plan: switch and settings card ---------- */
A.setPlan = el => {
  const had = hasFeature('fil');
  if (!savePlan(el.dataset.v)) return;
  renderSidebar(); route();
  const has = hasFeature('fil');
  toast(T([`Plan: ${curPlan().name}`, `Tarif: ${curPlan().name}`, `Тариф: ${curPlan().name}`]), { type: has || !had ? 'success' : 'info', sub: has === had ? '' : has ? T(['FIL is now open.', 'FIL boʻlimi ochildi.', 'Раздел FIL открыт.']) : T(['FIL is now locked.', 'FIL boʻlimi yopildi.', 'Раздел FIL закрыт.']) });
};
const planCard = () => `<div class="card"><div class="card-h"><div><h3>${T(['Plan', 'Tarif', 'Тариф'])}</h3><div class="sub">${T(['The FIL section opens on Pro and Enterprise. Prototype: no payment is taken.', 'FIL boʻlimi Pro va Enterprise tariflarida ochiladi. Prototip: toʻlov olinmaydi.', 'Раздел FIL открыт на Pro и Enterprise. Прототип: оплата не списывается.'])}</div></div></div>
  <div class="card-b fil-plans">${PLANS.map(p => { const on = p.id === S.plan, f = FEATURES.fil.includes(p.id); return `<button class="${on ? 'on' : ''}" data-a="setPlan" data-v="${p.id}" aria-pressed="${on}"><b>${p.name}</b><span>${p.price}${T(['/mo', '/oy', '/мес'])}</span><small class="${f ? 'pos-t' : 'muted'}">${ic(f ? 'check' : 'lock')}FIL</small></button>`; }).join('')}</div></div>`;

XP.fil = { title: ['Branch expansion (FIL)', 'Filial ochish (FIL)', 'Открытие филиала (FIL)'], render: renderFil };
PAGES.fil = { title: 'FIL', render: renderFil };
Object.assign(G, { planCard });

export { F, renderFil };
