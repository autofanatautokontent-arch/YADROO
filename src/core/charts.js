import { G } from './registry.js';
import { $, clamp, esc, fmt, sum } from './utils.js';
import { hideTip, showTip } from './overlays.js';
import { L } from '../i18n/i18n.js';

/* ==========================================================================
   YADROO Charts — lightweight SVG chart engine (line / bar / donut / sparkline)
   Colors are CSS variables, so light/dark themes apply without re-rendering.
   ========================================================================== */
const CHARTS = new Map();
const chartRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(entries => {
  for (const en of entries) {
    const c = CHARTS.get(en.target);
    if (c && Math.abs(en.contentRect.width - c.w) > 2) { cancelAnimationFrame(c.raf); c.raf = requestAnimationFrame(() => renderChart(en.target)); }
  }
}) : null;
function chart(el, type, o) {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  CHARTS.set(el, { type, o, w: 0 });
  if (chartRO) chartRO.observe(el);
  renderChart(el);
}
function renderChart(el) {
  const c = CHARTS.get(el);
  if (!c) return;
  if (!el.isConnected) { CHARTS.delete(el); if (chartRO) chartRO.unobserve(el); return; }
  const w = el.clientWidth; if (!w) return;
  c.w = w;
  ({ line: drawLine, bar: drawBar, donut: drawDonut })[c.type](el, c.o, w);
}
function pruneCharts() { CHARTS.forEach((c, el) => { if (!el.isConnected) { CHARTS.delete(el); if (chartRO) chartRO.unobserve(el); } }); }

function niceTicks(min, max, n = 4) {
  if (max === min) max = min + (Math.abs(min) || 1);
  const raw = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10));
  return { lo, hi, ticks };
}
function xLabelIdx(n, iw, gap = 64) {
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / gap))));
  const idx = [];
  for (let i = 0; i < n; i += every) idx.push(i);
  const gapLast = (n - 1) - idx[idx.length - 1];
  if (gapLast >= every * 0.9) idx.push(n - 1); else if (gapLast > 0 && idx.length > 1) idx[idx.length - 1] = n - 1;
  return idx;
}
const tipKey = (color, dash) => `<i style="background:${dash ? 'transparent' : color};${dash ? `border-top:2px dashed ${color};height:0` : ''}"></i>`;

