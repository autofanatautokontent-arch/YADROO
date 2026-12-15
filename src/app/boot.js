import { G } from '../core/registry.js';
import { $, LS } from '../core/utils.js';
import { S } from '../core/state.js';
import { A } from '../core/actions.js';
import { closePop } from '../core/overlays.js';
import { i18nStart } from '../i18n/i18n.js';
import { T } from '../data/industry-packs.js';
import { applyTheme, isExec, lbl, renderSidebar, renderTopbar, route } from '../layout/shell.js';
import { applyBrand } from '../pages/executive/core.js';
import { showWelcome } from '../features/guided-tour.js';
import { MVP } from '../core/mvp.js';

/* ==========================================================================
   Boot
   ========================================================================== */
export function boot() {
  i18nStart();
  applyTheme(S.theme);
  document.documentElement.dataset.mode = S.mode;
  applyBrand();
  if (S.collapsed && innerWidth > 900) $('#app').classList.add('collapsed');
  renderSidebar(); renderTopbar(); route();
  const steps = isExec() ? [T(['Connecting to your business systems…', 'Biznes tizimlariga ulanmoqda…', 'Подключение к системам…']), T(['Refreshing data…', 'Maʼlumotlar yangilanmoqda…', 'Обновление данных…']), T(['Preparing key numbers…', 'Asosiy koʻrsatkichlar tayyorlanmoqda…', 'Подготовка показателей…']), T(['Starting the AI assistant…', 'AI yordamchi ishga tushmoqda…', 'Запуск ИИ-ассистента…'])] : S.lang === 'uz' ? ['12 ta maʼlumot manbasi ulanmoqda…', 'Lakehouse sinxronlanmoqda (Bronze → Silver → Gold)…', 'Sertifikatlangan koʻrsatkichlar yuklanmoqda…', 'YADROO Intelligence ishga tushmoqda…'] : ['Connecting 12 data sources…', 'Syncing lakehouse (Bronze → Silver → Gold)…', 'Loading certified metrics…', 'Starting YADROO Intelligence…'];
  const bar = $('#ldBar'), lbl = $('#ldStep');
  let i = 0;
  const tick = () => {
    if (i < steps.length) { lbl.textContent = steps[i]; bar.style.width = ((i + 1) / steps.length * 100) + '%'; i++; setTimeout(tick, 380); return; }
    $('#loader').classList.add('done');
    setTimeout(() => {
      const ld = $('#loader'); if (ld) ld.remove();
      const q = location.search;
      if (/demo=auto/.test(q)) A.startTour({ dataset: { auto: '1' } });
      else if (/demo=1|demo=guided/.test(q)) A.startTour();
      else if (S.route === 'overview' && !MVP && !LS.get('noWelcome', false)) showWelcome();
    }, 450);
  };
  const load = () => setTimeout(tick, 250);
  if (G.needLogin && G.needLogin()) G.showLogin(load); else load();
  let wasMobile = innerWidth <= 900;
  window.addEventListener('resize', () => {
    const m = innerWidth <= 900;
    if (m !== wasMobile) { wasMobile = m; A.closeMobileNav(); $('#app').classList.toggle('collapsed', !m && S.collapsed); }
    closePop();
  });
}
