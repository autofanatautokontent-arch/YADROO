import { G } from '../../core/registry.js';
import { $, $$ } from '../../core/utils.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { MVP } from '../../core/mvp.js';
import { T } from '../../data/industry-packs.js';
import { IND, P } from '../../data/retail-nova-retail.js';
import { renderTopbar } from '../../layout/shell.js';

/* ==========================================================================
   MVP mode: the app opens straight into the Yasa Home pilot workspace (other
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
  G.syncChip = () => `<button class="sync-chip ${SYNC.busy ? 'busy' : ''}" data-a="mvpSync" data-noi18n data-tip="${T(['Connected systems are refreshed every 15 minutes', 'Ulangan tizimlar har 15 daqiqada yangilanadi', 'Подключённые системы обновляются каждые 15 минут'])}"><span class="sd ${SYNC.busy ? 'warn' : 'ok'}"></span><span class="sc-t">${SYNC.busy ? T(['Syncing…', 'Sinxronlanmoqda…', 'Синхронизация…']) : T(['Synced', 'Sinxronlangan', 'Синхронизировано']) + ' · ' + ago()}</span></button>`;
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
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(T(['Excel file downloaded', 'Excel fayl yuklab olindi', 'Excel-файл скачан']), { type: 'success', sub: name });
  };

  /* ---------- One company everywhere ----------
     Expert-mode tools are shared across workspaces and were written for a sample
     retail chain. In MVP mode every name, domain and schema on screen is the
     selected company's own. */
  const orgRules = () => {
    const c = P().company, sl = c.toLowerCase().replace(/[^a-z0-9]+/g, ''), dash = c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return [[/YADROO Demo Enterprise/g, 'YADROO'], [/Nova Retail Group/g, c], [/Nova Retail(?! Group)/g, c], [/novaretail\.(uz|local)/g, sl + '.$1'],
      [/\bnova-retail\b/g, dash], [/\bnova([-_])/g, sl + '$1'], [/\bdemo-(•+)/g, '$1'], [/Demo placeholder/g, '••••••••']];
  };
  const fix = (str, rules) => { let o = str; for (const [re, to] of rules) o = o.replace(re, to); return o; };
  const NEEDS = /Nova Retail|Demo Enterprise|novaretail|\bnova[-_]|demo-•|Demo placeholder/;
  const fixNode = (n, rules) => {
    if (n.nodeType === 3) { if (NEEDS.test(n.data)) n.data = fix(n.data, rules); return; }
    if (n.nodeType !== 1) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let x = n; x; x = w.nextNode()) {
      if (x.nodeType === 3) { if (NEEDS.test(x.data)) x.data = fix(x.data, rules); continue; }
      for (const a of ['value', 'placeholder', 'data-v', 'data-tip', 'title']) { const v = x.getAttribute(a); if (v && NEEDS.test(v)) x.setAttribute(a, fix(v, rules)); }
      if (x.tagName === 'INPUT' && NEEDS.test(x.value)) x.value = fix(x.value, rules);
    }
  };
  const orgObs = new MutationObserver(list => {
    const rules = orgRules();
    for (const m of list) { if (m.type === 'characterData') fixNode(m.target, rules); else m.addedNodes.forEach(n => fixNode(n, rules)); }
  });
  orgObs.observe(document.body, { childList: true, subtree: true, characterData: true });

  G.repaintTopbar = renderTopbar;
}

export { MVP };