/* ---------- Line / area ---------- */
function drawLine(el, o, W) {
  const H = o.height || 240, series = o.series, L = o.labels, n = L.length;
  const yf = o.yFmt || (v => fmt.compact(v)), tf = o.tipFmt || yf;
  const vals = series.flatMap(s => s.data).filter(v => v != null);
  if (o.band) vals.push(...o.band.lo.filter(v => v != null), ...o.band.hi.filter(v => v != null));
  let mn = o.yMin != null ? o.yMin : Math.min(...vals), mx = Math.max(...vals);
  if (o.yMin == null) mn = Math.max(0, mn - (mx - mn) * 0.25);
  const T = niceTicks(mn, mx, o.ticks || 4);
  const padL = Math.max(...T.ticks.map(t => yf(t).length)) * 6.2 + 14, padR = 14, padT = o.yTitle ? 24 : 10, padB = 26;
  const iw = W - padL - padR, ih = H - padT - padB;
  const X = i => padL + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
  const Y = v => padT + ih - ((v - T.lo) / (T.hi - T.lo)) * ih;
  const gid = 'lg' + Math.random().toString(36).slice(2, 7);
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'Line chart')}"><defs>`;
  series.forEach((se, i) => { if (se.area) s += `<linearGradient id="${gid}${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${se.color};stop-opacity:.20"/><stop offset="1" style="stop-color:${se.color};stop-opacity:0"/></linearGradient>`; });
  s += '</defs>';
  if (o.yTitle) s += `<text class="lbl-t" x="0" y="11" style="font-size:11px">${esc(o.yTitle)}</text>`;
  s += '<g class="axis">';
  T.ticks.forEach(t => { s += `<line class="gridl" x1="${padL}" x2="${W - padR}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/><text x="${padL - 8}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${esc(yf(t))}</text>`; });
  const idx = xLabelIdx(n, iw, o.xGap || 64);
  idx.forEach(i => { const anchor = n > 1 && i === 0 ? 'start' : n > 1 && i === n - 1 ? 'end' : 'middle'; s += `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="${anchor}">${esc(L[i])}</text>`; });
  s += '</g>';
  if (o.band) {
    const hi = o.band.hi.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
    const lo = o.band.lo.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean).reverse();
    s += `<path d="M${hi.map(p => p.join(',')).join('L')}L${lo.map(p => p.join(',')).join('L')}Z" style="fill:${o.band.color || 'var(--c3)'};opacity:.13"/>`;
  }
  if (o.marker != null) s += `<line x1="${X(o.marker)}" x2="${X(o.marker)}" y1="${padT}" y2="${padT + ih}" style="stroke:var(--border-strong)" stroke-dasharray="2 3"/><text class="lbl-t" x="${X(o.marker) + 6}" y="${padT + 10}">${esc(o.markerLabel || '')}</text>`;
  series.forEach((se, k) => {
    const segs = []; let cur = [];
    se.data.forEach((v, i) => { if (v == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push([X(i), Y(v)]); });
    if (cur.length) segs.push(cur);
    segs.forEach(seg => {
      const d = 'M' + seg.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
      if (se.area) s += `<path d="${d}L${seg[seg.length - 1][0].toFixed(1)},${Y(T.lo)}L${seg[0][0].toFixed(1)},${Y(T.lo)}Z" fill="url(#${gid}${k})"/>`;
      s += `<path d="${d}" fill="none" style="stroke:${se.color}" stroke-width="${se.width || 2}" stroke-linejoin="round" stroke-linecap="round" ${se.dash ? 'stroke-dasharray="5 5"' : ''}/>`;
    });
    if (se.endDot !== false && !se.dash) { const li = se.data.map((v, i) => v != null ? i : -1).filter(i => i >= 0).pop(); if (li != null && li >= 0) s += `<circle cx="${X(li)}" cy="${Y(se.data[li])}" r="3.5" style="fill:${se.color};stroke:var(--surface)" stroke-width="2"/>`; }
  });
  s += `<g class="hov" style="display:none"><line class="xh" y1="${padT}" y2="${padT + ih}"/>${series.map(se => `<circle r="4.5" style="fill:var(--surface);stroke:${se.color}" stroke-width="2"/>`).join('')}</g>`;
  s += `<rect class="ovl" x="${padL - 6}" y="${padT}" width="${iw + 12}" height="${ih}" fill="transparent" style="cursor:crosshair"/></svg>`;
  let legend = '';
  if (series.length > 1 || o.legend) legend = `<div class="legend mt8">${series.map(se => `<span>${se.dash ? '<i class="dash" style="border-top-color:' + se.color + '"></i>' : `<i class="ln" style="background:${se.color}"></i>`}${esc(se.name)}</span>`).join('')}${o.band ? `<span><i style="background:${o.band.color || 'var(--c3)'};opacity:.3"></i>${esc(o.band.name || 'Confidence range')}</span>` : ''}</div>`;
  el.innerHTML = s + legend;
  const svg = el.querySelector('svg'), hov = svg.querySelector('.hov'), xh = hov.querySelector('line'), dots = hov.querySelectorAll('circle'), ov = svg.querySelector('.ovl');
  const move = ev => {
    const r = svg.getBoundingClientRect();
    const i = clamp(Math.round((ev.clientX - r.left - padL) / (n > 1 ? iw / (n - 1) : 1)), 0, n - 1);
    hov.style.display = ''; xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i));
    series.forEach((se, k) => { const v = se.data[i]; if (v == null) dots[k].style.display = 'none'; else { dots[k].style.display = ''; dots[k].setAttribute('cx', X(i)); dots[k].setAttribute('cy', Y(v)); } });
    let html = `<div class="tt-h">${esc((o.tipLabels || L)[i])}</div>`;
    series.forEach(se => { if (se.data[i] != null) html += `<div class="tt-r"><span class="tt-k">${tipKey(se.color, se.dash)}${esc(se.name)}</span><b>${esc(tf(se.data[i]))}</b></div>`; });
    if (o.band && o.band.lo[i] != null) html += `<div class="tt-r"><span class="tt-k">${tipKey(o.band.color || 'var(--c3)')}Range</span><b>${esc(tf(o.band.lo[i]))} – ${esc(tf(o.band.hi[i]))}</b></div>`;
    if (o.tipExtra) html += o.tipExtra(i);
    showTip(html, ev.clientX, ev.clientY);
  };
  ov.addEventListener('pointermove', move);
  ov.addEventListener('pointerdown', move);
  ov.addEventListener('pointerleave', () => { hov.style.display = 'none'; hideTip(); });
}

