import { esc } from '../../core/utils.js';
import { S } from '../../core/state.js';
import { PILOT_IDS, T, dec, money, nnum, pctf, unitName } from '../../data/industry-packs.js';
import { QSR } from '../../data/qsr-nova-kitchen.js';
import { FMCG } from '../../data/fmcg-nova-foods.js';
import { IND, RETAIL } from '../../data/retail-nova-retail.js';
import { REPORTS, planBuild } from '../executive/reports.js';
import { SYS_ALL, SYS_COLOR } from '../executive/connections.js';

/* ==========================================================================
   Pilot workspace — Yasa Home (furniture showroom)
   Sample numbers for the sales demo; they are labelled as sample data in the UI
   and are replaced by real data once Yasa Home's ERP, CRM and HR bot are connected.
   ========================================================================== */
const YASA_MGR = [
  ['Madina Rahimova', 'Мадина Рахимова', 412e6, 380e6, 92, 17, 0.6, 1],
  ['Jasur Toʻxtayev', 'Жасур Тухтаев', 378e6, 360e6, 88, 14, 0.9, 2],
  ['Nilufar Saidova', 'Нилуфар Саидова', 351e6, 340e6, 81, 13, 1.1, 0],
  ['Dilfuza Olimova', 'Дильфуза Олимова', 323e6, 300e6, 70, 12, 0.8, 0],
  ['Shahnoza Aminova', 'Шахноза Аминова', 318e6, 320e6, 76, 11, 1.3, 1],
  ['Bobur Qodirov', 'Бобур Кодиров', 296e6, 330e6, 84, 10, 2.4, 6],
  ['Sherzod Nurmatov', 'Шерзод Нурматов', 262e6, 320e6, 79, 8, 3.1, 7]
].map(([nm, ru, fact, plan, leads, deals, resp, late], i) => ({ id: 'y' + i, name: [nm, nm, ru], fact, plan, leads, deals, resp, late, conv: deals / leads * 100 }));

const YASA_CAT = [
  [['Upholstered (sofas, armchairs)', 'Yumshoq mebel (divan, kreslo)', 'Мягкая мебель (диваны, кресла)'], 31, 31.2],
  [['Bedrooms', 'Yotoqxona', 'Спальни'], 24, 32.5],
  [['Kitchens', 'Oshxona', 'Кухни'], 18, 41.0],
  [['Living & dining', 'Mehmonxona va stol-stul', 'Гостиная и столовая'], 14, 30.8],
  [['Wardrobes', 'Shkaf va garderob', 'Шкафы и гардеробные'], 9, 38.4],
  [['Decor & accessories', 'Dekor va aksessuar', 'Декор и аксессуары'], 4, 46.0]
];
const YASA_CH = [
  ['Instagram', 296, 27, 32e6], ['Telegram', 92, 12, 6e6], [['Showroom visit', 'Showroomga kelgan', 'Визит в шоурум'], 104, 32, 0],
  [['Referrals', 'Tavsiya', 'Рекомендации'], 48, 11, 0], ['OLX', 30, 3, 2e6]
];
const YASA_LATE = [
  ['#1184', ['Kitchen set “Olive”', 'Oshxona toʻplami “Olive”', 'Кухонный гарнитур «Olive»'], 9, ['Factory', 'Fabrika', 'Фабрика']],
  ['#1191', ['Sofa “Nord”, 3-seat', 'Divan “Nord”, 3 kishilik', 'Диван «Nord», 3-местный'], 7, ['Factory', 'Fabrika', 'Фабрика']],
  ['#1203', ['Wardrobe 2.4 m', 'Shkaf-kupe 2,4 m', 'Шкаф-купе 2,4 м'], 6, ['Installer busy', 'Montajchi band', 'Монтажник занят']],
  ['#1207', ['Bedroom set “Sand”', 'Yotoqxona toʻplami “Sand”', 'Спальня «Sand»'], 5, ['Factory', 'Fabrika', 'Фабрика']],
  ['#1212', ['Dining table + 6 chairs', 'Stol + 6 ta stul', 'Стол + 6 стульев'], 3, ['Warehouse', 'Ombor', 'Склад']]
];
const YASA_REPLY = [[['Under 15 min', '15 daqiqagacha', 'До 15 мин'], 24.1], [['15–60 min', '15–60 daqiqa', '15–60 мин'], 18.2], [['1–2 hours', '1–2 soat', '1–2 часа'], 12.6], [['Over 2 hours', '2 soatdan koʻp', 'Больше 2 часов'], 7.0]];
const hrs = v => dec(v, 1) + ' ' + T(['h', 'soat', 'ч']);
const chName = c => T(c[0]);

