import { G } from '../core/registry.js';
import { $, $$, LS, clamp, esc, wait } from '../core/utils.js';
import { ic, logoMark } from '../core/icons.js';
import { S } from '../core/state.js';
import { A } from '../core/actions.js';
import { closeDrawer, closeModal, closePop, modal } from '../core/overlays.js';
import { langSeg } from '../i18n/i18n.js';
import { D } from '../data/demo-nova-retail.js';
import { T } from '../data/industry-packs.js';
import { IND, P } from '../data/retail-nova-retail.js';
import { go, isExec, renderSidebar, renderTopbar, route } from '../layout/shell.js';
import { PL } from '../pages/expert/pipelines.js';
import { LH } from '../pages/expert/lakehouse.js';
import { DB } from '../pages/expert/dashboards.js';
import { AI, conv, qL, renderChat, renderConvList } from '../pages/expert/ai-intelligence.js';
import { GOV } from '../pages/expert/governance.js';
import { X, applyBrand } from '../pages/executive/core.js';
import { REPORTS } from '../pages/executive/reports.js';

/* ==========================================================================
   Guided demo — the full YADROO value journey in ~4 minutes
   ========================================================================== */
const TOUR = { i: -1, on: false, auto: false, timer: null, token: 0, raf: null, target: null };
const nav = async p => { go(p); await wait(340); };
async function waitFor(fn, timeout = 9000) { const t0 = Date.now(); while (Date.now() - t0 < timeout) { const r = fn(); if (r) return r; await wait(120); } return null; }
async function typeInto(el, text) { el.focus(); el.value = ''; for (const ch of text) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(22); } }
const STEPS_FULL = [
  { ph: 'Introduce', title: 'Welcome to YADROO Data', text: 'YADROO is the intelligent core of enterprise data. In this demo, Nova Retail Group — 24 branches across Uzbekistan — goes from raw systems to AI-powered decisions.', run: () => nav('overview'), target: '.ph', dwell: 7000 },
  { ph: 'Introduce', title: 'One view of the business', text: 'Six certified KPIs — revenue, profit, orders, customers, sources and data quality. Click any card to switch the trend chart below.', run: async () => { if (S.route !== 'overview') await nav('overview'); }, target: '#kpis', dwell: 7000 },
  { ph: 'Connect', title: '12 systems, connected', text: '1C ERP, POS, CRM, e-commerce, spreadsheets, marketing and the warehouse system all feed YADROO. Two need attention — the platform surfaces it automatically.', run: async () => { if (S.route !== 'overview') await nav('overview'); }, target: '#sysStrip', dwell: 7000 },
  { ph: 'Connect', title: 'Data Sources', text: 'Every connector shows its status, freshness and volume. Filter by health, search, or sync on demand.', run: () => nav('sources'), target: '#srcGrid', dwell: 6500 },
  { ph: 'Connect', title: 'Connect a new source', text: 'Let’s connect SAP. The wizard asks for configuration only — in this demo nothing real is requested or stored.', run: async () => { if (S.route !== 'sources') await nav('sources'); A.openConnect({ dataset: { id: 'sap' } }); await wait(250); A.connFillDemo(); }, target: '.modal', dwell: 6500 },
  { ph: 'Connect', title: 'Test and connect', text: 'YADROO checks network, TLS, credentials, schemas and read-only permissions before the first sync — then lands the data in the Bronze layer.', run: async () => { if (!$('#connForm')) { if (S.route !== 'sources') await nav('sources'); A.openConnect({ dataset: { id: D.sourceCatalog.find(s => s.id === 'sap').status === 'off' ? 'sap' : 'sf' } }); await wait(250); A.connFillDemo(); } A.connTest(); const b = await waitFor(() => { const x = $('#connFinish'); return x && !x.disabled ? x : null; }); if (b) { await wait(500); b.click(); await waitFor(() => $('.success-hero')); } }, target: '.modal', dwell: 6000 },
  { ph: 'Transform', title: 'Pipelines', text: 'Raw data becomes clean and analytics-ready through visual pipelines: source → ingestion → transformation → validation → destination. Drag nodes, add steps, connect ports.', run: async () => { closeModal(); await nav('pipelines'); const b = $('#builderCard'); if (b) b.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, target: '#builderCard', dwell: 6500 },
  { ph: 'Transform', title: 'Run the pipeline', text: 'Each node executes in order. Logs stream live, and the quality gate quarantines 312 bad rows instead of letting them reach reports.', run: async () => { if (S.route !== 'pipelines') await nav('pipelines'); PL.runBuilder(); await wait(400); }, target: '#builderCard', dwell: 9000 },
  { ph: 'Transform', title: 'Processed data', text: 'Start time, duration, rows processed and rejected, errors — every run is measurable and auditable.', run: async () => { if (S.route !== 'pipelines') await nav('pipelines'); await waitFor(() => !PL.running, 15000); await wait(200); const r = $('#runSummary'); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, target: '#runSummary', dwell: 6000 },
  { ph: 'Store', title: 'The Lakehouse', text: 'One governed storage layer. Bronze keeps raw data, Silver cleans and standardizes it, Gold holds business-ready datasets for BI and AI.', run: () => nav('lakehouse'), target: '#archCard', dwell: 7000 },
  { ph: 'Store', title: 'A Gold dataset', text: 'gold.branch_performance: schema, sample records, metadata, quality, lineage and permissions — all in one place. Note the certified badge.', run: async () => { LH.tab = 'sample'; await nav('lakehouse/gold.branch_performance'); }, target: '#dsBody', dwell: 7000 },
  { ph: 'Analyze', title: 'Dashboards', text: 'Every dashboard is built on certified metrics, so finance, operations and executives see the same numbers.', run: () => nav('dashboards'), target: '#dbGrid', dwell: 6000 },
  { ph: 'Analyze', title: 'Retail Performance', text: 'Filter by date, region and channel — every KPI, chart and table updates together. Titles and widgets are editable; export or share in one click.', run: async () => { DB.range = 'mtd'; DB.region = 'all'; DB.channel = 'all'; await nav('dashboards/retail-performance'); }, target: '#dbBody', dwell: 7500 },
  { ph: 'Ask AI', title: 'YADROO Intelligence', text: 'Not a generic chatbot: an assistant grounded in governed company data, with access policies applied to every answer.', run: async () => { await nav('ai'); AI.cur = 'c_new'; const c = conv(); if (c.msgs.length) { A.aiNew(); } renderConvList(); renderChat(); }, target: '.chat', dwell: 6000 },
  { ph: 'Ask AI', title: 'Ask a business question', text: '“What caused the revenue increase?” — YADROO selects certified metrics, queries Gold tables and composes the answer.', run: async () => { if (S.route !== 'ai') await nav('ai'); const inp = $('#aiInput'); await typeInto(inp, qL('What caused the revenue increase?')); await wait(250); A.aiSend(); }, target: '.chat', dwell: 8000 },
  { ph: 'Ask AI', title: 'Answers with evidence', text: 'Every answer shows its data sources, metric definition, generated SQL and a confidence level — so leaders can trust and verify it.', run: async () => { await waitFor(() => !AI.busy, 15000); await wait(300); const e = $$('.chat .evidence').pop(); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, target: () => $$('.chat .evidence').pop(), dwell: 7500 },
  { ph: 'Trust', title: 'Data Quality', text: 'Validation rules run on every pipeline. The score, trend, failing rules and incidents are visible to everyone — and you can add a rule in seconds.', run: () => nav('quality'), target: '.kpis', dwell: 6500 },
  { ph: 'Trust', title: 'Governance & lineage', text: 'Roles, policies and a complete audit log — plus end-to-end lineage from source to dashboard to AI. Here: everything that feeds YADROO Intelligence.', run: async () => { GOV.linSel = 'a1'; await nav('governance/lineage'); }, target: '#linCanvas', dwell: 8000 }
];
const STEPS_EXEC = [
  { ph: ['Home', 'Bosh sahifa', 'Главная'], title: ['Your business on one screen', 'Biznesingiz bitta ekranda', 'Весь бизнес на одном экране'], text: ['YADROO is set up for your business. Key numbers, one chart and the signals that matter today.', 'YADROO biznesingizga moslangan. Asosiy raqamlar, bitta grafik va bugungi muhim signallar.', 'YADROO настроен под ваш бизнес. Ключевые цифры, один график и важные сигналы.'], run: () => nav('overview'), target: '.ph', dwell: 6500 },
  { ph: ['Home', 'Bosh sahifa', 'Главная'], title: ['Plan and ranking', 'Reja va reyting', 'План и рейтинг'], text: ['Month plan progress with a forecast, plus the best and worst units. Switch the role to see what a manager sees.', 'Oylik reja bajarilishi va prognoz, eng yaxshi va eng past boʻlimlar. Menejer nimani koʻrishini rolni almashtirib koʻring.', 'Выполнение плана с прогнозом, лучшие и худшие подразделения. Смените роль, чтобы увидеть вид менеджера.'], run: async () => { if (S.route !== 'overview') await nav('overview'); const g = $('.xrank'); if (g) g.closest('.grid').scrollIntoView({ block: 'center', behavior: 'smooth' }); }, target: () => { const g = $('.xrank'); return g ? g.closest('.grid') : null; }, dwell: 7000 },
  { ph: ['AI', 'AI', 'ИИ'], title: ['Just ask', 'Shunchaki soʻrang', 'Просто спросите'], text: ['Ask in Uzbek, Russian or English. The answer comes with numbers, a chart and its sources.', 'Oʻzbek, rus yoki ingliz tilida soʻrang. Javob raqamlar, grafik va manbalar bilan keladi.', 'Спрашивайте на узбекском, русском или английском. Ответ — с цифрами, графиком и источниками.'], run: async () => { await nav('ai'); A.xNewChat(); const inp = $('#xInput'); await typeInto(inp, T(P().questions[0].q)); await wait(250); A.xSend(); }, target: '.xchat', dwell: 8000 },
  { ph: ['Reports', 'Hisobotlar', 'Отчёты'], title: ['Ready-made industry reports', 'Sohaga oid tayyor hisobotlar', 'Готовые отраслевые отчёты'], text: ['Six reports per industry: plan vs actual, menu or assortment, stock, receivables and more. Filter, export, send to Telegram.', 'Har bir soha uchun 6 ta hisobot: reja–fakt, menyu yoki assortiment, zaxira, qarzlar va boshqalar. Filtrlang, yuklab oling, Telegramga yuboring.', 'По 6 отчётов на отрасль: план–факт, меню или ассортимент, запасы, дебиторка и др. Фильтры, выгрузка, Telegram.'], run: async () => { X.rep.per = 'm'; X.rep.unit = 'all'; await nav('dashboards/' + REPORTS[S.industry][0].id); }, target: '#dbBody', dwell: 7000 },
  { ph: ['Telegram', 'Telegram', 'Telegram'], title: ['Every morning in Telegram', 'Har kuni ertalab Telegramda', 'Каждое утро в Telegram'], text: ['A short daily report for the owner and an instant alert when a rule is broken.', 'Egaga qisqa kunlik hisobot va qoida buzilsa darhol ogohlantirish.', 'Короткий ежедневный отчёт владельцу и мгновенное уведомление, если правило нарушено.'], run: () => nav('alerts'), target: '#tgPhone', dwell: 7000 }
];
let STEPS = STEPS_FULL;
function tourPanel() {
  let p = $('#tour'); if (!p) { p = document.createElement('div'); p.id = 'tour'; p.className = 'tour'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Guided demo'); document.body.appendChild(p); }
  const st = STEPS[TOUR.i], n = STEPS.length;
  const tt = x => Array.isArray(x) ? T(x) : x, ex = Array.isArray(st.title);
  p.innerHTML = `<div class="tr-top" ${ex ? 'data-noi18n' : ''}><span class="row">${ic('play')}${ex ? T(['Guided demo', 'Yoʻriqnomali demo', 'Демо-тур']) : 'Guided demo'} · ${tt(st.ph)}</span><span class="row"><label class="auto"><span class="switch"><input type="checkbox" data-ch="tourAuto" ${TOUR.auto ? 'checked' : ''} aria-label="Autoplay"><i></i></span>${ex ? T(['Autoplay', 'Avtomatik', 'Автопоказ']) : 'Autoplay'}</label><button class="tr-x" data-a="endTour" aria-label="End demo">${ic('x')}</button></span></div>
    <h4 ${ex ? 'data-noi18n' : ''}>${esc(tt(st.title))}</h4><p ${ex ? 'data-noi18n' : ''}>${esc(tt(st.text))}</p><div class="tr-prog"><i style="width:${((TOUR.i + 1) / n * 100).toFixed(1)}%"></i></div>
    <div class="tr-foot" ${ex ? 'data-noi18n' : ''}><button class="btn btn-sm" data-a="tourPrev" ${TOUR.i === 0 ? 'disabled' : ''}>${ic('arrowLeft')}${ex ? T(['Back', 'Orqaga', 'Назад']) : 'Back'}</button><span style="font-size:12px;color:#94A3B8" class="tnum">${TOUR.i + 1} / ${n}</span><button class="btn btn-primary btn-sm" data-a="tourNext" id="tourNextBtn">${TOUR.i === n - 1 ? (ex ? T(['Finish', 'Tugatish', 'Завершить']) : 'Finish') : (ex ? T(['Next', 'Keyingi', 'Далее']) : 'Next')}${ic('arrowRight')}</button></div>`;
}
function spotLoop() {
  cancelAnimationFrame(TOUR.raf);
  const tick = () => {
    if (!TOUR.on) return;
    const st = STEPS[TOUR.i]; let sp = $('#spot');
    const el = st && (typeof st.target === 'function' ? st.target() : $(st.target));
    if (!sp) { sp = document.createElement('div'); sp.id = 'spot'; sp.className = 'spot'; document.body.appendChild(sp); }
    if (el && el.offsetParent !== null) {
      const r = el.getBoundingClientRect(), pad = 6;
      const top = Math.max(4, r.top - pad), bottom = Math.min(innerHeight - 4, r.bottom + pad);
      sp.style.display = bottom - top > 10 ? '' : 'none';
      sp.style.left = (r.left - pad) + 'px'; sp.style.top = top + 'px'; sp.style.width = (r.width + pad * 2) + 'px'; sp.style.height = (bottom - top) + 'px';
    } else sp.style.display = 'none';
    TOUR.raf = requestAnimationFrame(tick);
  };
  tick();
}
async function showStep(i) {
  TOUR.i = clamp(i, 0, STEPS.length - 1); const token = ++TOUR.token; clearTimeout(TOUR.timer);
  tourPanel(); const nb = $('#tourNextBtn'); if (nb) nb.classList.add('loading');
  const st = STEPS[TOUR.i];
  try { if (st.run) await st.run(); } catch (e) { console.warn('[yadroo] tour step', e); }
  if (token !== TOUR.token || !TOUR.on) return;
  await wait(120);
  const el = typeof st.target === 'function' ? st.target() : $(st.target);
  if (el && !$('.overlay')) { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 200) el.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' }); }
  const nb2 = $('#tourNextBtn'); if (nb2) nb2.classList.remove('loading');
  if (TOUR.auto) TOUR.timer = setTimeout(() => { if (token === TOUR.token && TOUR.on) A.tourNext(); }, st.dwell || 6500);
}
A.startTour = el => {
  closePop(); closeModal(); closeDrawer(); A.closeMobileNav();
  STEPS = isExec() ? STEPS_EXEC : STEPS_FULL;
  TOUR.on = true; TOUR.auto = !!(el && el.dataset && el.dataset.auto);
  spotLoop(); showStep(0);
};
A.tourNext = () => { if (TOUR.i >= STEPS.length - 1) return finishTour(); showStep(TOUR.i + 1); };
A.tourPrev = () => { closeModal(); showStep(TOUR.i - 1); };
A.tourAuto = el => { TOUR.auto = el.checked; clearTimeout(TOUR.timer); if (TOUR.auto) TOUR.timer = setTimeout(() => A.tourNext(), 2500); };
A.endTour = () => { TOUR.on = false; TOUR.token++; clearTimeout(TOUR.timer); cancelAnimationFrame(TOUR.raf); const p = $('#tour'); if (p) p.remove(); const s = $('#spot'); if (s) s.remove(); };
function finishTour() {
  A.endTour();
  if (isExec()) return finishTourExec();
  modal({ raw: true, cls: 'welcome', body: `<div class="welcome-hero">${logoMark(40)}<h2>That’s YADROO Data.</h2><p>From 12 disconnected systems to trusted, explainable decisions — in one governed platform.</p><div class="flow-line">DATA <i>→</i> INTELLIGENCE <i>→</i> DECISIONS <i>→</i> GROWTH</div></div>
    <div class="modal-b" style="padding-top:18px"><div class="grid g2" style="gap:10px">${[['plug', 'Connect', '12 sources, wizard-based'], ['workflow', 'Transform', 'Visual pipelines + quality gates'], ['sparkles', 'Ask', 'Grounded AI with evidence'], ['shieldLock', 'Trust', 'Governance, lineage, audit']].map(([i, t, d]) => `<div class="mini-stat row" style="gap:10px"><span class="thumb">${ic(i)}</span><div><b style="font-size:13.5px">${t}</b><small>${d}</small></div></div>`).join('')}</div></div>
    <div class="modal-f"><button class="btn btn-ghost" data-a="startTour">${ic('refresh')}Restart demo</button><div class="right"><button class="btn btn-primary" data-a="closeModalHome">Explore on my own</button></div></div>` });
}
A.closeModalHome = () => { closeModal(); go('overview'); };

/* ---------- Welcome ---------- */
function showWelcome() {
  if (isExec()) return showWelcomeExec();
  modal({ raw: true, cls: 'welcome', body: `<div class="welcome-hero">${logoMark(40)}<h2>Welcome to YADROO Data</h2><p>Your enterprise intelligence layer. Explore a live demo workspace for Nova Retail Group — 24 branches, 680 employees, 12 connected systems.</p><div class="flow-line">DATA <i>→</i> INTELLIGENCE <i>→</i> DECISIONS <i>→</i> GROWTH</div></div>
    <div class="modal-b" style="padding-top:18px"><div class="col gap12">
      <button class="src-opt" data-a="startTour" style="padding:14px"><span class="thumb" style="background:var(--blue);color:#fff">${ic('play')}</span><span>Take the guided demo<small>${isExec() ? '5 steps · about 1 minute · you control the pace' : '18 steps · about 4 minutes · you control the pace'}</small></span></button>
      <button class="src-opt" data-a="startTour" data-auto="1" style="padding:14px"><span class="thumb" style="background:var(--violet-wash);color:var(--violet-text)">${ic('zap')}</span><span>Autoplay for a presentation<small>Hands-free walkthrough — ideal for investor or customer meetings</small></span></button>
      <button class="src-opt" data-a="closeModal" style="padding:14px"><span class="thumb">${ic('overview')}</span><span>Explore on my own<small>Every screen is interactive · press ⌘K anytime</small></span></button>
    </div></div>
    <div class="modal-f"><label class="row" style="font-size:12.5px;gap:8px;color:var(--muted)"><input type="checkbox" class="chk" data-ch="noWelcome">Don’t show this again</label>${langSeg()}</div>` });
}
A.noWelcome = el => LS.set('noWelcome', el.checked);

/* ---------- Executive welcome: pick an industry, then start ---------- */
function showWelcomeExec() {
  modal({ raw: true, cls: 'welcome', body: `<div data-noi18n><div class="welcome-hero">${logoMark(40)}<h2>${T(['Welcome to YADROO', 'YADROOʼga xush kelibsiz', 'Добро пожаловать в YADROO'])}</h2><p>${T(['Choose your industry — YADROO loads ready reports, metrics, AI questions and Telegram alerts for it.', 'Sohangizni tanlang — YADROO unga mos tayyor hisobotlar, koʻrsatkichlar, AI savollar va Telegram ogohlantirishlarni yuklaydi.', 'Выберите отрасль — YADROO загрузит готовые отчёты, показатели, вопросы ИИ и Telegram-уведомления.'])}</p></div>
    <div class="modal-b" style="padding-top:16px"><div class="xind xind-sm">${Object.values(IND).map(x => `<button class="xind-opt ${x.id === S.industry ? 'on' : ''}" data-a="wlInd" data-v="${x.id}"><span class="xind-ic">${ic(x.icon)}</span><b>${x.pilot ? esc(x.company) + ' · ' + T(x.name) + ` <span class="badge b-pos pilot-b">Pilot</span>` : T(x.short) + ' · ' + T(x.name)}</b><small>${esc(x.company)} — ${T(x.about)}</small></button>`).join('')}</div>
      <div class="col gap12 mt16">
      <button class="src-opt" data-a="startTour" style="padding:14px"><span class="thumb" style="background:var(--blue);color:#fff">${ic('play')}</span><span>${T(['Take the guided demo', 'Yoʻriqnomali demo', 'Пройти демо-тур'])}<small>${T(['5 steps · about 1 minute', '5 qadam · taxminan 1 daqiqa', '5 шагов · около минуты'])}</small></span></button>
      <button class="src-opt" data-a="startTour" data-auto="1" style="padding:14px"><span class="thumb" style="background:var(--violet-wash);color:var(--violet-text)">${ic('zap')}</span><span>${T(['Autoplay for a presentation', 'Taqdimot uchun avtomatik namoyish', 'Автопоказ для презентации'])}<small>${T(['Hands-free — for investor or customer meetings', 'Qoʻl tegizmasdan — investor yoki mijoz uchrashuvlari uchun', 'Без рук — для встреч с инвесторами и клиентами'])}</small></span></button>
      <button class="src-opt" data-a="closeModal" style="padding:14px"><span class="thumb">${ic('overview')}</span><span>${T(['Explore on my own', 'Oʻzim koʻraman', 'Посмотрю сам'])}<small>${T(['Every screen is interactive', 'Har bir ekran interaktiv', 'Все экраны интерактивны'])}</small></span></button></div></div>
    <div class="modal-f"><label class="row" style="font-size:12.5px;gap:8px;color:var(--muted)"><input type="checkbox" class="chk" data-ch="noWelcome">${T(['Don’t show this again', 'Boshqa koʻrsatmaslik', 'Больше не показывать'])}</label>${langSeg()}</div></div>` });
}
A.wlInd = el => { S.industry = el.dataset.v; LS.set('industry2', S.industry); S.role = 'owner'; LS.set('role', 'owner'); applyBrand(); $$('.welcome .xind-opt').forEach(b => b.classList.toggle('on', b.dataset.v === S.industry)); renderSidebar(); renderTopbar(); S.keepModal = true; route(); S.keepModal = false; };
function finishTourExec() {
  modal({ raw: true, cls: 'welcome', body: `<div data-noi18n><div class="welcome-hero">${logoMark(40)}<h2>${T(['That’s YADROO for ', 'Bu — YADROO: ', 'Это YADROO для ']) + T(P().short)}</h2><p>${T(['Data from local systems, one screen for the owner, AI answers and Telegram alerts.', 'Mahalliy tizimlardan maʼlumot, ega uchun bitta ekran, AI javoblar va Telegram ogohlantirishlar.', 'Данные из местных систем, один экран для владельца, ответы ИИ и Telegram-уведомления.'])}</p></div>
    <div class="modal-f"><button class="btn btn-ghost" data-a="startTour">${ic('refresh')}${T(['Restart demo', 'Demoni qayta boshlash', 'Начать заново'])}</button><div class="right"><button class="btn" data-a="indMenu">${ic('layers')}${T(['Another industry', 'Boshqa soha', 'Другая отрасль'])}</button><button class="btn btn-primary" data-a="closeModalHome">${T(['Explore on my own', 'Oʻzim koʻraman', 'Посмотрю сам'])}</button></div></div></div>` });
}

export { TOUR, nav, waitFor, typeInto, STEPS_FULL, STEPS_EXEC, STEPS, tourPanel, spotLoop, showStep, finishTour, showWelcome, showWelcomeExec, finishTourExec };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { TOUR, tourPanel, showWelcome });