/* ---------- Vertical grouped bars ---------- */
function drawBar(el, o, W) {
  const H = o.height || 240, L = o.labels, se = o.series, n = L.length, m = se.length;
  const yf = o.yFmt || (v => fmt.compact(v)), tf = o.tipFmt || yf;
  const mx = Math.max(...se.flatMap(s => s.data)), mn = Math.min(0, ...se.flatMap(s => s.data));
  const T = niceTicks(mn, mx, o.ticks || 4);
  const padL = Math.max(...T.ticks.map(t => yf(t).length)) * 6.2 + 14, padR = 8, padT = o.yTitle ? 24 : (o.valueLabels ? 18 : 10);
  const iw = W - padL - padR, band = iw / n, maxLen = Math.max(...L.map(l => String(l).length));
  const rot = n > 1 && band < maxLen * 6.3 + 10, padB = rot ? Math.min(84, 14 + maxLen * 4.7) : 26, ih = H - padT - padB;
  const Y = v => padT + ih - ((v - T.lo) / (T.hi - T.lo)) * ih;
  const bw = Math.max(3, Math.min(o.maxBar || 34, (band * 0.66 - (m - 1) * 2) / m));
  const gw = bw * m + (m - 1) * 2;
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'Bar chart')}">`;
  if (o.yTitle) s += `<text class="lbl-t" x="0" y="11">${esc(o.yTitle)}</text>`;
  s += '<g class="axis">';
  T.ticks.forEach(t => { s += `<line class="gridl" x1="${padL}" x2="${W - padR}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/><text x="${padL - 8}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${esc(yf(t))}</text>`; });
  if (rot) { const every = Math.max(1, Math.ceil(13 / band)); for (let i = 0; i < n; i += every) { const x = padL + band * i + band / 2; s += `<text transform="translate(${x.toFixed(1)},${(padT + ih + 12).toFixed(1)}) rotate(-38)" text-anchor="end">${esc(L[i])}</text>`; } }
  else xLabelIdx(n, iw, o.xGap || 56).forEach(i => { s += `<text x="${(padL + band * i + band / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(L[i])}</text>`; });
  s += `</g><line class="base" x1="${padL}" x2="${W - padR}" y1="${Y(0)}" y2="${Y(0)}"/><g class="bars">`;
  for (let i = 0; i < n; i++) {
    const x0 = padL + band * i + (band - gw) / 2;
    se.forEach((sr, k) => {
      const v = sr.data[i], x = x0 + k * (bw + 2), y = Y(Math.max(0, v)), h = Math.abs(Y(v) - Y(0)), r = Math.min(4, bw / 2, h);
      const col = (o.colors && o.colors[i]) || sr.color;
      const d = v >= 0 ? `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${y + h}Z` : `M${x},${Y(0)}H${x + bw}V${Y(v) - r}Q${x + bw},${Y(v)} ${x + bw - r},${Y(v)}H${x + r}Q${x},${Y(v)} ${x},${Y(v) - r}Z`;
      s += `<path class="mk" data-i="${i}" d="${d}" style="fill:${col}"/>`;
      if (o.valueLabels && m === 1) s += `<text class="lbl-t" x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" style="fill:var(--text-2);font-weight:500">${esc(yf(v))}</text>`;
    });
  }
  s += '</g>';
  for (let i = 0; i < n; i++) s += `<rect class="hit" data-i="${i}" x="${padL + band * i}" y="${padT}" width="${band}" height="${ih}" fill="transparent" style="cursor:${o.onClick ? 'pointer' : 'default'}"/>`;
  s += '</svg>';
  const legend = m > 1 ? `<div class="legend mt8">${se.map(sr => `<span><i style="background:${sr.color}"></i>${esc(sr.name)}</span>`).join('')}</div>` : '';
  el.innerHTML = s + legend;
  const svg = el.querySelector('svg'), bars = svg.querySelector('.bars');
  svg.querySelectorAll('.hit').forEach(h => {
    const i = +h.dataset.i;
    const show = ev => {
      bars.parentNode.classList.add('dim');
      bars.querySelectorAll('.mk').forEach(b => b.classList.toggle('hl', +b.dataset.i === i));
      let html = `<div class="tt-h">${esc((o.tipLabels || L)[i])}</div>`;
      se.forEach(sr => { html += `<div class="tt-r"><span class="tt-k"><i style="background:${(o.colors && o.colors[i]) || sr.color}"></i>${esc(sr.name)}</span><b>${esc(tf(sr.data[i]))}</b></div>`; });
      if (o.tipExtra) html += o.tipExtra(i);
      showTip(html, ev.clientX, ev.clientY);
    };
    h.addEventListener('pointermove', show);
    h.addEventListener('pointerleave', () => { bars.parentNode.classList.remove('dim'); bars.querySelectorAll('.mk').forEach(b => b.classList.remove('hl')); hideTip(); });
    if (o.onClick) h.addEventListener('click', () => { hideTip(); o.onClick(i); });
  });
}

