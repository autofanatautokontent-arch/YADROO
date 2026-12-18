import { esc } from '../../core/utils.js';
import { T, money, nnum, pctf, unitName } from '../../data/industry-packs.js';
import { IND } from '../../data/retail-nova-retail.js';
import { REPORTS, planBuild } from '../executive/reports.js';
import { SYS_ALL, SYS_COLOR } from '../executive/connections.js';

/* ==========================================================================
   Pilot workspace — Dunyo Family (family clothing store + Dunyo Kids branch)
   Estimated numbers for the first meeting with the owner, built around the
   figures the team gave: ~1.5–1.6 bn UZS sales a month, ~20% conversion,
   30–35% gross margin. Systems: REGOS ERP + POS and warehouse, Tass Vision
   traffic counter, HR bot, Console (ERP add-on), Excel, Instagram, loyalty bot.
   They are replaced by real data once these systems are connected read-only.
   ========================================================================== */
const STORE = [['Dunyo Family', 'Dunyo Family', 'Dunyo Family'], ['Dunyo Kids', 'Dunyo Kids', 'Dunyo Kids']];
const AVG_CHECK = 318e3;

/* name, ru, store, fact, plan, conversion %, items per check, late arrivals */
const DF_SELL = [
  ['Gulnoza Ergasheva', 'Гулноза Эргашева', 0, 198e6, 190e6, 24.5, 2.4, 0],
  ['Dilnoza Yusupova', 'Дилноза Юсупова', 0, 186e6, 180e6, 22.8, 2.3, 1],
  ['Kamola Rashidova', 'Камола Рашидова', 0, 179e6, 185e6, 21.9, 2.2, 1],
  ['Aziz Normatov', 'Азиз Норматов', 0, 171e6, 175e6, 20.4, 2.0, 2],
  ['Malika Tursunova', 'Малика Турсунова', 0, 165e6, 170e6, 19.6, 2.1, 1],
  ['Sardor Xolmatov', 'Сардор Холматов', 0, 152e6, 175e6, 16.1, 1.7, 6],
  ['Jahongir Rahimov', 'Жахонгир Рахимов', 0, 139e6, 165e6, 14.2, 1.6, 7],
  ['Feruza Abdullayeva', 'Феруза Абдуллаева', 1, 134e6, 125e6, 25.8, 2.8, 0],
  ['Nodira Qosimova', 'Нодира Касимова', 1, 122e6, 120e6, 23.9, 2.6, 2],
  ['Zarina Mirzayeva', 'Зарина Мирзаева', 1, 114e6, 125e6, 21.0, 2.3, 3]
].map(([nm, ru, store, fact, plan, conv, upt, late], i) => {
  const deals = Math.round(fact / AVG_CHECK);
  return { id: 'd' + i, name: [nm, nm, ru], store, fact, plan, conv, upt, late, deals, leads: Math.round(deals / conv * 100) };
});

/* category, share of sales %, gross margin % */
const DF_CAT = [
  [['Women’s clothing', 'Ayollar kiyimi', 'Женская одежда'], 29, 33.0],
  [['Kids’ clothing', 'Bolalar kiyimi', 'Детская одежда'], 24, 37.5],
  [['Men’s clothing', 'Erkaklar kiyimi', 'Мужская одежда'], 23, 30.0],
  [['Footwear', 'Poyabzal', 'Обувь'], 13, 28.0],
  [['Accessories & underwear', 'Aksessuar va ichki kiyim', 'Аксессуары и бельё'], 7, 42.0],
  [['Home textile', 'Uy tekstili', 'Домашний текстиль'], 4, 36.0]
];
/* hour band, share of visitors %, conversion % — Tass Vision + REGOS POS */
const DF_HOURS = [
  [['10:00–12:00', '10:00–12:00', '10:00–12:00'], 9, 26.0],
  [['12:00–15:00', '12:00–15:00', '12:00–15:00'], 22, 23.0],
  [['15:00–18:00', '15:00–18:00', '15:00–18:00'], 27, 21.0],
  [['18:00–21:00', '18:00–21:00', '18:00–21:00'], 34, 15.8],
  [['21:00–22:00', '21:00–22:00', '21:00–22:00'], 8, 18.0]
];
/* product, sizes missing, asked by customers / week, days without stock */
const DF_OOS = [
  [['Kids’ winter jacket “Snow”', 'Bolalar qishki kurtkasi “Snow”', 'Детская зимняя куртка «Snow»'], '4–8', 21, 9],
  [['Men’s down jacket', 'Erkaklar puxovigi', 'Мужской пуховик'], 'M, L', 14, 6],
  [['Women’s coat, classic', 'Ayollar paltosi, klassik', 'Женское пальто, классика'], '44, 46', 11, 5],
  [['School uniform set', 'Maktab formasi toʻplami', 'Комплект школьной формы'], '128–140', 9, 12],
  [['Kids’ winter boots', 'Bolalar qishki botinkasi', 'Детские зимние ботинки'], '28–31', 8, 4]
];
/* group, stock at cost, days in stock */
const DF_DEAD = [
  [['Summer dresses & sarafans', 'Yozgi koʻylak va sarafanlar', 'Летние платья и сарафаны'], 128e6, 165],
  [['Men’s shorts & T-shirts', 'Erkaklar shorti va futbolkalari', 'Мужские шорты и футболки'], 94e6, 150],
  [['Sandals & summer shoes', 'Sandal va yozgi poyabzal', 'Сандалии и летняя обувь'], 81e6, 140],
  [['Light autumn jackets', 'Yengil kuzgi kurtkalar', 'Лёгкие осенние куртки'], 67e6, 128],
  [['Swimwear', 'Suzish kiyimlari', 'Купальники'], 50e6, 190]
];
const DF_LOYAL = [[['With loyalty card', 'Sodiqlik kartasi bilan', 'С картой лояльности'], 452e3], [['Without card', 'Kartasiz', 'Без карты'], 251e3]];
const storeName = u => T(STORE[u.store]);

