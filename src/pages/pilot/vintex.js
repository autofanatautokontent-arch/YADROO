import { S } from '../../core/state.js';
import { esc } from '../../core/utils.js';
import { T, dec, money, nnum, pctf, unitName } from '../../data/industry-packs.js';
import { IND } from '../../data/retail-nova-retail.js';
import { SYS_COLOR } from '../executive/connections.js';
import { cname, debtStats, dueIn, maxLate, overdue, total } from '../executive/debts.js';
import { REPORTS, planBuild } from '../executive/reports.js';

/* ==========================================================================
   Pilot workspace — Vintex (building materials, B2B + retail)
   Every figure, customer, employee and system here is an ESTIMATE made up for
   the first meeting: nothing was provided by Vintex. `sample: 1` marks the
   workspace on screen, so nothing is presented as really connected.
   Debt figures are not typed in: they come from the invoices in CUST.
   ========================================================================== */
const M = 1e6;
const STORE = [['Vintex Central', 'Vintex Markaziy', 'Vintex Центральный'], ['Vintex Store 2', 'Vintex 2-doʻkon', 'Vintex Магазин 2']];
const SALES = 2400 * M, GP = 456 * M, STOCK = 2000 * M, CHECKS = 3750, DISC_MAX = 5;

/* name, ru, store, sales, plan, average discount %, returns % (mln UZS) */
const SELL = [
  ['Jasur Toʻxtayev', 'Жасур Тухтаев', 0, 372, 350, 3.1, 0.9],
  ['Nilufar Saidova', 'Нилуфар Саидова', 0, 338, 340, 2.6, 0.7],
  ['Otabek Hamroyev', 'Отабек Хамроев', 0, 312, 320, 3.8, 1.2],
  ['Sherzod Aliyev', 'Шерзод Алиев', 0, 276, 290, 4.1, 1.4],
  ['Bobur Qodirov', 'Бобур Кадыров', 0, 238, 290, 8.9, 3.6],
  ['Madina Yoʻldosheva', 'Мадина Юлдашева', 1, 326, 310, 2.9, 0.8],
  ['Ulugʻbek Norov', 'Улугбек Норов', 1, 288, 300, 3.5, 1.1],
  ['Farrux Ismoilov', 'Фаррух Исмоилов', 1, 250, 300, 8.1, 2.9]
].map(([nm, ru, store, fact, plan, disc, ret], i) => ({ id: 'v' + i, name: [nm, nm, ru], store, fact: fact * M, plan: plan * M, disc, ret, over: Math.max(0, disc - DISC_MAX) / 100 * fact * M }));
const OVER_DISC = SELL.reduce((s, u) => s + u.over, 0);

/* group, share of sales %, gross margin % */
const CAT = [
  [['Cement & dry mixes', 'Sement va quruq qorishmalar', 'Цемент и сухие смеси'], 26, 9],
  [['Paints & varnishes', 'Boʻyoq va laklar', 'Краски и лаки'], 19, 25],
  [['Plumbing & heating', 'Santexnika va isitish', 'Сантехника и отопление'], 16, 23],
  [['Tiles & flooring', 'Plitka va pol qoplamalari', 'Плитка и напольные покрытия'], 15, 17],
  [['Electrical', 'Elektr mollari', 'Электротовары'], 13, 22],
  [['Tools & fasteners', 'Asbob va mahkamlagichlar', 'Инструменты и крепёж'], 11, 26]
];
/* customer type, share of sales %, checks */
const TYPES = [
  [['Construction companies', 'Qurilish firmalari va pudratchilar', 'Строительные компании'], 38, 190],
  [['Master builders & foremen', 'Usta va prorablar', 'Мастера и прорабы'], 20, 800],
  [['Wholesale & small shops', 'Ulgurji va kichik doʻkonlar', 'Опт и небольшие магазины'], 17, 120],
  [['Retail buyers', 'Chakana xaridorlar', 'Розничные покупатели'], 25, 2640]
];
const B2B = TYPES.slice(0, 3).reduce((s, t) => s + t[1], 0);
/* product, days out of stock, lost sales a month, order quantity */
const OOS = [
  [['Cement M400, 50 kg', 'Sement M400, 50 kg', 'Цемент М400, 50 кг'], 3, 18, ['600 bags', '600 qop', '600 мешков']],
  [['Drywall 12.5 mm', 'Gipsokarton 12,5 mm', 'Гипсокартон 12,5 мм'], 5, 13, ['400 sheets', '400 list', '400 листов']],
  [['PPR pipe 20 mm', 'PPR quvur 20 mm', 'Труба PPR 20 мм'], 4, 10, ['1 200 m', '1 200 m', '1 200 м']],
  [['White facade paint, 14 kg', 'Oq fasad boʻyogʻi, 14 kg', 'Краска фасадная белая, 14 кг'], 6, 9, ['90 buckets', '90 chelak', '90 вёдер']],
  [['Cable 3×2.5', 'Kabel 3×2,5', 'Кабель 3×2,5'], 2, 8, ['2 000 m', '2 000 m', '2 000 м']],
  [['Steel panel radiator', 'Panelli radiator', 'Панельный радиатор'], 7, 7, ['60 pcs', '60 ta', '60 шт.']]
].map(r => [r[0], r[1], r[2] * M, r[3]]);
const OOS_N = 18, OOS_LOST = 95 * M;
/* product, old cost, new cost, current price (UZS) */
const PRICE = [
  [['Cement M400, 50 kg', 'Sement M400, 50 kg', 'Цемент М400, 50 кг'], 52000, 57000, 62000],
  [['Drywall 12.5 mm', 'Gipsokarton 12,5 mm', 'Гипсокартон 12,5 мм'], 61000, 67500, 76000],
  [['Gypsum plaster, 30 kg', 'Gips suvoq, 30 kg', 'Гипсовая штукатурка, 30 кг'], 71000, 78000, 88000],
  [['Tile adhesive, 25 kg', 'Kafel yelimi, 25 kg', 'Плиточный клей, 25 кг'], 38000, 42000, 47000],
  [['Cable 3×2.5, 1 m', 'Kabel 3×2,5, 1 m', 'Кабель 3×2,5, 1 м'], 9800, 10900, 12400],
  [['PPR pipe 20 mm, 1 m', 'PPR quvur 20 mm, 1 m', 'Труба PPR 20 мм, 1 м'], 6200, 7000, 7900]
].map(([n, c0, c1, pr]) => { const st = pr > 20000 ? 1000 : 100; return { n, c0, c1, pr, m0: (1 - c0 / pr) * 100, m1: (1 - c1 / pr) * 100, rec: Math.round(c1 / (c0 / pr) / st) * st }; });
const PRICE_N = 43, PRICE_LOST = 22 * M;
/* group, stock at cost, days without sales */
const DEAD = [
  [['Old tile collections', 'Eski plitka kolleksiyalari', 'Старые коллекции плитки'], 88, 210],
  [['Coloured facade paints', 'Rangli fasad boʻyoqlari', 'Цветные фасадные краски'], 74, 165],
  [['Laminate, single batches', 'Laminat, qoldiq partiyalar', 'Ламинат, остатки партий'], 62, 180],
  [['Bathroom furniture', 'Vanna mebeli', 'Мебель для ванной'], 50, 150],
  [['Summer garden goods', 'Yozgi bogʻ mollari', 'Летние садовые товары'], 38, 140],
  [['Discontinued tools', 'Ishlab chiqarilmaydigan asboblar', 'Снятые с производства инструменты'], 28, 190]
].map(r => [r[0], r[1] * M, r[2]]);
const DEAD_SUM = DEAD.reduce((s, r) => s + r[1], 0);

