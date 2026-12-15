import { T, unitName } from './industry-packs.js';

/* ==========================================================================
   QSR — Nova Kitchen (fictional fast-food chain, 12 restaurants)
   ========================================================================== */
const QSR_UNITS = [
  ['Tashkent', 'Yunusabad', 1.72e9, 1.54e9, 30.2, 86200, 7.1], ['Tashkent', 'Chilanzar', 1.58e9, 1.55e9, 35.2, 83900, 8.4], ['Tashkent', 'Mirzo Ulugbek', 1.49e9, 1.4e9, 30.9, 88100, 7.6],
  ['Tashkent', 'Yakkasaray', 1.31e9, 1.22e9, 29.4, 91400, 6.9], ['Tashkent', 'Shaykhantahur', 1.27e9, 1.25e9, 31.1, 84700, 7.8], ['Tashkent', 'Almazar', 1.12e9, 1.14e9, 31.6, 79800, 8.1],
  ['Tashkent', 'Sergeli', 0.98e9, 1.25e9, 32.8, 76400, 9.2], ['Samarkand', 'Central', 1.21e9, 1.1e9, 30.4, 82600, 14.1], ['Samarkand', 'Siab', 0.86e9, 0.92e9, 31.9, 78200, 9.6],
  ['Bukhara', 'Central', 1.04e9, 0.94e9, 29.8, 80900, 7.3], ['Fergana', 'Central', 0.97e9, 0.98e9, 31.4, 77600, 8.0], ['Namangan', 'Central', 1.05e9, 1.02e9, 32.1, 79300, 8.8]
].map(([region, sub, fact, plan, fc, check, otime], i) => ({ id: 'q' + i, region, sub, fact, plan, fc, check, otime, staff: Math.round(fact / 2.6e7) }));