const DUNYO = {
  id: 'dunyo', pilot: 1, icon: 'tag', company: 'Dunyo Family', logo: 'DF', bot: '@DunyoFamilyYadrooBot',
  name: ['Family clothing store', 'Oilaviy kiyim doʻkoni', 'Семейный магазин одежды'], short: ['Clothing', 'Kiyim', 'Одежда'],
  about: ['Family clothing store + Dunyo Kids branch · 10 sales consultants · 34 staff · REGOS, Tass Vision, HR bot', 'Oilaviy kiyim doʻkoni + Dunyo Kids filiali · 10 ta sotuvchi-konsultant · 34 xodim · REGOS, Tass Vision, HR bot', 'Семейный магазин одежды + филиал Dunyo Kids · 10 продавцов-консультантов · 34 сотрудника · REGOS, Tass Vision, HR-бот'],
  pitch: ['Traffic, sales, stock, staff and loyalty in one place — REGOS, Tass Vision, HR bot and the loyalty bot together.', 'Tashrif, savdo, ombor, xodimlar va sodiqlik — REGOS, Tass Vision, HR bot va sodiqlik boti bitta ekranda.', 'Трафик, продажи, склад, персонал и лояльность — REGOS, Tass Vision, HR-бот и бот лояльности вместе.'],
  unitWord: ['sales consultant', 'sotuvchi-konsultant', 'продавец-консультант'], unitsWord: ['Sales consultants', 'Sotuvchi-konsultantlar', 'Продавцы-консультанты'],
  units: DF_SELL,
  user: { name: ['Kurbanov Mirshohid', 'Kurbanov Mirshohid', 'Курбанов Миршохид'], initials: 'KM' },
  aiTopics: ['sales, traffic and conversion, stock, sellers, staff and loyalty', 'savdo, tashrif va konversiya, ombor, sotuvchilar, xodimlar va sodiqlik', 'продажи, трафик и конверсия, склад, продавцы, персонал и лояльность'],
  dailyWord: ['Checks', 'Cheklar', 'Чеки'],
  kpis: [
    { k: 'rev', l: ['Sales', 'Savdo', 'Продажи'], type: 'money', val: 1.56e9, prev: 1.48e9, amp: 0.24, yoy: 0.14, scale: 1 },
    { k: 'gp', l: ['Gross profit', 'Yalpi foyda', 'Валовая прибыль'], type: 'money', val: 522e6, prev: 491e6, amp: 0.24, yoy: 0.13, scale: 1 },
    { k: 'conv', l: ['Visitor → buyer conversion', 'Tashrif → xarid konversiyasi', 'Конверсия посетитель → покупатель'], type: 'pct', val: 20.1, prev: 21.3, amp: -0.02, yoy: 0.02 },
    { k: 'check', l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], type: 'money', val: AVG_CHECK, prev: 309e3, amp: 0.06, yoy: 0.08 }
  ],
  plan: { total: 1.61e9, mtd: 0.45e9, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Owner', 'Rahbar', 'Руководитель'], scope: ['Both stores, warehouse and team', 'Ikkala doʻkon, ombor va jamoa', 'Оба магазина, склад и команда'], f: 1 },
    { id: 'rep', l: ['Sales consultant', 'Sotuvchi-konsultant', 'Продавец-консультант'], scope: ['Gulnoza Ergasheva — own results only', 'Gulnoza Ergasheva — faqat oʻz natijasi', 'Гулноза Эргашева — только свои результаты'], f: 198 / 1560, unit: 'd0' }
  ],
  insights: [
    { sev: 'high', icon: 'eye', sys: ['Tass Vision', 'REGOS POS', 'HR bot'], title: ['Evening visitors buy far less: 15.8% vs 22.6% during the day', 'Kechki xaridorlar kam sotib olmoqda: 15,8% va kunduzi 22,6%', 'Вечерние посетители покупают реже: 15,8% против 22,6% днём'], text: ['34% of all visitors come between 18:00 and 21:00 (Tass Vision), but only 4 of 7 consultants are on shift then (HR bot). Customers leave without help.', 'Barcha tashrifchilarning 34% i 18:00–21:00 da keladi (Tass Vision), lekin bu vaqtda 7 ta sotuvchidan faqat 4 tasi smenada (HR bot). Mijozlar yordamsiz chiqib ketmoqda.', '34% посетителей приходят с 18:00 до 21:00 (Tass Vision), а на смене в это время только 4 из 7 консультантов (HR-бот). Клиенты уходят без помощи.'], impact: ['+110M UZS potential / month', '+110 mln soʻm imkoniyat / oy', '+110 млн сум потенциал / мес.'] },
    { sev: 'high', icon: 'box', sys: ['REGOS ERP', 'REGOS POS'], title: ['27 bestsellers are missing popular sizes', '27 ta xit tovarning ommabop oʻlchamlari tugagan', 'У 27 хитов продаж закончились ходовые размеры'], text: ['Kids’ winter jackets 4–8 years and men’s down jackets M/L have been out of stock for 6–9 days. Customers asked for them about 60 times a week.', 'Bolalar qishki kurtkasi 4–8 yosh va erkaklar puxovigi M/L 6–9 kundan beri omborda yoʻq. Mijozlar haftasiga 60 martaga yaqin soʻrashgan.', 'Детских зимних курток 4–8 лет и мужских пуховиков M/L нет на складе 6–9 дней. Покупатели спрашивали их около 60 раз в неделю.'], impact: ['−85M UZS lost sales / month', '−85 mln soʻm yoʻqotilgan savdo / oy', '−85 млн сум упущенных продаж / мес.'] },
    { sev: 'med', icon: 'clock', sys: ['REGOS ERP', 'Excel'], title: ['420M UZS of summer stock has not sold for 120+ days', '420 mln soʻmlik yozgi tovar 120 kundan beri sotilmayapti', 'Летний товар на 420 млн сум не продаётся 120+ дней'], text: ['That is 18% of all stock at cost. Dresses, shorts and sandals take warehouse space and cash before the winter season.', 'Bu tannarx boʻyicha butun omborning 18% i. Koʻylak, shorti va sandallar qishki mavsum oldidan joy va pulni band qilib turibdi.', 'Это 18% всего склада по себестоимости. Платья, шорты и сандалии занимают место и деньги перед зимним сезоном.'], impact: ['420M UZS frozen', '420 mln soʻm muzlagan', '420 млн сум заморожено'] },
    { sev: 'opp', icon: 'star', sys: ['Sodiqlik boti', 'REGOS POS'], title: ['Loyalty members spend 1.8× more per check', 'Sodiqlik aʼzolari bir chekka 1,8 baravar koʻp sarflaydi', 'Участники программы лояльности тратят в 1,8 раза больше за чек'], text: ['452K vs 251K UZS. Only 33% of checks carry a loyalty card, and 2,140 members have not bought for 90+ days.', '452 ming va 251 ming soʻm. Cheklarning atigi 33% ida sodiqlik kartasi bor, 2 140 aʼzo 90 kundan beri xarid qilmagan.', '452 тыс. против 251 тыс. сум. Карта есть лишь в 33% чеков, а 2 140 участников не покупали 90+ дней.'], impact: ['+60M UZS / month', '+60 mln soʻm / oy', '+60 млн сум / мес.'] },
    { sev: 'opp', icon: 'sparkles', sys: ['REGOS ERP', 'Instagram'], title: ['Kids’ clothing: best margin (37.5%), smallest ad budget', 'Bolalar kiyimi: eng yuqori marja (37,5%), eng kam reklama', 'Детская одежда: лучшая маржа (37,5%), меньше всего рекламы'], text: ['Dunyo Kids converts 21.9% of visitors, and kids’ posts get 2.3× more Instagram messages — yet kids get only 15% of the Instagram budget.', 'Dunyo Kids tashrifchilarning 21,9% ini xaridorga aylantiradi, bolalar postlari Instagramda 2,3 baravar koʻp xabar oladi — lekin Instagram byudjetining atigi 15% i bolalarga.', 'Dunyo Kids превращает в покупателей 21,9% посетителей, детские посты получают в 2,3 раза больше сообщений — но на детей идёт лишь 15% бюджета Instagram.'], impact: ['+1.2 pp margin', '+1,2 pp marja', '+1,2 п.п. маржи'] }
  ],
  questions: [
    { q: ['Which consultant sells the least and why?', 'Qaysi sotuvchi eng kam sotyapti va nega?', 'Какой продавец продаёт меньше всех и почему?'], kw: ['seller', 'consultant', 'sotuvchi', 'продав', 'konsultant', 'eng kam', 'least'], a: 'sellers' },
    { q: ['Why did conversion drop this month?', 'Nega bu oy konversiya tushdi?', 'Почему упала конверсия в этом месяце?'], kw: ['conversion', 'konversiya', 'конверс', 'tashrif', 'visitor', 'посетит', 'tass', 'nega', 'why'], a: 'conv' },
    { q: ['Which sizes are out of stock?', 'Qaysi oʻlchamlar tugab qolgan?', 'Какие размеры закончились?'], kw: ['size', 'oʻlcham', 'размер', 'tugad', 'tugab', 'stock', 'ombor', 'склад', 'qoldiq'], a: 'oos' },
    { q: ['Which goods are not selling?', 'Qaysi tovarlar sotilmayapti?', 'Какие товары не продаются?'], kw: ['dead', 'sotilmay', 'не продаю', 'yotib', 'неликвид', 'chegirma', 'скидк'], a: 'dead' },
    { q: ['Does the loyalty program pay off?', 'Sodiqlik dasturi oʻzini oqlayaptimi?', 'Окупается ли программа лояльности?'], kw: ['loyalty', 'sodiqlik', 'лояльн', 'karta', 'карт', 'bonus', 'бонус'], a: 'loyal' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', 'прошл'], a: 'compare' }
  ],
  answers: {
    sellers: { title: ['Sales consultants — November', 'Sotuvchi-konsultantlar — noyabr', 'Продавцы-консультанты — ноябрь'],
      text: ['<b>Jahongir Rahimov (84% of plan)</b> and <b>Sardor Xolmatov (87%)</b> are the lowest. They convert 14–16% of the customers they serve (team 21%), sell 1.6–1.7 items per check, and were late 6–7 times in November (HR bot).', '<b>Jahongir Rahimov (reja 84%)</b> va <b>Sardor Xolmatov (87%)</b> eng past. Ular xizmat koʻrsatgan mijozlarning 14–16% iga sotadi (jamoa 21%), bir chekda 1,6–1,7 ta tovar va noyabrda 6–7 marta ishga kechikkan (HR bot).', 'Ниже всех <b>Жахонгир Рахимов (84% плана)</b> и <b>Сардор Холматов (87%)</b>. Они продают 14–16% обслуженных клиентов (команда — 21%), 1,6–1,7 товара в чеке и опоздали 6–7 раз в ноябре (HR-бот).'],
      table: { cols: [['Consultant', 'Sotuvchi', 'Продавец'], ['Store', 'Doʻkon', 'Магазин'], ['% of plan', 'Reja %', '% плана'], ['Conversion', 'Konversiya', 'Конверсия'], ['Items / check', 'Tovar / chek', 'Товаров / чек'], ['Late', 'Kechikish', 'Опоздания']], rows: () => DF_SELL.slice().sort((a, b) => a.fact / a.plan - b.fact / b.plan).map(u => [esc(unitName(u)), storeName(u), Math.round(u.fact / u.plan * 100) + '%', pctf(u.conv), String(u.upt).replace('.', T(['.', ',', ','])), u.late]) },
      bullets: [['Recommendation: pair Jahongir and Sardor with Gulnoza for the evening shift, and set a goal of 2+ items per check', 'Tavsiya: Jahongir va Sardorni kechki smenada Gulnoza bilan juftlang va bir chekka 2+ tovar maqsadini qoʻying', 'Рекомендация: поставьте Жахонгира и Сардора на вечернюю смену в паре с Гулнозой и задайте цель 2+ товара в чеке']],
      sources: ['REGOS POS', 'Tass Vision', 'HR bot'], conf: 93 },
    conv: { title: ['Why conversion fell from 21.3% to 20.1%', 'Nega konversiya 21,3% dan 20,1% ga tushdi', 'Почему конверсия упала с 21,3% до 20,1%'],
      text: ['Visitors grew 9% (Tass Vision), mostly in the <b>evening</b>, when only 4 of 7 consultants work. Evening conversion is <b>15.8%</b>. A second reason is <b>missing sizes</b> in winter jackets.', 'Tashrifchilar 9% ga koʻpaydi (Tass Vision), asosan <b>kechqurun</b>, bu vaqtda 7 ta sotuvchidan faqat 4 tasi ishlaydi. Kechki konversiya <b>15,8%</b>. Ikkinchi sabab — qishki kurtkalarda <b>oʻlchamlar yoʻq</b>.', 'Посетителей стало на 9% больше (Tass Vision), в основном <b>вечером</b>, когда работают 4 из 7 консультантов. Вечерняя конверсия — <b>15,8%</b>. Вторая причина — <b>нет размеров</b> зимних курток.'],
      chart: { type: 'hbars', unit: 'pct', items: () => DF_HOURS.map(([n, , c]) => [T(n), c]) },
      bullets: [['The chart shows conversion by time of day', 'Grafikda kun vaqti boʻyicha konversiya', 'На графике — конверсия по времени дня'], ['Move 2 consultants to the 14:00–22:00 shift', '2 ta sotuvchini 14:00–22:00 smenasiga oʻtkazing', 'Переведите 2 консультантов на смену 14:00–22:00']],
      sources: ['Tass Vision', 'REGOS POS', 'HR bot'], conf: 92 },
    oos: { title: ['Bestsellers with missing sizes', 'Oʻlchamlari tugagan xit tovarlar', 'Хиты продаж без ходовых размеров'],
      text: ['<b>27 bestsellers</b> are missing popular sizes. The 5 biggest losses are below: customers asked for them about <b>60 times a week</b>.', '<b>27 ta xit tovarning</b> ommabop oʻlchamlari tugagan. Eng katta 5 tasi quyida: mijozlar ularni haftasiga <b>60 martaga yaqin</b> soʻrashgan.', 'У <b>27 хитов</b> закончились ходовые размеры. 5 самых крупных потерь ниже: их спрашивали около <b>60 раз в неделю</b>.'],
      table: { cols: [['Product', 'Tovar', 'Товар'], ['Sizes', 'Oʻlcham', 'Размеры'], ['Asked / week', 'Soʻrov / hafta', 'Запросов / нед.'], ['Days out', 'Yoʻq, kun', 'Нет, дней']], rows: () => DF_OOS.map(r => [T(r[0]), r[1], r[2], r[3]]) },
      bullets: [['Reorder kids’ jackets 4–8 years and men’s M/L today — winter demand peaks in the next 3 weeks', 'Bolalar kurtkasi 4–8 yosh va erkaklar M/L ni bugun qayta buyurtma qiling — qishki talab keyingi 3 haftada choʻqqiga chiqadi', 'Закажите детские куртки 4–8 лет и мужские M/L сегодня — пик зимнего спроса в ближайшие 3 недели']],
      sources: ['REGOS ERP', 'REGOS POS'], conf: 95 },
    dead: { title: ['Stock not sold for 120+ days', '120 kundan beri sotilmagan tovar', 'Товар без продаж 120+ дней'],
      text: ['<b>420M UZS</b> at cost — 18% of the warehouse. Most of it is the summer collection.', 'Tannarx boʻyicha <b>420 mln soʻm</b> — omborning 18% i. Asosan yozgi kolleksiya.', '<b>420 млн сум</b> по себестоимости — 18% склада. В основном летняя коллекция.'],
      table: { cols: [['Group', 'Guruh', 'Группа'], ['Stock at cost', 'Tannarxda', 'По себестоимости'], ['Days in stock', 'Omborda, kun', 'На складе, дней']], rows: () => DF_DEAD.map(r => [T(r[0]), money(r[1]), r[2]]) },
      bullets: [['Run a −30% sale for loyalty members first, then move the rest to Dunyo Kids and Instagram', 'Avval sodiqlik aʼzolariga −30% aksiya qiling, qolganini Dunyo Kids va Instagram orqali soting', 'Сначала распродажа −30% для участников программы, остаток — через Dunyo Kids и Instagram']],
      sources: ['REGOS ERP', 'Excel'], conf: 94 },
    loyal: { title: ['Loyalty program: average check', 'Sodiqlik dasturi: oʻrtacha chek', 'Программа лояльности: средний чек'],
      text: ['Card holders spend <b>452K UZS</b> per check, others <b>251K</b>. But only <b>33%</b> of checks carry a card: cashiers do not always offer it.', 'Karta egalari bir chekka <b>452 ming soʻm</b>, boshqalar <b>251 ming</b> sarflaydi. Lekin cheklarning atigi <b>33%</b> ida karta bor: kassirlar har doim taklif qilmaydi.', 'Владельцы карт тратят <b>452 тыс. сум</b> за чек, остальные — <b>251 тыс.</b> Но карта есть лишь в <b>33%</b> чеков: кассиры не всегда предлагают.'],
      chart: { type: 'hbars', unit: 'money', items: () => DF_LOYAL.map(([n, v]) => [T(n), v]) },
      bullets: [['Ask for the card at every check, and send 2,140 inactive members a personal offer through the bot', 'Har bir chekda kartani soʻrang va botdan 2 140 ta nofaol aʼzoga shaxsiy taklif yuboring', 'Спрашивайте карту на каждом чеке и отправьте 2 140 неактивным участникам личное предложение через бот']],
      sources: ['Sodiqlik boti', 'REGOS POS'], conf: 91 }
  },
  connectors: [
    ['REGOS ERP', ['Goods, purchasing & finance', 'Tovar, xarid va moliya', 'Товары, закупки и финансы'], 'ok'],
    ['REGOS POS', ['Checks & payments, 2 stores', 'Cheklar va toʻlovlar, 2 doʻkon', 'Чеки и оплаты, 2 магазина'], 'ok'],
    ['REGOS Ombor', ['Stock & sizes by store', 'Doʻkonlar boʻyicha qoldiq va oʻlchamlar', 'Остатки и размеры по магазинам'], 'ok'],
    ['Tass Vision', ['Visitor counter at the doors', 'Eshikdagi tashrif hisoblagich', 'Счётчик посетителей на входе'], 'ok'],
    ['HR bot', ['Telegram: attendance & shifts', 'Telegram: davomat va smenalar', 'Telegram: посещаемость и смены'], 'ok'],
    ['Sodiqlik boti', ['Members, points & offers', 'Aʼzolar, ballar va takliflar', 'Участники, баллы и предложения'], 'ok'],
    ['Console', ['ERP add-on: extra reports', 'ERP qoʻshimcha dasturi: hisobotlar', 'Дополнение к ERP: отчёты'], 'ok'],
    ['Excel', ['Plans, budgets & manual reports', 'Reja, byudjet va qoʻlda hisobotlar', 'Планы, бюджеты и ручные отчёты'], 'ok'],
    ['Instagram', ['Ads & messages (Meta)', 'Reklama va xabarlar (Meta)', 'Реклама и сообщения (Meta)'], 'warn']
  ],
  connNote: ['Pilot: Dunyo Family’s REGOS, Tass Vision, HR bot and loyalty bot connect read-only — through an API or a database copy. Nothing in them is changed.', 'Pilot: Dunyo Family’ning REGOS, Tass Vision, HR bot va sodiqlik boti faqat oʻqish rejimida ulanadi — API yoki bazadan nusxa orqali. Ulardagi hech narsa oʻzgarmaydi.', 'Пилот: REGOS, Tass Vision, HR-бот и бот лояльности Dunyo Family подключаются только на чтение — через API или копию базы. В них ничего не меняется.'],
  rules: [
    { n: ['Hourly conversion below', 'Soatlik konversiya past boʻlsa', 'Конверсия за час ниже'], v: 15, u: '%', on: 1 },
    { n: ['Bestseller size out of stock', 'Xit tovar oʻlchami tugasa', 'Закончился размер хита'], v: 1, u: ['pcs', 'ta', 'шт.'], on: 1 },
    { n: ['Consultant late for work by', 'Sotuvchi ishga kechiksa', 'Продавец опоздал на'], v: 15, u: ['min', 'daq', 'мин'], on: 1 },
    { n: ['Daily sales below plan by', 'Kunlik savdo rejadan past', 'Продажи дня ниже плана на'], v: 20, u: '%', on: 1 },
    { n: ['Discount on a check above', 'Chekdagi chegirma oshsa', 'Скидка в чеке больше'], v: 25, u: '%', on: 1 },
    { n: ['Goods without sales for', 'Tovar sotilmasa', 'Товар без продаж'], v: 90, u: ['days', 'kun', 'дн.'], on: 0 }
  ],
  daily: { sales: 52e6, d: 6.2, checks: 164, best: 'd7', bestP: 112, worst: 'd6', worstP: 79,
    extra: [['🚪', ['Tass Vision: 812 visitors · conversion 20.2%', 'Tass Vision: 812 ta tashrif · konversiya 20,2%', 'Tass Vision: 812 посетителей · конверсия 20,2%']], ['👥', ['HR bot: 32 of 34 at work, 2 were late', 'HR bot: 34 kishidan 32 tasi ishda, 2 kishi kechikdi', 'HR-бот: на работе 32 из 34, 2 опоздали']]],
    alert: ['Kids’ winter jacket 4–8 years: out of stock, asked 4 times today', 'Bolalar qishki kurtkasi 4–8 yosh: omborda yoʻq, bugun 4 marta soʻrashdi', 'Детская зимняя куртка 4–8 лет: нет на складе, сегодня спросили 4 раза'],
    ai: ['Put 2 more consultants on the floor after 18:00 — that is when 34% of visitors come.', '18:00 dan keyin zalga yana 2 ta sotuvchi qoʻying — tashrifchilarning 34% i aynan shu vaqtda keladi.', 'После 18:00 выведите в зал ещё 2 консультантов — в это время приходят 34% посетителей.'] },
  recipients: [['Owner — Kurbanov Mirshohid', 'Rahbar — Kurbanov Mirshohid', 'Руководитель — Курбанов Миршохид'], ['Store managers (2)', 'Doʻkon boshqaruvchilari (2)', 'Управляющие магазинами (2)'], ['Purchasing & warehouse', 'Xarid va ombor', 'Закупки и склад']],
  users: [[['Kurbanov Mirshohid (you)', 'Kurbanov Mirshohid (siz)', 'Курбанов Миршохид (вы)'], 'owner', 'mirshohid.k', 'KM'], ['Gulnoza Ergasheva', 'rep', 'gulnoza.e'], ['Feruza Abdullayeva', 'rep', 'feruza.a'], ['Dilnoza Yusupova', 'rep', 'dilnoza.y']],
  roi: { rev: 1560, margin: 33.5, grow: 4, save: 0.6, hours: 40, rate: 80, price: 4,
    why: [['More consultants in the evening: +2 pp conversion ≈ +100M UZS a month', 'Kechqurun koʻproq sotuvchi: konversiya +2 pp ≈ oyiga +100 mln soʻm', 'Больше консультантов вечером: +2 п.п. конверсии ≈ +100 млн сум в месяц'], ['Bestseller sizes always in stock', 'Xit tovar oʻlchamlari doim omborda', 'Ходовые размеры хитов всегда в наличии'], ['Dead stock sold before the season turns', 'Yotib qolgan tovar mavsum oʻtmasdan sotiladi', 'Неликвид продаётся до смены сезона'], ['Owner stops building Excel reports by hand', 'Rahbar Excel hisobotlarini qoʻlda yigʻmaydi', 'Руководитель не собирает отчёты в Excel вручную']] }
};
IND.dunyo = DUNYO;

