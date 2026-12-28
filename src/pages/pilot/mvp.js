import { G } from '../../core/registry.js';
import { $, $$ } from '../../core/utils.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { downloadFile } from '../../core/table.js';
import { MVP } from '../../core/mvp.js';
import { SHIFT, hasMonth, livePlan, shiftMonths } from '../../core/clock.js';
import { T } from '../../data/industry-packs.js';
import { IND, P } from '../../data/retail-nova-retail.js';
import { renderTopbar } from '../../layout/shell.js';

/* ==========================================================================
   MVP mode: the app opens straight into a pilot client workspace (Yasa Home by default,
   ?ws=dunyo for Dunyo Family) (other
   industries and Expert mode stay available), with a live sync status and real
   CSV export. ?full=1 brings back the full multi-industry demo.
   ========================================================================== */
if (MVP) {
  if (!IND[S.industry]) S.industry = 'yasa';

  /* ---------- Live sync status ---------- */
  const SYNC = { at: Date.now() - 2 * 60e3, busy: false };
  const ago = () => {
    const m = Math.floor((Date.now() - SYNC.at) / 60e3);
    return m < 1 ? T(['just now', 'hozirgina', 'только что']) : T([`${m} min ago`, `${m} daq oldin`, `${m} мин назад`]);
  };
  G.syncChip = () => P().sample ? `<span class="sync-chip" data-noi18n><span class="sd"></span><span class="sc-t">${T(['Sample data', 'Namuna maʼlumot', 'Пример данных'])}</span></span>` : `<button class="sync-chip ${SYNC.busy ? 'busy' : ''}" data-a="mvpSync" data-noi18n data-tip="${T(['Connected systems are refreshed every 15 minutes', 'Ulangan tizimlar har 15 daqiqada yangilanadi', 'Подключённые системы обновляются каждые 15 минут'])}"><span class="sd ${SYNC.busy ? 'warn' : 'ok'}"></span><span class="sc-t">${SYNC.busy ? T(['Syncing…', 'Sinxronlanmoqda…', 'Синхронизация…']) : T(['Synced', 'Sinxronlangan', 'Синхронизировано']) + ' · ' + ago()}</span></button>`;
  const paintSync = () => { const b = $('.sync-chip'); if (b) b.outerHTML = G.syncChip(); };
  setInterval(paintSync, 30e3);
  A.mvpSync = () => {
    if (SYNC.busy) return;
    SYNC.busy = true; paintSync();
    const systems = P().connectors.filter(c => c[2] === 'ok').map(c => c[0]);
    setTimeout(() => {
      SYNC.busy = false; SYNC.at = Date.now(); paintSync();
      toast(T(['Data refreshed', 'Maʼlumotlar yangilandi', 'Данные обновлены']), { type: 'success', sub: systems.join(' · ') });
    }, 1600);
  };

  /* ---------- Real export: tables on the current page → CSV (opens in Excel) ---------- */
  A.xExport = () => {
    const tables = $$('#view table');
    if (!tables.length) { toast(T(['No tables on this page', 'Bu sahifada jadval yoʻq', 'На странице нет таблиц']), { type: 'info' }); return; }
    const cell = s => `"${String(s).replace(/\s+/g, ' ').trim().replace(/"/g, '""')}"`;
    const csv = tables.map(t => $$('tr', t).map(r => $$('th,td', r).map(c => cell(c.textContent)).join(';')).join('\r\n')).join('\r\n\r\n');
    const name = P().company.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (S.params[0] || S.route) + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    downloadFile(name, '\ufeff' + csv, 'text/csv;charset=utf-8').then(ok => ok
      ? toast(T(['Excel file downloaded', 'Excel fayl yuklab olindi', 'Excel-файл скачан']), { type: 'success', sub: name })
      : toast(T(['The file was not saved', 'Fayl saqlanmadi', 'Файл не сохранён']), { type: 'warn' }));
  };


  G.repaintTopbar = renderTopbar;
}

/* ---------- Screen text: live months (always) + one company (MVP) ----------
   Months: the sample data is dated November 2026; core/clock.js moves every month
   name forward to the real calendar and puts the plan on today's date.
   Company: Expert-mode tools were written for a sample retail chain; in MVP mode
   every name, domain and schema on screen is the selected company's own. */
Object.values(IND).forEach(p => p.plan && livePlan(p.plan));
const orgRules = () => {
  const c = P().company, sl = c.toLowerCase().replace(/[^a-z0-9]+/g, ''), dash = c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return [[/YADROO Demo Enterprise/g, 'YADROO'], [/Nova Retail Group/g, c], [/Nova Retail(?! Group)/g, c], [/novaretail\.(uz|local)/g, sl + '.$1'],
    [/\bnova-retail\b/g, dash], [/\bnova([-_])/g, sl + '$1'], [/\bdemo-(•+)/g, '$1'], [/Demo placeholder/g, '••••••••']];
};
const ORG_NEEDS = /Nova Retail|Demo Enterprise|novaretail|\bnova[-_]|demo-•|Demo placeholder/;
const DONE = new WeakMap(); // node → text this pass produced (so a month is never moved twice)
const fixStr = (str, rules) => {
  let o = str;
  if (rules && ORG_NEEDS.test(o)) for (const [re, to] of rules) o = o.replace(re, to);
  if (SHIFT && hasMonth(o, S.lang)) o = shiftMonths(o, S.lang);
  return o;
};
const fixText = (t, rules) => { if (DONE.get(t) === t.data) return; const o = fixStr(t.data, rules); if (o !== t.data) t.data = o; DONE.set(t, t.data); };
const ATTRS = ['value', 'placeholder', 'data-v', 'data-tip', 'title', 'aria-label'];
const fixEl = (x, rules) => {
  const seen = DONE.get(x) || {};
  for (const a of ATTRS) { const v = x.getAttribute(a); if (v && seen[a] !== v) { const o = fixStr(v, rules); if (o !== v) x.setAttribute(a, o); seen[a] = o; } }
  if (x.tagName === 'INPUT' && x.value && seen.$v !== x.value) { const o = fixStr(x.value, rules); if (o !== x.value) x.value = o; seen.$v = o; }
  DONE.set(x, seen);
};
const fixNode = (n, rules) => {
  if (n.nodeType === 3) return fixText(n, rules);
  if (n.nodeType !== 1 || n.closest('script,style')) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let x = n; x; x = w.nextNode()) x.nodeType === 3 ? fixText(x, rules) : fixEl(x, rules);
};
if (SHIFT || MVP) {
  const run = list => {
    const rules = MVP ? orgRules() : null;
    for (const m of list) {
      if (m.type === 'characterData') fixNode(m.target, rules);
      else if (m.type === 'attributes') fixEl(m.target, rules);
      else m.addedNodes.forEach(n => fixNode(n, rules));
    }
  };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  fixNode(document.body, MVP ? orgRules() : null);
}

export { MVP };
