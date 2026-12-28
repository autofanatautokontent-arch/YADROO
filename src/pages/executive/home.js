import { G } from '../../core/registry.js';
import { $, $$, esc } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { drawer } from '../../core/overlays.js';
import { chart } from '../../core/charts.js';
import { T, W, curLabel, dec, money, months, ser } from '../../data/industry-packs.js';
import { P, curRole, planPct, unitById } from '../../data/retail-nova-retail.js';
import { go } from '../../layout/shell.js';
import { SEV, TONE, axisBy, kfmt, kprev, kval, pilotStrip, progRows, roleF, sysChips, xdelta } from './core.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   HOME
   ========================================================================== */
const XH = { metric: null };
function renderExecHome(v) {
  const p = P(), role = curRole();
  if (!XH.metric || !p.kpis.find(k => k.k === XH.metric)) XH.metric = p.kpis[0].k;
  const h = new Date().getHours(), g = h < 12 ? 0 : h < 18 ? 1 : 2;
  const greet = T([['Good morning', 'Good afternoon', 'Good evening'][g], ['Xayrli tong', 'Xayrli kun', 'Xayrli kech'][g], ['Доброе утро', 'Добрый день', 'Добрый вечер'][g]]) + (p.user ? '' : ', ' + esc(S.user.first));
  v.innerHTML = `<div class="xp" data-noi18n>
  <div class="ph">
    <div><div class="eyebrow">${ic(p.icon)}${esc(p.company)} · ${T(p.short)} · ${T(W.nov)}</div><h1>${greet}</h1><p>${T(['How your business is doing — at a glance.', 'Biznesingiz qanday ketyapti — bir qarashda.', 'Как идут дела — одним взглядом.'])}</p></div>
    <div class="ph-actions">${p.roles.length > 1 ? `<div class="seg role-seg" role="group" aria-label="Role">${p.roles.map(r => `<button class="${r.id === role.id ? 'on' : ''}" data-a="setRole" data-v="${r.id}">${T(r.l)}</button>`).join('')}</div>` : ''}<button class="btn" data-a="go" data-to="dashboards">${ic('chart')}${T(['All reports', 'Barcha hisobotlar', 'Все отчёты'])}</button></div>
  </div>
  ${pilotStrip(p)}
  ${role.id !== 'owner' ? `<div class="note role-note">${ic('lock')}<div><b>${T(['Role view: ', 'Rol boʻyicha koʻrinish: ', 'Просмотр по роли: '])}${T(role.l)}</b><span>${T(role.scope)}. ${T(['Profit, other units and settings are hidden for this role.', 'Bu rol uchun foyda, boshqa boʻlimlar va sozlamalar yashirilgan.', 'Для этой роли скрыты прибыль, другие подразделения и настройки.'])}</span></div></div>` : ''}
  <div class="card ask-card" id="execAsk">
    <div class="ask-row"><span class="ask-orb">${ic('sparkles')}</span><input id="execQ" class="ask-input" type="text" placeholder="${esc(T(['Ask about your business — e.g. ', 'Biznesingiz haqida soʻrang — masalan, ', 'Спросите о бизнесе — например, ']) + T(p.questions[0].q).toLowerCase())}" aria-label="Ask YADROO" autocomplete="off"><button class="btn btn-primary" data-a="execAsk">${ic('send')}<span>${T(['Ask', 'Soʻrash', 'Спросить'])}</span></button></div>
    <div class="ask-chips">${p.questions.slice(0, 4).map(x => `<button data-a="xAskGo" data-q="${esc(T(x.q))}">${esc(T(x.q))}</button>`).join('')}</div>
  </div>
  <div class="kpis k4" id="kpis">${p.kpis.map(k => { const val = kval(k), pr = kprev(k), d = (val / pr - 1) * 100; return `<div class="card kpi exec-kpi ${XH.metric === k.k ? 'on' : ''}" data-a="xKpi" data-k="${k.k}" role="button" tabindex="0"><div class="kpi-top"><span class="kpi-label">${T(k.l)}</span></div><div class="kpi-val">${kfmt(k, val)}</div><div class="kpi-meta">${xdelta(d, k.inv)}<span>${T(W.vsLast)}</span></div></div>`; }).join('')}</div>
  <div class="ov-grid">
    <div class="card" id="trendCard"><div class="card-h"><div><h3 id="xTrendT"></h3><div class="sub">${T(W.monthly12)}${p.kpis.find(k => k.k === XH.metric).type === 'money' ? ' · ' + curLabel() : ''}</div></div><span class="muted hint-click" style="font-size:12.5px">${T(['Click a number above to change the chart', 'Grafikni oʻzgartirish uchun yuqoridagi raqamni bosing', 'Нажмите на показатель, чтобы сменить график'])}</span></div><div class="card-b"><div class="chart" id="xTrend"></div></div></div>
    <div class="card exec-ins"><div class="card-h"><div><h3>${T(['Needs your attention', 'Eʼtiboringizni talab qiladi', 'Требует внимания'])}</h3><div class="sub">${T(['3 most important signals today', 'Bugungi eng muhim 3 ta signal', '3 главных сигнала сегодня'])}</div></div></div>
      ${p.insights.slice(0, 3).map((i, n) => `<div class="ex-ins" data-a="xOpenInsight" data-i="${n}" role="button" tabindex="0"><span class="ir-ic badge ${TONE[i.sev]}">${ic(i.icon)}</span><div style="min-width:0"><b>${T(i.title)}</b><small>${T(i.text)}</small><div class="ex-tags">${sysChips(i.sys)}<span class="badge ${TONE[i.sev]} ex-imp">${T(i.impact)}</span></div></div></div>`).join('')}
      <div class="ex-foot"><button class="link-btn" data-a="go" data-to="ai">${T(['All insights', 'Barcha xulosalar', 'Все выводы'])}${ic('arrowRight')}</button></div>
    </div>
  </div>
  <div class="grid g2 mt16">${planCard()}${rankCard()}</div>
  </div>`;
  drawXTrend();
  $('#execQ').addEventListener('keydown', e => { if (e.key === 'Enter') A.execAsk(); });
}
function drawXTrend() {
  const p = P(), k = p.kpis.find(x => x.k === XH.metric), f = k.scale ? roleF() : 1;
  const s = ser(k.val * f, k.prev * f, k.amp, k.yoy, k.type === 'pct' ? 0.25 : 1);
  $('#xTrendT').textContent = T(k.l) + ' — ' + T(['trend', 'dinamika', 'динамика']);
  chart('#xTrend', 'line', { labels: months(), series: [{ name: T(W.thisYear), data: s.cur, color: 'var(--c1)', area: true }, { name: T(W.lastYear), data: s.py, color: 'var(--cref)', dash: true }], height: 268, yFmt: axisBy(k.type === 'money' ? 'money' : k.type), tipFmt: v => kfmt(k, v), aria: T(k.l), yMin: k.type === 'pct' ? null : 0 });
}
A.xKpi = el => { XH.metric = el.dataset.k; $$('#kpis .kpi').forEach(k => k.classList.toggle('on', k.dataset.k === XH.metric)); const sub = $('#trendCard .sub'); const k = P().kpis.find(x => x.k === XH.metric); if (sub) sub.textContent = T(W.monthly12) + (k.type === 'money' ? ' · ' + curLabel() : ''); drawXTrend(); };
A.execAsk = () => { const inp = $('#execQ'); const q = (inp && inp.value || '').trim(); if (!q) { inp && inp.focus(); return; } go('ai'); setTimeout(() => G.xAsk(q), 300); };
function planCard() {
  const p = P(), pl = p.plan, f = roleF(), pct = pl.mtd / pl.total * 100, timePct = pl.day / pl.days * 100, fc = pl.mtd / pl.day * pl.days, fcPct = fc / pl.total * 100;
  const ok = fcPct >= 99;
  return `<div class="card"><div class="card-h"><div><h3>${T(['November plan', 'Noyabr rejasi', 'План на ноябрь'])}</h3><div class="sub">${T([`1–${pl.day} November · updated today 08:00`, `1–${pl.day}-noyabr · bugun 08:00 da yangilandi`, `1–${pl.day} ноября · обновлено сегодня в 08:00`])}</div></div><span class="badge ${ok ? 'b-pos' : 'b-warn'}">${ok ? T(['On track', 'Reja bajariladi', 'План выполняется']) : T(['At risk', 'Xavf bor', 'Есть риск'])}</span></div>
    <div class="card-b"><div class="xplan-top"><div class="xplan-big tnum">${dec(pct, 1)}%</div><div class="muted" style="font-size:12.5px;line-height:1.45">${T(['of the month plan is done', 'oylik reja bajarildi', 'месячного плана выполнено'])}<br>${T(['time passed', 'oʻtgan vaqt', 'прошло времени'])}: ${dec(timePct, 0)}%</div></div>
    <div class="xplan-bar"><i style="width:${pct}%"></i><em style="left:${timePct}%" data-tip="${esc(T(['Today', 'Bugun', 'Сегодня']))}"></em></div>
    <div class="xplan-stats"><div><small>${T(W.plan)}</small><b class="tnum">${money(pl.total * f)}</b></div><div><small>${T(['Done', 'Bajarildi', 'Выполнено'])}</small><b class="tnum">${money(pl.mtd * f)}</b></div><div><small>${T(['Month-end forecast', 'Oy oxiriga prognoz', 'Прогноз на конец месяца'])}</small><b class="tnum ${ok ? 'pos-t' : 'warn-t'}">${money(fc * f)} · ${dec(fcPct, 0)}%</b></div></div></div></div>`;
}
function rankCard() {
  const p = P(), role = curRole(), sorted = p.units.slice().sort((a, b) => planPct(b) - planPct(a));
  const top = sorted.slice(0, 3), bot = sorted.slice(-3).reverse(), mine = role.unit ? unitById(role.unit) : null;
  const pos = mine ? sorted.indexOf(mine) + 1 : 0;
  return `<div class="card"><div class="card-h"><div><h3>${T(['Ranking — November plan', 'Reyting — noyabr rejasi', 'Рейтинг — план ноября'])}</h3><div class="sub">${T(p.unitsWord)} · ${T(W.pctPlan)}</div></div>${mine ? `<span class="badge b-blue">${T(['Your place', 'Sizning oʻrningiz', 'Ваше место'])}: ${pos} / ${sorted.length}</span>` : `<button class="link-btn" data-a="go" data-to="dashboards/${G.REPORTS[p.id].find(r => r.plan).id}">${T(['Full ranking', 'Toʻliq reyting', 'Весь рейтинг'])}${ic('arrowRight')}</button>`}</div>
    <div class="card-b xrank"><div><div class="lbl">${T(['Best', 'Eng yaxshi', 'Лучшие'])}</div>${progRows(top, { hl: mine && mine.id })}</div><div><div class="lbl">${T(['Behind plan', 'Rejadan orqada', 'Отстают от плана'])}</div>${progRows(bot, { hl: mine && mine.id })}</div>${mine && !top.includes(mine) && !bot.includes(mine) ? `<div><div class="lbl">${T(['You', 'Siz', 'Вы'])}</div>${progRows([mine], { hl: mine.id })}</div>` : ''}</div></div>`;
}
function xInsightDrawer(i) {
  if (!i) return;
  drawer({ title: T(i.title), sub: T(SEV[i.sev]) + ' · ' + esc(P().company), body: `<div data-noi18n class="col gap12"><div class="ex-tags" style="margin:0"><span class="badge ${TONE[i.sev]}">${T(i.impact)}</span>${sysChips(i.sys)}</div><p style="font-size:14px;line-height:1.6;color:var(--text-2)">${T(i.text)}</p>
    <div class="note">${ic('sparkles')}<span>${T(['YADROO checks this signal every hour and sends it to Telegram if it gets worse.', 'YADROO bu signalni har soatda tekshiradi va yomonlashsa Telegramga yuboradi.', 'YADROO проверяет этот сигнал каждый час и шлёт в Telegram, если стало хуже.'])}</span></div>
    <div class="row wrap"><button class="btn btn-primary" data-a="xAskGo" data-q="${esc(T(P().questions[i.ask || 0].q))}">${ic('sparkles')}${T(['Ask AI about it', 'AIʼdan soʻrash', 'Спросить ИИ'])}</button>${i.go ? `<button class="btn" data-a="go" data-to="${i.go[0]}">${ic('arrowRight')}${T(i.go[1])}</button>` : ''}<button class="btn" data-a="xShareTg">${ic('send')}${T(['Send to Telegram', 'Telegramga yuborish', 'Отправить в Telegram'])}</button></div></div>` });
}
A.xShareTg = () => P().sample ? toast(T(['Telegram message is ready', 'Telegram xabari tayyor', 'Сообщение для Telegram готово']), { type: 'info', sub: T(['Sample mode: nothing is actually sent.', 'Namuna rejimi: haqiqatda yuborilmaydi.', 'Режим примера: на самом деле не отправляется.']) }) : toast(T(mv(['Sent to Telegram', 'Telegramga yuborildi', 'Отправлено в Telegram'], ['Sent to Telegram (demo)', 'Telegramga yuborildi (demo)', 'Отправлено в Telegram (демо)'])), { sub: T(P().recipients[0]) });

export { XH, renderExecHome, drawXTrend, planCard, rankCard, xInsightDrawer };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { renderExecHome, xInsightDrawer });
