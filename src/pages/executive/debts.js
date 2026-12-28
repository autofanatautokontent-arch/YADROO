import { $, esc } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, drawer, modal } from '../../core/overlays.js';
import { downloadFile, emptyState, fieldHTML, segHTML, selectHTML, validate } from '../../core/table.js';
import { T, money, nnum, unitName } from '../../data/industry-packs.js';
import { P, curRole, unitById } from '../../data/retail-nova-retail.js';
import { renderSidebar, route } from '../../layout/shell.js';
import { xhbars, xt } from './core.js';
import { XP } from './settings.js';

/* ==========================================================================
   DEBTS (B2B receivables) — shown for every pack that has `debts`.
   pack.debts = { customers, creditSales, collected, prev }
   customer = { id, name, type, tel, mgr, limit, term, stop, inv, pays, promise, log }
   inv = { no, sum, left, over } — `over` is days past due (negative: not due yet).
   Every number on the page, in the signals, AI answers and Telegram text is
   computed from these invoices, so they always agree.
   ========================================================================== */
const DAY = 864e5;
const dmy = off => { const d = new Date(Date.now() + off * DAY); return [d.getDate(), d.getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + '.' + d.getFullYear(); };
const add = (a, f) => a.reduce((s, x) => s + f(x), 0);
const BUCKETS = [
  { id: 'b0', l: ['Not due yet', 'Muddati kelmagan', 'Срок не наступил'], t: o => o <= 0, c: 'var(--c1)' },
  { id: 'b1', l: ['1–30 days late', '1–30 kun kechikkan', 'Просрочка 1–30 дней'], t: o => o > 0 && o <= 30, c: '#F5B400' },
  { id: 'b2', l: ['31–60 days', '31–60 kun', '31–60 дней'], t: o => o > 30 && o <= 60, c: '#F08A24' },
  { id: 'b3', l: ['61–90 days', '61–90 kun', '61–90 дней'], t: o => o > 60 && o <= 90, c: '#E2562D' },
  { id: 'b4', l: ['Over 90 days', '90 kundan ortiq', 'Более 90 дней'], t: o => o > 90, c: '#B4232A' }
];
const open = c => c.inv.filter(i => i.left > 0);
const total = c => add(open(c), i => i.left);
const overdue = (c, from = 0) => add(open(c).filter(i => i.over > from), i => i.left);
const dueIn = (c, a, b) => add(open(c).filter(i => -i.over >= a && -i.over <= b), i => i.left);
const maxLate = c => Math.max(0, ...open(c).map(i => i.over));
const cname = c => T(c.name);

/** All totals for a list of customers (default: everything the current role may see). */
function debtors(p = P()) {
  const r = curRole();
  return p.debts.customers.filter(c => !r.unit || c.mgr === r.unit);
}
function debtStats(list = debtors()) {
  const act = list.filter(c => total(c) > 0), late30 = act.filter(c => overdue(c, 30) > 0);
  return {
    total: add(act, total), count: act.length, overdue: add(act, c => overdue(c)), over30: add(act, c => overdue(c, 30)), n30: late30.length,
    today: add(act, c => dueIn(c, 0, 0)), nToday: act.filter(c => dueIn(c, 0, 0) > 0).length, week: add(act, c => dueIn(c, 0, 7)),
    overLimit: act.filter(c => total(c) > c.limit), buckets: BUCKETS.map(b => add(act, c => add(open(c).filter(i => b.t(i.over)), i => i.left))),
    top: late30.sort((a, b) => overdue(b, 30) - overdue(a, 30))
  };
}

/* ---------- What to do next with each customer ---------- */
const STAGES = {
  letter: { sev: 'b-neg', icon: 'file', l: ['Send a claim letter', 'Talabnoma yuborish', 'Отправить претензию'], d: ['Over 60 days late: official letter and stop credit sales', '60 kundan oshgan: rasmiy talabnoma, nasiya toʻxtatiladi', 'Более 60 дней: официальное письмо, отгрузка в долг остановлена'] },
  boss: { sev: 'b-warn', icon: 'user', l: ['Call from the director', 'Rahbar qoʻngʻirogʻi', 'Звонок руководителя'], d: ['31–60 days late: agree on a payment schedule', '31–60 kun: toʻlov jadvalini kelishib olish', '31–60 дней: согласовать график оплаты'] },
  call: { sev: 'b-blue', icon: 'message', l: ['Call from the sales manager', 'Menejer qoʻngʻirogʻi', 'Звонок менеджера'], d: ['Up to 30 days late: find out the payment date', '30 kungacha: toʻlov sanasini aniqlash', 'До 30 дней: уточнить дату оплаты'] },
  remind: { sev: '', icon: 'send', l: ['Telegram reminder', 'Telegram eslatma', 'Напоминание в Telegram'], d: ['Due within 3 days: polite reminder', '3 kun ichida muddati keladi: xushmuomala eslatma', 'Срок в течение 3 дней: вежливое напоминание'] }
};
const stageOf = c => { const m = maxLate(c); return m > 60 ? 'letter' : m > 30 ? 'boss' : m > 0 ? 'call' : dueIn(c, 0, 3) > 0 ? 'remind' : null; };
const stageSum = (c, st) => st === 'remind' ? dueIn(c, 0, 3) : overdue(c);
function plan(list) {
  const w = { letter: 3, boss: 2, call: 1, remind: 0 };
  return list.map(c => ({ c, st: stageOf(c) })).filter(x => x.st).sort((a, b) => w[b.st] - w[a.st] || stageSum(b.c, b.st) - stageSum(a.c, a.st));
}

/* ---------- Page ---------- */
const V = { tab: 'list', f: 'all', q: '' };
const FILT = {
  all: [['All', 'Barchasi', 'Все'], () => true],
  o30: [['30+ days late', '30 kundan oshgan', 'Просрочка 30+'], c => overdue(c, 30) > 0],
  over: [['Overdue', 'Muddati oʻtgan', 'Просрочено'], c => overdue(c) > 0],
  today: [['Due today', 'Bugun toʻlaydi', 'Платят сегодня'], c => dueIn(c, 0, 0) > 0],
  limit: [['Over the limit', 'Limitdan oshgan', 'Сверх лимита'], c => total(c) > c.limit]
};
const lateBadge = c => { const m = maxLate(c); return m ? `<span class="badge ${m > 60 ? 'b-neg' : m > 30 ? 'b-warn' : 'b-blue'}">${m} ${T(['days', 'kun', 'дн.'])}</span>` : `<span class="badge b-pos">${T(['On time', 'Vaqtida', 'В срок'])}</span>`; };
const stopBadge = c => c.stop ? `<span class="badge b-neg">${ic('lock')}${T(['Credit stopped', 'Nasiya toʻxtatilgan', 'Отгрузка в долг закрыта'])}</span>` : `<span class="badge b-pos">${T(['Credit open', 'Nasiya ochiq', 'Отгрузка в долг открыта'])}</span>`;
const nameBtn = c => `<button class="dbt-name" data-a="dbtOpen" data-id="${c.id}"><b>${esc(cname(c))}</b><small>${T(c.type)}</small></button>`;
const mgrName = c => esc(unitName(unitById(c.mgr)));

function renderDebts(v) {
  const p = P(), s = debtStats(), d = p.debts, own = !!curRole().unit;
  const tabs = [['list', T(['Debtors', 'Qarzdorlar', 'Должники'])], ['plan', T(['Collection plan', 'Undirish rejasi', 'План взыскания'])], ['cash', T(['Expected payments', 'Kutilayotgan tushum', 'Ожидаемые оплаты'])], ['limits', T(['Limits', 'Limitlar', 'Лимиты'])], ...(own ? [] : [['mgr', T(['By manager', 'Menejerlar', 'По менеджерам'])]])];
  if (!tabs.some(t => t[0] === V.tab)) V.tab = 'list';
  const pc = x => s.total ? Math.round(x / s.total * 100) : 0;
  const kpis = [
    [['Total receivables', 'Jami qarz', 'Общая задолженность'], money(s.total), `${s.count} ${T(['customers', 'ta mijoz', 'клиентов'])}`],
    [['Overdue', 'Muddati oʻtgan', 'Просрочено'], money(s.overdue), `${pc(s.overdue)}% ${T(['of all debt', 'jami qarzdan', 'всего долга'])}`, 'warn-t'],
    [['Over 30 days late', '30 kundan oshgan', 'Просрочка более 30 дней'], money(s.over30), `${s.n30} ${T(['customers', 'ta mijoz', 'клиентов'])}`, 'neg-t'],
    own ? [['Due within 7 days', '7 kunda tushishi kerak', 'К оплате за 7 дней'], money(s.week), `${T(['today', 'bugun', 'сегодня'])}: ${money(s.today)}`]
      : [['Collected, 30 days', 'Yigʻildi, 30 kun', 'Собрано за 30 дней'], money(d.collected), `${T(['average payment time', 'oʻrtacha toʻlov muddati', 'средний срок оплаты'])}: ${Math.round(s.total / d.creditSales * 30)} ${T(['days', 'kun', 'дн.'])}`, 'pos-t']
  ];
  v.innerHTML = `<div class="xp" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('wallet')}${esc(p.company)} · B2B</div><h1>${T(['Debt management', 'Qarzlarni boshqarish', 'Управление долгами'])}</h1><p>${T(['Who owes how much, who to call today and when the money will arrive.', 'Kim qancha qarzdor, bugun kimga qoʻngʻiroq qilish va pul qachon tushishi.', 'Кто сколько должен, кому звонить сегодня и когда придут деньги.'])}</p></div>
      <div class="ph-actions"><button class="btn" data-a="xExport">${ic('download')}Excel</button><button class="btn btn-primary" data-a="dbtPay">${ic('plus')}${T(['Record a payment', 'Toʻlov kiritish', 'Внести оплату'])}</button></div></div>
    <div class="kpis k4">${kpis.map(k => `<div class="card kpi exec-kpi"><div class="kpi-top"><span class="kpi-label">${T(k[0])}</span></div><div class="kpi-val ${k[3] || ''}">${k[1]}</div><div class="kpi-meta"><span>${k[2]}</span></div></div>`).join('')}</div>
    <div class="card mb16"><div class="card-h"><div><h3>${T(['Debt by age', 'Qarzning yoshi', 'Долг по срокам'])}</h3><div class="sub">${T(['The older the debt, the harder it is to collect', 'Qarz qancha eski boʻlsa, undirish shuncha qiyin', 'Чем старше долг, тем труднее его вернуть'])}</div></div></div>
      <div class="card-b"><div class="dbt-age">${BUCKETS.map((b, i) => s.buckets[i] ? `<i style="flex:${s.buckets[i]};background:${b.c}" data-tip="${esc(T(b.l) + ': ' + money(s.buckets[i]))}"></i>` : '').join('')}</div>
      <div class="dbt-leg">${BUCKETS.map((b, i) => `<div><span><i style="background:${b.c}"></i>${T(b.l)}</span><b class="tnum">${money(s.buckets[i])}</b><small>${pc(s.buckets[i])}%</small></div>`).join('')}</div></div></div>
    <div class="dbt-tabs">${segHTML('dbtTab', tabs, V.tab)}</div>
    <div id="dbtBody"></div>
    <div class="note mt16">${ic('info')}<span>${T(['Sample customers and amounts. In real work invoices come from 1C and Excel; payments and notes entered here stay in YADROO and do not change 1C.', 'Mijozlar va summalar namuna. Haqiqiy ishda hisob-fakturalar 1C va Exceldan keladi; bu yerda kiritilgan toʻlov va izohlar YADROOʼda qoladi, 1C oʻzgarmaydi.', 'Клиенты и суммы — пример. В реальной работе накладные приходят из 1C и Excel; оплаты и заметки, внесённые здесь, остаются в YADROO и не меняют 1C.'])}</span></div>
  </div>`;
  paint();
}
function paint() {
  const el = $('#dbtBody'); if (!el) return;
  el.innerHTML = { list: tabList, plan: tabPlan, cash: tabCash, limits: tabLimits, mgr: tabMgr }[V.tab]();
}
const COLS = {
  c: { l: ['Customer', 'Mijoz', 'Клиент'] }, m: { l: ['Manager', 'Menejer', 'Менеджер'] }, t: { l: ['Debt', 'Qarz', 'Долг'], r: 1 }, o: { l: ['Overdue', 'Muddati oʻtgan', 'Просрочено'], r: 1 }, d: { l: ['Late', 'Kechikish', 'Опоздание'], r: 1 }
};
function listRows() {
  const q = V.q.toLowerCase();
  return debtors().filter(c => total(c) > 0 && FILT[V.f][1](c) && (!q || c.name.some(n => n.toLowerCase().includes(q)) || c.tel.includes(q)))
    .sort((a, b) => overdue(b, 30) - overdue(a, 30) || overdue(b) - overdue(a) || total(b) - total(a));
}
function listTable() {
  const rows = listRows();
  if (!rows.length) return emptyState('search', T(['Nothing found', 'Hech narsa topilmadi', 'Ничего не найдено']), T(['Change the filter or the search text.', 'Filtr yoki qidiruv matnini oʻzgartiring.', 'Измените фильтр или текст поиска.']));
  return xt([COLS.c, COLS.t, COLS.o, COLS.d, { l: ['Promised', 'Vaʼda', 'Обещано'] }, COLS.m, ''], rows.map(c => [nameBtn(c), `<b>${money(total(c))}</b>`, overdue(c) ? `<span class="${overdue(c, 30) ? 'neg-t' : 'warn-t'}">${money(overdue(c))}</span>` : '—', lateBadge(c),
    c.promise ? `<span class="${c.promise.in < 0 ? 'neg-t' : ''}">${dmy(c.promise.in)}</span>` : '<span class="muted">—</span>', mgrName(c),
    `<span class="dbt-act"><button class="btn btn-sm" data-a="dbtPay" data-id="${c.id}">${T(['Payment', 'Toʻlov', 'Оплата'])}</button><button class="btn btn-sm btn-icon" data-a="dbtRemind" data-id="${c.id}" aria-label="${T(['Reminder', 'Eslatma', 'Напоминание'])}" data-tip="${T(['Reminder', 'Eslatma', 'Напоминание'])}">${ic('send')}</button></span>`]));
}
function tabList() {
  return `<div class="card"><div class="dbt-tools"><div class="row wrap" style="gap:8px">${Object.entries(FILT).map(([k, [l, f]]) => `<button class="chip ${V.f === k ? 'on' : ''}" data-a="dbtFilter" data-v="${k}">${T(l)} · ${debtors().filter(c => total(c) > 0 && f(c)).length}</button>`).join('')}</div>
    <input class="input sm" type="search" value="${esc(V.q)}" placeholder="${T(['Customer or phone', 'Mijoz yoki telefon', 'Клиент или телефон'])}" data-in="dbtQ" aria-label="Search"></div><div id="dbtList">${listTable()}</div></div>`;
}
function tabPlan() {
  const rows = plan(debtors()), left = rows.filter(x => x.c.done !== x.st);
  return `<div class="dbt-plan"><div class="note">${ic('sparkles')}<span><b>${T([`${left.length} actions left`, `${left.length} ta ish qoldi`, `Осталось действий: ${left.length}`])}.</b> ${T(['YADROO sorts customers by delay and amount and suggests the next step.', 'YADROO mijozlarni kechikish va summa boʻyicha saralab, keyingi qadamni taklif qiladi.', 'YADROO сортирует клиентов по просрочке и сумме и предлагает следующий шаг.'])}</span></div>
    ${Object.entries(STAGES).map(([k, st]) => { const g = rows.filter(x => x.st === k); return g.length ? `<div class="card"><div class="card-h"><div><h3>${T(st.l)} · ${g.length}</h3><div class="sub">${T(st.d)}</div></div><b class="tnum">${money(add(g, x => stageSum(x.c, k)))}</b></div>
      ${g.map(({ c }) => `<div class="dbt-task ${c.done === k ? 'done' : ''}"><span class="badge ${st.sev}">${ic(st.icon)}</span>${nameBtn(c)}<span class="dbt-sum"><b class="tnum">${money(stageSum(c, k))}</b><small>${maxLate(c) ? T([`${maxLate(c)} days late`, `${maxLate(c)} kun kechikkan`, `опоздание ${maxLate(c)} дн.`]) : T(['due soon', 'muddati yaqin', 'срок скоро'])}</small></span>
        <span class="dbt-act">${c.done === k ? `<span class="badge b-pos">${ic('check')}${T(['Done', 'Bajarildi', 'Сделано'])}</span>` : `<button class="btn btn-sm" data-a="${k === 'boss' || k === 'call' ? 'dbtPromise' : 'dbtRemind'}" data-id="${c.id}">${k === 'boss' || k === 'call' ? T(['Record promise', 'Vaʼdani yozish', 'Записать обещание']) : T(['Open text', 'Matnni ochish', 'Открыть текст'])}</button><button class="btn btn-sm btn-primary" data-a="dbtDone" data-id="${c.id}" data-v="${k}">${T(['Done', 'Bajarildi', 'Сделано'])}</button>`}</span></div>`).join('')}</div>` : ''; }).join('')}</div>`;
}
function tabCash() {
  const list = debtors(), wk = [[['Today', 'Bugun', 'Сегодня'], 0, 0], [['1–7 days', '1–7 kun', '1–7 дней'], 1, 7], [['8–14 days', '8–14 kun', '8–14 дней'], 8, 14], [['15–21 days', '15–21 kun', '15–21 день'], 15, 21], [['22–30 days', '22–30 kun', '22–30 дней'], 22, 30]];
  const inv = list.flatMap(c => open(c).filter(i => i.over <= 0).map(i => ({ c, i }))).sort((a, b) => b.i.over - a.i.over);
  const pr = list.filter(c => c.promise && total(c) > 0).sort((a, b) => a.promise.in - b.promise.in);
  return `<div class="xblocks" style="margin-top:0"><div class="card"><div class="card-h"><div><h3>${T(['Payments by due date', 'Muddat boʻyicha tushum', 'Поступления по срокам'])}</h3><div class="sub">${T(['If every customer pays on time', 'Hamma mijoz vaqtida toʻlasa', 'Если все клиенты заплатят вовремя'])}: <b>${money(add(inv, x => x.i.left))}</b></div></div></div><div class="card-b">${xhbars(wk.map(([l, a, b]) => [T(l), add(list, c => dueIn(c, a, b))]), 'money')}</div></div>
    <div class="card"><div class="card-h"><div><h3>${T(['Promises on overdue debt', 'Kechikkan qarz boʻyicha vaʼdalar', 'Обещания по просрочке'])}</h3><div class="sub">${T(['If a promise is broken, YADROO sends a signal', 'Vaʼda buzilsa, YADROO signal beradi', 'Если обещание нарушено, YADROO пришлёт сигнал'])}</div></div></div><div class="card-b flush">${pr.length ? xt([COLS.c, { l: ['Date', 'Sana', 'Дата'] }, { l: ['Amount', 'Summa', 'Сумма'], r: 1 }], pr.map(c => [nameBtn(c), c.promise.in < 0 ? `<span class="badge b-neg">${dmy(c.promise.in)} · ${T(['broken', 'buzilgan', 'нарушено'])}</span>` : dmy(c.promise.in), money(c.promise.sum)])) : ''}</div></div>
    <div class="card span2 xblock"><div class="card-h"><div><h3>${T(['Payment calendar', 'Toʻlov kalendari', 'Календарь оплат'])}</h3></div></div><div class="card-b flush">${xt([{ l: ['Due date', 'Muddati', 'Срок'] }, COLS.c, { l: ['Invoice', 'Hisob-faktura', 'Накладная'] }, { l: ['Amount', 'Summa', 'Сумма'], r: 1 }, COLS.m], inv.map(({ c, i }) => [i.over === 0 ? `<span class="badge b-blue">${T(['Today', 'Bugun', 'Сегодня'])}</span>` : dmy(-i.over), nameBtn(c), i.no, money(i.left), mgrName(c)]))}</div></div></div>`;
}
function tabLimits() {
  const rows = debtors().slice().sort((a, b) => total(b) / b.limit - total(a) / a.limit);
  return `<div class="card"><div class="card-h"><div><h3>${T(['Credit limits', 'Nasiya limitlari', 'Кредитные лимиты'])}</h3><div class="sub">${T(['How much each customer may take on credit, and who is stopped', 'Har bir mijoz nasiyaga qancha olishi mumkin va kimga toʻxtatilgan', 'Сколько каждый клиент может взять в долг и кому отгрузка закрыта'])}</div></div></div>
    ${xt([COLS.c, { l: ['Limit', 'Limit', 'Лимит'], r: 1 }, COLS.t, { l: ['Used', 'Ishlatilgan', 'Использовано'] }, { l: ['Term', 'Muddat', 'Срок'], r: 1 }, { l: ['Status', 'Holati', 'Статус'] }, ''], rows.map(c => { const u = Math.round(total(c) / c.limit * 100); return [nameBtn(c), money(c.limit), money(total(c)), `<span class="dbt-use"><span class="xp-bar"><i class="${u > 100 ? 'warn' : 'blue'}" style="width:${Math.min(u, 100)}%"></i></span><b class="tnum ${u > 100 ? 'neg-t' : ''}">${u}%</b></span>`, `${c.term} ${T(['days', 'kun', 'дн.'])}`, stopBadge(c),
      `<span class="dbt-act"><button class="btn btn-sm" data-a="dbtLimit" data-id="${c.id}">${T(['Change', 'Oʻzgartirish', 'Изменить'])}</button><button class="btn btn-sm" data-a="dbtStop" data-id="${c.id}">${c.stop ? T(['Open', 'Ochish', 'Открыть']) : T(['Stop', 'Toʻxtatish', 'Закрыть'])}</button></span>`]; }))}</div>`;
}
function mgrRows() {
  const p = P();
  return p.units.map(u => { const l = p.debts.customers.filter(c => c.mgr === u.id); return { u, n: l.filter(c => total(c) > 0).length, t: add(l, total), o: add(l, c => overdue(c)), o30: add(l, c => overdue(c, 30)) }; }).sort((a, b) => b.o30 - a.o30 || b.o - a.o);
}
function tabMgr() {
  const r = mgrRows();
  return `<div class="card"><div class="card-h"><div><h3>${T(['Whose customers owe', 'Kimning mijozlari qarzdor', 'Чьи клиенты должны'])}</h3><div class="sub">${T(['A sale counts fully only when the money arrives', 'Savdo pul tushgandagina toʻliq hisoblanadi', 'Продажа засчитана полностью, только когда пришли деньги'])}</div></div></div>
    ${xt([COLS.m, { l: ['Customers', 'Mijozlar', 'Клиенты'], r: 1 }, COLS.t, COLS.o, { l: ['30+ days', '30+ kun', '30+ дней'], r: 1 }, { l: ['Overdue share', 'Kechikkan ulush', 'Доля просрочки'], r: 1 }], r.map(x => [esc(unitName(x.u)), x.n, money(x.t), money(x.o), `<span class="${x.o30 ? 'neg-t' : ''}">${x.o30 ? money(x.o30) : '—'}</span>`, (x.t ? Math.round(x.o / x.t * 100) : 0) + '%']))}</div>`;
}

/* ---------- Customer card ---------- */
const byId = id => P().debts.customers.find(c => c.id === id);
const log = (c, t) => c.log.unshift([dmy(0), t]);
function openCustomer(c) {
  const st = stageOf(c), li = [[['Debt', 'Qarz', 'Долг'], money(total(c))], [['Overdue', 'Muddati oʻtgan', 'Просрочено'], overdue(c) ? money(overdue(c)) : '—'], [['Limit', 'Limit', 'Лимит'], money(c.limit)], [['Payment term', 'Toʻlov muddati', 'Срок оплаты'], `${c.term} ${T(['days', 'kun', 'дн.'])}`]];
  const h = (x) => `<div class="lbl" style="margin:18px 0 8px">${T(x)}</div>`;
  drawer({ wide: true, title: esc(cname(c)), sub: `${T(c.type)} · ${esc(c.tel)} · ${mgrName(c)}`, body: `<div data-noi18n>
    <div class="row wrap" style="gap:8px;margin-bottom:14px">${lateBadge(c)}${stopBadge(c)}${total(c) > c.limit ? `<span class="badge b-warn">${T(['Over the limit', 'Limitdan oshgan', 'Сверх лимита'])}</span>` : ''}</div>
    <div class="dbt-facts">${li.map(([l, x]) => `<div><small>${T(l)}</small><b class="tnum">${x}</b></div>`).join('')}</div>
    ${st && st !== 'remind' ? `<div class="note mt12">${ic('sparkles')}<span><b>${T(STAGES[st].l)}.</b> ${T(STAGES[st].d)}.</span></div>` : ''}
    ${c.promise ? `<div class="note mt12 ${c.promise.in < 0 ? 'warn' : ''}">${ic('calendar')}<span>${c.promise.in < 0 ? T(['Broken promise', 'Vaʼda buzilgan', 'Обещание нарушено']) : T(['Promised to pay', 'Toʻlashga vaʼda bergan', 'Обещал оплатить'])}: <b>${money(c.promise.sum)}</b>, ${dmy(c.promise.in)}</span></div>` : ''}
    <div class="row wrap mt12" style="gap:8px">${[['dbtPay', 'plus', ['Payment', 'Toʻlov', 'Оплата'], 'btn-primary'], ['dbtRemind', 'send', ['Reminder', 'Eslatma', 'Напоминание'], ''], ['dbtPromise', 'calendar', ['Promise', 'Vaʼda', 'Обещание'], ''], ['dbtAct', 'file', ['Reconciliation act', 'Akt sverka', 'Акт сверки'], ''], ['dbtStop', c.stop ? 'unlock' : 'lock', c.stop ? ['Open credit', 'Nasiyani ochish', 'Открыть отгрузку в долг'] : ['Stop credit', 'Nasiyani toʻxtatish', 'Закрыть отгрузку в долг'], '']].map(([a, i, l, k]) => `<button class="btn btn-sm ${k}" data-a="${a}" data-id="${c.id}">${ic(i)}${T(l)}</button>`).join('')}</div>
    ${h(['Unpaid invoices', 'Toʻlanmagan hisob-fakturalar', 'Неоплаченные накладные'])}${open(c).length ? xt([{ l: ['Invoice', 'Raqami', 'Номер'] }, { l: ['Due date', 'Muddati', 'Срок'] }, { l: ['Left to pay', 'Qoldiq', 'Остаток'], r: 1 }, COLS.d], open(c).slice().sort((a, b) => b.over - a.over).map(i => [i.no, dmy(-i.over), money(i.left), i.over > 0 ? `<span class="${i.over > 30 ? 'neg-t' : 'warn-t'}">${i.over} ${T(['days', 'kun', 'дн.'])}</span>` : '—'])) : `<p class="muted">${T(['No debt.', 'Qarz yoʻq.', 'Долга нет.'])}</p>`}
    ${h(['Recent payments', 'Soʻnggi toʻlovlar', 'Последние оплаты'])}${xt([{ l: ['Date', 'Sana', 'Дата'] }, { l: ['Amount', 'Summa', 'Сумма'], r: 1 }, { l: ['Method', 'Usul', 'Способ'] }], c.pays.map(x => [dmy(-x.ago), money(x.sum), T(HOW[x.how])]))}
    ${c.log.length ? h(['History', 'Tarix', 'История']) + `<ul class="dbt-log">${c.log.map(([d, t]) => `<li><small>${d}</small>${T(t)}</li>`).join('')}</ul>` : ''}</div>` });
}
const HOW = { bank: ['Bank transfer', 'Bank oʻtkazmasi', 'Перечисление'], cash: ['Cash', 'Naqd', 'Наличные'], card: ['Card', 'Karta', 'Карта'] };

/* ---------- Actions ---------- */
/** Re-renders the page; keeps the customer card open if it was open. */
function refresh(c) {
  const wasOpen = !!$('.drawer'); closeModal(true); renderSidebar(); route();
  if (wasOpen && c) openCustomer(c);
}
const foot = (act, id, l) => `<div class="right" data-noi18n><button class="btn" data-a="closeModal">${T(['Cancel', 'Bekor qilish', 'Отмена'])}</button><button class="btn btn-primary" data-a="${act}" data-id="${id || ''}">${l}</button></div>`;
const mln = v => +(v / 1e6).toFixed(2);
const numIn = (name, v, extra = '') => `<input class="input tnum" type="number" min="0" step="any" name="${name}" value="${v}" ${extra}>`;
const M_UNIT = ['M UZS', 'mln soʻm', 'млн сум'];
const val = (n, m = $('.modal')) => $(`[name=${n}]`, m).value.trim();
const SAMPLE = () => T(['Sample mode: nothing is sent to the customer.', 'Namuna rejimi: mijozga haqiqatda yuborilmaydi.', 'Режим примера: клиенту ничего не отправляется.']);

A.dbtTab = el => { V.tab = el.dataset.v; [...el.parentElement.children].forEach(b => b.classList.toggle('on', b === el)); paint(); };
A.dbtFilter = el => { V.f = el.dataset.v; paint(); };
A.dbtQ = el => { V.q = el.value.trim(); $('#dbtList').innerHTML = listTable(); };
A.dbtOpen = el => openCustomer(byId(el.dataset.id));
A.dbtPay = el => {
  const list = debtors().filter(c => total(c) > 0); if (!list.length) return;
  const c = byId(el.dataset.id) || list.slice().sort((a, b) => cname(a).localeCompare(cname(b)))[0];
  modal({ title: T(['Record a payment', 'Toʻlov kiritish', 'Внести оплату']), sub: T(['The oldest invoice is closed first.', 'Avval eng eski hisob-faktura yopiladi.', 'Сначала закрывается самая старая накладная.']), size: 'sm',
    body: `<div data-noi18n class="col gap12">${fieldHTML(T(['Customer', 'Mijoz', 'Клиент']), selectHTML('pC', list.slice().sort((a, b) => cname(a).localeCompare(cname(b))).map(x => [x.id, `${cname(x)} — ${money(total(x))}`]), c.id, 'data-ch="dbtPayC"'))}${fieldHTML(`${T(['Amount', 'Summa', 'Сумма'])}, ${T(M_UNIT)}`, numIn('pS', mln(overdue(c) || total(c))), { msg: ' ' })}${fieldHTML(T(['Method', 'Usul', 'Способ']), selectHTML('pH', Object.entries(HOW).map(([k, l]) => [k, T(l)]), 'bank'))}</div>`, foot: foot('dbtPayOk', '', T(['Save', 'Saqlash', 'Сохранить'])) });
};
A.dbtPayC = el => { const c = byId(el.value); $('.modal [name=pS]').value = mln(overdue(c) || total(c)); };
A.dbtPayOk = () => {
  const c = byId(val('pC')), t = total(c), sum = Math.round(+val('pS') * 1e6);
  if (!validate($('.modal'), [['pS', () => sum > 0 && sum <= t, T([`Enter an amount up to ${money(t)}.`, `${money(t)} gacha summa kiriting.`, `Введите сумму до ${money(t)}.`])]])) return;
  let rest = sum;
  open(c).sort((a, b) => b.over - a.over).forEach(i => { const x = Math.min(rest, i.left); i.left -= x; rest -= x; });
  c.pays.unshift({ ago: 0, sum, how: val('pH') }); P().debts.collected += sum;
  if (c.promise && (sum >= c.promise.sum || !total(c))) c.promise = null;
  log(c, [`Payment received: ${nnum(sum)} UZS`, `Toʻlov qabul qilindi: ${nnum(sum)} soʻm`, `Получена оплата: ${nnum(sum)} сум`]);
  refresh(c); toast(T(['Payment recorded', 'Toʻlov kiritildi', 'Оплата внесена']), { sub: `${cname(c)} · ${money(sum)} · ${T(['left', 'qoldi', 'осталось'])}: ${money(total(c))}` });
};
A.dbtRemind = el => {
  const c = byId(el.dataset.id), o = overdue(c), letter = maxLate(c) > 60, sum = money(o || total(c)), co = P().company;
  const next = open(c).slice().sort((a, b) => b.over - a.over)[0]; if (!next) return;
  const txt = letter ? T([`Claim letter. ${cname(c)}, your overdue debt to ${co} is ${sum}, ${maxLate(c)} days past due. Please pay within 5 working days. Credit sales are stopped until then.`, `Talabnoma. Hurmatli ${cname(c)}, ${co} oldidagi muddati oʻtgan qarzingiz ${sum}, kechikish ${maxLate(c)} kun. Iltimos, 5 ish kuni ichida toʻlang. Shu vaqtgacha nasiyaga mol berish toʻxtatiladi.`, `Претензия. ${cname(c)}, ваш просроченный долг перед ${co} — ${sum}, просрочка ${maxLate(c)} дн. Просим оплатить в течение 5 рабочих дней. До оплаты отгрузка в долг остановлена.`])
    : o ? T([`Hello, ${cname(c)}! Your overdue balance at ${co} is ${sum}. Please tell us when you will be able to pay. Thank you!`, `Assalomu alaykum, ${cname(c)}! ${co} boʻyicha muddati oʻtgan qarzingiz ${sum}. Qachon toʻlay olishingizni yozib yuborsangiz. Rahmat!`, `Здравствуйте, ${cname(c)}! Ваш просроченный долг в ${co} — ${sum}. Подскажите, пожалуйста, когда сможете оплатить. Спасибо!`])
      : T([`Hello, ${cname(c)}! A reminder from ${co}: ${money(next.left)} for invoice ${next.no} is due on ${dmy(-next.over)}. Thank you!`, `Assalomu alaykum, ${cname(c)}! ${co} eslatadi: ${next.no} hisob-faktura boʻyicha ${money(next.left)} toʻlov muddati ${dmy(-next.over)}. Rahmat!`, `Здравствуйте, ${cname(c)}! ${co} напоминает: оплата ${money(next.left)} по накладной ${next.no} — до ${dmy(-next.over)}. Спасибо!`]);
  modal({ title: letter ? T(STAGES.letter.l) : T(['Telegram reminder', 'Telegram eslatma', 'Напоминание в Telegram']), sub: esc(cname(c)) + ' · ' + esc(c.tel), body: `<div data-noi18n class="col gap12"><textarea class="input dbt-txt" name="rT" aria-label="Text">${esc(txt)}</textarea><div class="note">${ic('info')}<span>${SAMPLE()}</span></div></div>`, foot: foot('dbtRemindOk', c.id, `${ic('send')}${T(['Send', 'Yuborish', 'Отправить'])}`) });
};
A.dbtRemindOk = el => {
  const c = byId(el.dataset.id), st = stageOf(c); if (st === 'remind' || st === 'letter') c.done = st;
  log(c, st === 'letter' ? ['Claim letter prepared', 'Talabnoma tayyorlandi', 'Подготовлена претензия'] : ['Reminder prepared', 'Eslatma tayyorlandi', 'Подготовлено напоминание']);
  refresh(c); toast(T(['Saved to the customer history', 'Mijoz tarixiga yozildi', 'Записано в историю клиента']), { type: 'info', sub: SAMPLE() });
};
A.dbtPromise = el => {
  const c = byId(el.dataset.id), iso = n => { const d = new Date(Date.now() + n * DAY); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  modal({ title: T(['Payment promise', 'Toʻlov vaʼdasi', 'Обещание оплаты']), sub: esc(cname(c)), size: 'sm', body: `<div data-noi18n class="col gap12">${fieldHTML(T(['Date', 'Sana', 'Дата']), `<input class="input" type="date" name="prD" min="${iso(0)}" value="${iso(3)}">`, { msg: ' ' })}${fieldHTML(`${T(['Amount', 'Summa', 'Сумма'])}, ${T(M_UNIT)}`, numIn('prS', mln(overdue(c) || total(c))), { msg: ' ' })}</div>`, foot: foot('dbtPromiseOk', c.id, T(['Save', 'Saqlash', 'Сохранить'])) });
};
A.dbtPromiseOk = el => {
  const c = byId(el.dataset.id), sum = Math.round(+val('prS') * 1e6), t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(val('prD') + 'T00:00') - t0) / DAY);
  if (!validate($('.modal'), [['prD', () => days >= 0, T(['Choose today or a later date.', 'Bugun yoki keyingi sanani tanlang.', 'Выберите сегодня или более позднюю дату.'])], ['prS', () => sum > 0 && sum <= total(c), T([`Enter an amount up to ${money(total(c))}.`, `${money(total(c))} gacha summa kiriting.`, `Введите сумму до ${money(total(c))}.`])]])) return;
  c.promise = { in: days, sum }; const st = stageOf(c); if (st === 'boss' || st === 'call') c.done = st;
  log(c, [`Promised ${nnum(sum)} UZS by ${dmy(days)}`, `${dmy(days)} gacha ${nnum(sum)} soʻm toʻlashga vaʼda berdi`, `Обещал ${nnum(sum)} сум до ${dmy(days)}`]);
  refresh(c); toast(T(['Promise saved', 'Vaʼda saqlandi', 'Обещание сохранено']), { sub: `${cname(c)} · ${dmy(days)}` });
};
A.dbtDone = el => { const c = byId(el.dataset.id); c.done = el.dataset.v; log(c, STAGES[c.done].l); paint(); };
A.dbtStop = el => {
  const c = byId(el.dataset.id); c.stop = !c.stop;
  log(c, c.stop ? ['Credit sales stopped', 'Nasiya toʻxtatildi', 'Отгрузка в долг закрыта'] : ['Credit sales opened', 'Nasiya ochildi', 'Отгрузка в долг открыта']);
  refresh(c); toast(T(c.log[0][1]), { type: 'info', sub: cname(c) });
};
A.dbtLimit = el => {
  const c = byId(el.dataset.id);
  modal({ title: T(['Limit and term', 'Limit va muddat', 'Лимит и срок']), sub: esc(cname(c)), size: 'sm', body: `<div data-noi18n class="col gap12">${fieldHTML(`${T(['Credit limit', 'Nasiya limiti', 'Кредитный лимит'])}, ${T(M_UNIT)}`, numIn('lS', mln(c.limit)), { msg: T(['Enter an amount above 0.', '0 dan katta summa kiriting.', 'Введите сумму больше 0.']) })}${fieldHTML(T(['Payment term, days', 'Toʻlov muddati, kun', 'Срок оплаты, дней']), numIn('lT', c.term, 'step="1"'), { msg: T(['Enter 1 to 180 days.', '1 dan 180 gacha kun kiriting.', 'Введите от 1 до 180 дней.']) })}</div>`, foot: foot('dbtLimitOk', c.id, T(['Save', 'Saqlash', 'Сохранить'])) });
};
A.dbtLimitOk = el => {
  if (!validate($('.modal'), [['lS', x => +x > 0], ['lT', x => +x >= 1 && +x <= 180]])) return;
  const c = byId(el.dataset.id); c.limit = Math.round(+val('lS') * 1e6); c.term = Math.round(+val('lT'));
  log(c, [`New limit: ${nnum(c.limit)} UZS, ${c.term} days`, `Yangi limit: ${nnum(c.limit)} soʻm, ${c.term} kun`, `Новый лимит: ${nnum(c.limit)} сум, ${c.term} дн.`]);
  refresh(c); toast(T(['Limit saved', 'Limit saqlandi', 'Лимит сохранён']), { sub: `${cname(c)} · ${money(c.limit)}` });
};