/* ---------- Donut ---------- */
function arcPath(cx, cy, R, r, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0, p = (rad, a) => [(cx + rad * Math.cos(a)).toFixed(2), (cy + rad * Math.sin(a)).toFixed(2)];
  const [x0, y0] = p(R, a0), [x1, y1] = p(R, a1), [x2, y2] = p(r, a1), [x3, y3] = p(r, a0);
  return `M${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${large} 0 ${x3} ${y3}Z`;
}
function drawDonut(el, o, W) {
  const size = Math.min(o.size || 172, W), R = size / 2, r = R - (o.thick || 22), tot = sum(o.items.map(i => i.value));
  const vf = o.fmt || (v => fmt.compact(v));
  let a = -Math.PI / 2, segs = '';
  o.items.forEach((it, i) => { const a1 = a + (it.value / tot) * Math.PI * 2; segs += `<path class="mk" data-i="${i}" d="${arcPath(R, R, R, r, a, a1 - 0.0001)}" style="fill:${it.color};stroke:var(--surface);cursor:pointer" stroke-width="2"/>`; a = a1; });
  el.innerHTML = `<div class="donut-wrap" style="${W < 430 ? 'flex-direction:column;align-items:stretch;gap:16px' : ''}"><div style="position:relative;width:${size}px;height:${size}px;flex-shrink:0;margin:0 auto"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(o.aria || 'Donut chart')}"><g class="segs">${segs}</g></svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;pointer-events:none"><div><div class="muted dn-l" style="font-size:12px">${esc(o.centerLabel || 'Total')}</div><div class="dn-v tnum" style="font-size:21px;font-weight:500;letter-spacing:-.02em">${esc(o.centerValue || vf(tot))}</div><div class="faint dn-s tnum" style="font-size:11.5px">${esc(o.centerSub || '')}</div></div></div></div>
  <div class="donut-legend">${o.items.map((it, i) => `<div class="dl-row" data-i="${i}"><i style="background:${it.color}"></i><span class="t2">${esc(it.label)}</span><b>${esc(vf(it.value))}</b><span class="muted tnum" style="width:44px;text-align:right">${typeof G.dec === 'function' ? G.dec(it.value / tot * 100, 1) : (it.value / tot * 100).toFixed(1)}%</span></div>`).join('')}</div></div>`;
  const segsG = el.querySelector('.segs'), cl = el.querySelector('.dn-l'), cv = el.querySelector('.dn-v'), cs = el.querySelector('.dn-s');
  const on = i => {
    segsG.parentNode.classList.add('dim');
    segsG.querySelectorAll('.mk').forEach(p => p.classList.toggle('hl', +p.dataset.i === i));
    const it = o.items[i]; cl.textContent = it.label; cv.textContent = vf(it.value); cs.textContent = (it.value / tot * 100).toFixed(1) + '% of total' + (it.delta != null ? ' · ' + fmt.sgn(it.delta) : '');
    el.querySelectorAll('.dl-row').forEach(rw => rw.style.background = +rw.dataset.i === i ? 'var(--hover)' : '');
  };
  const off = () => { segsG.parentNode.classList.remove('dim'); segsG.querySelectorAll('.mk').forEach(p => p.classList.remove('hl')); cl.textContent = o.centerLabel || 'Total'; cv.textContent = o.centerValue || vf(tot); cs.textContent = o.centerSub || ''; el.querySelectorAll('.dl-row').forEach(rw => rw.style.background = ''); };
  el.querySelectorAll('.mk,.dl-row').forEach(n => { n.addEventListener('pointerenter', () => on(+n.dataset.i)); n.addEventListener('pointerleave', off); });
}

