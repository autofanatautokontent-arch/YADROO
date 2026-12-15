import { G } from './registry.js';

/* ==========================================================================
   YADROO DATA — Core utilities
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + y, 0);
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 8);
function seeded(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const LS = { get(k, d) { try { const v = localStorage.getItem('yadroo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('yadroo.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } } };

const fmt = {
  usd(v, dp) {
    const a = Math.abs(v), s = v < 0 ? '-' : '';
    if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(dp ?? 2) + 'M';
    if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(dp ?? 1) + 'K';
    return s + '$' + a.toFixed(dp ?? 0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  usd2: v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  num: v => Math.round(v).toLocaleString('en-US'),
  compact(v, dp = 1) {
    const a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(dp) + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(dp) + 'M';
    if (a >= 1e3) return (v / 1e3).toFixed(dp) + 'K';
    return String(Math.round(v));
  },
  pct: (v, dp = 1) => v.toFixed(dp) + '%',
  sgn: (v, dp = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(dp) + '%',
  ago(min) {
    if (min < 1) return 'just now';
    if (min < 60) return Math.round(min) + ' min ago';
    if (min < 1440) return Math.round(min / 60) + 'h ago';
    return Math.round(min / 1440) + 'd ago';
  },
  dur(sec) { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`; },
  time(d = new Date()) { return d.toTimeString().slice(0, 8); },
  stamp(d = new Date()) { return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }); }
};
function deltaHTML(v, opts = {}) {
  const up = v >= 0, good = opts.invert ? !up : up;
  return `<span class="delta ${good ? 'up' : 'down'}">${G.ic(up ? 'arrowUpRight' : 'arrowDownRight')}${fmt.sgn(v, opts.dp ?? 1).replace('+', '')}${opts.suffix || ''}</span>`;
}

export { $, $$, esc, wait, clamp, sum, uid, seeded, LS, fmt, deltaHTML };
