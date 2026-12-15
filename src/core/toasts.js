import { $, $$, esc } from './utils.js';
import { ic } from './icons.js';

/* ==========================================================================
   Toasts
   ========================================================================== */
function toast(title, o = {}) {
  const type = o.type || 'success';
  const icn = { success: 'check', error: 'xCircle', info: 'info', ai: 'sparkles', warn: 'alert' }[type];
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `<div class="t-ic">${ic(icn)}</div><div style="flex:1;min-width:0"><b>${esc(title)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${o.action ? `<br><button class="t-act">${esc(o.actionLabel || 'View')} →</button>` : ''}</div><button class="t-x" aria-label="Dismiss">${ic('x')}</button>`;
  const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 260); };
  t.querySelector('.t-x').onclick = kill;
  if (o.action) t.querySelector('.t-act').onclick = () => { kill(); o.action(); };
  $('#toasts').appendChild(t);
  const all = $$('#toasts .toast'); if (all.length > 4) all[0].remove();
  setTimeout(kill, o.timeout || 4600);
}

export { toast };