const YASA = {
  id: 'yasa', pilot: 1, icon: 'sofa', company: 'Yasa Home', logo: 'YH', bot: '@YasaHomeYadrooBot',
  name: ['Furniture showroom', 'Mebel salon', 'Мебельный салон'], short: ['Furniture', 'Mebel', 'Мебель'],
  about: ['Furniture showroom · 7 sales managers · 24 staff · ERP, CRM and HR bot', 'Mebel salon · 7 ta sotuv menejeri · 24 xodim · ERP, CRM va HR bot', 'Мебельный салон · 7 менеджеров · 24 сотрудника · ERP, CRM и HR-бот'],
  pitch: ['Leads, managers, orders, delivery and staff discipline in one place — ERP, CRM and HR bot together.', 'Soʻrovlar, menejerlar, buyurtmalar, yetkazish va xodimlar intizomi — ERP, CRM va HR bot birgalikda.', 'Заявки, менеджеры, заказы, доставка и дисциплина — ERP, CRM и HR-бот вместе.'],
  unitWord: ['sales manager', 'sotuv menejeri', 'менеджер'], unitsWord: ['Sales managers', 'Sotuv menejerlari', 'Менеджеры по продажам'],
  units: YASA_MGR,
  user: { name: ['Owner', 'Rahbar', 'Руководитель'], initials: 'YH' },
  aiTopics: ['sales, managers, leads, orders, delivery and staff', 'savdo, menejerlar, soʻrovlar, buyurtmalar, yetkazish va xodimlar', 'продажи, менеджеры, заявки, заказы, доставка и персонал'],
  dailyWord: ['Contracts', 'Shartnomalar', 'Договоры'],
  kpis: [
    { k: 'rev', l: ['Sales (contracts)', 'Savdo (shartnomalar)', 'Продажи (договоры)'], type: 'money', val: 2.34e9, prev: 2.12e9, amp: 0.22, yoy: 0.21, scale: 1 },
    { k: 'deals', l: ['Contracts', 'Shartnomalar', 'Договоры'], type: 'num', val: 85, prev: 79, amp: 0.18, yoy: 0.16, scale: 1 },
    { k: 'check', l: ['Average order', 'Oʻrtacha buyurtma', 'Средний заказ'], type: 'money', val: 27.5e6, prev: 26.8e6, amp: 0.05, yoy: 0.06 },
    { k: 'conv', l: ['Lead → sale conversion', 'Soʻrov → sotuv konversiyasi', 'Конверсия заявка → продажа'], type: 'pct', val: 14.9, prev: 15.6, amp: -0.02, yoy: 0.03 }
  ],
  plan: { total: 2.6e9, mtd: 0.71e9, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Owner', 'Ega', 'Владелец'], scope: ['Whole showroom and team', 'Butun salon va jamoa', 'Весь салон и команда'], f: 1 },
    { id: 'rep', l: ['Sales manager', 'Sotuv menejeri', 'Менеджер по продажам'], scope: ['Madina Rahimova — own results only', 'Madina Rahimova — faqat oʻz natijasi', 'Мадина Рахимова — только свои результаты'], f: 412 / 2340, unit: 'y0' }
  ],
  insights: [
    { sev: 'high', icon: 'clock', sys: ['CRM'], title: ['Leads answered after 2 hours buy 2.4× less often', '2 soatdan keyin javob berilgan soʻrovlar 2,4 baravar kam sotib oladi', 'Заявки с ответом позже 2 часов покупают в 2,4 раза реже'], text: ['118 of 570 leads in November waited more than 2 hours. Their conversion is 7%, fast replies convert at 17%.', 'Noyabrda 570 ta soʻrovdan 118 tasi 2 soatdan koʻp kutgan. Ularda konversiya 7%, tez javob berilganlarda 17%.', 'В ноябре 118 из 570 заявок ждали ответа больше 2 часов. Их конверсия 7%, при быстром ответе — 17%.'], impact: ['+320M UZS potential / month', '+320 mln soʻm imkoniyat / oy', '+320 млн сум потенциал / мес.'] },
    { sev: 'med', icon: 'users', sys: ['HR bot', 'CRM'], title: ['On days they are late, managers close 40% fewer deals', 'Ishga kechikkan kunlari menejerlar 40% kam shartnoma tuzmoqda', 'В дни опозданий менеджеры закрывают на 40% меньше сделок'], text: ['Bobur and Sherzod were late 13 times in November (HR bot). Their conversion is 10–12% vs 16% for the rest of the team.', 'Bobur va Sherzod noyabrda 13 marta kechikkan (HR bot). Ularning konversiyasi 10–12%, jamoaning qolgan qismida 16%.', 'Бобур и Шерзод опоздали 13 раз за ноябрь (HR-бот). Их конверсия 10–12%, у остальных — 16%.'], impact: ['−150M UZS / month', '−150 mln soʻm / oy', '−150 млн сум / мес.'] },
    { sev: 'high', icon: 'truck', sys: ['ERP', 'CRM'], title: ['5 orders are late — 4 complaints came from late orders', '5 ta buyurtma kechikmoqda — 4 ta shikoyat aynan shulardan', '5 заказов опаздывают — 4 жалобы именно из-за них'], text: ['On average 6 days past the promised date. 3 are waiting for the factory, 1 for the warehouse, 1 for an installer.', 'Vaʼda qilingan sanadan oʻrtacha 6 kun kech. 3 tasi fabrikani, 1 tasi omborni, 1 tasi montajchini kutmoqda.', 'В среднем на 6 дней позже обещанного. 3 ждут фабрику, 1 — склад, 1 — монтажника.'], impact: ['Risk to repeat purchases', 'Qayta xarid xavf ostida', 'Риск для повторных покупок'] },
    { sev: 'opp', icon: 'layers', sys: ['ERP', 'Instagram'], title: ['Kitchens: 18% of sales but 22% of gross profit', 'Oshxonalar: savdoning 18% i, yalpi foydaning 22% i', 'Кухни: 18% продаж, но 22% валовой прибыли'], text: ['Kitchens (41%) and wardrobes (38%) have the best margin, yet they get only 10% of the Instagram budget.', 'Eng yuqori marja oshxona (41%) va shkaflarda (38%), lekin Instagram byudjetining atigi 10% i ularga sarflanmoqda.', 'Лучшая маржа у кухонь (41%) и шкафов (38%), но на них идёт лишь 10% бюджета Instagram.'], impact: ['+1.8 pp margin', '+1,8 pp marja', '+1,8 п.п. маржи'] },
    { sev: 'opp', icon: 'sparkles', sys: ['CRM'], title: ['Showroom visitors buy 3× more often than Instagram leads', 'Showroomga kelganlar Instagram soʻrovlaridan 3 baravar koʻp sotib oladi', 'Посетители шоурума покупают в 3 раза чаще, чем заявки из Instagram'], text: ['31% vs 9%. Invite Instagram leads to the showroom with a free design consultation.', '31% va 9%. Instagram soʻrovlarini bepul dizayn-konsultatsiya bilan showroomga taklif qiling.', '31% против 9%. Приглашайте заявки из Instagram в шоурум на бесплатную консультацию дизайнера.'], impact: ['+12 contracts / month', '+12 ta shartnoma / oy', '+12 договоров / мес.'] }
  ],
  questions: [
    { q: ['Which manager is losing the most customers?', 'Qaysi menejer eng koʻp mijoz yoʻqotyapti?', 'Какой менеджер теряет больше всего клиентов?'], kw: ['manager', 'menejer', 'менеджер', 'yoʻqot', 'теря', 'lose', 'losing'], a: 'lost' },
    { q: ['Why did conversion drop this month?', 'Nega bu oy konversiya tushdi?', 'Почему упала конверсия в этом месяце?'], kw: ['conversion', 'konversiya', 'конверс', 'why', 'nega', 'почему', 'tushdi'], a: 'conv' },
    { q: ['Which orders are running late?', 'Qaysi buyurtmalar kechikyapti?', 'Какие заказы опаздывают?'], kw: ['late', 'kechik', 'опазд', 'deliver', 'yetkaz', 'достав', 'buyurtma', 'заказ', 'order'], a: 'late' },
    { q: ['Which channel brings a contract at the lowest cost?', 'Qaysi kanalda shartnoma eng kam xarajat bilan keladi?', 'Какой канал приносит договор с наименьшими затратами?'], kw: ['channel', 'kanal', 'канал', 'instagram', 'telegram', 'reklama', 'реклам', 'ads', 'xarajat'], a: 'chan' },
    { q: ['Which category earns the most?', 'Qaysi kategoriya eng koʻp foyda beradi?', 'Какая категория приносит больше всего прибыли?'], kw: ['category', 'kategoriya', 'категор', 'margin', 'marja', 'марж', 'foyda', 'прибыл', 'oshxona', 'divan'], a: 'cat' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', 'прошл'], a: 'compare' }
  ],
  answers: {
    lost: { title: ['Lost leads by manager — November', 'Menejerlar boʻyicha yoʻqotilgan soʻrovlar — noyabr', 'Потерянные заявки по менеджерам — ноябрь'],
      text: ['<b>Bobur Qodirov (74)</b> and <b>Sherzod Nurmatov (71)</b> lost the most leads. Both reply in 2.4–3.1 hours (team average 1.5 h) and were late for work 6–7 times in November.', '<b>Bobur Qodirov (74 ta)</b> va <b>Sherzod Nurmatov (71 ta)</b> eng koʻp soʻrov yoʻqotgan. Ikkalasi 2,4–3,1 soatda javob beradi (jamoa oʻrtachasi 1,5 soat) va noyabrda 6–7 marta ishga kechikkan.', 'Больше всего заявок потеряли <b>Бобур Кодиров (74)</b> и <b>Шерзод Нурматов (71)</b>. Оба отвечают за 2,4–3,1 часа (в среднем по команде 1,5 ч) и опоздали 6–7 раз за ноябрь.'],
      table: { cols: [['Manager', 'Menejer', 'Менеджер'], ['Lost', 'Yoʻqotilgan', 'Потеряно'], ['Conversion', 'Konversiya', 'Конверсия'], ['Reply', 'Javob', 'Ответ'], ['Late', 'Kechikish', 'Опоздания']], rows: () => YASA_MGR.slice().sort((a, b) => a.conv - b.conv).map(u => [esc(unitName(u)), u.leads - u.deals, pctf(u.conv), hrs(u.resp), u.late]) },
      bullets: [['Recommendation: give new Instagram leads to Madina and Dilfuza until reply time is under 1 hour', 'Tavsiya: javob vaqti 1 soatdan kam boʻlmaguncha yangi Instagram soʻrovlarini Madina va Dilfuzaga bering', 'Рекомендация: пока время ответа не станет меньше часа, отдавайте новые заявки из Instagram Мадине и Дильфузе']],
      sources: ['CRM', 'HR bot'], conf: 94 },
    conv: { title: ['Why conversion fell from 15.6% to 14.9%', 'Nega konversiya 15,6% dan 14,9% ga tushdi', 'Почему конверсия упала с 15,6% до 14,9%'],
      text: ['Three reasons: <b>slow replies</b> — 118 leads waited over 2 hours; <b>more Instagram leads</b> (+22%), which convert less; and <b>two managers</b> who were often late.', 'Uchta sabab: <b>kech javob</b> — 118 ta soʻrov 2 soatdan koʻp kutgan; <b>Instagram soʻrovlari koʻpaygan</b> (+22%), ular kamroq sotib oladi; va tez-tez kechikadigan <b>ikki menejer</b>.', 'Три причины: <b>медленные ответы</b> — 118 заявок ждали больше 2 часов; <b>больше заявок из Instagram</b> (+22%), они покупают реже; и <b>два менеджера</b>, которые часто опаздывают.'],
      chart: { type: 'hbars', unit: 'pct', items: () => YASA_REPLY.map(([n, v]) => [T(n), v]) },
      bullets: [['The chart shows conversion by reply time', 'Grafikda javob vaqti boʻyicha konversiya', 'На графике — конверсия по времени ответа'], ['Turn on the Telegram alert “lead without reply for 2 hours”', '“Soʻrovga 2 soat javob berilmasa” Telegram ogohlantirishini yoqing', 'Включите Telegram-уведомление «заявка без ответа 2 часа»']],
      sources: ['CRM', 'HR bot'], conf: 91 },
    late: { title: ['Orders running late', 'Kechikayotgan buyurtmalar', 'Опаздывающие заказы'],
      text: ['<b>5 orders</b> are past the promised date, on average by <b>6 days</b>. 3 are waiting for the factory, 1 for the warehouse, 1 for an installer.', '<b>5 ta buyurtma</b> vaʼda qilingan sanadan oʻtib ketgan, oʻrtacha <b>6 kunga</b>. 3 tasi fabrikani, 1 tasi omborni, 1 tasi montajchini kutmoqda.', '<b>5 заказов</b> просрочены, в среднем на <b>6 дней</b>. 3 ждут фабрику, 1 — склад, 1 — монтажника.'],
      table: { cols: [['Order', 'Buyurtma', 'Заказ'], ['Product', 'Mahsulot', 'Товар'], ['Days late', 'Kechikish, kun', 'Опоздание, дн.'], ['Reason', 'Sabab', 'Причина']], rows: () => YASA_LATE.map(r => [r[0], T(r[1]), r[2], T(r[3])]) },
      bullets: [['Call these 5 customers today and give a new date — all 4 November complaints came from late orders', 'Bugun shu 5 mijozga qoʻngʻiroq qilib, yangi sanani ayting — noyabrdagi 4 ta shikoyatning hammasi kechikkan buyurtmalardan', 'Позвоните этим 5 клиентам сегодня и назовите новую дату — все 4 жалобы ноября из-за опозданий']],
      sources: ['ERP', 'CRM'], conf: 96 },
    chan: { title: ['Ad cost of one contract by channel', 'Kanallar boʻyicha bitta shartnomaning reklama xarajati', 'Рекламные затраты на один договор по каналам'],
      text: ['<b>Telegram</b> brings a contract for <b>0.5M UZS</b> of ads, <b>Instagram</b> for <b>1.2M</b>. Showroom visitors buy 3× more often than Instagram leads: 31% vs 9%.', '<b>Telegram</b> bitta shartnomani <b>0,5 mln soʻm</b> reklama bilan, <b>Instagram</b> esa <b>1,2 mln</b> bilan olib keladi. Showroomga kelganlar Instagram soʻrovlaridan 3 baravar koʻp sotib oladi: 31% va 9%.', '<b>Telegram</b> приносит договор за <b>0,5 млн сум</b> рекламы, <b>Instagram</b> — за <b>1,2 млн</b>. Посетители шоурума покупают в 3 раза чаще: 31% против 9%.'],
      table: { cols: [['Channel', 'Kanal', 'Канал'], ['Leads', 'Soʻrov', 'Заявки'], ['Conversion', 'Konversiya', 'Конверсия'], ['Per contract', '1 shartnomaga', 'На договор']], rows: () => YASA_CH.map(c => [chName(c), c[1], pctf(c[2] / c[1] * 100), c[3] ? money(c[3] / c[2]) : '—']) },
      bullets: [['Invite Instagram leads to the showroom with a free design consultation', 'Instagram soʻrovlarini bepul dizayn-konsultatsiya bilan showroomga taklif qiling', 'Приглашайте заявки из Instagram в шоурум на бесплатную консультацию дизайнера']],
      sources: ['CRM', 'Instagram', 'ERP'], conf: 90 },
    cat: { title: ['Gross margin by category', 'Kategoriyalar boʻyicha yalpi marja', 'Валовая маржа по категориям'],
      text: ['<b>Kitchens (41%)</b> and <b>wardrobes (38.4%)</b> earn the most, but together they are only 27% of sales. Upholstered furniture sells the most, at a 31.2% margin.', 'Eng koʻp foyda <b>oshxona (41%)</b> va <b>shkaflarda (38,4%)</b>, lekin ikkalasi birga savdoning atigi 27% i. Eng koʻp yumshoq mebel sotiladi, uning marjasi 31,2%.', 'Больше всего зарабатывают <b>кухни (41%)</b> и <b>шкафы (38,4%)</b>, но вместе это лишь 27% продаж. Больше всего продаётся мягкая мебель — с маржой 31,2%.'],
      chart: { type: 'hbars', unit: 'pct', items: () => YASA_CAT.slice().sort((a, b) => b[2] - a[2]).map(c => [T(c[0]), c[2]]) },
      bullets: [['Shift part of the Instagram budget to kitchens and wardrobes', 'Instagram byudjetining bir qismini oshxona va shkaflarga yoʻnaltiring', 'Перенаправьте часть бюджета Instagram на кухни и шкафы']],
      sources: ['ERP', 'Kassa (POS)'], conf: 93 }
  },
  connectors: [['ERP', ['Orders, warehouse & finance', 'Buyurtma, ombor va moliya', 'Заказы, склад и финансы'], 'ok'], ['CRM', ['Leads & customers', 'Soʻrovlar va mijozlar', 'Заявки и клиенты'], 'ok'], ['HR bot', ['Telegram: attendance & shifts', 'Telegram: davomat va smenalar', 'Telegram: посещаемость и смены'], 'ok'], ['Kassa (POS)', ['Payments & receipts', 'Toʻlovlar va cheklar', 'Платежи и чеки'], 'ok'], ['Instagram', ['Ads & leads (Meta)', 'Reklama va soʻrovlar (Meta)', 'Реклама и заявки (Meta)'], 'warn'], ['Uzum Nasiya', ['Installment payments', 'Muddatli toʻlov', 'Рассрочка'], 'off'], ['Google Sheets', ['Plans & budgets', 'Reja va byudjet', 'Планы и бюджеты'], 'ok']],
  connNote: ['Pilot: Yasa Home’s own ERP, CRM and HR bot connect read-only — through an API or a database copy. Nothing in them is changed.', 'Pilot: Yasa Home’ning ERP, CRM va HR boti faqat oʻqish rejimida ulanadi — API yoki bazadan nusxa orqali. Ulardagi hech narsa oʻzgarmaydi.', 'Пилот: ERP, CRM и HR-бот Yasa Home подключаются только на чтение — через API или копию базы. В них ничего не меняется.'],
  rules: [
    { n: ['Lead without a reply for', 'Soʻrovga javob berilmasa', 'Заявка без ответа дольше'], v: 2, u: ['h', 'soat', 'ч'], on: 1 },
    { n: ['Delivery past the promised date by', 'Yetkazish muddati oʻtsa', 'Доставка просрочена на'], v: 1, u: ['days', 'kun', 'дн.'], on: 1 },
    { n: ['Manager late for work by', 'Menejer ishga kechiksa', 'Менеджер опоздал на'], v: 15, u: ['min', 'daq', 'мин'], on: 1 },
    { n: ['Daily sales below plan by', 'Kunlik savdo rejadan past', 'Продажи дня ниже плана на'], v: 20, u: '%', on: 1 },
    { n: ['Complaint received in CRM', 'CRMga shikoyat tushsa', 'Жалоба в CRM'], v: 1, u: ['pcs', 'ta', 'шт.'], on: 1 },
    { n: ['Installment payment overdue', 'Muddatli toʻlov kechiksa', 'Просрочка по рассрочке'], v: 5, u: ['days', 'kun', 'дн.'], on: 0 }
  ],
  daily: { sales: 96e6, d: 8.4, checks: 4, best: 'y0', bestP: 108, worst: 'y6', worstP: 82,
    extra: [['🚚', ['Deliveries today: 6 · 1 running late', 'Bugun yetkazish: 6 ta · 1 tasi kechikmoqda', 'Доставок сегодня: 6 · 1 опаздывает']], ['👥', ['HR bot: 23 of 24 at work, 2 were late', 'HR bot: 24 kishidan 23 tasi ishda, 2 kishi kechikdi', 'HR-бот: на работе 23 из 24, 2 опоздали']]],
    alert: ['Sherzod: 3 leads without a reply for 2+ hours', 'Sherzod: 3 ta soʻrovga 2 soatdan beri javob yoʻq', 'Шерзод: 3 заявки без ответа больше 2 часов'],
    ai: ['Invite today’s Instagram leads to the showroom — they buy 3× more often there.', 'Bugungi Instagram soʻrovlarini showroomga taklif qiling — u yerda 3 baravar koʻp sotib olishadi.', 'Пригласите сегодняшние заявки из Instagram в шоурум — там покупают в 3 раза чаще.'] },
  recipients: [['Owner', 'Ega', 'Владелец'], ['Head of sales', 'Sotuv boʻlimi rahbari', 'Руководитель продаж'], ['Sales managers (7)', 'Sotuv menejerlari (7)', 'Менеджеры по продажам (7)']],
  users: [[['Owner (you)', 'Rahbar (siz)', 'Руководитель (вы)'], 'owner', 'yasahome', 'YH'], ['Madina Rahimova', 'rep', 'madina.r'], ['Jasur Toʻxtayev', 'rep', 'jasur.t'], ['Nilufar Saidova', 'rep', 'nilufar.s']],
  roi: { rev: 2340, margin: 34.5, grow: 5, save: 0.5, hours: 30, rate: 100, price: 5,
    why: [['Faster replies to leads: +1 pp conversion ≈ +6 contracts a month', 'Soʻrovlarga tez javob: konversiya +1 pp ≈ oyiga +6 ta shartnoma', 'Быстрые ответы на заявки: +1 п.п. конверсии ≈ +6 договоров в месяц'], ['Manager discipline: HR bot and CRM on one screen', 'Menejerlar intizomi: HR bot va CRM bitta ekranda', 'Дисциплина менеджеров: HR-бот и CRM на одном экране'], ['Fewer late deliveries → more repeat purchases and referrals', 'Kechikkan yetkazishlar kamayadi → qayta xarid va tavsiya koʻpayadi', 'Меньше опозданий доставки → больше повторных покупок и рекомендаций'], ['Owner and managers stop building reports by hand', 'Rahbar va menejerlar hisobotni qoʻlda tayyorlamaydi', 'Руководитель и менеджеры не собирают отчёты вручную']] }
};
IND.yasa = YASA;
if (!IND[S.industry] && !PILOT_IDS.includes(S.industry)) S.industry = 'yasa';

/* ROI defaults for the demo industries */
QSR.roi = { rev: 14600, margin: 68.2, grow: 2, save: 1, hours: 60, rate: 80, price: 12, why: [['Food cost control: −1 pp food cost', 'Food cost nazorati: food cost −1 pp', 'Контроль фудкоста: −1 п.п.'], ['Menu engineering: promote stars, fix weak items', 'Menyu tahlili: yulduzlarni targʻib qilish, kuchsizlarini tuzatish', 'Инженерия меню: продвигать звёзды, исправлять слабые позиции'], ['Delivery margin by aggregator', 'Agregatorlar boʻyicha yetkazish marjasi', 'Маржа доставки по агрегаторам']] };
FMCG.roi = { rev: 29400, margin: 16, grow: 2, save: 0.3, hours: 80, rate: 80, price: 15, why: [['Coverage and out-of-stock control', 'Qamrov va OOS nazorati', 'Контроль покрытия и OOS'], ['Receivables: fewer overdue debts', 'Debitorlik: muddati oʻtgan qarz kamayadi', 'Дебиторка: меньше просрочки'], ['Promo return measured for every promotion', 'Har bir aksiyaning qaytimi oʻlchanadi', 'Окупаемость каждой акции']] };
RETAIL.roi = { rev: 58200, margin: 28.5, grow: 1.5, save: 0.4, hours: 120, rate: 80, price: 20, why: [['Fewer stock-outs of top products', 'Top tovarlar kamroq tugaydi', 'Меньше дефицита топ-товаров'], ['Discounts that do not eat the margin', 'Marjani yemaydigan chegirmalar', 'Скидки, которые не съедают маржу'], ['Dead stock turned into cash', 'Yotib qolgan tovar pulga aylanadi', 'Неликвид превращается в деньги']] };

/* ---------- Yasa reports ---------- */
const ynum = (v, F) => nnum(v * F.f);
REPORTS.yasa = [
  { id: 'y-mgr', plan: 1, icon: 'users', src: ['CRM', 'HR bot', 'ERP'], t: ['Managers: plan and discipline', 'Menejerlar: reja va intizom', 'Менеджеры: план и дисциплина'], d: ['Plan, leads, conversion, reply time and lateness for each manager — CRM and HR bot together.', 'Har bir menejerning rejasi, soʻrovlari, konversiyasi, javob vaqti va kechikishlari — CRM va HR bot birgalikda.', 'План, заявки, конверсия, время ответа и опоздания каждого менеджера — CRM и HR-бот вместе.'],
    build: F => ({ ...planBuild(F), extra: { t: 'table', span: 2, title: ['CRM + HR bot: results and discipline', 'CRM + HR bot: natija va intizom', 'CRM + HR-бот: результат и дисциплина'], note: ['Lateness comes from the HR bot; leads and reply time from CRM.', 'Kechikish — HR botdan, soʻrov va javob vaqti — CRMdan.', 'Опоздания — из HR-бота, заявки и время ответа — из CRM.'],
      cols: [{ l: ['Manager', 'Menejer', 'Менеджер'] }, { l: ['Leads', 'Soʻrov', 'Заявки'], r: 1 }, { l: ['Contracts', 'Shartnoma', 'Договоры'], r: 1 }, { l: ['Conversion', 'Konversiya', 'Конверсия'], r: 1 }, { l: ['Reply time', 'Javob vaqti', 'Время ответа'], r: 1 }, { l: ['Late for work', 'Ishga kechikish', 'Опоздания'], r: 1 }],
      rows: YASA_MGR.slice().sort((a, b) => b.conv - a.conv).map(u => [esc(unitName(u)), Math.round(u.leads * F.per), Math.round(u.deals * F.per), `<span class="${u.conv < 13 ? 'warn-t' : ''}">${pctf(u.conv)}</span>`, `<span class="${u.resp > 2 ? 'neg-t' : ''}">${hrs(u.resp)}</span>`, `<span class="${u.late >= 5 ? 'neg-t' : ''}">${u.late}</span>`]) } }) },
  { id: 'y-funnel', icon: 'filter', src: ['CRM'], t: ['Sales funnel', 'Sotuv voronkasi', 'Воронка продаж'], d: ['From lead to delivery: where customers drop off and why.', 'Soʻrovdan yetkazishgacha: mijozlar qayerda va nima uchun yoʻqoladi.', 'От заявки до доставки: где и почему теряются клиенты.'],
    build: F => ({ kpis: [[['Leads', 'Soʻrovlar', 'Заявки'], ynum(570, F)], [['Consultations', 'Konsultatsiyalar', 'Консультации'], ynum(248, F)], [['Contracts', 'Shartnomalar', 'Договоры'], ynum(85, F)], [['Conversion', 'Konversiya', 'Конверсия'], pctf(14.9)]],
      blocks: [{ t: 'funnel', span: 2, title: ['Funnel — November', 'Voronka — noyabr', 'Воронка — ноябрь'], note: ['Share of the previous step on the right', 'Oʻngda — oldingi bosqichdan ulush', 'Справа — доля от предыдущего шага'], stages: [[['Leads', 'Soʻrovlar', 'Заявки'], 570], [['Replied', 'Javob berildi', 'Ответили'], 541], [['Showroom or consultation', 'Showroom yoki konsultatsiya', 'Шоурум или консультация'], 248], [['Measurement & design', 'Oʻlchov va dizayn', 'Замер и дизайн'], 131], [['Contract (advance paid)', 'Shartnoma (avans)', 'Договор (аванс)'], 85], [['Delivered', 'Yetkazildi', 'Доставлено'], 76]].map(s => [s[0], s[1] * F.f]) },
        { t: 'hbars', title: ['Why leads are lost', 'Soʻrovlar nima sababdan yoʻqoladi', 'Почему теряются заявки'], items: [[['Price', 'Narx', 'Цена'], 34], [['Slow reply', 'Kech javob', 'Поздний ответ'], 22], [['Will think about it', 'Oʻylab koʻradi', 'Подумает'], 18], [['Long lead time', 'Muddat uzoq', 'Долгий срок'], 12], [['Model not available', 'Model yoʻq', 'Нет модели'], 9], [['Other', 'Boshqa', 'Другое'], 5]].map(([n, v]) => [T(n), v]), unit: 'pct' },
        { t: 'hbars', title: ['Conversion by reply time', 'Javob vaqti boʻyicha konversiya', 'Конверсия по времени ответа'], items: YASA_REPLY.map(([n, v]) => [T(n), v]), unit: 'pct' }] }) },
  { id: 'y-chan', icon: 'target', src: ['CRM', 'Instagram', 'ERP'], t: ['Channels & advertising', 'Kanallar va reklama', 'Каналы и реклама'], d: ['Where leads come from, which ones buy, and what one contract costs in ads.', 'Soʻrovlar qayerdan keladi, qaysilari sotib oladi va bitta shartnoma reklamaga qanchaga tushadi.', 'Откуда заявки, какие покупают и сколько стоит один договор в рекламе.'],
    build: F => ({ kpis: [[['Ad spend', 'Reklama xarajati', 'Расходы на рекламу'], money(40e6 * F.per)], [['Ads per contract', '1 shartnomaga reklama', 'Реклама на договор'], money(40e6 / 85)], [['Best conversion', 'Eng yuqori konversiya', 'Лучшая конверсия'], '31%', ['Showroom visits', 'Showroomga kelganlar', 'Визиты в шоурум']], [['Instagram share of leads', 'Soʻrovlarda Instagram ulushi', 'Доля Instagram в заявках'], '52%']],
      blocks: [{ t: 'donut', title: ['Where leads come from', 'Soʻrovlar qayerdan keladi', 'Откуда приходят заявки'], items: YASA_CH.map((c, i) => [chName(c), c[1] * F.f, ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--cref)'][i]]), center: [T(['Leads', 'Soʻrovlar', 'Заявки']), ynum(570, F)], unit: 'num' },
        { t: 'table', title: ['Channel economics', 'Kanallar iqtisodiyoti', 'Экономика каналов'], cols: [{ l: ['Channel', 'Kanal', 'Канал'] }, { l: ['Leads', 'Soʻrov', 'Заявки'], r: 1 }, { l: ['Contracts', 'Shartnoma', 'Договоры'], r: 1 }, { l: ['Conversion', 'Konversiya', 'Конверсия'], r: 1 }, { l: ['Per contract', '1 shartnomaga', 'На договор'], r: 1 }], rows: YASA_CH.map(c => [chName(c), Math.round(c[1] * F.f), Math.round(c[2] * F.f), pctf(c[2] / c[1] * 100), c[3] ? money(c[3] / c[2]) : '—']) }] }) },
  { id: 'y-cat', icon: 'sofa', src: ['ERP', 'Kassa (POS)'], t: ['Categories & margin', 'Kategoriyalar va marja', 'Категории и маржа'], d: ['What sells, what earns, and the share of installment payments.', 'Nima sotiladi, nima foyda beradi va muddatli toʻlov ulushi.', 'Что продаётся, что зарабатывает и доля рассрочки.'],
    build: F => { const rev = 2.34e9 * F.f; return { kpis: [[['Gross margin', 'Yalpi marja', 'Валовая маржа'], pctf(34.5)], [['Best margin', 'Eng yuqori marja', 'Лучшая маржа'], '41%', ['Kitchens', 'Oshxona', 'Кухни']], [['Average order', 'Oʻrtacha buyurtma', 'Средний заказ'], money(27.5e6)], [['Paid in installments', 'Muddatli toʻlov ulushi', 'Доля рассрочки'], '38%']],
      blocks: [{ t: 'donut', title: ['Sales by category', 'Kategoriyalar boʻyicha savdo', 'Продажи по категориям'], items: YASA_CAT.map((c, i) => [T(c[0]), rev * c[1] / 100, ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--cref)', 'var(--n500)'][i]]), center: [T(['Sales', 'Savdo', 'Продажи']), money(rev, { short: 1 })] },
        { t: 'hbars', title: ['Gross margin by category', 'Kategoriyalar boʻyicha yalpi marja', 'Валовая маржа по категориям'], items: YASA_CAT.slice().sort((a, b) => b[2] - a[2]).map(c => [T(c[0]), c[2]]), unit: 'pct' }] }; } },
  { id: 'y-deliv', icon: 'truck', src: ['ERP', 'CRM'], t: ['Orders & delivery', 'Buyurtmalar va yetkazish', 'Заказы и доставка'], d: ['Where every order is now, and which ones are past the promised date.', 'Har bir buyurtma hozir qaysi bosqichda va qaysilari vaʼda qilingan sanadan oʻtgan.', 'На каком этапе каждый заказ и какие просрочены.'],
    build: F => ({ kpis: [[['Open orders', 'Faol buyurtmalar', 'Открытые заказы'], ynum(42, F)], [['Delivered on time', 'Oʻz vaqtida yetkazildi', 'Доставлено вовремя'], '88%'], [['Average lead time', 'Oʻrtacha muddat', 'Средний срок'], T(['16 days', '16 kun', '16 дней']), ['promised: 14 days', 'vaʼda: 14 kun', 'обещано: 14 дней']], [['Running late', 'Kechikmoqda', 'Опаздывают'], ynum(5, F)]],
      blocks: [{ t: 'hbars', title: ['Open orders by stage', 'Faol buyurtmalar bosqichlar boʻyicha', 'Открытые заказы по этапам'], items: [[['Advance paid', 'Avans olindi', 'Аванс'], 12], [['At the factory', 'Fabrikada', 'На фабрике'], 14], [['In the warehouse', 'Omborda', 'На складе'], 7], [['Ready to ship', 'Yetkazishga tayyor', 'Готов к отгрузке'], 4], [['Installing', 'Oʻrnatilmoqda', 'Монтаж'], 5]].map(([n, v]) => [T(n), Math.round(v * F.f)]), unit: 'num' },
        { t: 'table', title: ['Running late', 'Kechikayotgan buyurtmalar', 'Опаздывающие заказы'], cols: [{ l: ['Order', 'Buyurtma', 'Заказ'] }, { l: ['Product', 'Mahsulot', 'Товар'] }, { l: ['Days late', 'Kechikish, kun', 'Опоздание, дн.'], r: 1 }, { l: ['Reason', 'Sabab', 'Причина'] }], rows: YASA_LATE.map(r => [r[0], T(r[1]), `<span class="${r[2] >= 6 ? 'neg-t' : 'warn-t'}">${r[2]}</span>`, T(r[3])]) }] }) },
  { id: 'y-staff', icon: 'clock', src: ['HR bot', 'CRM'], t: ['Staff & discipline (HR bot)', 'Xodimlar va intizom (HR bot)', 'Персонал и дисциплина (HR-бот)'], d: ['Attendance and lateness by role — and how discipline affects sales.', 'Lavozimlar boʻyicha davomat va kechikish — intizom savdoga qanday taʼsir qiladi.', 'Посещаемость и опоздания по ролям — и как дисциплина влияет на продажи.'],
    build: F => ({ kpis: [[['Staff', 'Xodimlar', 'Сотрудники'], '24'], [['Attendance', 'Davomat', 'Посещаемость'], pctf(94.6)], [['Late arrivals (November)', 'Kechikishlar (noyabr)', 'Опоздания (ноябрь)'], '31'], [['Average delay', 'Oʻrtacha kechikish', 'Среднее опоздание'], '18 ' + T(['min', 'daq', 'мин'])]],
      blocks: [{ t: 'table', title: ['By role', 'Lavozimlar boʻyicha', 'По ролям'], cols: [{ l: ['Role', 'Lavozim', 'Роль'] }, { l: ['Staff', 'Xodim', 'Сотр.'], r: 1 }, { l: ['Attendance', 'Davomat', 'Посещаемость'], r: 1 }, { l: ['Late', 'Kechikish', 'Опоздания'], r: 1 }],
        rows: [[['Sales managers', 'Sotuv menejerlari', 'Менеджеры по продажам'], 7, 93.1, 17], [['Designers', 'Dizaynerlar', 'Дизайнеры'], 2, 97.5, 1], [['Warehouse', 'Omborchilar', 'Кладовщики'], 3, 96.2, 3], [['Drivers', 'Haydovchilar', 'Водители'], 4, 95.0, 4], [['Installers', 'Montajchilar', 'Монтажники'], 5, 92.4, 5], [['Cashier & admin', 'Kassir va administrator', 'Кассир и администратор'], 3, 98.1, 1]].map(r => [T(r[0]), r[1], `<span class="${r[2] < 94 ? 'warn-t' : ''}">${pctf(r[2])}</span>`, r[3]]) },
        { t: 'hbars', title: ['Manager conversion: on time vs late days', 'Menejer konversiyasi: oʻz vaqtida va kechikkan kunlar', 'Конверсия менеджера: вовремя и с опозданием'], note: ['HR bot + CRM', 'HR bot + CRM', 'HR-бот + CRM'], items: [[T(['Days on time', 'Oʻz vaqtida kelgan kunlar', 'Дни без опозданий']), 16.2], [T(['Days late', 'Kechikkan kunlar', 'Дни с опозданием']), 9.4]], unit: 'pct' }] }) },
  { id: 'y-cust', icon: 'heart', src: ['CRM', 'Kassa (POS)'], t: ['Customers (CRM)', 'Mijozlar (CRM)', 'Клиенты (CRM)'], d: ['New and repeat buyers, open leads and who to call this week.', 'Yangi va qayta xaridorlar, ochiq soʻrovlar va bu hafta kimga qoʻngʻiroq qilish kerak.', 'Новые и повторные покупатели, открытые заявки и кому позвонить на этой неделе.'],
    build: F => { const seg = [[['New this month', 'Shu oy yangi', 'Новые за месяц'], 71], [['Repeat buyers', 'Qayta xarid qilganlar', 'Повторные покупатели'], 294], [['Thinking it over', 'Oʻylab koʻrayotganlar', 'Думают'], 96], [['Bought 6+ months ago', '6+ oy oldin xarid qilgan', 'Покупали 6+ мес. назад'], 1375], [['Complained', 'Shikoyat qilgan', 'Жаловались'], 4]];
      return { kpis: [[['Customer base', 'Mijozlar bazasi', 'База клиентов'], nnum(1840)], [['New customers (November)', 'Yangi mijozlar (noyabr)', 'Новые клиенты (ноябрь)'], '71'], [['Repeat purchase rate', 'Qayta xarid ulushi', 'Доля повторных покупок'], '16%'], [['Came by referral', 'Tavsiya orqali kelgan', 'Пришли по рекомендации'], '13%']],
        blocks: [{ t: 'donut', title: ['Customers by group', 'Guruhlar boʻyicha mijozlar', 'Клиенты по группам'], items: seg.map((s, i) => [T(s[0]), s[1], ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--cref)', 'var(--c4)'][i]]), center: [T(['Customers', 'Mijozlar', 'Клиенты']), nnum(1840)], unit: 'num' },
          { t: 'table', title: ['Who to call this week', 'Bu hafta kimga qoʻngʻiroq qilish kerak', 'Кому позвонить на этой неделе'], cols: [{ l: ['Group', 'Guruh', 'Группа'] }, { l: ['People', 'Soni', 'Кол-во'], r: 1 }, { l: ['What to offer', 'Nima taklif qilish', 'Что предложить'] }],
            rows: [[['Thinking it over (30 days)', 'Oʻylab koʻrayotganlar (30 kun)', 'Думают (30 дней)'], 96, ['New collection, free designer', 'Yangi kolleksiya, bepul dizayner', 'Новая коллекция, дизайнер']], [['Complained', 'Shikoyat qilgan', 'Жаловались'], 4, ['Owner calls within 24 h', 'Rahbar 24 soatda qoʻngʻiroq qiladi', 'Звонок руководителя за 24 ч']], [['Bought 6+ months ago', '6+ oy oldin xarid qilgan', 'Покупали 6+ мес. назад'], 1375, ['Decor, mattresses and textiles', 'Dekor, matras va tekstil', 'Декор, матрасы и текстиль']], [['Gave a referral', 'Tavsiya bergan', 'Дали рекомендацию'], 48, ['Referral bonus', 'Tavsiya bonusi', 'Бонус за рекомендацию']]].map(r => [T(r[0]), nnum(r[1]), T(r[2])]) }] }; } }
];

/* ---------- connectors for the wizard ---------- */
SYS_ALL.splice(SYS_ALL.findIndex(s => s[0] === '1C'), 0, ['ERP', 'yasa'], ['CRM', 'yasa'], ['HR bot', 'yasa'], ['Kassa (POS)', 'yasa'], ['Instagram', 'yasa'], ['Uzum Nasiya', 'yasa']);
Object.assign(SYS_COLOR, { ERP: '#2E2C28', CRM: '#6B7351', 'HR bot': '#229ED9', 'Kassa (POS)': '#B08D57', Instagram: '#D62976', 'Uzum Nasiya': '#7C3AED' });

export { YASA_MGR, YASA_CAT, YASA_CH, YASA_LATE, YASA_REPLY, hrs, chName, YASA, ynum };
