import { G } from './registry.js';
import { $, clamp, esc } from './utils.js';
import { ic } from './icons.js';
import { S } from './state.js';
import { A } from './actions.js';

/* ==========================================================================
   Modal / Drawer / Popover / Tooltip
   ========================================================================== */
function modal({ title = '', sub = '', body = '', foot = '', size = '', cls = '', onClose = null, raw = false }) {
  closeModal(true);
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="modal ${size} ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">${raw ? body : `${title ? `<div class="modal-h"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="btn btn-ghost btn-sm btn-icon" data-a="closeModal" aria-label="Close">${ic('x')}</button></div>` : ''}<div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}`}</div>`;
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
  S.modal = { ov, onClose };
  return ov.querySelector('.modal');
}
function closeModal(silent) {
  const m = S.modal; if (!m) return;
  m.ov.remove(); S.modal = null;
  if (!silent && m.onClose) m.onClose();
}
A.closeModal = () => closeModal();
function setModal(parts) {
  const m = S.modal && S.modal.ov.querySelector('.modal'); if (!m) return;
  if (parts.body != null) m.querySelector('.modal-b').innerHTML = parts.body;
  if (parts.foot != null) { let f = m.querySelector('.modal-f'); if (!f) { f = document.createElement('div'); f.className = 'modal-f'; m.appendChild(f); } f.innerHTML = parts.foot; }
  if (parts.title != null) m.querySelector('.modal-h h2').innerHTML = parts.title;
  if (parts.sub != null) { const p = m.querySelector('.modal-h p'); if (p) p.innerHTML = parts.sub; }
}
function drawer({ title = '', sub = '', body = '', foot = '', wide = false, head = '' }) {
  closeDrawer();
  const ov = document.createElement('div'); ov.className = 'drawer-ov'; ov.onclick = closeDrawer;
  const d = document.createElement('aside'); d.className = 'drawer' + (wide ? ' wide' : ''); d.setAttribute('role', 'dialog');
  d.innerHTML = `<div class="drawer-h"><div style="min-width:0">${head}<h2>${title}</h2>${sub ? `<p class="muted" style="font-size:13px;margin-top:4px">${sub}</p>` : ''}</div><button class="btn btn-ghost btn-sm btn-icon" data-a="closeDrawer" aria-label="Close">${ic('x')}</button></div><div class="drawer-b">${body}</div>${foot ? `<div class="drawer-f">${foot}</div>` : ''}`;
  document.body.append(ov, d);
  S.drawer = { ov, d };
  return d;
}
function closeDrawer() { if (!S.drawer) return; S.drawer.ov.remove(); S.drawer.d.remove(); S.drawer = null; }
A.closeDrawer = () => closeDrawer();

function pop(anchor, html, o = {}) {
  const same = S.pop && S.pop.anchor === anchor;
  closePop();
  if (same && !o.force) return null;
  const p = document.createElement('div'); p.className = 'pop'; if (o.width) p.style.width = o.width + 'px';
  p.innerHTML = html; document.body.appendChild(p);
  const r = anchor.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
  let left = o.align === 'right' ? r.right - pw : r.left;
  left = clamp(left, 8, innerWidth - pw - 8);
  let top = r.bottom + 6; if (top + ph > innerHeight - 8) top = Math.max(8, r.top - ph - 6);
  p.style.left = left + 'px'; p.style.top = top + 'px';
  S.pop = { el: p, anchor };
  setTimeout(() => document.addEventListener('mousedown', outsidePop), 0);
  return p;
}
function outsidePop(e) { if (S.pop && !S.pop.el.contains(e.target) && !S.pop.anchor.contains(e.target)) closePop(); }
function closePop() { if (!S.pop) return; S.pop.el.remove(); S.pop = null; document.removeEventListener('mousedown', outsidePop); }

const TIP = { el: null };
function showTip(html, x, y) {
  const t = TIP.el || (TIP.el = $('#tip')); t.innerHTML = html; t.classList.add('on');
  const w = t.offsetWidth, h = t.offsetHeight;
  let lx = x + 14, ly = y - h - 12;
  if (lx + w > innerWidth - 8) lx = x - w - 14;
  if (ly < 8) ly = y + 16;
  t.style.left = lx + 'px'; t.style.top = ly + 'px';
}
function hideTip() { (TIP.el || $('#tip')).classList.remove('on'); }
document.addEventListener('mouseover', e => {
  const el = e.target.closest('[data-tip]'); if (!el) return;
  const inSb = !!el.closest('.sidebar');
  if (inSb && (!$('#app').classList.contains('collapsed') || innerWidth <= 900)) return;
  const r = el.getBoundingClientRect();
  if (inSb) showTip(esc(el.dataset.tip), r.right - 4, r.top + r.height / 2 + 14);
  else showTip(esc(el.dataset.tip), r.left + r.width / 2 - 14, r.top);
});
document.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) hideTip(); });

export { modal, closeModal, setModal, drawer, closeDrawer, pop, outsidePop, closePop, TIP, showTip, hideTip };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { closePop, closeModal, closeDrawer });