/* ---------- Dunyo reports ---------- */
const dnum = (v, F) => nnum(v * F.f);
const C = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--cref)', 'var(--n500)'];
REPORTS.dunyo = [
  { id: 'd-sell', plan: 1, icon: 'users', src: ['REGOS POS', 'Tass Vision', 'HR bot'], t: ['Consultants: plan and discipline', 'Sotuvchilar: reja va intizom', 'Продавцы: план и дисциплина'], d: ['Plan, conversion, items per check and lateness for each consultant.', 'Har bir sotuvchining rejasi, konversiyasi, bir chekdagi tovar soni va kechikishlari.', 'План, конверсия, товаров в чеке и опоздания каждого продавца.'],
    build: F => ({ ...planBuild(F), extra: { t: 'table', span: 2, title: ['REGOS POS + HR bot: results and discipline', 'REGOS POS + HR bot: natija va intizom', 'REGOS POS + HR-бот: результат и дисциплина'], note: ['Lateness comes from the HR bot; checks from REGOS POS.', 'Kechikish — HR botdan, cheklar — REGOS POSdan.', 'Опоздания — из HR-бота, чеки — из REGOS POS.'],
      cols: [{ l: ['Consultant', 'Sotuvchi', 'Продавец'] }, { l: ['Store', 'Doʻkon', 'Магазин'] }, { l: ['Customers served', 'Xizmat koʻrsatilgan', 'Обслужено'], r: 1 }, { l: ['Checks', 'Cheklar', 'Чеки'], r: 1 }, { l: ['Conversion', 'Konversiya', 'Конверсия'], r: 1 }, { l: ['Items / check', 'Tovar / chek', 'Товаров / чек'], r: 1 }, { l: ['Late for work', 'Ishga kechikish', 'Опоздания'], r: 1 }],
      rows: DF_SELL.slice().sort((a, b) => b.conv - a.conv).map(u => [esc(unitName(u)), storeName(u), nnum(u.leads * F.per), nnum(u.deals * F.per), `<span class="${u.conv < 17 ? 'warn-t' : ''}">${pctf(u.conv)}</span>`, `<span class="${u.upt < 1.8 ? 'neg-t' : ''}">${String(u.upt).replace('.', T(['.', ',', ',']))}</span>`, `<span class="${u.late >= 5 ? 'neg-t' : ''}">${u.late}</span>`]) } }) },
  { id: 'd-traffic', icon: 'eye', src: ['Tass Vision', 'REGOS POS'], t: ['Traffic & conversion (Tass Vision)', 'Tashrif va konversiya (Tass Vision)', 'Трафик и конверсия (Tass Vision)'], d: ['How many people came in, how many bought, and at what time of day customers are lost.', 'Nechta odam kirdi, nechtasi xarid qildi va kunning qaysi vaqtida mijozlar yoʻqoladi.', 'Сколько людей зашло, сколько купило и в какое время теряются клиенты.'],
    build: F => ({ kpis: [[['Visitors', 'Tashrifchilar', 'Посетители'], dnum(24400, F)], [['Checks', 'Cheklar', 'Чеки'], dnum(4910, F)], [['Conversion', 'Konversiya', 'Конверсия'], pctf(20.1)], [['Busiest hours', 'Eng gavjum vaqt', 'Часы пик'], '18:00–21:00', ['34% of visitors', 'tashrifning 34% i', '34% посетителей']]],
      blocks: [{ t: 'funnel', span: 2, title: ['From the door to the cash desk — November', 'Eshikdan kassagacha — noyabr', 'От входа до кассы — ноябрь'], note: ['Share of the previous step on the right', 'Oʻngda — oldingi bosqichdan ulush', 'Справа — доля от предыдущего шага'], stages: [[['Came in (Tass Vision)', 'Kirdi (Tass Vision)', 'Зашли (Tass Vision)'], 24400], [['Served by a consultant', 'Sotuvchi yondashdi', 'Подошёл консультант'], 14600], [['Fitting room', 'Kiyib koʻrdi', 'Примерочная'], 8900], [['Bought (REGOS POS)', 'Xarid qildi (REGOS POS)', 'Купили (REGOS POS)'], 4910]].map(s => [s[0], s[1] * F.f]) },
        { t: 'hbars', title: ['Conversion by time of day', 'Kun vaqti boʻyicha konversiya', 'Конверсия по времени дня'], items: DF_HOURS.map(([n, , c]) => [T(n), c]), unit: 'pct' },
        { t: 'hbars', title: ['Share of visitors by time of day', 'Kun vaqti boʻyicha tashrif ulushi', 'Доля посетителей по времени дня'], items: DF_HOURS.map(([n, s]) => [T(n), s]), unit: 'pct' }] }) },
  { id: 'd-stores', icon: 'building', src: ['REGOS POS', 'Tass Vision'], t: ['Dunyo Family vs Dunyo Kids', 'Dunyo Family va Dunyo Kids', 'Dunyo Family и Dunyo Kids'], d: ['Both stores side by side: sales, traffic, conversion and average check.', 'Ikkala doʻkon yonma-yon: savdo, tashrif, konversiya va oʻrtacha chek.', 'Оба магазина рядом: продажи, трафик, конверсия и средний чек.'],
    build: F => { const st = [[STORE[0], 1.19e9, 18600, 3640, 1.24e9], [STORE[1], 0.37e9, 5800, 1270, 0.37e9]];
      return { kpis: [[['Sales', 'Savdo', 'Продажи'], money(1.56e9 * F.f)], [['Dunyo Kids share', 'Dunyo Kids ulushi', 'Доля Dunyo Kids'], '24%'], [['Best conversion', 'Eng yuqori konversiya', 'Лучшая конверсия'], pctf(21.9), STORE[1]], [['Sales per m²', '1 m² ga savdo', 'Продажи на м²'], money(1.56e9 / 780)]],
        blocks: [{ t: 'donut', title: ['Sales by store', 'Doʻkonlar boʻyicha savdo', 'Продажи по магазинам'], items: st.map((s, i) => [T(s[0]), s[1] * F.f, C[i]]), center: [T(['Sales', 'Savdo', 'Продажи']), money(1.56e9 * F.f, { short: 1 })] },
          { t: 'table', title: ['Stores', 'Doʻkonlar', 'Магазины'], cols: [{ l: ['Store', 'Doʻkon', 'Магазин'] }, { l: ['Sales', 'Savdo', 'Продажи'], r: 1 }, { l: ['Visitors', 'Tashrif', 'Посетители'], r: 1 }, { l: ['Conversion', 'Konversiya', 'Конверсия'], r: 1 }, { l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], r: 1 }, { l: ['% of plan', 'Reja %', '% плана'], r: 1 }],
            rows: st.map(s => [T(s[0]), money(s[1] * F.f), nnum(s[2] * F.f), pctf(s[3] / s[2] * 100), money(s[1] / s[3]), Math.round(s[1] / s[4] * 100) + '%']) }] }; } },
  { id: 'd-cat', icon: 'pie', src: ['REGOS ERP', 'REGOS POS'], t: ['Categories & margin', 'Kategoriyalar va marja', 'Категории и маржа'], d: ['What sells, what earns, and how much is given away in discounts.', 'Nima sotiladi, nima foyda beradi va chegirmaga qancha ketadi.', 'Что продаётся, что зарабатывает и сколько уходит на скидки.'],
    build: F => { const rev = 1.56e9 * F.f; return { kpis: [[['Gross margin', 'Yalpi marja', 'Валовая маржа'], pctf(33.5)], [['Best margin', 'Eng yuqori marja', 'Лучшая маржа'], '42%', ['Accessories & underwear', 'Aksessuar va ichki kiyim', 'Аксессуары и бельё']], [['Average check', 'Oʻrtacha chek', 'Средний чек'], money(AVG_CHECK)], [['Discounts', 'Chegirmalar', 'Скидки'], pctf(6.8), ['of sales', 'savdodan', 'от продаж']]],
      blocks: [{ t: 'donut', title: ['Sales by category', 'Kategoriyalar boʻyicha savdo', 'Продажи по категориям'], items: DF_CAT.map((c, i) => [T(c[0]), rev * c[1] / 100, C[i]]), center: [T(['Sales', 'Savdo', 'Продажи']), money(rev, { short: 1 })] },
        { t: 'hbars', title: ['Gross margin by category', 'Kategoriyalar boʻyicha yalpi marja', 'Валовая маржа по категориям'], items: DF_CAT.slice().sort((a, b) => b[2] - a[2]).map(c => [T(c[0]), c[2]]), unit: 'pct' }] }; } },
  { id: 'd-stock', icon: 'box', src: ['REGOS Ombor', 'REGOS ERP', 'Excel'], t: ['Warehouse & sizes', 'Ombor va oʻlchamlar', 'Склад и размеры'], d: ['Stock value and turnover, bestsellers with missing sizes, and goods that do not sell.', 'Ombor qiymati va aylanmasi, oʻlchami tugagan xit tovarlar va sotilmayotgan tovarlar.', 'Стоимость и оборачиваемость склада, хиты без размеров и неликвид.'],
    build: () => ({ kpis: [[['Stock at cost', 'Ombor (tannarxda)', 'Склад по себестоимости'], money(2.35e9)], [['Turnover', 'Aylanma', 'Оборачиваемость'], T(['68 days', '68 kun', '68 дней'])], [['Bestsellers missing sizes', 'Oʻlchami tugagan xitlar', 'Хиты без размеров'], '27'], [['No sales 120+ days', '120+ kun sotilmagan', 'Без продаж 120+ дней'], money(420e6)]],
      blocks: [{ t: 'table', title: ['Missing sizes', 'Tugagan oʻlchamlar', 'Закончившиеся размеры'], cols: [{ l: ['Product', 'Tovar', 'Товар'] }, { l: ['Sizes', 'Oʻlcham', 'Размеры'] }, { l: ['Asked / week', 'Soʻrov / hafta', 'Запросов / нед.'], r: 1 }, { l: ['Days out', 'Yoʻq, kun', 'Нет, дней'], r: 1 }], rows: DF_OOS.map(r => [T(r[0]), r[1], r[2], `<span class="${r[3] >= 6 ? 'neg-t' : 'warn-t'}">${r[3]}</span>`]) },
        { t: 'table', title: ['Not selling (120+ days)', 'Sotilmayotgan (120+ kun)', 'Не продаётся (120+ дней)'], cols: [{ l: ['Group', 'Guruh', 'Группа'] }, { l: ['Stock at cost', 'Tannarxda', 'По себестоимости'], r: 1 }, { l: ['Days', 'Kun', 'Дней'], r: 1 }], rows: DF_DEAD.map(r => [T(r[0]), money(r[1]), r[2]]) }] }) },
  { id: 'd-loyal', icon: 'star', src: ['Sodiqlik boti', 'REGOS POS', 'Instagram'], t: ['Customers & loyalty bot', 'Mijozlar va sodiqlik boti', 'Клиенты и бот лояльности'], d: ['Loyalty members, how much more they spend, and who to bring back this week.', 'Sodiqlik aʼzolari, ular qancha koʻp sarflaydi va bu hafta kimni qaytarish kerak.', 'Участники программы, насколько больше они тратят и кого вернуть на этой неделе.'],
    build: () => { const seg = [[['Active (bought in 30 days)', 'Faol (30 kunda xarid)', 'Активные (покупка за 30 дней)'], 3260], [['Bought 31–90 days ago', '31–90 kun oldin xarid', 'Покупали 31–90 дней назад'], 3080], [['Inactive 90+ days', '90+ kun nofaol', 'Неактивные 90+ дней'], 2140], [['New this month', 'Shu oy yangi', 'Новые за месяц'], 420]];
      return { kpis: [[['Loyalty members', 'Sodiqlik aʼzolari', 'Участники программы'], nnum(8900)], [['Checks with a card', 'Kartali cheklar', 'Чеки с картой'], '33%'], [['Check with card', 'Kartali chek', 'Чек с картой'], money(452e3), ['without: 251K', 'kartasiz: 251 ming', 'без карты: 251 тыс.']], [['Instagram followers', 'Instagram obunachilar', 'Подписчики Instagram'], nnum(38500)]],
        blocks: [{ t: 'donut', title: ['Members by group', 'Guruhlar boʻyicha aʼzolar', 'Участники по группам'], items: seg.map((s, i) => [T(s[0]), s[1], C[i]]), center: [T(['Members', 'Aʼzolar', 'Участники']), nnum(8900)], unit: 'num' },
          { t: 'table', title: ['Who to bring back this week', 'Bu hafta kimni qaytarish kerak', 'Кого вернуть на этой неделе'], cols: [{ l: ['Group', 'Guruh', 'Группа'] }, { l: ['People', 'Soni', 'Кол-во'], r: 1 }, { l: ['What to offer', 'Nima taklif qilish', 'Что предложить'] }],
            rows: [[['Inactive 90+ days', '90+ kun nofaol', 'Неактивные 90+ дней'], 2140, ['Double points for a week', 'Bir hafta ikki baravar ball', 'Двойные баллы на неделю']], [['Bought kids’ clothes in autumn', 'Kuzda bolalar kiyimi olgan', 'Покупали детское осенью'], 1180, ['Winter collection for kids', 'Bolalar qishki kolleksiyasi', 'Зимняя детская коллекция']], [['Birthdays in December', 'Dekabrda tugʻilgan kun', 'Дни рождения в декабре'], 640, ['Birthday gift −15%', 'Tugʻilgan kun sovgʻasi −15%', 'Подарок −15% ко дню рождения']]].map(r => [T(r[0]), nnum(r[1]), T(r[2])]) }] }; } },
  { id: 'd-staff', icon: 'clock', src: ['HR bot', 'Tass Vision'], t: ['Staff & shifts (HR bot)', 'Xodimlar va smenalar (HR bot)', 'Персонал и смены (HR-бот)'], d: ['Attendance and lateness by role — and whether there are enough people at peak hours.', 'Lavozimlar boʻyicha davomat va kechikish — gavjum vaqtda odam yetarlimi.', 'Посещаемость и опоздания по ролям — и хватает ли людей в часы пик.'],
    build: () => ({ kpis: [[['Staff', 'Xodimlar', 'Сотрудники'], '34'], [['Attendance', 'Davomat', 'Посещаемость'], pctf(95.2)], [['Late arrivals (November)', 'Kechikishlar (noyabr)', 'Опоздания (ноябрь)'], '29'], [['Visitors per consultant, 18–21', '18–21 da 1 sotuvchiga tashrif', 'Посетителей на продавца, 18–21'], '68', ['day: 31', 'kunduzi: 31', 'днём: 31']]],
      blocks: [{ t: 'table', title: ['By role', 'Lavozimlar boʻyicha', 'По ролям'], cols: [{ l: ['Role', 'Lavozim', 'Роль'] }, { l: ['Staff', 'Xodim', 'Сотр.'], r: 1 }, { l: ['Attendance', 'Davomat', 'Посещаемость'], r: 1 }, { l: ['Late', 'Kechikish', 'Опоздания'], r: 1 }],
        rows: [[['Sales consultants', 'Sotuvchi-konsultantlar', 'Продавцы-консультанты'], 10, 93.8, 23], [['Cashiers', 'Kassirlar', 'Кассиры'], 5, 97.4, 2], [['Warehouse', 'Omborchilar', 'Кладовщики'], 4, 96.0, 2], [['Store managers', 'Doʻkon boshqaruvchilari', 'Управляющие'], 2, 99.0, 0], [['Merchandisers', 'Merchandayzerlar', 'Мерчендайзеры'], 3, 95.5, 1], [['Security & cleaning', 'Qoʻriqlash va tozalik', 'Охрана и уборка'], 6, 96.8, 1], [['Office (accounting, SMM)', 'Ofis (buxgalteriya, SMM)', 'Офис (бухгалтерия, SMM)'], 4, 98.2, 0]].map(r => [T(r[0]), r[1], `<span class="${r[2] < 95 ? 'warn-t' : ''}">${pctf(r[2])}</span>`, r[3]]) },
        { t: 'hbars', title: ['Consultants on the floor by time of day', 'Kun vaqti boʻyicha zaldagi sotuvchilar', 'Консультантов в зале по времени дня'], note: ['HR bot + Tass Vision', 'HR bot + Tass Vision', 'HR-бот + Tass Vision'], items: [['10:00–12:00', 6], ['12:00–15:00', 7], ['15:00–18:00', 6], ['18:00–21:00', 4], ['21:00–22:00', 3]], unit: 'num' }] }) }
];

/* ---------- connectors for the wizard ---------- */
SYS_ALL.splice(SYS_ALL.findIndex(s => s[0] === '1C'), 0, ['REGOS ERP', 'dunyo'], ['REGOS POS', 'dunyo'], ['Tass Vision', 'dunyo'], ['Sodiqlik boti', 'dunyo'], ['Console', 'dunyo']);
Object.assign(SYS_COLOR, { 'REGOS ERP': '#0E7490', 'REGOS POS': '#0891B2', 'REGOS Ombor': '#155E75', 'Tass Vision': '#4F46E5', 'Sodiqlik boti': '#DB2777', Console: '#475569', Excel: '#1D6F42' });

export { DUNYO, DF_SELL, DF_CAT };
