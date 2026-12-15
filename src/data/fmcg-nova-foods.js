import { T, money, pn, unitName } from './industry-packs.js';

/* ==========================================================================
   FMCG — Nova Foods Distribution (fictional distributor, 12 sales reps)
   ========================================================================== */
const RU_NAMES = ['Бекзод Тошматов', 'Сардор Алиев', 'Дильшод Рахимов', 'Азиз Норматов', 'Шохрух Кодиров', 'Улугбек Саидов', 'Фаррух Эргашев', 'Отабек Юсупов', 'Рустам Каримов', 'Илхом Хасанов', 'Нодир Файзиев', 'Акмал Жураев'];
const FMCG_UNITS = [
  ['Bekzod Toshmatov', 'Tashkent city', 2.94e9, 2.7e9, 64, 71], ['Sardor Aliyev', 'Tashkent city', 2.81e9, 2.7e9, 62, 68], ['Dilshod Rahimov', 'Tashkent city', 2.66e9, 2.6e9, 58, 66],
  ['Aziz Normatov', 'Tashkent region', 2.52e9, 2.5e9, 55, 61], ['Shoxrux Qodirov', 'Tashkent region', 2.31e9, 2.45e9, 49, 57], ['Ulugʻbek Saidov', 'Samarkand', 2.58e9, 2.4e9, 57, 63],
  ['Farrux Ergashev', 'Samarkand', 2.12e9, 2.3e9, 44, 52], ['Otabek Yusupov', 'Fergana valley', 2.44e9, 2.35e9, 53, 60], ['Rustam Karimov', 'Fergana valley', 1.86e9, 2.35e9, 41, 48],
  ['Ilhom Xasanov', 'Fergana valley', 1.98e9, 2.3e9, 43, 50], ['Nodir Fayziyev', 'Samarkand', 2.37e9, 2.3e9, 51, 58], ['Akmal Jurayev', 'Tashkent region', 2.81e9, 2.6e9, 60, 65]
].map(([nm, region, fact, plan, strike, visits], i) => ({ id: 'f' + i, name: [nm, nm, RU_NAMES[i]], region, fact, plan, strike, visits }));
const FMCG = {
  id: 'fmcg', icon: 'truck', company: 'Nova Foods Distribution', logo: 'NF',
  name: ['FMCG & distribution', 'FMCG va distribyutsiya', 'FMCG и дистрибуция'], short: ['FMCG', 'FMCG', 'FMCG'],
  about: ['12 sales reps · 4 territories · 4,820 active outlets · 140 SKUs', '12 ta savdo agenti · 4 hudud · 4 820 ta faol savdo nuqtasi · 140 SKU', '12 торговых агентов · 4 территории · 4 820 активных точек · 140 SKU'],
  pitch: ['Sell-in and sell-out, coverage, sales reps and receivables in one place.', 'Sell-in va sell-out, qamrov, savdo agentlari va debitorlik qarzi — bitta joyda.', 'Sell-in и sell-out, покрытие, торговые агенты и дебиторка — в одном месте.'],
  unitWord: ['sales rep', 'savdo agenti', 'торговый агент'], unitsWord: ['Sales reps', 'Savdo agentlari', 'Торговые агенты'],
  units: FMCG_UNITS,
  kpis: [
    { k: 'sellin', l: ['Sales (sell-in)', 'Sotuv (sell-in)', 'Продажи (sell-in)'], type: 'money', val: 29.4e9, prev: 27.8e9, amp: 0.18, yoy: 0.14, scale: 1 },
    { k: 'outlets', l: ['Active outlets', 'Faol savdo nuqtalari', 'Активные точки'], type: 'num', val: 4820, prev: 4710, amp: 0.1, yoy: 0.09, scale: 1 },
    { k: 'plan', l: ['Reps plan achievement', 'Agentlar reja bajarilishi', 'Выполнение плана агентами'], type: 'pct', val: 98.1, prev: 96.4, amp: 0.04, yoy: 0.02 },
    { k: 'ar', l: ['Receivables', 'Debitorlik qarzi', 'Дебиторская задолженность'], type: 'money', val: 6.8e9, prev: 6.1e9, amp: 0.12, yoy: 0.1, inv: 1, scale: 1 }
  ],
  plan: { total: 31.2e9, mtd: 9.4e9, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Owner', 'Ega', 'Владелец'], scope: ['All territories and reps', 'Barcha hududlar va agentlar', 'Все территории и агенты'], f: 1 },
    { id: 'manager', l: ['Territory manager', 'Hudud menejeri', 'Менеджер территории'], scope: ['Fergana valley only', 'Faqat Fargʻona vodiysi', 'Только Ферганская долина'], f: 0.21, unit: 'f7' },
    { id: 'rep', l: ['Sales rep', 'Savdo agenti', 'Торговый агент'], scope: ['Bekzod Toshmatov — own results only', 'Bekzod Toshmatov — faqat oʻz natijasi', 'Бекзод Тошматов — только свои результаты'], f: 0.1, unit: 'f0' }
  ],
  insights: [
    { sev: 'high', icon: 'wallet', title: ['14 customers are 60+ days overdue', '14 ta mijoz qarzi 60 kundan oshdi', '14 клиентов просрочили 60+ дней'], text: ['Total 1.9B UZS. 3 of them are above their credit limit and still receive shipments.', 'Jami 1,9 mlrd soʻm. Ulardan 3 tasi limitdan oshgan, lekin hali ham yuk olmoqda.', 'Всего 1,9 млрд сум. Трое превысили лимит, но продолжают получать отгрузки.'], impact: ['1.9B UZS at risk', '1,9 mlrd soʻm xavf ostida', '1,9 млрд сум под риском'] },
    { sev: 'med', icon: 'mapPin', title: ['Coverage in the Fergana valley fell 7 pp', 'Fargʻona vodiysida qamrov 7 pp tushdi', 'Покрытие в Ферганской долине упало на 7 п.п.'], text: ['From 68% to 61%. Two reps left and 310 outlets were not visited in November.', '68% dan 61% ga. 2 ta agent ishdan ketgan, noyabrda 310 ta nuqtaga tashrif boʻlmagan.', 'С 68% до 61%. Два агента уволились, 310 точек в ноябре не посещались.'], impact: ['−410M UZS sales', '−410 mln soʻm savdo', '−410 млн сум продаж'] },
    { sev: 'opp', icon: 'box', title: ['Juice 1L is out of stock in 9% of outlets', '"Sharbat 1L" 9% doʻkonda tugagan', '«Сок 1 л» отсутствует в 9% точек'], text: ['Sell-out demand is high, but the warehouse has only 4 days of stock. Increase the purchase order now.', 'Sell-out talabi yuqori, omborda esa 4 kunlik zaxira qolgan. Buyurtmani hozir oshiring.', 'Спрос sell-out высокий, на складе запас на 4 дня. Увеличьте заказ сейчас.'], impact: ['+410M UZS potential', '+410 mln soʻm imkoniyat', '+410 млн сум потенциал'] },
    { sev: 'low', icon: 'users', title: ['6 reps have a strike rate below 50%', '6 ta agentning strike rate 50% dan past', 'У 6 агентов strike rate ниже 50%'], text: ['Half of their visits end without an order. Review routes and outlet lists.', 'Tashriflarining yarmi buyurtmasiz tugaydi. Marshrut va nuqtalar roʻyxatini qayta koʻring.', 'Половина визитов без заказа. Пересмотрите маршруты и списки точек.'], impact: ['+6% orders', '+6% buyurtma', '+6% заказов'] },
    { sev: 'opp', icon: 'sparkles', title: ['"2+1" promo returned 3.4× its cost', '"2+1" aksiyasi xarajatini 3,4 barobar qoplagan', 'Акция «2+1» окупилась в 3,4 раза'], text: ['Best promo of the quarter. Repeat it in the Fergana valley where coverage dropped.', 'Chorakdagi eng yaxshi aksiya. Qamrov tushgan Fargʻona vodiysida takrorlang.', 'Лучшая акция квартала. Повторите в Ферганской долине, где упало покрытие.'], impact: ['ROI 3.4×', 'ROI 3,4×', 'ROI 3,4×'] }
  ],
  questions: [
    { q: ['Where did coverage drop?', 'Qaysi hududda qamrov tushdi?', 'Где упало покрытие?'], kw: ['coverage', 'qamrov', 'покрыт', 'hudud', 'region', 'террит'], a: 'cov' },
    { q: ['Which customers are 30+ days overdue?', 'Qarzi 30 kundan oshgan mijozlar kimlar?', 'Кто должен больше 30 дней?'], kw: ['debt', 'qarz', 'долг', 'дебитор', 'overdue', 'receivab'], a: 'ar' },
    { q: ['Which sales rep is behind plan?', 'Qaysi agent rejadan orqada?', 'Какой агент отстаёт от плана?'], kw: ['agent', 'агент', 'rep', 'reja', 'plan', 'план'], a: 'reps' },
    { q: ['Which products may run out?', 'Qaysi mahsulotlar tugash xavfida?', 'Какие товары могут закончиться?'], kw: ['stock', 'zaxira', 'запас', 'tuga', 'законч', 'oos'], a: 'oos' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', "o'tgan oy", 'прошл'], a: 'compare' }
  ],
  answers: {
    cov: { title: ['Numeric coverage by territory, Nov vs Oct', 'Hududlar boʻyicha qamrov, noyabr va oktabr', 'Покрытие по территориям, ноябрь к октябрю'],
      text: ['Coverage fell in the <b>Fergana valley: 68% → 61%</b>. Two sales reps left and 310 outlets were not visited. Other territories are stable or growing.', 'Qamrov <b>Fargʻona vodiysida 68% → 61%</b> ga tushdi. 2 ta agent ishdan ketgan va 310 ta nuqtaga tashrif boʻlmagan. Boshqa hududlar barqaror yoki oʻsmoqda.', 'Покрытие упало в <b>Ферганской долине: 68% → 61%</b>. Ушли два агента, 310 точек не посещались. Остальные территории стабильны или растут.'],
      bullets: [['Recommendation: split the 310 outlets between 2 remaining reps for 4 weeks', 'Tavsiya: 310 ta nuqtani 4 hafta davomida qolgan 2 agentga taqsimlang', 'Рекомендация: распределить 310 точек между двумя агентами на 4 недели']],
      chart: { type: 'hbars', unit: 'pct', items: () => [['Tashkent city', 82], ['Tashkent region', 71], ['Samarkand', 69], ['Fergana valley', 61]].map(([n, v]) => [pn(n), v]) }, sources: ['Smartup', 'Sales Doctor'], conf: 92 },
    ar: { title: ['Customers more than 30 days overdue', 'Qarzi 30 kundan oshgan mijozlar', 'Клиенты с просрочкой более 30 дней'],
      text: ['<b>38 customers</b> owe <b>3.2B UZS</b> for more than 30 days. The 5 largest are below; 3 of them are over their credit limit.', '<b>38 ta mijoz</b> 30 kundan ortiq <b>3,2 mlrd soʻm</b> qarz. Eng yirik 5 tasi quyida; ulardan 3 tasi limitdan oshgan.', '<b>38 клиентов</b> должны <b>3,2 млрд сум</b> дольше 30 дней. Пять крупнейших — ниже; трое превысили лимит.'],
      table: { cols: [['Customer', 'Mijoz', 'Клиент'], ['Debt', 'Qarz', 'Долг'], ['Days', 'Kun', 'Дней'], ['Limit', 'Limit', 'Лимит']], rows: () => FMCG_DEBTORS.slice(0, 5).map(d => [T(d.n), money(d.debt), d.days, d.debt > d.limit ? '⚠ ' + money(d.limit) : money(d.limit)]) },
      bullets: [['Recommendation: stop shipments over the limit until payment', 'Tavsiya: limitdan oshganlarga toʻlovgacha yuk joʻnatmaslik', 'Рекомендация: остановить отгрузки сверх лимита до оплаты']], sources: ['1C', 'Smartup'], conf: 96 },
    reps: { title: ['Sales reps furthest behind November plan', 'Noyabr rejasidan eng orqada qolgan agentlar', 'Агенты, сильнее всего отстающие от плана ноября'],
      text: ['<b>Rustam Karimov (79%)</b> and <b>Ilhom Xasanov (86%)</b> are furthest behind — both in the Fergana valley, where coverage fell.', '<b>Rustam Karimov (79%)</b> va <b>Ilhom Xasanov (86%)</b> eng orqada — ikkalasi ham qamrov tushgan Fargʻona vodiysida.', 'Сильнее всего отстают <b>Рустам Каримов (79%)</b> и <b>Илхом Хасанов (86%)</b> — оба в Ферганской долине, где упало покрытие.'],
      chart: { type: 'hbars', unit: 'pct', items: () => FMCG_UNITS.map(u => [unitName(u), u.fact / u.plan * 100]).sort((a, b) => a[1] - b[1]).slice(0, 6) }, sources: ['Sales Doctor'], conf: 95 },
    oos: { title: ['Products at risk of running out', 'Tugash xavfidagi mahsulotlar', 'Товары под риском дефицита'],
      text: ['<b>4 SKUs</b> have less than 7 days of stock at the warehouse. Juice 1L is already missing in 9% of outlets.', '<b>4 ta SKU</b> zaxirasi omborda 7 kundan kamga yetadi. "Sharbat 1L" allaqachon 9% doʻkonda yoʻq.', 'У <b>4 SKU</b> запас на складе меньше 7 дней. «Сок 1 л» уже отсутствует в 9% точек.'],
      table: { cols: [['Product', 'Mahsulot', 'Товар'], ['Days of stock', 'Zaxira, kun', 'Запас, дней'], ['OOS in outlets', 'Doʻkonda yoʻq', 'Нет в точках']], rows: () => [[['Juice 1L (apple)', 'Sharbat 1L (olma)', 'Сок 1 л (яблоко)'], 4, '9%'], [['Sparkling water 1.5L', 'Gazli suv 1,5L', 'Газ. вода 1,5 л'], 5, '6%'], [['Wafers 150 g', 'Vafli 150 g', 'Вафли 150 г'], 6, '4%'], [['Black tea 100 g', 'Qora choy 100 g', 'Чёрный чай 100 г'], 6, '3%']].map(r => [T(r[0]), r[1], r[2]]) },
      sources: ['1C', 'Smartup'], conf: 90 }
  },
  connectors: [['1C', ['ERP & accounting', 'ERP va buxgalteriya', 'ERP и бухгалтерия'], 'ok'], ['Smartup', ['Distribution & sales reps', 'Distribyutsiya va agentlar', 'Дистрибуция и агенты'], 'ok'], ['Sales Doctor', ['Distribution automation', 'Distribyutsiyani avtomatlashtirish', 'Автоматизация дистрибуции'], 'ok'], ['Asl belgisi', ['Product marking', 'Mahsulot markirovkasi', 'Маркировка товаров'], 'warn'], ['MoySklad', ['Warehouse', 'Ombor', 'Склад'], 'off'], ['Uzum Market', ['Marketplace', 'Marketpleys', 'Маркетплейс'], 'off'], ['Google Sheets', ['Plans & budgets', 'Reja va byudjet', 'Планы и бюджеты'], 'ok']],
  rules: [
    { n: ['Customer debt above limit', 'Mijoz qarzi limitdan oshsa', 'Долг клиента выше лимита'], v: 100, u: '%', on: 1 },
    { n: ['Debt overdue more than', 'Qarz muddati oʻtsa', 'Просрочка долга более'], v: 60, u: ['days', 'kun', 'дней'], on: 1 },
    { n: ['Warehouse stock lasts less than', 'Ombor zaxirasi yetmasa', 'Запаса на складе меньше'], v: 5, u: ['days', 'kun', 'дней'], on: 1 },
    { n: ['Rep visits below plan by', 'Agent tashriflari rejadan kam', 'Визиты агента ниже плана на'], v: 30, u: '%', on: 0 },
    { n: ['Out-of-stock in outlets above', 'Doʻkonlarda OOS oshsa', 'OOS в точках выше'], v: 8, u: '%', on: 1 }
  ],
  daily: { sales: 1.06e9, d: 4.8, checks: 412, best: 'f0', bestP: 109, worst: 'f8', worstP: 79, alert: ['3 customers above credit limit — shipments paused', '3 ta mijoz limitdan oshdi — yuk toʻxtatildi', '3 клиента превысили лимит — отгрузки остановлены'], ai: ['Increase the Juice 1L purchase order by 30%.', '"Sharbat 1L" buyurtmasini 30% ga oshiring.', 'Увеличьте заказ «Сок 1 л» на 30%.'] },
  recipients: [['Owner', 'Ega', 'Владелец'], ['Commercial director', 'Tijorat direktori', 'Коммерческий директор'], ['Territory managers (4)', 'Hudud menejerlari (4)', 'Менеджеры территорий (4)']]
};
const FMCG_DEBTORS = [
  { n: ['Baraka Market (Fergana)', 'Baraka Market (Fargʻona)', 'Барака Маркет (Фергана)'], debt: 412e6, days: 94, limit: 300e6 },
  { n: ['Diyor Savdo (Kokand)', 'Diyor Savdo (Qoʻqon)', 'Диёр Савдо (Коканд)'], debt: 286e6, days: 71, limit: 250e6 },
  { n: ['Oila Doʻkoni (Samarkand)', 'Oila Doʻkoni (Samarqand)', 'Оила Дукони (Самарканд)'], debt: 241e6, days: 63, limit: 300e6 },
  { n: ['Zamon Mini Market (Chirchiq)', 'Zamon Mini Market (Chirchiq)', 'Замон Мини Маркет (Чирчик)'], debt: 198e6, days: 52, limit: 180e6 },
  { n: ['Hilol Savdo (Margilan)', 'Hilol Savdo (Margʻilon)', 'Хилол Савдо (Маргилан)'], debt: 164e6, days: 41, limit: 200e6 },
  { n: ['Nur Market (Tashkent)', 'Nur Market (Toshkent)', 'Нур Маркет (Ташкент)'], debt: 133e6, days: 36, limit: 200e6 }
];

export { RU_NAMES, FMCG_UNITS, FMCG, FMCG_DEBTORS };