const QSR = {
  id: 'qsr', icon: 'flame', company: 'Nova Kitchen', logo: 'NK',
  name: ['Fast food & restaurants', 'Fast food va restoranlar', 'Фастфуд и рестораны'], short: ['QSR', 'QSR', 'QSR'],
  about: ['12 restaurants · 480 staff · Tashkent, Samarkand, Bukhara, Fergana, Namangan', '12 ta restoran · 480 xodim · Toshkent, Samarqand, Buxoro, Fargʻona, Namangan', '12 ресторанов · 480 сотрудников · Ташкент, Самарканд, Бухара, Фергана, Наманган'],
  pitch: ['Sales by hour, food cost, menu and delivery aggregators in one place.', 'Soatbay savdo, food cost, menyu va yetkazib berish agregatorlari — bitta joyda.', 'Продажи по часам, фудкост, меню и агрегаторы доставки — в одном месте.'],
  unitWord: ['restaurant', 'restoran', 'ресторан'], unitsWord: ['Restaurants', 'Restoranlar', 'Рестораны'],
  units: QSR_UNITS,
  kpis: [
    { k: 'rev', l: ['Revenue', 'Savdo', 'Выручка'], type: 'money', val: 14.6e9, prev: 13.9e9, amp: 0.2, yoy: 0.16, scale: 1 },
    { k: 'orders', l: ['Orders', 'Buyurtmalar', 'Заказы'], type: 'num', val: 172800, prev: 167300, amp: 0.16, yoy: 0.12, scale: 1 },
    { k: 'check', l: ['Average check', 'Oʻrtacha chek', 'Средний чек'], type: 'money', val: 84500, prev: 83100, amp: 0.06, yoy: 0.05 },
    { k: 'fc', l: ['Food cost', 'Food cost', 'Фудкост'], type: 'pct', val: 31.8, prev: 30.9, amp: -0.03, yoy: -0.02, inv: 1 }
  ],
  plan: { total: 15.8e9, mtd: 5.02e9, day: 9, days: 31 },
  roles: [
    { id: 'owner', l: ['Owner', 'Ega', 'Владелец'], scope: ['All 12 restaurants', 'Barcha 12 ta restoran', 'Все 12 ресторанов'], f: 1 },
    { id: 'manager', l: ['Restaurant manager', 'Restoran menejeri', 'Управляющий'], scope: ['Chilanzar restaurant only', 'Faqat Chilonzor restorani', 'Только ресторан Чиланзар'], f: 0.108, unit: 'q1' }
  ],
  insights: [
    { sev: 'high', icon: 'alert', title: ['Food cost at Chilanzar jumped to 35.2%', 'Chilonzorda food cost 35,2% ga chiqdi', 'Фудкост в Чиланзаре вырос до 35,2%'], text: ['Target is 30%. Beef price rose 9% and write-offs doubled last week.', 'Norma 30%. Goʻsht narxi 9% oshdi, oʻtgan hafta hisobdan chiqarish 2 baravar koʻpaydi.', 'Норма 30%. Говядина подорожала на 9%, списания за неделю выросли вдвое.'], impact: ['−82M UZS margin / month', '−82 mln soʻm marja / oy', '−82 млн сум маржи / мес.'] },
    { sev: 'opp', icon: 'trendUp', title: ['Delivery orders up 24% via Uzum Tezkor', 'Uzum Tezkor orqali buyurtmalar +24%', 'Заказы через Uzum Tezkor +24%'], text: ['After commission, delivery margin is 11 pp below dine-in. Review combo prices for delivery.', 'Komissiyadan keyin yetkazib berish marjasi zaldagidan 11 pp past. Kombo narxlarini qayta koʻring.', 'После комиссии маржа доставки на 11 п.п. ниже зала. Пересмотрите цены комбо.'], impact: ['+92M UZS potential', '+92 mln soʻm imkoniyat', '+92 млн сум потенциал'] },
    { sev: 'med', icon: 'clock', title: ['Saturday 19:00–21:00: orders take 14 min', 'Shanba 19:00–21:00: buyurtma 14 daqiqa', 'Суббота 19:00–21:00: заказ 14 минут'], text: ['Samarkand Central — target is 8 min. One cashier short at peak hours.', 'Samarqand Markaziy — norma 8 daqiqa. Eng gavjum soatda 1 kassir yetishmaydi.', 'Самарканд Центральный — норма 8 мин. В час пик не хватает одного кассира.'], impact: ['−3.1% checks at peak', 'Gavjum soatda −3,1% chek', '−3,1% чеков в час пик'] },
    { sev: 'low', icon: 'box', title: ['4 menu items sell little and earn little', 'Menyudagi 4 ta taom kam sotiladi va kam foyda beradi', '4 позиции меню мало продаются и мало зарабатывают'], text: ['Hot dog, Caesar salad, Fish burger and Milkshake — candidates to remove or reprice.', 'Hot-dog, Sezar salati, Baliqli burger va Milkshake — olib tashlash yoki narxini oʻzgartirish kerak.', 'Хот-дог, салат Цезарь, фиш-бургер и милкшейк — кандидаты на вывод или переоценку.'], impact: ['+1.4 pp margin', '+1,4 pp marja', '+1,4 п.п. маржи'] },
    { sev: 'opp', icon: 'sparkles', title: ['Lavash + drink combo lifts the check by 12%', 'Lavash + ichimlik kombosi chekni 12% oshirmoqda', 'Комбо «лаваш + напиток» поднимает чек на 12%'], text: ['Tested in 3 restaurants. Rolling it out to all 12 could add ~140M UZS a month.', '3 ta restoranda sinaldi. Barcha 12 tasiga joriy etish oyiga ~140 mln soʻm qoʻshishi mumkin.', 'Протестировано в 3 ресторанах. Во всех 12 — около +140 млн сум в месяц.'], impact: ['+140M UZS / month', '+140 mln soʻm / oy', '+140 млн сум / мес.'] }
  ],
  questions: [
    { q: ['Where did food cost rise yesterday?', 'Kecha qaysi restoranda food cost oshdi?', 'Где вчера вырос фудкост?'], kw: ['food cost', 'фудкост', 'tannarx', 'себестоим', 'xomashyo narx'], a: 'fc' },
    { q: ['Which menu items lose money?', 'Qaysi taom zarar keltiryapti?', 'Какие блюда убыточны?'], kw: ['menu', 'menyu', 'меню', 'taom', 'блюд', 'zarar', 'убыт'], a: 'menu' },
    { q: ['How much raw material do we need on Saturday?', 'Shanba kuni qancha xomashyo kerak?', 'Сколько сырья нужно на субботу?'], kw: ['raw', 'xomashyo', 'сырь', 'saturday', 'shanba', 'суббот', 'forecast', 'prognoz', 'прогноз'], a: 'prep' },
    { q: ['Is delivery profitable?', 'Yetkazib berish foydalimi?', 'Выгодна ли доставка?'], kw: ['deliver', 'yetkaz', 'достав', 'uzum', 'yandex', 'agregator', 'агрегатор'], a: 'delivery' },
    { q: ['Compare this month with last month', 'Bu oyni oʻtgan oy bilan solishtir', 'Сравни этот месяц с прошлым'], kw: ['compare', 'solishtir', 'сравни', 'last month', 'oʻtgan oy', "o'tgan oy", 'прошл'], a: 'compare' }
  ],
  answers: {
    fc: { title: ['Food cost by restaurant — yesterday', 'Restoranlar boʻyicha food cost — kecha', 'Фудкост по ресторанам — вчера'],
      text: ['Food cost rose in <b>Chilanzar (35.2%)</b> and <b>Sergeli (32.8%)</b>. The main driver is beef: purchase price +9% and 18 kg written off after a fridge failure in Chilanzar.', 'Food cost <b>Chilonzor (35,2%)</b> va <b>Sergeli (32,8%)</b> restoranlarida oshdi. Asosiy sabab — goʻsht: xarid narxi +9%, Chilonzorda muzlatkich buzilib 18 kg hisobdan chiqarilgan.', 'Фудкост вырос в <b>Чиланзаре (35,2%)</b> и <b>Сергели (32,8%)</b>. Главная причина — говядина: закупочная цена +9%, в Чиланзаре списано 18 кг из-за поломки холодильника.'],
      bullets: [['Target: 30% · chain average 31.8%', 'Norma: 30% · tarmoq oʻrtachasi 31,8%', 'Норма: 30% · среднее по сети 31,8%'], ['Recommendation: renegotiate the beef price or add a second supplier', 'Tavsiya: goʻsht narxini qayta kelishish yoki ikkinchi yetkazib beruvchi', 'Рекомендация: пересогласовать цену говядины или добавить поставщика']],
      chart: { type: 'hbars', unit: 'pct', items: () => QSR_UNITS.slice().sort((a, b) => b.fc - a.fc).slice(0, 6).map(u => [unitName(u), u.fc]) }, sources: ['iiko', '1C'], conf: 93 },
    menu: { title: ['Menu items with the lowest margin', 'Eng past marjali taomlar', 'Блюда с самой низкой маржой'],
      text: ['<b>Fish burger</b> and <b>Hot dog</b> are below 15% margin after food cost and packaging. Together they are only 3% of sales.', '<b>Baliqli burger</b> va <b>Hot-dog</b> food cost va qadoqdan keyin 15% dan kam marja beradi. Ikkalasi savdoning atigi 3% i.', '<b>Фиш-бургер</b> и <b>хот-дог</b> дают меньше 15% маржи после фудкоста и упаковки. Вместе — лишь 3% продаж.'],
      bullets: [['Raise price by 8–10% or remove from delivery menu', 'Narxni 8–10% oshirish yoki yetkazib berish menyusidan olib tashlash', 'Поднять цену на 8–10% или убрать из меню доставки'], ['Stars to promote: Lavash (beef), Combo set', 'Targʻib qilinadigan "yulduzlar": Lavash (goʻsht), Kombo set', '«Звёзды» для продвижения: лаваш (говядина), комбо-сет']],
      chart: { type: 'hbars', unit: 'pct', items: () => [[['Fish burger', 'Baliqli burger', 'Фиш-бургер'], 12.4], [['Hot dog', 'Hot-dog', 'Хот-дог'], 14.1], [['Milkshake', 'Milkshake', 'Милкшейк'], 21.6], [['Caesar salad', 'Sezar salati', 'Салат Цезарь'], 24.3], [['French fries', 'Kartoshka fri', 'Картофель фри'], 58.2]].map(([n, v]) => [T(n), v]) }, sources: ['iiko', ['Recipe cards', 'Texnologik kartalar', 'Техкарты']], conf: 90 },
    prep: { title: ['Raw material forecast — Saturday, 12 Dec', 'Xomashyo prognozi — shanba, 12-dekabr', 'Прогноз сырья — суббота, 12 декабря'],
      text: ['Expected <b>6,940 orders</b> (+18% vs a usual day). Order these quantities by Friday 18:00 for all 12 restaurants:', '<b>6 940 ta buyurtma</b> kutilmoqda (oddiy kundan +18%). 12 ta restoran uchun juma 18:00 gacha quyidagicha buyurtma bering:', 'Ожидается <b>6 940 заказов</b> (+18% к обычному дню). Закажите к пятнице 18:00 на все 12 ресторанов:'],
      table: { cols: [['Ingredient', 'Xomashyo', 'Сырьё'], ['Need', 'Kerak', 'Нужно'], ['In stock', 'Omborda', 'На складе']], rows: [[['Beef', 'Goʻsht', 'Говядина'], '420 kg', '260 kg'], [['Chicken', 'Tovuq', 'Курица'], '380 kg', '310 kg'], [['Lavash bread', 'Lavash noni', 'Лаваш'], '3 600', '2 100'], [['Potatoes', 'Kartoshka', 'Картофель'], '610 kg', '540 kg'], [['Buns', 'Bulochka', 'Булочки'], '2 900', '3 200']] },
      bullets: [['Forecast accuracy on past Saturdays: 94%', 'Oʻtgan shanbalar boʻyicha prognoz aniqligi: 94%', 'Точность прогноза по прошлым субботам: 94%']], sources: ['iiko', ['Sales history', 'Savdo tarixi', 'История продаж']], conf: 88, tag: ['Forecast', 'Prognoz', 'Прогноз'] },
    delivery: { title: ['Net margin by sales channel', 'Savdo kanallari boʻyicha sof marja', 'Чистая маржа по каналам продаж'],
      text: ['Delivery is <b>27% of sales</b>. After aggregator commission, its margin is <b>11 pp lower</b> than dine-in. Own delivery is the most profitable delivery channel.', 'Yetkazib berish savdoning <b>27% i</b>. Agregator komissiyasidan keyin uning marjasi zaldagidan <b>11 pp past</b>. Eng foydali yetkazish kanali — oʻz yetkazib berishimiz.', 'Доставка — <b>27% продаж</b>. После комиссии агрегаторов её маржа на <b>11 п.п. ниже</b> зала. Самый выгодный канал доставки — собственная.'],
      bullets: [['Commission rates in this demo are illustrative', 'Demo: komissiya stavkalari shartli', 'Демо: ставки комиссий условные']],
      chart: { type: 'hbars', unit: 'pct', items: () => [[['Dine-in', 'Zalda', 'В зале'], 41.2], [['Takeaway', 'Olib ketish', 'Навынос'], 39.8], [['Own delivery', 'Oʻz yetkazishimiz', 'Своя доставка'], 33.5], ['Uzum Tezkor', 30.1], ['Yandex Eats', 29.4]].map(([n, v]) => [T(n), v]) }, sources: ['iiko', 'Uzum Tezkor', 'Yandex Eats'], conf: 91 }
  },
  connectors: [['iiko', ['POS & warehouse', 'Kassa va ombor', 'Касса и склад'], 'ok'], ['R-Keeper', ['POS', 'Kassa', 'Касса'], 'off'], ['Poster', ['Cloud POS', 'Bulutli kassa', 'Облачная касса'], 'off'], ['Jowi', ['POS', 'Kassa', 'Касса'], 'off'], ['Uzum Tezkor', ['Delivery', 'Yetkazib berish', 'Доставка'], 'ok'], ['Yandex Eats', ['Delivery (incl. Express24)', 'Yetkazib berish (Express24 bilan)', 'Доставка (вкл. Express24)'], 'warn'], ['1C', ['Accounting', 'Buxgalteriya', 'Бухгалтерия'], 'ok'], ['Google Sheets', ['Plans & budgets', 'Reja va byudjet', 'Планы и бюджеты'], 'ok']],
  rules: [
    { n: ['Food cost above', 'Food cost chegaradan oshsa', 'Фудкост выше'], v: 32, u: '%', on: 1 },
    { n: ['Hourly sales below normal by', 'Soatlik savdo odatdagidan past', 'Почасовые продажи ниже нормы на'], v: 25, u: '%', on: 1 },
    { n: ['Order time longer than', 'Buyurtma vaqti uzoq', 'Время заказа дольше'], v: 10, u: ['min', 'daq', 'мин'], on: 1 },
    { n: ['Daily write-offs above', 'Kunlik hisobdan chiqarish', 'Списания за день выше'], v: 2, u: ['M UZS', 'mln soʻm', 'млн сум'], on: 0 },
    { n: ['Month plan below', 'Oylik reja bajarilishi past', 'Выполнение плана ниже'], v: 90, u: '%', on: 1 }
  ],
  daily: { sales: 486e6, d: 6.2, checks: 5760, best: 'q0', bestP: 112, worst: 'q6', worstP: 78, alert: ['Chilanzar: food cost 35.2% (target 32%)', 'Chilonzor: food cost 35,2% (norma 32%)', 'Чиланзар: фудкост 35,2% (норма 32%)'], ai: ['Saturday: order 15% more beef than usual.', 'Shanba kuni goʻshtni odatdagidan 15% koʻp buyurtma qiling.', 'На субботу закажите говядины на 15% больше обычного.'] },
  recipients: [['Owner', 'Ega', 'Владелец'], ['Finance director', 'Moliya direktori', 'Финансовый директор'], ['Restaurant managers (12)', 'Restoran menejerlari (12)', 'Управляющие (12)']]
};

export { QSR_UNITS, QSR };
