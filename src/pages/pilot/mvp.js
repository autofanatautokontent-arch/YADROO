import { G } from '../../core/registry.js';
import { $, $$, LS } from '../../core/utils.js';
import { ic, logoMark } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { MVP } from '../../core/mvp.js';
import { T } from '../../data/industry-packs.js';
import { IND, P } from '../../data/retail-nova-retail.js';
import { renderTopbar } from '../../layout/shell.js';

/* ==========================================================================
   MVP mode — Yasa Home workspace
   The app opens as Yasa Home's own account: sign-in, live sync status and only
   the Yasa Home pilot. ?full=1 brings back the full multi-industry demo.
   ========================================================================== */
const SESSION_KEY = 'yadroo.mvpSession';
const OWNER_LOGIN = 'rahbar@yasahome.uz';
const SS = {
  get: k => { try { return sessionStorage.getItem(k); } catch (e) { return SS.mem[k] ?? null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { SS.mem[k] = v; } },
  del: k => { try { sessionStorage.removeItem(k); } catch (e) { delete SS.mem[k]; } },
  mem: {}
};

if (MVP) {
  S.mode = 'exec';
  S.industry = 'yasa';
  S.role = LS.get('role', 'owner');
  Object.keys(IND).forEach(k => { if (k !== 'yasa') delete IND[k]; });
  document.title = 'YADROO · Yasa Home';

  /* Only one company in this workspace: no industry or mode switching */
  A.indMenu = () => {};
  const setMode = A.setMode;
  A.setMode = el => { if (el.dataset.v === 'exec') setMode(el); };

  /* ---------- Live sync status ---------- */
  const SYNC = { at: Date.now() - 2 * 60e3, busy: false };
  const ago = () => {
    const m = Math.floor((Date.now() - SYNC.at) / 60e3);
    return m < 1 ? T(['just now', 'hozirgina', 'только что']) : T([`${m} min ago`, `${m} daq oldin`, `${m} мин назад`]);
  };
  G.syncChip = () => `<button class="sync-chip ${SYNC.busy ? 'busy' : ''}" data-a="mvpSync" data-noi18n data-tip="${T(['ERP, CRM, HR bot, POS — refreshed every 15 minutes', 'ERP, CRM, HR bot, kassa — har 15 daqiqada yangilanadi', 'ERP, CRM, HR-бот, касса — обновление каждые 15 минут'])}"><span class="sd ${SYNC.busy ? 'warn' : 'ok'}"></span><span class="sc-t">${SYNC.busy ? T(['Syncing…', 'Sinxronlanmoqda…', 'Синхронизация…']) : T(['Synced', 'Sinxronlangan', 'Синхронизировано']) + ' · ' + ago()}</span></button>`;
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

  /* ---------- Sign-in ---------- */
  G.needLogin = () => !SS.get(SESSION_KEY);
  G.showLogin = done => {
    const ld = $('#loader'); if (ld) ld.style.visibility = 'hidden';
    const d = document.createElement('div');
    d.className = 'mvp-login';
    d.setAttribute('data-noi18n', '');
    d.innerHTML = `<form class="ml-card" autocomplete="on">
      <div class="ml-brand">${logoMark(40)}<div><b>YADROO</b><small>${T(['Workspace: Yasa Home', 'Ish maydoni: Yasa Home', 'Рабочее пространство: Yasa Home'])}</small></div></div>
      <h1>${T(['Sign in', 'Tizimga kirish', 'Вход в систему'])}</h1>
      <label class="ml-f"><span>${T(['Email or phone', 'Email yoki telefon', 'Email или телефон'])}</span><input class="input" name="login" value="${OWNER_LOGIN}" autocomplete="username" required></label>
      <label class="ml-f"><span>${T(['Password', 'Parol', 'Пароль'])}</span><input class="input" name="pass" type="password" value="yasahome2026" autocomplete="current-password" required></label>
      <button class="btn btn-primary ml-go" type="submit">${T(['Sign in', 'Kirish', 'Войти'])}${ic('arrowRight')}</button>
      <button class="btn ml-tg" type="button" data-tg>${ic('send')}${T(['Sign in with Telegram', 'Telegram orqali kirish', 'Войти через Telegram'])}</button>
      <p class="ml-note">${ic('shield')}${T(['Your ERP, CRM and HR bot are connected read-only. Data is encrypted.', 'ERP, CRM va HR bot faqat oʻqish rejimida ulangan. Maʼlumotlar shifrlangan.', 'ERP, CRM и HR-бот подключены только на чтение. Данные зашифрованы.'])}</p>
    </form>
    <div class="ml-foot">YADROO · ${T(['The intelligent core of business data', 'Biznes maʼlumotlarining aqlli yadrosi', 'Интеллектуальное ядро бизнес-данных'])}</div>`;
    document.body.appendChild(d);
    const form = $('form', d), go = $('.ml-go', d);
    const enter = () => {
      go.disabled = true; go.innerHTML = `<span class="ml-spin"></span>${T(['Checking…', 'Tekshirilmoqda…', 'Проверка…'])}`;
      setTimeout(() => {
        SS.set(SESSION_KEY, $('[name=login]', d).value.trim() || OWNER_LOGIN);
        d.classList.add('out');
        if (ld) ld.style.visibility = '';
        setTimeout(() => d.remove(), 400);
        done();
      }, 700);
    };
    form.addEventListener('submit', e => { e.preventDefault(); enter(); });
    $('[data-tg]', d).addEventListener('click', enter);
    setTimeout(() => go.focus(), 50);
  };
  A.signOut = () => { SS.del(SESSION_KEY); location.reload(); };

  /* ---------- Real export: tables on the current page → CSV (opens in Excel) ---------- */
  A.xExport = () => {
    const tables = $$('#view table');
    if (!tables.length) { toast(T(['No tables on this page', 'Bu sahifada jadval yoʻq', 'На странице нет таблиц']), { type: 'info' }); return; }
    const cell = s => `"${String(s).replace(/\s+/g, ' ').trim().replace(/"/g, '""')}"`;
    const csv = tables.map(t => $$('tr', t).map(r => $$('th,td', r).map(c => cell(c.textContent)).join(';')).join('\r\n')).join('\r\n\r\n');
    const name = 'yasa-home-' + (S.params[0] || S.route) + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(T(['Excel file downloaded', 'Excel fayl yuklab olindi', 'Excel-файл скачан']), { type: 'success', sub: name });
  };

  G.mvpUser = () => SS.get(SESSION_KEY) || OWNER_LOGIN;
  G.repaintTopbar = renderTopbar;
}

export { MVP };
