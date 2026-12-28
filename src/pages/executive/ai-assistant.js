import { G } from '../../core/registry.js';
import { $, esc } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { PLACE, T, W, dec, money, unitName } from '../../data/industry-packs.js';
import { P, planPct } from '../../data/retail-nova-retail.js';
import { go } from '../../layout/shell.js';
import { confBars } from '../expert/ai-intelligence.js';
import { TONE, X, kfmt, kprev, kval, sysChips, xdelta, xhbars, xt } from './core.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   AI ASSISTANT
   ========================================================================== */
const xmsgs = () => (X.msgs[S.industry] = X.msgs[S.industry] || []);
function renderXAI(v) {
  const p = P();
  v.innerHTML = `<div class="xp xai" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('sparkles')}${esc(p.company)} · ${T(p.short)}</div><h1>${T(['AI Assistant', 'AI yordamchi', 'ИИ-ассистент'])}</h1><p>${T(['Ask in plain words — in Uzbek, Russian or English. Answers come with numbers, a chart and the sources used.', 'Oddiy soʻzlar bilan soʻrang — oʻzbek, rus yoki ingliz tilida. Javob raqamlar, grafik va manbalar bilan keladi.', 'Спрашивайте простыми словами — на узбекском, русском или английском. Ответ с цифрами, графиком и источниками.'])}</p></div>
      <div class="ph-actions"><button class="btn" data-a="xNewChat">${ic('plus')}${T(['New chat', 'Yangi suhbat', 'Новый чат'])}</button></div></div>
    <div class="xai-grid">
      <section class="card chat xchat"><div class="chat-scroll" id="xChat"></div>
        <div class="xcomp"><input id="xInput" class="ask-input" placeholder="${esc(T(['Ask a question about your business…', 'Biznesingiz haqida savol bering…', 'Задайте вопрос о бизнесе…']))}" autocomplete="off" aria-label="Question"><button class="btn btn-primary" data-a="xSend" aria-label="Send">${ic('send')}</button></div>
        <div class="muted xcomp-note">${ic('lock')}${p.aiNote ? T(p.aiNote) : mv(T(['Answers are built from ERP, CRM and HR bot data.', 'Javoblar ERP, CRM va HR bot maʼlumotlari asosida.', 'Ответы строятся на данных ERP, CRM и HR-бота.']), '') || T(['Demo: answers are prepared scenarios on fictional data.', 'Demo: javoblar fiktiv maʼlumotlar asosidagi tayyor ssenariylar.', 'Демо: ответы — готовые сценарии на вымышленных данных.'])}</div></section>
      <aside class="col gap16">
        <div class="card"><div class="card-h"><div><h3>${T(['Suggested questions', 'Tavsiya etilgan savollar', 'Рекомендуемые вопросы'])}</h3></div></div><div class="xsugg">${p.questions.map(x => `<button data-a="xAskBtn" data-q="${esc(T(x.q))}">${ic('sparkles')}${esc(T(x.q))}</button>`).join('')}</div></div>
        <div class="card exec-ins"><div class="card-h"><div><h3>${T(['Insights feed', 'Xulosalar lentasi', 'Лента выводов'])}</h3><div class="sub">${T(['Checked every hour', 'Har soatda tekshiriladi', 'Проверяется каждый час'])}</div></div></div>${p.insights.map((i, n) => `<div class="ex-ins" data-a="xOpenInsight" data-i="${n}" role="button" tabindex="0"><span class="ir-ic badge ${TONE[i.sev]}">${ic(i.icon)}</span><div style="min-width:0"><b>${T(i.title)}</b><div class="ex-tags">${sysChips(i.sys)}<span class="badge ${TONE[i.sev]} ex-imp">${T(i.impact)}</span></div></div></div>`).join('')}</div>
      </aside>
    </div></div>`;
  renderXChat();
  $('#xInput').addEventListener('keydown', e => { if (e.key === 'Enter') A.xSend(); });
}
function renderXChat() {
  const box = $('#xChat'); if (!box) return; const p = P(), m = xmsgs();
  const hello = p.aiTopics ? `<div class="xmsg ai"><span class="ai-orb">${ic('sparkles')}</span><div class="xbub"><p>${T(['Hello! I answer questions about <b>' + esc(p.company) + '</b> data: ', 'Salom! Men <b>' + esc(p.company) + '</b> maʼlumotlari boʻyicha javob beraman: ', 'Здравствуйте! Я отвечаю на вопросы по данным <b>' + esc(p.company) + '</b>: ']) + T(p.aiTopics)}.</p><div class="follow">${p.questions.slice(0, 3).map(x => `<button data-a="xAskBtn" data-q="${esc(T(x.q))}">${ic('arrowRight')}${esc(T(x.q))}</button>`).join('')}</div></div></div>` : `<div class="xmsg ai"><span class="ai-orb">${ic('sparkles')}</span><div class="xbub"><p>${T([`Hello! I answer questions about <b>${esc(p.company)}</b> data: sales, plans, ${p.id === 'fmcg' ? 'coverage, sales reps and receivables' : p.id === 'qsr' ? 'food cost, menu and delivery' : 'stores, stock and discounts'}.`, `Salom! Men <b>${esc(p.company)}</b> maʼlumotlari boʻyicha javob beraman: savdo, reja, ${p.id === 'fmcg' ? 'qamrov, agentlar va qarzlar' : p.id === 'qsr' ? 'food cost, menyu va yetkazib berish' : 'doʻkonlar, zaxira va chegirmalar'}.`, `Здравствуйте! Я отвечаю на вопросы по данным <b>${esc(p.company)}</b>: продажи, план, ${p.id === 'fmcg' ? 'покрытие, агенты и дебиторка' : p.id === 'qsr' ? 'фудкост, меню и доставка' : 'магазины, запасы и скидки'}.`])}</p><div class="follow">${p.questions.slice(0, 3).map(x => `<button data-a="xAskBtn" data-q="${esc(T(x.q))}">${ic('arrowRight')}${esc(T(x.q))}</button>`).join('')}</div></div></div>`;
  box.innerHTML = hello + m.map(x => x.role === 'user' ? `<div class="xmsg user"><div class="xbub">${esc(x.text)}</div></div>` : `<div class="xmsg ai"><span class="ai-orb">${ic('sparkles')}</span><div class="xbub">${x.html}</div></div>`).join('') + (X.busy ? `<div class="xmsg ai"><span class="ai-orb">${ic('sparkles')}</span><div class="xbub"><span class="typing"><i></i><i></i><i></i></span> ${T(['Analysing data…', 'Maʼlumotlar tahlil qilinmoqda…', 'Анализирую данные…'])}</div></div>` : '');
  box.scrollTop = box.scrollHeight;
}
function matchQ(q) {
  const s = q.toLowerCase().replace(/[’'`]/g, 'ʻ'), p = P();
  const exact = p.questions.find(x => x.q.some(v => v.toLowerCase().replace(/[’'`]/g, 'ʻ') === s));
  matchQ.score = 0;
  if (exact) return exact;
  let best = null, score = 0;
  p.questions.forEach(x => { const sc = x.kw.filter(k => s.includes(k.toLowerCase().replace(/[’'`]/g, 'ʻ'))).length; if (sc > score) { score = sc; best = x; } });
  matchQ.score = score;
  return best;
}
/* ---------- Free questions: answered from the workspace's own numbers ---------- */
const norm = s => String(s).toLowerCase().replace(/[’'`ʼ]/g, 'ʻ');
const has = (s, words) => words.some(w => s.includes(w));
const words = s => s.split(/[^\p{L}\p{N}ʻ]+/u).filter(Boolean);
const hasWord = (s, list) => { const ws = words(s); return list.some(w => w.includes(' ') ? s.includes(w) : ws.some(x => x.startsWith(w))); };
const KPI_WORDS = {
  rev: ['savdo', 'daromad', 'tushum', 'sotuv', 'sales', 'revenue', 'turnover', 'выручк', 'продаж', 'оборот'],
  gp: ['foyda', 'marja', 'profit', 'margin', 'прибыл', 'марж'],
  check: ['oʻrtacha', 'chek', 'average', 'check', 'средн', 'чек'],
  checks: ['cheklar', 'checks', 'чеков', 'чеки'],
  deals: ['shartnoma', 'contract', 'deal', 'договор'],
  conv: ['konversiya', 'conversion', 'конверс']
};
const PLAN_WORDS = ['reja', 'plan', 'план', 'prognoz', 'forecast', 'прогноз'];
const BIZ_WORDS = ['qancha', 'nechta', 'how much', 'how many', 'сколько', 'oy', 'month', 'месяц', 'hafta', 'week', 'неделя', 'bugun', 'today', 'сегодня', 'filial', 'branch', 'филиал', 'doʻkon', 'store', 'магазин', 'mijoz', 'customer', 'клиент', 'xodim', 'staff', 'сотрудник', 'mahsulot', 'product', 'товар', 'biznes', 'business', 'бизнес'];
const unitWords = u => {
  const src = u.name ? u.name : [].concat(PLACE[u.region] || [u.region], u.sub ? PLACE[u.sub] || [u.sub] : []);
  return [...new Set(src.flatMap(x => norm(x).split(/[\s·,()-]+/)).filter(w => w.length >= 4))];
};
function unitsIn(s, p) {
  const hit = p.units.filter(u => unitWords(u).some(w => s.includes(w)));
  if (!hit.length) return null;
  const byName = hit.filter(u => u.name || (u.sub && unitWords({ region: u.sub }).some(w => s.includes(w))));
  return byName.length ? byName : hit;
}
function unitAnswer(us, p) {
  const fact = us.reduce((a, u) => a + u.fact, 0), plan = us.reduce((a, u) => a + u.plan, 0), pct = fact / plan * 100;
  const sorted = p.units.slice().sort((a, b) => planPct(b) - planPct(a));
  const title = us.length === 1 ? unitName(us[0]) : T(['Selected', 'Tanlangan', 'Выбранные']) + ': ' + us.length + ' ' + T(p.unitsWord).toLowerCase();
  const place = us.length === 1 ? ' ' + T(['Rank', 'Reytingdagi oʻrni', 'Место в рейтинге']) + ': ' + (sorted.indexOf(us[0]) + 1) + ' / ' + sorted.length + '.' : '';
  const rows = us.slice(0, 8).map(u => [esc(unitName(u)), money(u.fact), money(u.plan), dec(planPct(u), 0) + '%']);
  return `<h4>${esc(title)} — ${T(W.nov)}</h4><p>${T(['Actual', 'Fakt', 'Факт'])}: <b>${money(fact)}</b>, ${T(['plan', 'reja', 'план'])}: ${money(plan)} — <b>${dec(pct, 0)}%</b> ${T(['of plan', 'bajarildi', 'плана'])}.${place}</p>${xt([{ l: [p.unitWord[0], p.unitWord[1], p.unitWord[2]].map(x => x.charAt(0).toUpperCase() + x.slice(1)) }, { l: W.fact, r: 1 }, { l: W.plan, r: 1 }, { l: W.pctPlan, r: 1 }], rows)}`;
}
function kpiAnswer(k, p) {
  const v = kval(k), pr = kprev(k), d = (v / pr - 1) * 100;
  const up = d >= 0 === !k.inv;
  return `<h4>${T(k.l)} — ${T(W.nov)}</h4><p><b>${kfmt(k, v)}</b> · ${T(['October', 'oktabrda', 'в октябре'])}: ${kfmt(k, pr)} (${xdelta(d, k.inv)}). ${up ? T(['The trend is positive.', 'Dinamika ijobiy.', 'Динамика положительная.']) : T(['This is below last month — see the signals below.', 'Bu oʻtgan oydan past — quyidagi signallarga qarang.', 'Это ниже прошлого месяца — смотрите сигналы ниже.'])}</p>`;
}
function planAnswer(p) {
  const pl = p.plan, pct = pl.mtd / pl.total * 100, fc = pl.mtd / pl.day * pl.days, fcPct = fc / pl.total * 100;
  return `<h4>${T(['November plan', 'Noyabr rejasi', 'План на ноябрь'])}</h4><p>${T(['Done', 'Bajarildi', 'Выполнено'])}: <b>${money(pl.mtd)}</b> / ${money(pl.total)} (${dec(pct, 1)}%). ${T(['At the current pace the month ends at', 'Hozirgi sur’atda oy oxirida', 'При текущем темпе месяц закончится на'])} <b>${money(fc)}</b> — ${dec(fcPct, 0)}% ${T(['of plan', 'reja', 'плана'])}.</p>`;
}
function freeAnswer(q, generic) {
  const s = norm(q), p = P(), src = p.connectors.filter(c => c[2] === 'ok').slice(0, 2).map(c => c[0]);
  const parts = [];
  const us = unitsIn(s, p); if (us) parts.push(unitAnswer(us, p));
  if (hasWord(s, PLAN_WORDS)) parts.push(planAnswer(p));
  p.kpis.forEach(k => { if (KPI_WORDS[k.k] && hasWord(s, KPI_WORDS[k.k]) && !(k.k === 'check' && hasWord(s, KPI_WORDS.checks))) parts.push(kpiAnswer(k, p)); });
  const specific = parts.length > 0;
  if (!specific && (generic || hasWord(s, BIZ_WORDS))) p.kpis.slice(0, 2).forEach(k => parts.push(kpiAnswer(k, p)));
  if (!parts.length) return null;
  freeAnswer.specific = specific;
  const sig = p.insights[0];
  return parts.join('') + `<div class="ex-ins" style="padding:10px 0 0"><span class="ir-ic badge ${TONE[sig.sev]}">${ic(sig.icon)}</span><div style="min-width:0"><b>${T(sig.title)}</b><small>${T(sig.text)}</small></div></div>` + evidence(src, 94) + follow(null);
}
function answerFor(q) {
  const x = matchQ(q), exact = x && !matchQ.score;
  if (x && (exact || matchQ.score >= 2)) return answerHTML(x);
  const f = freeAnswer(q);
  if (f && (freeAnswer.specific || !x)) return f;
  return answerHTML(x);
}
function answerHTML(x) {
  const p = P();
  if (!x) return `<p>${mv(T(['I answer questions about ' + esc(p.company) + ' business data — sales, plan, ' + T(p.unitsWord).toLowerCase() + ', customers and staff. This question is outside that. For example, ask:', 'Men ' + esc(p.company) + ' biznes maʼlumotlari boʻyicha javob beraman — savdo, reja, ' + T(p.unitsWord).toLowerCase() + ', mijozlar va xodimlar. Bu savol shu doiradan tashqarida. Masalan, soʻrang:', 'Я отвечаю на вопросы по бизнес-данным ' + esc(p.company) + ' — продажи, план, ' + T(p.unitsWord).toLowerCase() + ', клиенты и персонал. Этот вопрос вне этой области. Например, спросите:']), T(['This question is not in the demo scenarios yet. For now I can answer these:', 'Bu savol hozircha demo ssenariylarda yoʻq. Hozir quyidagilarga javob bera olaman:', 'Этого вопроса пока нет в демо-сценариях. Сейчас я могу ответить на такие:']))}</p><div class="follow">${p.questions.map(q => `<button data-a="xAskBtn" data-q="${esc(T(q.q))}">${ic('arrowRight')}${esc(T(q.q))}</button>`).join('')}</div>`;
  if (x.a === 'compare') {
    const rows = p.kpis.map(k => [T(k.l), kfmt(k, kval(k)), kfmt(k, kprev(k)), xdelta((kval(k) / kprev(k) - 1) * 100, k.inv)]);
    return `<h4>${T(['November vs October', 'Noyabr va oktabr', 'Ноябрь и октябрь'])}</h4><p>${T(['Here are your key numbers side by side:', 'Asosiy raqamlaringiz yonma-yon:', 'Ключевые показатели рядом:'])}</p>${xt([{ l: ['Metric', 'Koʻrsatkich', 'Показатель'] }, { l: ['November', 'Noyabr', 'Ноябрь'], r: 1 }, { l: ['October', 'Oktabr', 'Октябрь'], r: 1 }, { l: ['Change', 'Oʻzgarish', 'Изменение'], r: 1 }], rows)}${evidence(p.connectors.filter(c => c[2] === 'ok').slice(0, 2).map(c => c[0]), 97)}${follow(x)}`;
  }
  const a = p.answers[x.a];
  let body = `<h4>${T(a.title)}${a.tag ? ` <span class="badge b-ai">${T(a.tag)}</span>` : ''}</h4><p>${T(a.text)}</p>`;
  if (a.chart) body += `<div class="xans-chart">${xhbars(a.chart.items(), a.chart.unit)}</div>`;
  if (a.table) body += xt(a.table.cols, typeof a.table.rows === 'function' ? a.table.rows() : a.table.rows.map(r => r.map(T)));
  if (a.bullets) body += `<ul class="xans-ul">${a.bullets.map(b => `<li>${T(b)}</li>`).join('')}</ul>`;
  return body + evidence(a.sources, a.conf) + follow(x);
}
const evidence = (src, conf) => `<div class="evidence xev"><div class="ev-row"><span class="ev-k">${T(W.sources)}</span><div class="src-chips">${src.map(s => `<span class="src-chip">${ic('plug')}${esc(T(s))}</span>`).join('')}</div></div><div class="ev-row"><span class="ev-k">${T(W.conf)}</span><span class="row">${confBars(conf)}<b style="font-weight:500">${T(conf >= 90 ? W.high : W.med)} · ${conf}%</b></span></div></div>`;
const follow = x => `<div class="xans-act"><button class="btn btn-sm" data-a="xShareTg">${ic('send')}${T(['Send to Telegram', 'Telegramga yuborish', 'Отправить в Telegram'])}</button><button class="btn btn-sm" data-a="go" data-to="dashboards">${ic('chart')}${T(['Open report', 'Hisobotni ochish', 'Открыть отчёт'])}</button></div><div class="follow">${P().questions.filter(q => q !== x).slice(0, 2).map(q => `<button data-a="xAskBtn" data-q="${esc(T(q.q))}">${ic('arrowRight')}${esc(T(q.q))}</button>`).join('')}</div>`;
function xAsk(q) {
  if (!q || X.busy) return;
  if (S.route !== 'ai') go('ai');
  const m = xmsgs(); m.push({ role: 'user', text: q }); X.busy = true; renderXChat();
  setTimeout(() => { X.busy = false; m.push({ role: 'ai', html: answerFor(q) }); renderXChat(); }, 1100);
}
A.xSend = () => { const i = $('#xInput'); const q = (i && i.value || '').trim(); if (!q) { i && i.focus(); return; } i.value = ''; xAsk(q); };
A.xAskBtn = el => xAsk(el.dataset.q);
A.xNewChat = () => { X.msgs[S.industry] = []; renderXChat(); };

export { xmsgs, renderXAI, renderXChat, matchQ, answerHTML, evidence, follow, xAsk };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { xAsk });
