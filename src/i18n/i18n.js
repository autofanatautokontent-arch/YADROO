import { G } from '../core/registry.js';
import { LS } from '../core/utils.js';
import { S } from '../core/state.js';
import { A } from '../core/actions.js';
import { toast } from '../core/toasts.js';
import { closeDrawer, closeModal, closePop, hideTip } from '../core/overlays.js';

/* ==========================================================================
   i18n — English / Oʻzbekcha
   Code renders English; in Uzbek mode a MutationObserver translates every
   text node and UI attribute through an exact dictionary, number-aware
   templates, sentence rules and place names. Rich text uses L(en, uz).
   ========================================================================== */
S.lang = LS.get('lang', 'uz');
const UZ = {};      // exact phrase → Uzbek
const UZT = {};     // shape with {} for numbers → Uzbek with {0},{1}…
const UZR = [];     // [RegExp, (match, ...groups) => string]
const UZN = [];     // place names [english, uzbek]
const RU = {};      // exact phrase → Russian (shell + Expert-mode basics)
const ruLoad = raw => raw.split('\n').forEach(l => { const i = l.indexOf('|'); if (i > 0) RU[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
const I18N = { collect: false, missing: new Set(), skip: new Set(), out: new Set() };
const L = (en, uz) => S.lang === 'uz' ? uz : en;
const NUMRE = /[−+-]?\$?\d+(?:,\d{3})*(?:\.\d+)?(?:[KMB](?![a-z])|%|×)?/g;
const MON = { Jan: ['yan', 'yanvar'], Feb: ['fev', 'fevral'], Mar: ['mar', 'mart'], Apr: ['apr', 'aprel'], May: ['may', 'may'], Jun: ['iyn', 'iyun'], Jul: ['iyl', 'iyul'], Aug: ['avg', 'avgust'], Sep: ['sen', 'sentabr'], Oct: ['okt', 'oktabr'], Nov: ['noy', 'noyabr'], Dec: ['dek', 'dekabr'] };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function trDate(t) {
  let m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/); if (m) return cap(MON[m[1]][0]);
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/); if (m) return cap(MON[m[1]][1]) + ' ' + m[2];
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})$/); if (m) return m[2] + '-' + MON[m[1]][0];
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/); if (m) return m[2] + '-' + MON[m[1]][1] + ', ' + m[3];
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{1,2}:\d{2}(?: [AP]M)?)$/); if (m) return m[2] + '-' + MON[m[1]][0] + ', ' + m[3];
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) ’(\d{2})$/); if (m) return cap(MON[m[1]][0]) + ' ’' + m[2];
  return null;
}
function trCore(t) {
  if (UZ[t] != null) return UZ[t];
  const d = trDate(t); if (d) return d;
  const nums = [], shape = t.replace(NUMRE, x => { nums.push(x); return '{}'; });
  if (nums.length && UZT[shape] != null) return UZT[shape].replace(/\{(\d)\}/g, (_, k) => nums[+k] ?? '');
  for (const [re, fn] of UZR) { const m = t.match(re); if (m) return fn(...m); }
  return null;
}
const trSub = x => { const r = trCore(x); return r == null ? names(x) : names(r); };
function names(s) { for (const [re, b] of UZN) { re.lastIndex = 0; if (re.test(s)) { re.lastIndex = 0; s = s.replace(re, b); } } return s; }
const addNames = pairs => pairs.forEach(([a, b]) => { if (a !== b) UZN.push([new RegExp('\\b' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), b]); });
function tr(raw) {
  if (S.lang === 'en' || raw == null) return raw;
  raw = String(raw); const t = raw.trim();
  if (!t || !/[A-Za-z]/.test(t) || I18N.out.has(t) || (S.lang === 'ru' ? /[\u0400-\u04FF]/ : /[ʻʼ]/).test(t)) return raw;
  if (S.lang === 'ru') { const o = RU[t]; if (o == null || o === t) return raw; I18N.out.add(o); const k = raw.indexOf(t); return raw.slice(0, k) + o + raw.slice(k + t.length); }
  let out = trCore(t);
  if (out == null) { out = names(t); if (out === t && I18N.collect && /[a-z]{2}/.test(t) && !I18N.skip.has(t)) I18N.missing.add(t); }
  else out = names(out);
  if (out === t) return raw;
  I18N.out.add(out);
  const i = raw.indexOf(t);
  return raw.slice(0, i) + out + raw.slice(i + t.length);
}
const NO_I18N = 'script,style,pre,code,textarea,.console,.conn-log,.mono,.formula,.code-area,[data-noi18n]';
const I18N_ATTRS = ['placeholder', 'data-tip', 'title', 'aria-label'];
function trText(n) { const p = n.parentElement; if (!p || p.closest(NO_I18N)) return; const v = n.nodeValue, o = tr(v); if (o !== v) n.nodeValue = o; }
function trAttrs(el) { if (el.closest && el.closest('[data-noi18n]')) return; for (const a of I18N_ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const o = tr(v); if (o !== v) el.setAttribute(a, o); } } }
function trTree(root) {
  if (S.lang === 'en' || !root) return;
  if (root.nodeType === 3) return trText(root);
  if (root.nodeType !== 1) return;
  if (root.matches && root.matches(NO_I18N)) return;
  trAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: n => { if (n.nodeType === 1 && n.matches(NO_I18N)) { if (/^(TEXTAREA|INPUT)$/.test(n.tagName)) trAttrs(n); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; } });
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) trText(n); else trAttrs(n); }
}
const i18nObs = new MutationObserver(muts => {
  if (S.lang === 'en') return;
  for (const m of muts) {
    if (m.type === 'childList') m.addedNodes.forEach(trTree);
    else if (m.type === 'characterData') trText(m.target);
    else if (m.type === 'attributes') trAttrs(m.target);
  }
});
function i18nStart() {
  i18nObs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  document.documentElement.lang = S.lang;
  if (S.lang !== 'en') trTree(document.body);
}
function setLang(l) {
  if (l === S.lang) return;
  S.lang = l; LS.set('lang', l); document.documentElement.lang = l;
  const wasWelcome = !!document.querySelector('.overlay .welcome'); closePop(); closeDrawer(); closeModal(true); hideTip();
  G.renderSidebar(); G.renderTopbar(); G.route();
  if (typeof G.TOUR !== 'undefined' && G.TOUR.on) G.tourPanel();
  if (l !== 'en') trTree(document.body);
  if (wasWelcome) G.showWelcome();
  toast(G.T(['Language: English', 'Til: Oʻzbekcha', 'Язык: русский']), { type: 'info', timeout: 1800 });
}
A.setLang = el => setLang(el.dataset.v);
A.setLangSel = el => setLang(el.value);
const langSeg = () => `<div class="seg lang-seg" role="group" aria-label="Language" data-noi18n><button class="${S.lang === 'en' ? 'on' : ''}" data-a="setLang" data-v="en" aria-label="English">EN</button><button class="${S.lang === 'uz' ? 'on' : ''}" data-a="setLang" data-v="uz" aria-label="Oʻzbekcha">UZ</button><button class="${S.lang === 'ru' ? 'on' : ''}" data-a="setLang" data-v="ru" aria-label="Русский">RU</button></div>`;

export { UZ, UZT, UZR, UZN, RU, ruLoad, I18N, L, NUMRE, MON, cap, trDate, trCore, trSub, names, addNames, tr, NO_I18N, I18N_ATTRS, trText, trAttrs, trTree, i18nObs, i18nStart, setLang, langSeg };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { L });
