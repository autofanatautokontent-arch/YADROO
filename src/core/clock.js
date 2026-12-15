/* ==========================================================================
   Live calendar
   The sample data is written as of 9 November-month-end: "this month" in the
   data is November 2026 and the plan runs through the next month. Here every
   month name on screen is moved forward so the data's month becomes the real
   current month, and the plan's "day of month" is today's date. Dates never go
   stale as time passes.
   ========================================================================== */
const DATA_MONTH = 2026 * 12 + 10; // November 2026
const now = new Date();
export const SHIFT = Math.max(0, now.getFullYear() * 12 + now.getMonth() - DATA_MONTH);
export const TODAY = now.getDate();
export const DAYS_IN_MONTH = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

/** Moves a pack's plan to today: same pace, today's day of month. */
export function livePlan(pl) {
  if (pl._live) return;
  const pace = pl.mtd / pl.day;
  pl.day = TODAY; pl.days = DAYS_IN_MONTH; pl.mtd = pace * TODAY; pl._live = 1;
}

const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZ3 = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const RU = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const RUG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const RUP = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const RU3 = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Per UI language: token → [list, index, suffixAllowed, capitalised]. English is
// always included (some text stays English); the UI language wins on clashes (May).
const build = lang => {
  const TOK = new Map();
  const add = (list, suffix) => list.forEach((w, i) => { const sfx = suffix && w !== 'mart' && w !== 'may'; TOK.set(w, [list, i, sfx, false]); if (w !== cap(w)) TOK.set(cap(w), [list, i, sfx, true]); });
  add(EN, false); add(EN3, false);
  if (lang === 'uz') { add(UZ, true); UZ3.forEach((w, i) => TOK.set(cap(w), [UZ3, i, false, true])); }
  if (lang === 'ru') { add(RU, false); add(RUG, false); add(RUP, false); add(RU3, false); }
  const ALT = [...TOK.keys()].sort((a, b) => b.length - a.length).join('|');
  return { TOK, RE: new RegExp(`(?<![\\p{L}])(?:(\\d{4})-yil\\s)?(${ALT})(\\p{L}*)(?:(\\s)(\\d{4})|(\\s)’(\\d{2}))?`, 'gu'), HAS: new RegExp(`(?<![\\p{L}])(${ALT})`, 'u') };
};
const CACHE = {};
const forLang = lang => (CACHE[lang] = CACHE[lang] || build(lang));
const RE_UZ_DAY = /(\d{1,2})-(yan|fev|mar|apr|may|iyn|iyl|avg|sen|okt|noy|dek)(?![\p{L}])/gu;
export const hasMonth = (text, lang) => { RE_UZ_DAY.lastIndex = 0; return forLang(lang).HAS.test(text) || RE_UZ_DAY.test(text); };

export function shiftMonths(text, lang = 'en') {
  if (!SHIFT) return text;
  const { TOK, RE } = forLang(lang);
  RE_UZ_DAY.lastIndex = 0;
  let out = text.replace(RE, (m, yPre, tok, sfx, sp1, y4, sp2, y2) => {
    const t = TOK.get(tok); if (!t) return m;
    const [list, i, sfxOk, isCap] = t;
    if (sfx && !sfxOk) return m;
    const n = i + SHIFT, add = Math.floor(n / 12);
    let w = list[n % 12]; if (isCap) w = cap(w);
    return (yPre ? (+yPre + add) + '-yil ' : '') + w + sfx + (y4 ? sp1 + (+y4 + add) : '') + (y2 ? sp2 + '’' + String((+y2 + add) % 100).padStart(2, '0') : '');
  });
  out = out.replace(RE_UZ_DAY, (m, d, tok) => d + '-' + UZ3[(UZ3.indexOf(tok) + SHIFT) % 12]);
  return out;
}