/* ---------- B2B customers. inv: [days past due (negative = not due yet), mln UZS] ---------- */
const FIRM = ['Construction company', 'Qurilish firmasi', 'Строительная компания'], SHOP = ['Shop, wholesale', 'Doʻkon, ulgurji', 'Магазин, опт'], MAST = ['Foreman', 'Prorab', 'Прораб'];
const CUST = [
  ['Zarbuloq Qurilish', 'Зарбулок Курилиш', FIRM, 4, 50, 30, [[72, 14], [41, 24], [-6, 22]], [[24, 20], [58, 25]], { in: -4, sum: 24 }],
  ['Oltinqum Stroy', 'Олтинкум Строй', FIRM, 7, 40, 30, [[96, 11], [38, 18], [-11, 15]], [[33, 15]]],
  ['Koʻkterak Invest', 'Куктерак Инвест', FIRM, 4, 30, 30, [[68, 9], [44, 12]], [[40, 10]], { in: 2, sum: 9 }],
  ['Nurafzo Devor', 'Нурафзо Девор', FIRM, 3, 30, 30, [[35, 10], [12, 8], [-9, 12]], [[16, 14], [47, 12]]],
  ['Tongyulduz Savdo', 'Тонгюлдуз Савдо', SHOP, 7, 15, 21, [[63, 5], [36, 9]], [[29, 6]]],
  ['Marvarid Mollari', 'Марварид Моллари', SHOP, 2, 20, 21, [[33, 7], [10, 9]], [[12, 8]]],
  ['Usta Bahrom Q.', 'Прораб Бахром К.', MAST, 7, 25, 14, [[37, 6], [-4, 14]], [[18, 5]]],
  ['Qoʻshchinor Savdo', 'Кушчинор Савдо', SHOP, 3, 15, 21, [[32, 5], [8, 6]], [[14, 7]]],
  ['Prorab Shuhrat N.', 'Прораб Шухрат Н.', MAST, 4, 20, 14, [[40, 5], [-8, 10]], [[21, 6]]],
  ['Sarbaland Qurilish', 'Сарбаланд Курилиш', FIRM, 4, 15, 30, [[104, 8], [75, 12]], [[82, 6]], { in: -9, sum: 8 }],
  ['Usta Ilhom R.', 'Прораб Илхом Р.', MAST, 7, 10, 14, [[66, 8]], [[70, 4]]],
  ['Yangiariq Bozor', 'Янгиарик Бозор', SHOP, 2, 10, 21, [[62, 6]], [[64, 5]]],
  ['Tarnov Montaj', 'Тарнов Монтаж', FIRM, 6, 10, 30, [[98, 9]], [[99, 5]]],
  ['Usta Gʻayrat S.', 'Прораб Гайрат С.', MAST, 7, 5, 14, [[112, 7]], [[118, 2]]],
  ['Pishiqgʻisht Servis', 'Пишикгишт Сервис', FIRM, 0, 60, 30, [[14, 16], [0, 8], [-17, 20]], [[7, 22], [36, 18]], { in: 3, sum: 16 }],
  ['Baxmal Dekor', 'Бахмал Декор', FIRM, 2, 40, 30, [[9, 14], [-13, 20]], [[11, 16]]],
  ['Choʻlquvar Stroy', 'Чулкувар Строй', FIRM, 3, 40, 30, [[21, 12], [-19, 18]], [[23, 10]]],
  ['Katta Darvoza Savdo', 'Катта Дарвоза Савдо', SHOP, 6, 30, 21, [[6, 10], [-7, 15]], [[5, 12]]],
  ['Usta Muzaffar T.', 'Прораб Музаффар Т.', MAST, 1, 20, 14, [[5, 5], [-3, 12]], [[4, 8]]],
  ['Sangzor Bozor', 'Сангзор Бозор', SHOP, 5, 20, 21, [[4, 5], [-10, 9]], [[8, 9]]],
  ['Marmarkon Qurilish', 'Мармаркон Курилиш', FIRM, 0, 60, 30, [[0, 20], [-12, 22]], [[3, 30], [31, 26]]],
  ['Togʻolcha Invest', 'Тоголча Инвест', FIRM, 5, 50, 30, [[-5, 16], [-20, 20]], [[6, 24]]],
  ['Moviy Tom Montaj', 'Мовий Том Монтаж', FIRM, 0, 40, 30, [[-15, 30]], [[10, 18]]],
  ['Shamsimoh Savdo', 'Шамсимох Савдо', SHOP, 1, 30, 21, [[-14, 25]], [[9, 14]]],
  ['Prorab Anvar K.', 'Прораб Анвар К.', MAST, 5, 25, 21, [[-18, 18]], [[13, 10]]],
  ['Qirqqiz Taʼmir', 'Кирккиз Таъмир', FIRM, 1, 20, 30, [[-25, 14]], [[15, 9]]]
].map(([nm, ru, type, mgr, limit, term, inv, pays, promise], i) => ({
  id: 'k' + (i + 1), name: [nm, nm, ru], type, mgr: 'v' + mgr, limit: limit * M, term, stop: inv.some(x => x[0] > 90), promise: promise ? { in: promise.in, sum: promise.sum * M } : null, log: [],
  tel: '+998 00 000-00-' + String(i + 1).padStart(2, '0'),
  inv: inv.map(([over, sum], j) => ({ no: 'V-' + (2410 + i * 7 + j * 3), sum: sum * M, left: sum * M, over })),
  pays: pays.map(([ago, sum], j) => ({ ago, sum: sum * M, how: ['bank', 'cash', 'card'][(i + j) % (type === FIRM ? 1 : 3)] }))
}));
const all = () => debtStats(CUST);
const mine = () => debtStats(CUST.filter(c => S.role === 'owner' || c.mgr === 'v0'));
const DEBT_PREV = 572 * M;
const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
const daysW = n => T([`${n} days`, `${n} kun`, `${n} дн.`]);
const storeName = u => T(STORE[u.store]);

