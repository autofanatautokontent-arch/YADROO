import { S } from '../core/state.js';
import { PILOT_IDS, RATE, T, pn, unitName } from './industry-packs.js';
import { QSR } from './qsr-nova-kitchen.js';
import { FMCG } from './fmcg-nova-foods.js';

/* ==========================================================================
   Retail — Nova Retail Group (fictional chain, 24 stores)
   ========================================================================== */
const RT_UNITS = [
  ['Tashkent', 'Yunusabad', 318400, 1.04], ['Tashkent', 'Chilanzar', 296200, 1.01], ['Tashkent', 'Mirzo Ulugbek', 284700, 1.06], ['Tashkent', 'Sergeli', 231500, 0.96], ['Tashkent', 'Yakkasaray', 248900, 1.02], ['Tashkent', 'Shaykhantahur', 236800, 0.99], ['Tashkent', 'Almazar', 215100, 0.97],
  ['Samarkand', 'Central', 312600, 1.08], ['Samarkand', 'Siab', 208400, 0.98], ['Samarkand', 'Kattakurgan', 153800, 0.93], ['Bukhara', 'Central', 248700, 1.07], ['Bukhara', 'Kogon', 151200, 1.0], ['Bukhara', 'Gijduvan', 130300, 0.97],
  ['Fergana', 'Central', 276400, 1.03], ['Fergana', 'Kokand', 205600, 0.95], ['Namangan', 'Central', 224900, 1.0], ['Namangan', 'Chust', 160700, 0.94], ['Andijan', 'Central', 198200, 0.96], ['Andijan', 'Asaka', 139200, 0.92],
  ['Khorezm', 'Urgench', 142600, 1.01], ['Khorezm', 'Khiva', 98400, 0.9], ['Navoi', 'Central', 192800, 0.86], ['Kashkadarya', 'Karshi', 86300, 0.91], ['Kashkadarya', 'Shakhrisabz', 58300, 0.84]
].map(([region, sub, usd, ratio], i) => { const fact = usd * RATE; return { id: 'r' + i, region, sub, fact, plan: fact / ratio, area: Math.round(380 + usd / 520), disc: [8.2, 9.1, 7.6, 11.4, 8.8, 9.4, 10.2, 8.1, 10.8, 12.6, 7.9, 9.6, 11.1, 8.4, 12.1, 9.2, 13.4, 10.6, 13.9, 9.8, 18.4, 17.6, 14.2, 19.1][i] }; });
const RETAIL = {
  id: 'retail', icon: 'store', company: 'Nova Retail Group', logo: 'NR',
  name: ['Retail chains', 'Chakana savdo tarmoqlari', 'Розничные сети'], short: ['Retail', 'Retail', 'Ритейл'],
  about: ['24 stores · 680 staff · 9 regions of Uzbekistan', '24 ta doʻkon · 680 xodim · Oʻzbekistonning 9 ta hududi', '24 магазина · 680 сотрудников · 9 регионов Узбекистана'],
  pitch: ['Stores, assortment, stock, discounts and customers in one place.', 'Doʻkonlar, assortiment, zaxira, chegirmalar va mijozlar — bitta joyda.', 'Магазины, ассортимент, запасы, скидки и покупатели — в одном месте.'],
  unitWord: ['store', 'doʻkon', 'магазин'], unitsWord: ['Stores', 'Doʻkonlar', 'Магазины'],
  units: RT_UNITS,
  kpis: [
    { k: 'rev', l: ['Revenue', 'Daromad', 'Выручка'], type: 'money', val: 58.2e9, prev: 51.8e9, amp: 0.2, yoy: 0.18, scale: 1 },
    { k: 'gp', l: ['Gross profit', 'Yalpi foyda', 'Валовая прибыль'], type: 'money', val: 16.6e9, prev: 14.4e9, amp: 0.2, yoy: 0.17, scale: 1 },
    { k: 'check', l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], type: 'money', val: 453000, prev: 443000, amp: 0.05, yoy: 0.04 },
    { k: 'checks', l: ['Checks', 'Cheklar', 'Чеки'], type: 'num', val: 128450, prev: 116920, amp: 0.15, yoy: 0.12, scale: 1 }
  ],
  plan: { total: 64.5e9, mtd: 19.6e9, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Owner', 'Ega', 'Владелец'], scope: ['All 24 stores', 'Barcha 24 ta doʻkon', 'Все 24 магазина'], f: 1 },
    { id: 'manager', l: ['Store manager', 'Doʻkon menejeri', 'Директор магазина'], scope: ['Chilanzar store only', 'Faqat Chilonzor doʻkoni', 'Только магазин Чиланзар'], f: 0.061, unit: 'r1' }
  ],
  insights: [
    { sev: 'opp', icon: 'trendUp', title: ['Tashkent revenue beat forecast by 13.2%', 'Toshkent daromadi prognozdan 13,2% oshdi', 'Выручка Ташкента выше прогноза на 13,2%'], text: ['Driven by the online channel and air fryer demand.', 'Asosiy sabab — onlayn kanal va air fryer talabi.', 'За счёт онлайн-канала и спроса на аэрогрили.'], impact: ['+2.6B UZS vs forecast', 'Prognozga nisbatan +2,6 mlrd soʻm', '+2,6 млрд сум к прогнозу'] },
    { sev: 'high', icon: 'box', title: ['14 SKUs will run out within 7 days', '14 ta SKU 7 kun ichida tugaydi', '14 SKU закончатся в течение 7 дней'], text: ['Mostly in Tashkent and Samarkand stores, at the current sales rate.', 'Asosan Toshkent va Samarqand doʻkonlarida, joriy sotuv surʼatida.', 'В основном в магазинах Ташкента и Самарканда при текущем темпе продаж.'], impact: ['3.8B UZS revenue at risk', '3,8 mlrd soʻm daromad xavf ostida', '3,8 млрд сум выручки под риском'] },
    { sev: 'med', icon: 'percent', title: ['Discounts eat the margin in 4 stores', '4 ta doʻkonda chegirma marjani yemoqda', 'В 4 магазинах скидки съедают маржу'], text: ['Khiva, Navoi, Shakhrisabz and Asaka discount 14–19% vs 9% on average.', 'Xiva, Navoiy, Shahrisabz va Asakada chegirma 14–19%, oʻrtacha 9%.', 'Хива, Навои, Шахрисабз и Асака дают скидки 14–19% при среднем 9%.'], impact: ['−1.8 pp margin', '−1,8 pp marja', '−1,8 п.п. маржи'] },
    { sev: 'low', icon: 'users', title: ['Loyal customers visit less in Samarkand', 'Samarqandda sodiq mijozlar kamroq kelmoqda', 'Постоянные клиенты реже ходят в Самарканде'], text: ['3,240 loyalty members cut visits by 38% in 60 days.', '3 240 ta sodiqlik aʼzosi 60 kunda tashriflarni 38% kamaytirgan.', '3 240 участников программы лояльности на 38% реже ходят за 60 дней.'], impact: ['2.2B UZS lifetime value', '2,2 mlrd soʻm mijoz qiymati', '2,2 млрд сум ценности клиентов'] },
    { sev: 'opp', icon: 'sparkles', title: ['1.1B UZS of stock has not sold for 90+ days', '1,1 mlrd soʻmlik tovar 90+ kun sotilmagan', 'Товар на 1,1 млрд сум не продаётся 90+ дней'], text: ['Move it with a targeted discount before the New Year season.', 'Yangi yil mavsumidan oldin maqsadli chegirma bilan aylantiring.', 'Распродайте целевой скидкой до новогоднего сезона.'], impact: ['+1.1B UZS cash', '+1,1 mlrd soʻm pul', '+1,1 млрд сум денег'] }
  ],
  questions: [
    { q: ['What caused the revenue increase?', 'Daromad oʻsishiga nima sabab boʻldi?', 'Что вызвало рост выручки?'], kw: ['increase', 'oʻsish', "o'sish", 'рост', 'why', 'nima sabab', 'почему'], a: 'growth' },
    { q: ['What is running out and what is not selling?', 'Qaysi tovar tugayapti, qaysi biri yotib qolgan?', 'Что заканчивается, а что не продаётся?'], kw: ['stock', 'zaxira', 'запас', 'tuga', 'законч', 'yotib', 'не прода'], a: 'stock' },
    { q: ['Where do discounts eat the profit?', 'Chegirma qaysi doʻkonda foydani yemoqda?', 'Где скидки съедают прибыль?'], kw: ['discount', 'chegirma', 'скидк'], a: 'disc' },
    { q: ['Which store is falling behind?', 'Qaysi doʻkon orqada qolyapti?', 'Какой магазин отстаёт?'], kw: ['store', 'doʻkon', "do'kon", 'filial', 'магазин', 'behind', 'orqada', 'отста'], a: 'behind' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', "o'tgan oy", 'прошл'], a: 'compare' }
  ],
  answers: {
    growth: { title: ['What drove +12.4% revenue in November', 'Noyabrda daromad +12,4% oʻsishiga nima sabab boʻldi', 'Что дало +12,4% выручки в ноябре'],
      text: ['Revenue grew by <b>6.4B UZS</b>. The biggest contribution came from <b>Tashkent stores (+2.6B)</b> and the <b>online channel (+21.6%)</b>, led by air fryers and winter clothing.', 'Daromad <b>6,4 mlrd soʻm</b> ga oshdi. Eng katta hissa — <b>Toshkent doʻkonlari (+2,6 mlrd)</b> va <b>onlayn kanal (+21,6%)</b>, asosan air fryer va qishki kiyimlar hisobiga.', 'Выручка выросла на <b>6,4 млрд сум</b>. Больше всего дали <b>магазины Ташкента (+2,6 млрд)</b> и <b>онлайн-канал (+21,6%)</b> — аэрогрили и зимняя одежда.'],
      chart: { type: 'hbars', unit: 'money', items: () => [['Tashkent', 2.6e9], ['Samarkand', 0.98e9], ['Bukhara', 0.86e9], ['Fergana', 0.61e9], ['Namangan', 0.47e9], ['Andijan', 0.38e9]].map(([n, v]) => [pn(n), v]) }, sources: ['Billz', '1C'], conf: 94 },
    stock: { title: ['Stock risks and dead stock', 'Tugayotgan va yotib qolgan tovarlar', 'Дефицит и неликвид'],
      text: ['<b>14 SKUs</b> will run out within 7 days (3.8B UZS of revenue at risk). At the same time, <b>1.1B UZS</b> of stock has not sold for 90+ days.', '<b>14 ta SKU</b> 7 kun ichida tugaydi (3,8 mlrd soʻm daromad xavf ostida). Shu bilan birga <b>1,1 mlrd soʻmlik</b> tovar 90+ kun sotilmagan.', '<b>14 SKU</b> закончатся за 7 дней (под риском 3,8 млрд сум). При этом товара на <b>1,1 млрд сум</b> не продавалось 90+ дней.'],
      table: { cols: [['Product', 'Mahsulot', 'Товар'], ['Status', 'Holat', 'Статус'], ['Days', 'Kun', 'Дней']], rows: () => [['Air Fryer 5.5L', ['Runs out', 'Tugaydi', 'Закончится'], 4], ['Kids Winter Jacket', ['Runs out', 'Tugaydi', 'Закончится'], 5], ['Wireless Earbuds Pro', ['Runs out', 'Tugaydi', 'Закончится'], 6], ['Smart TV 43" 4K', ['Not selling', 'Yotib qolgan', 'Не продаётся'], 112], ['Robot Vacuum S7', ['Not selling', 'Yotib qolgan', 'Не продаётся'], 96]].map(r => [r[0], T(r[1]), r[2]]) },
      sources: ['Billz', 'MoySklad'], conf: 92 },
    disc: { title: ['Discount depth by store', 'Doʻkonlar boʻyicha chegirma chuqurligi', 'Глубина скидок по магазинам'],
      text: ['Average discount is <b>9.6%</b>. Four stores discount <b>14–19%</b>, which cuts their gross margin by 4–6 pp without a matching sales lift.', 'Oʻrtacha chegirma <b>9,6%</b>. 4 ta doʻkon <b>14–19%</b> chegirma bermoqda — bu savdoni oshirmasdan yalpi marjani 4–6 pp kamaytiradi.', 'Средняя скидка <b>9,6%</b>. Четыре магазина дают <b>14–19%</b>, что снижает валовую маржу на 4–6 п.п. без роста продаж.'],
      chart: { type: 'hbars', unit: 'pct', items: () => RT_UNITS.slice().sort((a, b) => b.disc - a.disc).slice(0, 6).map(u => [unitName(u), u.disc]) }, sources: ['Billz', '1C'], conf: 91 },
    behind: { title: ['Stores furthest behind November plan', 'Noyabr rejasidan eng orqada qolgan doʻkonlar', 'Магазины, сильнее всего отстающие от плана'],
      text: ['<b>Shakhrisabz (84%)</b> and <b>Navoi (86%)</b> are furthest behind. Both also have the deepest discounts in the chain.', '<b>Shahrisabz (84%)</b> va <b>Navoiy (86%)</b> eng orqada. Ikkalasida ham tarmoqdagi eng chuqur chegirmalar.', 'Сильнее всего отстают <b>Шахрисабз (84%)</b> и <b>Навои (86%)</b>. У обоих — самые глубокие скидки в сети.'],
      chart: { type: 'hbars', unit: 'pct', items: () => RT_UNITS.map(u => [unitName(u), u.fact / u.plan * 100]).sort((a, b) => a[1] - b[1]).slice(0, 6) }, sources: ['Billz', 'Google Sheets'], conf: 95 }
  },
  connectors: [['Billz', ['POS & warehouse', 'Kassa va ombor', 'Касса и склад'], 'ok'], ['1C', ['ERP & accounting', 'ERP va buxgalteriya', 'ERP и бухгалтерия'], 'ok'], ['MoySklad', ['Warehouse', 'Ombor', 'Склад'], 'warn'], ['Uzum Market', ['Marketplace seller', 'Marketpleys sotuvchi', 'Продавец маркетплейса'], 'ok'], ['Bitrix24', ['CRM & loyalty', 'CRM va sodiqlik', 'CRM и лояльность'], 'off'], ['Google Sheets', ['Plans & budgets', 'Reja va byudjet', 'Планы и бюджеты'], 'ok']],
  rules: [
    { n: ['Top product stock lasts less than', 'Top tovar zaxirasi yetmasa', 'Запас топ-товара меньше'], v: 7, u: ['days', 'kun', 'дней'], on: 1 },
    { n: ['Store sales below last week by', 'Doʻkon savdosi oʻtgan haftadan past', 'Продажи магазина ниже прошлой недели на'], v: 15, u: '%', on: 1 },
    { n: ['Discount depth above', 'Chegirma chuqurligi oshsa', 'Глубина скидки выше'], v: 20, u: '%', on: 1 },
    { n: ['Returns at checkout above', 'Kassada qaytarishlar oshsa', 'Возвраты на кассе выше'], v: 3, u: '%', on: 0 },
    { n: ['Month plan below', 'Oylik reja bajarilishi past', 'Выполнение плана ниже'], v: 90, u: '%', on: 1 }
  ],
  daily: { sales: 1.94e9, d: 7.4, checks: 4280, best: 'r7', bestP: 108, worst: 'r23', worstP: 84, alert: ['Air Fryer 5.5L: 4 days of stock left', 'Air Fryer 5.5L: 4 kunlik zaxira qoldi', 'Air Fryer 5.5L: запас на 4 дня'], ai: ['Move dead stock with a targeted New Year discount.', 'Yotib qolgan tovarni Yangi yil chegirmasi bilan aylantiring.', 'Распродайте неликвид новогодней скидкой.'] },
  recipients: [['Owner', 'Ega', 'Владелец'], ['Commercial director', 'Tijorat direktori', 'Коммерческий директор'], ['Store managers (24)', 'Doʻkon menejerlari (24)', 'Директора магазинов (24)']]
};

const IND = { qsr: QSR, fmcg: FMCG, retail: RETAIL };
if (!IND[S.industry] && !PILOT_IDS.includes(S.industry)) S.industry = 'retail';
const P = () => IND[S.industry];
const curRole = () => P().roles.find(r => r.id === S.role) || P().roles[0];
const unitById = id => P().units.find(u => u.id === id);
const planPct = u => u.fact / u.plan * 100;

export { RT_UNITS, RETAIL, IND, P, curRole, unitById, planPct };
