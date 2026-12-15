import { G } from './registry.js';
import { $ } from './utils.js';
import { S } from './state.js';

/* ==========================================================================
   Actions — every interactive element routes through data-a / data-in / data-ch
   ========================================================================== */
const A = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.closest('[disabled]')) return;
  const fn = A[el.dataset.a];
  if (fn) { if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault(); fn(el, e); if (el.classList.contains('mi') && el.closest('.pop') && !el.dataset.keep) G.closePop(); }
  else console.warn('[yadroo] missing action:', el.dataset.a);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && A[el.dataset.in]) A[el.dataset.in](el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el && A[el.dataset.ch]) A[el.dataset.ch](el, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.pop) return G.closePop(); if ($('.overlay')) return G.closeModal(); if (S.drawer) return G.closeDrawer(); if ($('#app').classList.contains('drawer-open')) return A.closeMobileNav(); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); A.openPalette(); }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const g = $('#gsInput'); if (g && g.offsetParent) { e.preventDefault(); g.focus(); } }
});

export { A };
