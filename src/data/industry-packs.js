import { G } from '../core/registry.js';
import { LS } from '../core/utils.js';
import { S } from '../core/state.js';

/* ==========================================================================
   Industry packs — QSR · FMCG · Retail (phase 1)
   All money is stored in UZS (soʻm). Text is trilingual: [en, uz, ru].
   Demo companies are fictional.
   ========================================================================== */
/* Workspace to open: ?ws=<id> or #<id> in the link (#dunyo works in the claude.ai
   artifact viewer, which drops query strings), else the build's default (VITE_WS, used for a
   client's own demo link), else the last one chosen, else Yasa Home. */
const PILOT_IDS = ['yasa', 'dunyo', 'vintex'];
const WS_HASH = typeof location === 'undefined' ? null : (location.hash.match(/^#([a-z]+)$/) || [])[1];
const WS_URL = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('ws') || (PILOT_IDS.includes(WS_HASH) ? WS_HASH : null);
const WS_FORCE = WS_URL || import.meta.env.VITE_WS || null;
S.industry = WS_FORCE || LS.get('industry2', 'yasa');
if (WS_FORCE) LS.set('industry2', WS_FORCE);
S.cur = LS.get('cur', 'uzs');
S.role = LS.get('role', 'owner');
const RATE = 12084; // CBU official rate, 05.12.2026 (demo conversion)
const T = a => Array.isArray(a) ? (a[{ en: 0, uz: 1, ru: 2 }[S.lang]] ?? a[0]) : a;
const dec = (x, d = 1) => { let s = Number(x).toFixed(d); if (d > 0) s = s.replace(/\.?0+$/, ''); return S.lang === 'en' ? s : s.replace('.', ','); };
const nnum = v => { const s = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, S.lang === 'en' ? ',' : ' '); return s; };
const pctf = (v, d = 1) => dec(v, d) + '%';
const UNITS = [[1e9, ['B', 'mlrd', 'млрд']], [1e6, ['M', 'mln', 'млн']], [1e3, ['K', 'ming', 'тыс.']]];
function scaleUnit(v) { const a = Math.abs(v); for (const [k, u] of UNITS) if (a >= k) return [v / k, T(u)]; return [v, '']; }
function money(uzs, o = {}) {
  const usd = S.cur === 'usd', v = usd ? uzs / RATE : uzs;
  const [n, u] = scaleUnit(v), d = o.d ?? (Math.abs(n) >= 100 ? 0 : 1);
  const body = S.lang === 'en' ? dec(n, d) + u : dec(n, d) + (u ? ' ' + u : '');
  if (usd) return '$' + body;
  if (o.short) return body;
  return S.lang === 'en' ? 'UZS ' + body : body + ' ' + T(['', 'soʻm', 'сум']);
}
const moneyAxis = v => { const usd = S.cur === 'usd', x = usd ? v / RATE : v; if (!x) return '0'; const [n, u] = scaleUnit(x); return (usd ? '$' : '') + dec(n, Math.abs(n) >= 10 ? 0 : 1) + (S.lang === 'en' ? u : (u ? ' ' + u : '')); };
const curLabel = () => S.cur === 'usd' ? 'USD' : T(['UZS', 'soʻm', 'сум']);
const MO = { en: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], uz: ['Dek', 'Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy'], ru: ['Дек', 'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя'] };
const months = () => MO[S.lang] || MO.en;
const SEAS = [1.06, 0.9, 0.9, 0.96, 0.98, 1.0, 0.99, 1.01, 1.02, 0.99, 1.0, 1.0];
function ser(val, prev, amp, yoy, k = 1) {
  const cur = SEAS.map((s, i) => val * (1 - amp * (1 - i / 11)) * (1 + (s - 1) * k));
  cur[10] = prev; cur[11] = val;
  return { cur, py: cur.map((v, i) => v / (1 + yoy) * (1 + (((i * 7) % 5) - 2) * 0.006)) };
}
const PLACE = {
  Tashkent: ['Tashkent', 'Toshkent', 'Ташкент'], Samarkand: ['Samarkand', 'Samarqand', 'Самарканд'], Bukhara: ['Bukhara', 'Buxoro', 'Бухара'], Fergana: ['Fergana', 'Fargʻona', 'Фергана'], Namangan: ['Namangan', 'Namangan', 'Наманган'], Andijan: ['Andijan', 'Andijon', 'Андижан'], Khorezm: ['Khorezm', 'Xorazm', 'Хорезм'], Navoi: ['Navoi', 'Navoiy', 'Навои'], Kashkadarya: ['Kashkadarya', 'Qashqadaryo', 'Кашкадарья'],
  Yunusabad: ['Yunusabad', 'Yunusobod', 'Юнусабад'], Chilanzar: ['Chilanzar', 'Chilonzor', 'Чиланзар'], 'Mirzo Ulugbek': ['Mirzo Ulugbek', 'Mirzo Ulugʻbek', 'Мирзо-Улугбек'], Sergeli: ['Sergeli', 'Sergeli', 'Сергели'], Yakkasaray: ['Yakkasaray', 'Yakkasaroy', 'Яккасарай'], Shaykhantahur: ['Shaykhantahur', 'Shayxontohur', 'Шайхантахур'], Almazar: ['Almazar', 'Olmazor', 'Алмазар'],
  Central: ['Central', 'Markaziy', 'Центральный'], Siab: ['Siab', 'Siyob', 'Сиаб'], Kattakurgan: ['Kattakurgan', 'Kattaqoʻrgʻon', 'Каттакурган'], Kogon: ['Kogon', 'Kogon', 'Каган'], Gijduvan: ['Gijduvan', 'Gʻijduvon', 'Гиждуван'], Kokand: ['Kokand', 'Qoʻqon', 'Коканд'], Chust: ['Chust', 'Chust', 'Чуст'], Asaka: ['Asaka', 'Asaka', 'Асака'], Urgench: ['Urgench', 'Urganch', 'Ургенч'], Khiva: ['Khiva', 'Xiva', 'Хива'], Karshi: ['Karshi', 'Qarshi', 'Карши'], Shakhrisabz: ['Shakhrisabz', 'Shahrisabz', 'Шахрисабз'],
  'Tashkent region': ['Tashkent region', 'Toshkent viloyati', 'Ташкентская обл.'], 'Tashkent city': ['Tashkent city', 'Toshkent shahri', 'г. Ташкент'], 'Fergana valley': ['Fergana valley', 'Fargʻona vodiysi', 'Ферганская долина']
};
const pn = k => T(PLACE[k] || [k, k, k]);
const unitName = u => u.name ? T(u.name) : (u.sub ? pn(u.region) + ' · ' + pn(u.sub) : pn(u.region));