const VINTEX = {
  id: 'vintex', pilot: 1, sample: 1, icon: 'building', company: 'Vintex', logo: 'VX', bot: '@VintexYadrooBot',
  name: ['Building materials', 'Qurilish mollari', 'Стройматериалы'], short: ['B2B · Construction', 'B2B · Qurilish', 'B2B · Стройка'],
  about: ['Building materials, B2B and retail · 2 stores · 8 sales managers · sample data', 'Qurilish mollari, B2B va chakana · 2 doʻkon · 8 ta sotuv menejeri · namuna maʼlumot', 'Стройматериалы, B2B и розница · 2 магазина · 8 менеджеров · пример данных'],
  pitch: ['Sales, customer debts, stock, prices and discounts in one place.', 'Savdo, mijozlar qarzi, ombor, narx va chegirmalar bitta ekranda.', 'Продажи, долги клиентов, склад, цены и скидки на одном экране.'],
  unitWord: ['sales manager', 'sotuv menejeri', 'менеджер продаж'], unitsWord: ['Sales managers', 'Sotuv menejerlari', 'Менеджеры продаж'],
  units: SELL,
  user: { name: ['Vintex director', 'Vintex rahbari', 'Руководитель Vintex'], initials: 'VR' },
  aiTopics: ['sales, debts, stock, prices, discounts and managers', 'savdo, qarzlar, ombor, narxlar, chegirmalar va menejerlar', 'продажи, долги, склад, цены, скидки и менеджеры'],
  aiNote: ['Sample: answers are built on made-up data.', 'Namuna: javoblar oʻylab topilgan maʼlumotlar asosida.', 'Пример: ответы построены на вымышленных данных.'],
  dailyWord: ['Checks and invoices', 'Chek va hisob-fakturalar', 'Чеки и накладные'],
  debts: { customers: CUST, creditSales: 540 * M, collected: 502 * M },
  kpis: [
    { k: 'rev', l: ['Sales, 30 days', 'Savdo, 30 kun', 'Продажи, 30 дней'], type: 'money', val: SALES, prev: 2310 * M, amp: 0.2, yoy: 0.16, scale: 1 },
    { k: 'gp', l: ['Gross profit, 30 days', 'Yalpi foyda, 30 kun', 'Валовая прибыль, 30 дней'], type: 'money', val: GP, prev: 462 * M, amp: 0.16, yoy: 0.09, scale: 1 },
    { k: 'debt', l: ['Customer debts', 'Mijozlar qarzi', 'Долги клиентов'], type: 'money', inv: 1, get val() { return mine().total; }, get prev() { return S.role === 'owner' ? DEBT_PREV : 104 * M; }, amp: 0.35, yoy: 0.31 },
    { k: 'check', l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], type: 'money', val: SALES / CHECKS, prev: 628e3, amp: 0.08, yoy: 0.07 }
  ],
  plan: { total: 2500 * M, mtd: 720 * M, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Director', 'Rahbar', 'Руководитель'], scope: ['Both stores, warehouse and all customers', 'Ikkala doʻkon, ombor va barcha mijozlar', 'Оба магазина, склад и все клиенты'], f: 1 },
    { id: 'rep', l: ['Sales manager', 'Sotuv menejeri', 'Менеджер продаж'], scope: ['Jasur Toʻxtayev — own customers only', 'Jasur Toʻxtayev — faqat oʻz mijozlari', 'Жасур Тухтаев — только свои клиенты'], f: SELL[0].fact / SALES, unit: 'v0' }
  ],
  insights: [
    { sev: 'high', icon: 'wallet', sys: ['1C', 'Excel'], ask: 0, go: ['debts', ['Open debts', 'Qarzlar boʻlimi', 'Открыть долги']],
      get title() { const s = all(); return T([`${s.n30} customers are over 30 days late: ${money(s.over30)}`, `${s.n30} mijozning ${money(s.over30)} qarzi 30 kundan oshgan`, `${s.n30} клиентов просрочили более 30 дней: ${money(s.over30)}`]); },
      get text() { const s = all(), t5 = s.top.slice(0, 5).reduce((a, c) => a + overdue(c, 30), 0); return T([`That is ${pc(s.over30, s.total)}% of all debt. The 5 largest debtors hold ${money(t5)} of it. Call them today and stop new credit sales until they pay.`, `Bu jami qarzning ${pc(s.over30, s.total)}% i. Shundan ${money(t5)} eng katta 5 qarzdorda. Bugun ularga qoʻngʻiroq qiling, toʻlaguncha yangi nasiyani toʻxtating.`, `Это ${pc(s.over30, s.total)}% всего долга. Из них ${money(t5)} — у 5 крупнейших должников. Позвоните им сегодня и остановите отгрузку в долг до оплаты.`]); },
      get impact() { const s = all(); return T([`${money(s.over30)} at risk`, `${money(s.over30)} xavf ostida`, `${money(s.over30)} под риском`]); } },
    { sev: 'high', icon: 'box', sys: ['1C', 'Kassa'], ask: 3,
      title: [`${OOS_N} fast-selling products are out of stock`, `Tez sotiladigan ${OOS_N} ta tovar omborda tugagan`, `Закончились ${OOS_N} ходовых товаров`],
      text: ['Cement M400, drywall and PPR pipe have been out for 3–5 days. Contractors buy the whole list from a competitor when one item is missing. Order today.', 'Sement M400, gipsokarton va PPR quvur 3–5 kundan beri yoʻq. Bitta tovar boʻlmasa, pudratchi butun roʻyxatni raqobatchidan oladi. Bugun buyurtma bering.', 'Цемента М400, гипсокартона и трубы PPR нет 3–5 дней. Если нет одной позиции, подрядчик берёт весь список у конкурента. Закажите сегодня.'],
      get impact() { return T([`−${money(OOS_LOST)} sales / month`, `−${money(OOS_LOST)} savdo / oy`, `−${money(OOS_LOST)} продаж / мес.`]); } },
    { sev: 'high', icon: 'percent', sys: ['1C', 'Kassa'], ask: 4,
      title: [`Purchase prices rose, but ${PRICE_N} products sell at the old price`, `Kirim narxi oshgan, ${PRICE_N} ta tovar esa eski narxda sotilmoqda`, `Закупка подорожала, а ${PRICE_N} товара продаются по старой цене`],
      text: ['The margin on these products fell from 19% to 11%. Update the prices today: the list with recommended prices is ready.', 'Bu tovarlarda marja 19% dan 11% ga tushgan. Narxlarni bugun yangilang: tavsiya etilgan narxlar roʻyxati tayyor.', 'Маржа по этим товарам упала с 19% до 11%. Обновите цены сегодня: список с рекомендованными ценами готов.'],
      get impact() { return T([`−${money(PRICE_LOST)} profit / month`, `−${money(PRICE_LOST)} foyda / oy`, `−${money(PRICE_LOST)} прибыли / мес.`]); } },
    { sev: 'med', icon: 'tag', sys: ['Kassa', '1C'], ask: 5,
      title: [`2 managers give discounts above the ${DISC_MAX}% limit`, `2 ta menejer ${DISC_MAX}% limitdan ortiq chegirma bermoqda`, `2 менеджера дают скидки выше лимита ${DISC_MAX}%`],
      text: ['Bobur Qodirov averages 8.9% and Farrux Ismoilov 8.1%. Both also have the most returns and are below plan, so the discounts do not bring sales.', 'Bobur Qodirov oʻrtacha 8,9%, Farrux Ismoilov 8,1% chegirma beradi. Ikkalasida qaytarish ham eng koʻp va reja bajarilmagan, demak chegirma savdoni oshirmayapti.', 'Бобур Кадыров даёт в среднем 8,9%, Фаррух Исмоилов — 8,1%. У обоих больше всего возвратов и план не выполнен: скидки не приносят продаж.'],
      get impact() { return T([`−${money(OVER_DISC)} / month`, `−${money(OVER_DISC)} / oy`, `−${money(OVER_DISC)} / мес.`]); } },
    { sev: 'med', icon: 'clock', sys: ['1C', 'Excel'], ask: 6,
      get title() { return T([`${money(DEAD_SUM)} of goods have not sold for 120+ days`, `${money(DEAD_SUM)}lik mol 120 kundan beri sotilmayapti`, `Товар на ${money(DEAD_SUM)} не продаётся 120+ дней`]); },
      text: ['That is 17% of the warehouse at cost. Most of it is old tile collections and coloured facade paint.', 'Bu tannarx boʻyicha omborning 17% i. Asosiy qismi eski plitka kolleksiyalari va rangli fasad boʻyoqlari.', 'Это 17% склада по себестоимости. В основном старые коллекции плитки и цветная фасадная краска.'],
      get impact() { return T([`${money(DEAD_SUM)} frozen`, `${money(DEAD_SUM)} muzlagan`, `${money(DEAD_SUM)} заморожено`]); } },
    { sev: 'opp', icon: 'users', sys: ['1C', 'Telegram'], ask: 7,
      title: ['120 regular builders have not bought for 60 days', '120 ta doimiy usta 60 kundan beri xarid qilmagan', '120 постоянных мастеров не покупали 60 дней'],
      text: ['A master builder buys for about 580K UZS a month. Send them a personal offer in Telegram and let their manager call the top 20.', 'Bitta usta oyiga oʻrtacha 580 ming soʻmlik mol oladi. Telegramda shaxsiy taklif yuboring, eng yirik 20 tasiga menejer qoʻngʻiroq qilsin.', 'Один мастер покупает в среднем на 580 тыс. сум в месяц. Отправьте личное предложение в Telegram, а топ-20 пусть обзвонит менеджер.'],
      get impact() { return T([`+${money(70 * M)} sales / month`, `+${money(70 * M)} savdo / oy`, `+${money(70 * M)} продаж / мес.`]); } }
  ],
  questions: [
    { q: ['Who owes us the most?', 'Kim bizdan eng koʻp qarzdor?', 'Кто должен нам больше всех?'], kw: ['owe', 'debt', 'qarz', 'nasiya', 'долг', 'должен', 'должн', 'дебитор'], a: 'debt' },
    { q: ['How much money will come in this week?', 'Bu hafta qancha pul tushadi?', 'Сколько денег придёт на этой неделе?'], kw: ['come in', 'this week', 'tushadi', 'tushum', 'bu hafta', 'придёт', 'поступ', 'этой неделе'], a: 'cash' },
    { q: ['Why did profit fall this month?', 'Nega bu oy foyda kamaydi?', 'Почему в этом месяце упала прибыль?'], kw: ['profit', 'why', 'foyda', 'nega', 'marja', 'прибыл', 'почему', 'маржа'], a: 'profit' },
    { q: ['What should we order today?', 'Bugun qaysi tovarlarni buyurtma qilish kerak?', 'Какие товары заказать сегодня?'], kw: ['order', 'stock', 'buyurtma', 'tugagan', 'tugab', 'ombor', 'заказ', 'закончил', 'склад'], a: 'oos' },
    { q: ['Which prices need updating?', 'Qaysi tovarlarning narxini yangilash kerak?', 'На какие товары обновить цены?'], kw: ['price', 'narx', 'yangila', 'цен', 'обнов'], a: 'price' },
    { q: ['Who gives too many discounts?', 'Qaysi menejer koʻp chegirma beryapti?', 'Кто из менеджеров даёт много скидок?'], kw: ['discount', 'chegirma', 'qaytar', 'скид', 'возврат'], a: 'disc' },
    { q: ['Which goods are not selling?', 'Qaysi tovarlar sotilmayapti?', 'Какие товары не продаются?'], kw: ['not sell', 'dead', 'sotilma', 'yotib', 'не прода', 'неликвид'], a: 'dead' },
    { q: ['Which customers stopped buying?', 'Qaysi mijozlar xarid qilmay qoʻydi?', 'Какие клиенты перестали покупать?'], kw: ['stopped', 'builder', 'usta', 'xarid qilmay', 'мастер', 'перестал'], a: 'lost' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', 'прошл'], a: 'compare' }
  ],
  answers: {
    debt: { title: ['Largest overdue debtors', 'Eng katta kechikkan qarzdorlar', 'Крупнейшие просроченные должники'],
      get text() { const s = all(); return T([`Customers owe <b>${money(s.total)}</b> in total. <b>${money(s.overdue)}</b> is overdue, and <b>${money(s.over30)}</b> of it (${s.n30} customers) is over 30 days late.`, `Mijozlarning jami qarzi <b>${money(s.total)}</b>. Shundan <b>${money(s.overdue)}</b> muddati oʻtgan, <b>${money(s.over30)}</b> esa (${s.n30} mijoz) 30 kundan oshgan.`, `Всего клиенты должны <b>${money(s.total)}</b>. Просрочено <b>${money(s.overdue)}</b>, из них <b>${money(s.over30)}</b> (${s.n30} клиентов) — более 30 дней.`]); },
      table: { cols: [['Customer', 'Mijoz', 'Клиент'], ['Total debt', 'Jami qarz', 'Весь долг'], ['30+ days late', '30+ kun kechikkan', 'Просрочка 30+'], ['Late', 'Kechikish', 'Опоздание']], rows: () => all().top.slice(0, 7).map(c => [esc(cname(c)), money(total(c)), money(overdue(c, 30)), daysW(maxLate(c))]) },
      bullets: [['Call the first five today and agree on a payment date', 'Birinchi beshtasiga bugun qoʻngʻiroq qilib, toʻlov sanasini kelishing', 'Позвоните первым пяти сегодня и согласуйте дату оплаты'], ['Next steps for each customer are in Debts → Collection plan', 'Har bir mijoz boʻyicha keyingi qadam: Qarzlar → Undirish rejasi', 'Следующий шаг по каждому клиенту: Долги → План взыскания']],
      sources: ['1C', 'Excel'], conf: 95 },
    cash: { title: ['Money expected in the next 7 days', 'Keyingi 7 kunda kutilayotgan pul', 'Деньги за ближайшие 7 дней'],
      get text() { const s = all(); return T([`If everyone pays on time, <b>${money(s.week)}</b> comes in within 7 days, including <b>${money(s.today)}</b> today.`, `Hamma vaqtida toʻlasa, 7 kunda <b>${money(s.week)}</b> tushadi, shundan <b>${money(s.today)}</b> bugun.`, `Если все заплатят вовремя, за 7 дней придёт <b>${money(s.week)}</b>, из них <b>${money(s.today)}</b> — сегодня.`]); },
      table: { cols: [['Customer', 'Mijoz', 'Клиент'], ['Today', 'Bugun', 'Сегодня'], ['Next 7 days', '1–7 kunda', 'За 1–7 дней']], rows: () => CUST.filter(c => dueIn(c, 0, 7)).sort((a, b) => dueIn(b, 0, 7) - dueIn(a, 0, 7)).map(c => [esc(cname(c)), dueIn(c, 0, 0) ? money(dueIn(c, 0, 0)) : '—', dueIn(c, 1, 7) ? money(dueIn(c, 1, 7)) : '—']) },
      bullets: [['Send reminders 3 days before the due date', 'Muddatdan 3 kun oldin eslatma yuboring', 'Отправляйте напоминание за 3 дня до срока']], sources: ['1C', 'Excel'], conf: 91 },
    profit: { title: ['Why gross profit fell although sales grew', 'Savdo oshdi, foyda nega kamaydi', 'Почему прибыль упала при росте продаж'],
      get text() { return T([`Sales grew 3.9%, but gross profit fell from ${money(462 * M)} to <b>${money(GP)}</b>. Growth alone would have added ${money(18 * M)}. Old selling prices took away <b>${money(PRICE_LOST)}</b> and larger discounts another ${money(2 * M)}.`, `Savdo 3,9% oshdi, yalpi foyda esa ${money(462 * M)}dan <b>${money(GP)}</b>ga tushdi. Savdo oʻsishi ${money(18 * M)} qoʻshishi kerak edi. Yangilanmagan narxlar <b>${money(PRICE_LOST)}</b>, koʻpaygan chegirmalar yana ${money(2 * M)} olib ketdi.`, `Продажи выросли на 3,9%, а валовая прибыль снизилась с ${money(462 * M)} до <b>${money(GP)}</b>. Рост продаж должен был добавить ${money(18 * M)}. Старые цены забрали <b>${money(PRICE_LOST)}</b>, выросшие скидки — ещё ${money(2 * M)}.`]); },
      chart: { type: 'hbars', unit: 'money', items: () => [[T(['Lost on old prices', 'Eski narxlar sabab', 'Из-за старых цен']), PRICE_LOST], [T(['Discounts above the limit', 'Limitdan ortiq chegirma', 'Скидки сверх лимита']), OVER_DISC]] },
      bullets: [['The chart shows what can be returned every month', 'Grafikda har oy qaytarish mumkin boʻlgan foyda', 'На графике — прибыль, которую можно возвращать каждый месяц'], [`Start with prices: ${PRICE_N} products`, `Narxlardan boshlang: ${PRICE_N} ta tovar`, `Начните с цен: ${PRICE_N} товара`]],
      sources: ['1C', 'Kassa'], conf: 92 },
    oos: { title: ['Order today', 'Bugun buyurtma qilish kerak', 'Заказать сегодня'],
      get text() { return T([`<b>${OOS_N} fast-selling products</b> are out of stock. Lost sales are about <b>${money(OOS_LOST)}</b> a month. The six most important:`, `<b>Tez sotiladigan ${OOS_N} ta tovar</b> tugagan. Yoʻqotilayotgan savdo oyiga taxminan <b>${money(OOS_LOST)}</b>. Eng muhim oltitasi:`, `Закончились <b>${OOS_N} ходовых товаров</b>. Потери продаж — около <b>${money(OOS_LOST)}</b> в месяц. Шесть самых важных:`]); },
      table: { cols: [['Product', 'Tovar', 'Товар'], ['Days out', 'Yoʻq, kun', 'Нет, дней'], ['Lost / month', 'Yoʻqotish / oy', 'Потери / мес.'], ['Order', 'Buyurtma', 'Заказать']], rows: () => OOS.map(r => [T(r[0]), r[1], money(r[2]), T(r[3])]) },
      bullets: [['Set a minimum stock for these products so the signal comes before they run out', 'Bu tovarlarga minimal qoldiq belgilang, shunda signal tugashidan oldin keladi', 'Задайте минимальный остаток, чтобы сигнал приходил до того, как товар закончится']], sources: ['1C', 'Kassa'], conf: 94 },
    price: { title: ['Prices to update', 'Yangilanishi kerak boʻlgan narxlar', 'Цены, которые нужно обновить'],
      get text() { return T([`The supplier raised prices on <b>${PRICE_N} products</b>, but the selling prices are old. This costs about <b>${money(PRICE_LOST)}</b> of profit a month. The main ones:`, `Yetkazib beruvchi <b>${PRICE_N} ta tovar</b> narxini oshirgan, sotuv narxi esa eski. Bu oyiga taxminan <b>${money(PRICE_LOST)}</b> foydani olib ketmoqda. Asosiylari:`, `Поставщик поднял цены на <b>${PRICE_N} товара</b>, а цены продажи старые. Это стоит около <b>${money(PRICE_LOST)}</b> прибыли в месяц. Основные:`]); },
      table: { cols: [['Product', 'Tovar', 'Товар'], ['Price now', 'Hozirgi narx', 'Цена сейчас'], ['Margin now', 'Hozirgi marja', 'Маржа сейчас'], ['Recommended', 'Tavsiya', 'Рекомендуем']], rows: () => PRICE.map(r => [T(r.n), nnum(r.pr), `<span class="neg-t">${pctf(r.m1)}</span>`, `<b>${nnum(r.rec)}</b>`]) },
      bullets: [['Recommended prices bring back the previous margin', 'Tavsiya etilgan narx avvalgi marjani qaytaradi', 'Рекомендованная цена возвращает прежнюю маржу']], sources: ['1C', 'Kassa'], conf: 93 },
    disc: { title: ['Discounts and returns by manager', 'Menejerlar boʻyicha chegirma va qaytarish', 'Скидки и возвраты по менеджерам'],
      get text() { return T([`The limit is ${DISC_MAX}%. <b>Bobur Qodirov (8.9%)</b> and <b>Farrux Ismoilov (8.1%)</b> are above it. The excess costs <b>${money(OVER_DISC)}</b> a month.`, `Limit ${DISC_MAX}%. <b>Bobur Qodirov (8,9%)</b> va <b>Farrux Ismoilov (8,1%)</b> undan oshgan. Ortiqcha chegirma oyiga <b>${money(OVER_DISC)}</b>.`, `Лимит — ${DISC_MAX}%. Выше него <b>Бобур Кадыров (8,9%)</b> и <b>Фаррух Исмоилов (8,1%)</b>. Превышение стоит <b>${money(OVER_DISC)}</b> в месяц.`]); },
      table: { cols: [['Manager', 'Menejer', 'Менеджер'], ['Discount', 'Chegirma', 'Скидка'], ['Returns', 'Qaytarish', 'Возвраты'], ['% of plan', 'Reja %', '% плана']], rows: () => SELL.slice().sort((a, b) => b.disc - a.disc).map(u => [esc(unitName(u)), `<span class="${u.disc > DISC_MAX ? 'neg-t' : ''}">${pctf(u.disc)}</span>`, pctf(u.ret), Math.round(u.fact / u.plan * 100) + '%']) },
      bullets: [[`Discounts above ${DISC_MAX}% only with the director’s approval`, `${DISC_MAX}% dan ortiq chegirma faqat rahbar ruxsati bilan berilsin`, `Скидки выше ${DISC_MAX}% — только с разрешения руководителя`]], sources: ['Kassa', '1C'], conf: 95 },
    dead: { title: ['Goods not sold for 120+ days', '120 kundan beri sotilmagan mol', 'Товар без продаж 120+ дней'],
      get text() { return T([`<b>${money(DEAD_SUM)}</b> at cost, ${pc(DEAD_SUM, STOCK)}% of the warehouse.`, `Tannarx boʻyicha <b>${money(DEAD_SUM)}</b>, omborning ${pc(DEAD_SUM, STOCK)}% i.`, `<b>${money(DEAD_SUM)}</b> по себестоимости, ${pc(DEAD_SUM, STOCK)}% склада.`]); },
      table: { cols: [['Group', 'Guruh', 'Группа'], ['Stock at cost', 'Tannarxda', 'По себестоимости'], ['Days', 'Kun', 'Дней']], rows: () => DEAD.map(r => [T(r[0]), money(r[1]), r[2]]) },
      bullets: [['Offer the remaining tiles and laminate to contractors as one lot', 'Qolgan plitka va laminatni pudratchilarga bitta partiya qilib taklif qiling', 'Предложите остатки плитки и ламината подрядчикам одной партией'], ['Stop reordering these groups', 'Bu guruhlarga qayta buyurtma bermang', 'Не заказывайте эти группы повторно']], sources: ['1C', 'Excel'], conf: 94 },
    lost: { title: ['Customers to bring back', 'Qaytarish kerak boʻlgan mijozlar', 'Клиенты, которых нужно вернуть'],
      get text() { return T([`<b>120 regular master builders</b> have not bought for 60 days. Each used to buy for about 580K UZS a month, so together they are worth <b>${money(70 * M)}</b> of sales a month.`, `<b>120 ta doimiy usta</b> 60 kundan beri xarid qilmagan. Har biri oyiga oʻrtacha 580 ming soʻmlik olardi, jami oyiga taxminan <b>${money(70 * M)}</b> savdo.`, `<b>120 постоянных мастеров</b> не покупали 60 дней. Каждый брал в среднем на 580 тыс. сум в месяц, вместе это около <b>${money(70 * M)}</b> продаж в месяц.`]); },
      bullets: [['Personal offer in Telegram: free delivery on the next order', 'Telegramda shaxsiy taklif: keyingi buyurtmaga bepul yetkazish', 'Личное предложение в Telegram: бесплатная доставка следующего заказа'], ['Managers call the 20 largest', 'Eng yirik 20 tasiga menejerlar qoʻngʻiroq qiladi', 'Менеджеры звонят 20 крупнейшим']], sources: ['1C', 'Telegram'], conf: 88 }
  },
  connectors: [
    ['1C', ['Goods, purchasing, warehouse, invoices', 'Tovar, xarid, ombor, hisob-fakturalar', 'Товары, закупки, склад, накладные'], 'ok'],
    ['Kassa', ['Checks, discounts and returns, 2 stores', 'Cheklar, chegirma va qaytarish, 2 doʻkon', 'Чеки, скидки и возвраты, 2 магазина'], 'ok'],
    ['Excel', ['Debt ledger and sales plan', 'Nasiya daftari va savdo rejasi', 'Реестр долгов и план продаж'], 'ok'],
    ['Telegram', ['Reminders to customers, reports', 'Mijozlarga eslatma, hisobotlar', 'Напоминания клиентам, отчёты'], 'ok'],
    ['Instagram', ['Ads and messages', 'Reklama va xabarlar', 'Реклама и сообщения'], 'off']
  ],
  connNote: ['This is a sample: Vintex systems are not connected yet. After agreement YADROO connects read-only and changes nothing in them.', 'Bu namuna: Vintex tizimlari hali ulanmagan. Kelishilgach, YADROO faqat oʻqish rejimida ulanadi va ularda hech narsani oʻzgartirmaydi.', 'Это пример: системы Vintex ещё не подключены. После согласования YADROO подключается только на чтение и ничего в них не меняет.'],
  rules: [
    { n: ['Customer debt is late by', 'Mijoz qarzi kechiksa', 'Долг клиента просрочен на'], v: 30, u: ['days', 'kun', 'дн.'], on: 1 },
    { n: ['Customer used the credit limit', 'Mijoz nasiya limitini ishlatsa', 'Клиент выбрал лимит'], v: 100, u: '%', on: 1 },
    { n: ['Discount above', 'Chegirma oshsa', 'Скидка больше'], v: DISC_MAX, u: '%', on: 1 },
    { n: ['Stock of a fast seller is enough for', 'Tez sotiladigan tovar qoldigʻi yetsa', 'Остатка ходового товара хватит на'], v: 3, u: ['days', 'kun', 'дн.'], on: 1 },
    { n: ['Purchase price rose, selling price did not', 'Kirim narxi oshib, sotuv narxi oʻzgarmasa', 'Закупка подорожала, цена продажи прежняя'], v: 3, u: '%', on: 1 },
    { n: ['Daily sales below plan by', 'Kunlik savdo rejadan past', 'Продажи дня ниже плана на'], v: 20, u: '%', on: 1 },
    { n: ['Returns above', 'Qaytarish oshsa', 'Возвраты больше'], v: 3, u: '%', on: 1 }
  ],
  daily: { sales: 80 * M, d: 4.2, checks: 125, best: 'v0', bestP: 106, worst: 'v4', worstP: 82,
    get extra() { const s = all(); return [['📥', [`Due today: <b>${money(s.today)}</b> (${s.nToday} customers)`, `Bugun toʻlanishi kerak: <b>${money(s.today)}</b> (${s.nToday} mijoz)`, `К оплате сегодня: <b>${money(s.today)}</b> (клиентов: ${s.nToday})`]], ['⏰', [`Overdue 30+ days: <b>${money(s.over30)}</b> (${s.n30} customers)`, `30 kundan oshgan qarz: <b>${money(s.over30)}</b> (${s.n30} mijoz)`, `Просрочка 30+ дней: <b>${money(s.over30)}</b> (клиентов: ${s.n30})`]]]; },
    alert: [`${OOS_N} fast sellers are out of stock, cement M400 for 3 days`, `Tez sotiladigan ${OOS_N} ta tovar tugagan, sement M400 3 kundan beri yoʻq`, `Закончились ${OOS_N} ходовых товаров, цемента М400 нет 3 дня`],
    get ai() { const c = all().top[0]; return c ? T([`Call ${cname(c)} first: ${money(overdue(c, 30))}, ${maxLate(c)} days late.`, `Avval ${cname(c)}ga qoʻngʻiroq qiling: ${money(overdue(c, 30))}, ${maxLate(c)} kun kechikkan.`, `Сначала позвоните: ${cname(c)} — ${money(overdue(c, 30))}, опоздание ${maxLate(c)} дн.`]) : T([`Update prices on ${PRICE_N} products.`, `${PRICE_N} ta tovar narxini yangilang.`, `Обновите цены на ${PRICE_N} товара.`]); } },
  recipients: [['Vintex director', 'Vintex rahbari', 'Руководитель Vintex'], ['Store managers (2)', 'Doʻkon boshqaruvchilari (2)', 'Управляющие магазинами (2)'], ['Accounting', 'Buxgalteriya', 'Бухгалтерия'], ['Purchasing & warehouse', 'Xarid va ombor', 'Закупки и склад']],
  users: [[['Vintex director (you)', 'Vintex rahbari (siz)', 'Руководитель Vintex (вы)'], 'owner', 'vintex_rahbar', 'VR'], ['Jasur Toʻxtayev', 'rep', 'jasur.t'], ['Nilufar Saidova', 'rep', 'nilufar.s'], ['Madina Yoʻldosheva', 'rep', 'madina.y']],
  roi: { rev: SALES / M, margin: 19, grow: 3, save: 0.8, hours: 40, rate: 80, price: 4,
    why: [['Debts are collected on time, less money is frozen with customers', 'Qarzlar vaqtida yigʻiladi, mijozlarda kamroq pul qotib qoladi', 'Долги собираются вовремя, меньше денег заморожено у клиентов'], ['Fast-selling goods do not run out', 'Tez sotiladigan tovar tugab qolmaydi', 'Ходовые товары не заканчиваются'], ['Selling prices are updated right after purchase prices', 'Kirim narxi oshsa, sotuv narxi darhol yangilanadi', 'Цены продажи обновляются сразу после закупочных'], ['Discounts above the limit are visible the same day', 'Limitdan ortiq chegirma oʻsha kuni koʻrinadi', 'Скидки сверх лимита видны в тот же день']] }
};
IND.vintex = VINTEX;
Object.assign(SYS_COLOR, { Kassa: '#2563EB', Telegram: '#0EA5E9', Instagram: '#C13584' });