/* ---------- Reconciliation act: opening balance + invoices − payments = debt ---------- */
function actRows(c) {
  const start = add(c.inv, i => i.sum) - add(c.pays, x => x.sum), opening = total(c) - start;
  const rows = [...c.inv.map(i => ({ off: -i.over - c.term, doc: i.no, deb: i.sum, cr: 0 })), ...c.pays.map(x => ({ off: -x.ago, doc: T(HOW[x.how]), deb: 0, cr: x.sum }))].sort((a, b) => a.off - b.off);
  return { opening, rows, close: total(c) };
}
A.dbtAct = el => {
  const c = byId(el.dataset.id), a = actRows(c), co = P().company, n = v => v ? nnum(v) : '';
  modal({ title: T(['Reconciliation act', 'Akt sverka', 'Акт сверки']), sub: `${esc(co)} — ${esc(cname(c))} · ${dmy(0)}`, size: 'lg', body: `<div data-noi18n>${xt([{ l: ['Date', 'Sana', 'Дата'] }, { l: ['Document', 'Hujjat', 'Документ'] }, { l: ['Shipped, UZS', 'Berildi, soʻm', 'Отгружено, сум'], r: 1 }, { l: ['Paid, UZS', 'Toʻlandi, soʻm', 'Оплачено, сум'], r: 1 }], [['', T(['Opening balance', 'Boshlangʻich qoldiq', 'Начальный остаток']), nnum(a.opening), ''], ...a.rows.map(r => [dmy(r.off), r.doc, n(r.deb), n(r.cr)]), ['', `<b>${T(['Debt today', 'Bugungi qarz', 'Долг на сегодня'])}</b>`, `<b>${nnum(a.close)}</b>`, '']])}</div>`, foot: foot('dbtActDl', c.id, `${ic('download')}Excel`) });
};
A.dbtActDl = el => {
  const c = byId(el.dataset.id), a = actRows(c), q = s => `"${String(s).replace(/"/g, '""')}"`;
  const rows = [[T(['Date', 'Sana', 'Дата']), T(['Document', 'Hujjat', 'Документ']), T(['Shipped, UZS', 'Berildi, soʻm', 'Отгружено, сум']), T(['Paid, UZS', 'Toʻlandi, soʻm', 'Оплачено, сум'])], ['', T(['Opening balance', 'Boshlangʻich qoldiq', 'Начальный остаток']), a.opening, ''], ...a.rows.map(r => [dmy(r.off), r.doc, r.deb || '', r.cr || '']), ['', T(['Debt today', 'Bugungi qarz', 'Долг на сегодня']), a.close, '']];
  downloadFile(`akt-sverka-${c.id}.csv`, '\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n'), 'text/csv;charset=utf-8').then(ok => ok ? closeModal() : toast(T(['The file was not saved', 'Fayl saqlanmadi', 'Файл не сохранён']), { type: 'warn' }));
};

XP.debts = { title: ['Debts', 'Qarzlar', 'Долги'], render: renderDebts };

export { BUCKETS, STAGES, cname, debtStats, debtors, dmy, dueIn, maxLate, mgrRows, overdue, plan, renderDebts, stageOf, total };