/* ---------- shared vocabulary ---------- */
const W = {
  plan: ['Plan', 'Reja', 'План'], fact: ['Actual', 'Fakt', 'Факт'], pctPlan: ['% of plan', 'Reja %', '% плана'],
  vsLast: ['vs last month', 'oʻtgan oyga nisbatan', 'к прошлому месяцу'], thisYear: ['This year', 'Joriy yil', 'Этот год'], lastYear: ['Last year', 'Oʻtgan yil', 'Прошлый год'],
  monthly12: ['Monthly · last 12 months', 'Oylik · oxirgi 12 oy', 'По месяцам · 12 месяцев'], nov: ['November 2026', 'Noyabr 2026', 'Ноябрь 2026'], dec: ['December 2026', 'Dekabr 2026', 'Декабрь 2026'],
  sources: ['Sources', 'Manbalar', 'Источники'], conf: ['Confidence', 'Ishonch', 'Уверенность'], high: ['High', 'Yuqori', 'Высокая'], med: ['Medium', 'Oʻrtacha', 'Средняя']
};

export { PILOT_IDS, RATE, T, dec, nnum, pctf, UNITS, scaleUnit, money, moneyAxis, curLabel, MO, months, SEAS, ser, PLACE, pn, unitName, W };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { T, W, dec });