/* ---------- Vintex reports ---------- */
const C = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--cref)', 'var(--n500)'];
const bad = (v, on, cls = 'neg-t') => `<span class="${on ? cls : ''}">${v}</span>`;
const LC = { mgr: { l: ['Manager', 'Menejer', 'Менеджер'] }, prod: { l: ['Product', 'Tovar', 'Товар'] }, sales: { l: ['Sales', 'Savdo', 'Продажи'], r: 1 }, share: { l: ['Share', 'Ulush', 'Доля'], r: 1 } };
const avgDisc = SELL.reduce((s, u) => s + u.disc * u.fact, 0) / SALES, avgRet = SELL.reduce((s, u) => s + u.ret * u.fact, 0) / SALES;
REPORTS.vintex = [
  { id: 'v-sell', plan: 1, icon: 'users', src: ['Kassa', '1C'], t: ['Managers: plan, discounts, returns', 'Menejerlar: reja, chegirma, qaytarish', 'Менеджеры: план, скидки, возвраты'], d: ['Who fulfils the plan and at what cost: discounts, returns and customer debts.', 'Kim rejani bajaradi va nima evaziga: chegirma, qaytarish va mijozlar qarzi.', 'Кто выполняет план и какой ценой: скидки, возвраты и долги клиентов.'],
    build: F => ({ ...planBuild(F), extra: { t: 'table', span: 2, title: ['Quality of sales', 'Savdo sifati', 'Качество продаж'], note: [`Discount limit ${DISC_MAX}%`, `Chegirma limiti ${DISC_MAX}%`, `Лимит скидки ${DISC_MAX}%`], cols: [LC.mgr, { l: ['Store', 'Doʻkon', 'Магазин'] }, LC.sales, { l: ['Discount', 'Chegirma', 'Скидка'], r: 1 }, { l: ['Returns', 'Qaytarish', 'Возвраты'], r: 1 }, { l: ['Overdue debt', 'Kechikkan qarz', 'Просроченный долг'], r: 1 }],
      rows: SELL.slice().sort((a, b) => b.fact - a.fact).map(u => { const o = lateOf(u.id); return [esc(unitName(u)), storeName(u), money(u.fact * F.per), bad(pctf(u.disc), u.disc > DISC_MAX), bad(pctf(u.ret), u.ret > 2.5, 'warn-t'), o ? money(o) : '—']; }) } }) },
  { id: 'v-debt', icon: 'wallet', src: ['1C', 'Excel'], t: ['Customer debts', 'Mijozlar qarzi', 'Долги клиентов'], d: ['Debt by age and the largest debtors. Work with each customer is in the Debts section.', 'Qarzning yoshi va eng katta qarzdorlar. Har bir mijoz bilan ishlash Qarzlar boʻlimida.', 'Долг по срокам и крупнейшие должники. Работа с клиентами — в разделе «Долги».'],
    build: () => { const s = mine(), n = [['Not due yet', 'Muddati kelmagan', 'Срок не наступил'], ['1–30 days', '1–30 kun', '1–30 дней'], ['31–60 days', '31–60 kun', '31–60 дней'], ['61–90 days', '61–90 kun', '61–90 дней'], ['Over 90 days', '90 kundan ortiq', 'Более 90 дней']];
      return { kpis: [[['Total debt', 'Jami qarz', 'Весь долг'], money(s.total)], [['Overdue', 'Muddati oʻtgan', 'Просрочено'], money(s.overdue)], [['Over 30 days late', '30 kundan oshgan', 'Более 30 дней'], money(s.over30), [`${s.n30} customers`, `${s.n30} ta mijoz`, `клиентов: ${s.n30}`]], [['Over the limit', 'Limitdan oshgan', 'Сверх лимита'], String(s.overLimit.length), ['customers', 'mijoz', 'клиентов']]],
        blocks: [{ t: 'hbars', title: ['Debt by age', 'Qarzning yoshi', 'Долг по срокам'], items: n.map((l, i) => [T(l), s.buckets[i]]), unit: 'money' },
          { t: 'table', title: ['Largest debtors, 30+ days', 'Eng katta qarzdorlar, 30+ kun', 'Крупнейшие должники, 30+ дней'], cols: [{ l: ['Customer', 'Mijoz', 'Клиент'] }, { l: ['30+ days', '30+ kun', '30+ дней'], r: 1 }, { l: ['Late', 'Kechikish', 'Опоздание'], r: 1 }], rows: s.top.slice(0, 8).map(c => [esc(cname(c)), money(overdue(c, 30)), daysW(maxLate(c))]) }] }; } },
  { id: 'v-stock', icon: 'box', src: ['1C', 'Kassa'], t: ['Warehouse: out of stock', 'Ombor: tugagan tovarlar', 'Склад: закончившиеся товары'], d: ['Fast-selling goods that are missing and how much to order.', 'Omborda yoʻq tez sotiladigan tovarlar va qancha buyurtma berish.', 'Ходовые товары, которых нет, и сколько заказать.'],
    build: () => ({ kpis: [[['Stock at cost', 'Ombor, tannarxda', 'Склад по себестоимости'], money(STOCK)], [['Turnover', 'Aylanma', 'Оборачиваемость'], daysW(Math.round(STOCK / (SALES - GP) * 30))], [['Out of stock', 'Tugagan', 'Закончились'], String(OOS_N), ['fast sellers', 'tez sotiladigan tovar', 'ходовых товаров']], [['Lost sales / month', 'Yoʻqotilgan savdo / oy', 'Потери продаж / мес.'], money(OOS_LOST)]],
      blocks: [{ t: 'table', span: 2, title: ['Order first', 'Birinchi navbatda buyurtma', 'Заказать в первую очередь'], note: [`Top 6 of ${OOS_N}`, `${OOS_N} tadan eng muhim 6 tasi`, `6 главных из ${OOS_N}`], cols: [LC.prod, { l: ['Days out', 'Yoʻq, kun', 'Нет, дней'], r: 1 }, { l: ['Lost sales / month', 'Yoʻqotish / oy', 'Потери / мес.'], r: 1 }, { l: ['Order', 'Buyurtma', 'Заказать'], r: 1 }], rows: OOS.map(r => [T(r[0]), bad(r[1], r[1] >= 5), money(r[2]), T(r[3])]) }] }) },
  { id: 'v-cat', icon: 'pie', src: ['1C', 'Kassa'], t: ['Product groups & margin', 'Tovar guruhlari va marja', 'Группы товаров и маржа'], d: ['What brings turnover and what brings profit.', 'Nima aylanma beradi, nima foyda keltiradi.', 'Что даёт оборот, а что — прибыль.'],
    build: F => { const rev = SALES * F.f; return { kpis: [[LC.sales.l, money(rev)], [['Gross margin', 'Yalpi marja', 'Валовая маржа'], pctf(GP / SALES * 100)], [['Best margin', 'Eng yuqori marja', 'Лучшая маржа'], '26%', CAT[5][0]], [['Lowest margin', 'Eng past marja', 'Худшая маржа'], '9%', CAT[0][0]]],
      blocks: [{ t: 'donut', title: ['Sales by group', 'Guruhlar boʻyicha savdo', 'Продажи по группам'], items: CAT.map((c, i) => [T(c[0]), rev * c[1] / 100, C[i]]), center: [T(LC.sales.l), money(rev, { short: 1 })] }, { t: 'hbars', title: ['Margin by group', 'Guruhlar boʻyicha marja', 'Маржа по группам'], items: CAT.slice().sort((a, b) => b[2] - a[2]).map(c => [T(c[0]), c[2]]), unit: 'pct' }] }; } },
  { id: 'v-price', icon: 'percent', src: ['1C', 'Kassa'], t: ['Purchase vs selling price', 'Kirim va sotuv narxi', 'Закупочная и продажная цена'], d: ['Products whose purchase price rose while the selling price stayed the same.', 'Kirim narxi oshgan, sotuv narxi oʻzgarmagan tovarlar.', 'Товары, у которых закупка подорожала, а цена продажи осталась прежней.'],
    build: () => ({ kpis: [[['Products to update', 'Yangilash kerak', 'Нужно обновить'], String(PRICE_N)], [['Margin was', 'Marja edi', 'Маржа была'], '19%'], [['Margin now', 'Marja hozir', 'Маржа сейчас'], '11%'], [['Lost profit / month', 'Yoʻqotilgan foyda / oy', 'Потери прибыли / мес.'], money(PRICE_LOST)]],
      blocks: [{ t: 'table', span: 2, title: ['Recommended prices, UZS', 'Tavsiya etilgan narxlar, soʻm', 'Рекомендованные цены, сум'], note: ['The recommended price brings back the previous margin', 'Tavsiya etilgan narx avvalgi marjani qaytaradi', 'Рекомендованная цена возвращает прежнюю маржу'], cols: [LC.prod, { l: ['Old cost', 'Eski kirim', 'Старая закупка'], r: 1 }, { l: ['New cost', 'Yangi kirim', 'Новая закупка'], r: 1 }, { l: ['Price now', 'Hozirgi narx', 'Цена сейчас'], r: 1 }, { l: ['Margin', 'Marja', 'Маржа'], r: 1 }, { l: ['Recommended', 'Tavsiya', 'Рекомендуем'], r: 1 }], rows: PRICE.map(r => [T(r.n), nnum(r.c0), nnum(r.c1), nnum(r.pr), `${dec(r.m0, 0)}% → <span class="neg-t">${dec(r.m1, 0)}%</span>`, `<b>${nnum(r.rec)}</b>`]) }] }) },
  { id: 'v-dead', icon: 'clock', src: ['1C', 'Excel'], t: ['Goods that do not sell', 'Sotilmayotgan tovarlar', 'Непродающиеся товары'], d: ['Money frozen in goods without sales for 120+ days.', '120 kundan beri sotilmagan molda qotib qolgan pul.', 'Деньги, замороженные в товаре без продаж 120+ дней.'],
    build: () => ({ kpis: [[['Frozen', 'Muzlagan pul', 'Заморожено'], money(DEAD_SUM)], [['Share of stock', 'Ombordagi ulushi', 'Доля склада'], pc(DEAD_SUM, STOCK) + '%'], [['Largest group', 'Eng katta guruh', 'Крупнейшая группа'], money(DEAD[0][1]), DEAD[0][0]], [['Longest without sales', 'Eng uzoq turgani', 'Дольше всего'], daysW(Math.max(...DEAD.map(r => r[2])))]],
      blocks: [{ t: 'hbars', title: ['Frozen money by group', 'Guruhlar boʻyicha muzlagan pul', 'Замороженные деньги по группам'], items: DEAD.map(r => [T(r[0]), r[1]]), unit: 'money' }, { t: 'table', title: ['Days without sales', 'Sotilmagan kunlar', 'Дней без продаж'], cols: [{ l: ['Group', 'Guruh', 'Группа'] }, { l: ['Days', 'Kun', 'Дней'], r: 1 }], rows: DEAD.map(r => [T(r[0]), r[2]]) }] }) },
  { id: 'v-types', icon: 'cart', src: ['1C', 'Kassa'], t: ['B2B and retail customers', 'B2B va chakana mijozlar', 'B2B и розничные клиенты'], d: ['Construction companies, builders, wholesale and retail: share and average check.', 'Qurilish firmalari, ustalar, ulgurji va chakana: ulushi va oʻrtacha cheki.', 'Строительные компании, мастера, опт и розница: доля и средний чек.'],
    build: F => { const rev = SALES * F.f; return { kpis: [[['B2B share', 'B2B ulushi', 'Доля B2B'], B2B + '%'], [['B2B sales', 'B2B savdo', 'Продажи B2B'], money(rev * B2B / 100)], [['Sold on credit', 'Nasiyaga savdo', 'Продажи в долг'], money(VINTEX.debts.creditSales * F.f)], [['Inactive builders', 'Nofaol ustalar', 'Неактивные мастера'], '120', ['60+ days', '60+ kun', '60+ дней']]],
      blocks: [{ t: 'donut', title: ['Sales by customer type', 'Mijoz turlari boʻyicha savdo', 'Продажи по типам клиентов'], items: TYPES.map((c, i) => [T(c[0]), rev * c[1] / 100, C[i]]), center: [T(LC.sales.l), money(rev, { short: 1 })] }, { t: 'table', title: ['Checks and average check', 'Cheklar va oʻrtacha chek', 'Чеки и средний чек'], cols: [{ l: ['Type', 'Turi', 'Тип'] }, LC.share, { l: ['Checks', 'Cheklar', 'Чеки'], r: 1 }, { l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], r: 1 }], rows: TYPES.map(c => [T(c[0]), c[1] + '%', nnum(c[2] * F.f), money(SALES * c[1] / 100 / c[2])]) }] }; } },
  { id: 'v-stores', icon: 'store', src: ['Kassa', '1C'], t: ['Store comparison', 'Doʻkonlarni solishtirish', 'Сравнение магазинов'], d: ['Two stores side by side: sales, plan, discounts and returns.', 'Ikki doʻkon yonma-yon: savdo, reja, chegirma va qaytarish.', 'Два магазина рядом: продажи, план, скидки и возвраты.'],
    build: F => { const st = STORE.map((n, i) => { const l = SELL.filter(u => u.store === i), f = l.reduce((s, u) => s + u.fact, 0), w = k => l.reduce((s, u) => s + u[k] * u.fact, 0) / f; return { n, n0: l.length, f, p: l.reduce((s, u) => s + u.plan, 0), disc: w('disc'), ret: w('ret') }; });
      return { kpis: [[LC.sales.l, money(SALES * F.f)], [['Central store share', 'Markaziy doʻkon ulushi', 'Доля центрального'], pc(st[0].f, SALES) + '%'], [['Average discount', 'Oʻrtacha chegirma', 'Средняя скидка'], pctf(avgDisc)], [['Returns', 'Qaytarish', 'Возвраты'], pctf(avgRet)]],
        blocks: [{ t: 'donut', title: ['Sales by store', 'Doʻkonlar boʻyicha savdo', 'Продажи по магазинам'], items: st.map((s, i) => [T(s.n), s.f * F.f, C[i]]), center: [T(LC.sales.l), money(SALES * F.f, { short: 1 })] },
          { t: 'table', title: ['Stores', 'Doʻkonlar', 'Магазины'], cols: [{ l: ['Store', 'Doʻkon', 'Магазин'] }, LC.sales, { l: ['% of plan', 'Reja %', '% плана'], r: 1 }, { l: ['Per manager', '1 menejerga', 'На менеджера'], r: 1 }, { l: ['Discount', 'Chegirma', 'Скидка'], r: 1 }, { l: ['Returns', 'Qaytarish', 'Возвраты'], r: 1 }], rows: st.map(s => [T(s.n), money(s.f * F.f), pc(s.f, s.p) + '%', money(s.f / s.n0 * F.per), pctf(s.disc), pctf(s.ret)]) }] }; } }
];
function lateOf(id) { return CUST.filter(c => c.mgr === id).reduce((s, c) => s + overdue(c), 0); }