/* ---------- Sparkline (inline SVG string) ---------- */
function sparkline(data, color = 'var(--c1)', h = 36) {
  const w = 120, mn = Math.min(...data), mx = Math.max(...data), n = data.length;
  const X = i => (i / (n - 1)) * w, Y = v => h - 3 - ((v - mn) / (mx - mn || 1)) * (h - 8);
  const pts = data.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1));
  const id = 'sp' + Math.random().toString(36).slice(2, 7);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${color};stop-opacity:.22"/><stop offset="1" style="stop-color:${color};stop-opacity:0"/></linearGradient></defs><path d="M0,${h} L${pts.join(' L')} L${w},${h} Z" fill="url(#${id})"/><polyline points="${pts.join(' ')}" fill="none" style="stroke:${color}" stroke-width="1.75" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

/* ---------- Horizontal bar list (HTML) ---------- */
function hbars(items, o = {}) {
  const max = Math.max(...items.map(i => i.value)), f = o.fmt || (v => fmt.compact(v));
  return `<div class="hbars">${items.map((it, i) => `<div class="hb" ${o.act ? `data-a="${o.act}"` : ''} data-i="${i}" data-v="${esc(it.key || it.label)}" data-tt="${esc(`<div class='tt-h'>${esc(it.label)}</div><div class='tt-r'><span class='tt-k'><i style='background:${it.color || 'var(--c1)'}'></i>${esc(o.name || 'Value')}</span><b>${esc(f(it.value))}</b></div>${it.tip || ''}`)}"><span class="n">${esc(it.label)}</span><span class="hb-t"><i style="width:${(it.value / max * 100).toFixed(1)}%;background:${it.color || 'var(--c1)'}"></i></span><span class="v">${esc(f(it.value))}</span></div>`).join('')}</div>`;
}
document.addEventListener('mousemove', e => {
  const el = e.target.closest && e.target.closest('[data-tt]');
  if (el) showTip(el.dataset.tt, e.clientX, e.clientY);
});
document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-tt]') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-tt]'))) hideTip(); });

export { CHARTS, chartRO, chart, renderChart, pruneCharts, niceTicks, xLabelIdx, tipKey, drawLine, drawBar, arcPath, drawDonut, sparkline, hbars };
