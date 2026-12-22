import { BRANCHES, FIL_PROJECT, MAP, MLN, POP, RIVALS, SITES } from '../../data/fil-demo.js';

/* ==========================================================================
   FIL — calculations. Plain functions, no DOM (see test/fil-model.test.js).
   With 5 branches no predictive model is trained: sales are a range taken from
   the most similar existing branches, always at low confidence.
   ========================================================================== */
const R_PEOPLE = 1.5, R_RIVALS = 1, R_IMPACT = 3; // km
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const density = (x, y) => POP.reduce((s, [cx, cy, r, peak]) => s + peak * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r)), 0);

const CELLS = [];
for (let y = 0; y < MAP.h; y += MAP.cell) for (let x = 0; x < MAP.w; x += MAP.cell) {
  const c = { x: x + MAP.cell / 2, y: y + MAP.cell / 2 };
  CELLS.push({ ...c, left: x, top: y, d: density(c.x, c.y) });
}
const peopleNear = p => p.people ?? Math.round(CELLS.filter(c => dist(c, p) <= R_PEOPLE).reduce((s, c) => s + c.d * MAP.cell ** 2, 0) / 100) * 100;
const rivalsNear = p => p.rivals ?? RIVALS.filter(([x, y]) => dist({ x, y }, p) <= R_RIVALS).length;

const facts = p => ({ people: peopleNear(p), audience: Math.round(peopleNear(p) * FIL_PROJECT.audienceShare), rivals: rivalsNear(p), access: p.access });
const BF = Object.fromEntries(BRANCHES.map(b => [b.id, facts(b)]));
const best = BRANCHES.reduce((a, b) => (b.profit > a.profit ? b : a));

/* Similarity of a site to a branch, 0–100: residents, competitors, access */
function similarity(f, bf) {
  return Math.round(clamp(100 - Math.abs(f.people - bf.people) / 50000 * 50 - Math.abs(f.rivals - bf.rivals) * 5 - Math.abs(f.access - bf.access) * 0.6));
}
const similarBranches = f => BRANCHES.map(b => ({ b, sim: similarity(f, BF[b.id]) })).sort((x, y) => y.sim - x.sim);

/* Sales range from the 3 most similar branches: sales per m² × site area */
function salesRange(site, f) {
  const top = similarBranches(f).slice(0, 3), per = top.map(t => t.b.rev / t.b.area);
  const w = top.map(t => Math.max(1, t.sim) ** 2), mid = per.reduce((s, v, i) => s + v * w[i], 0) / w.reduce((a, b) => a + b, 0);
  return { low: Math.min(...per) * site.area, base: mid * site.area, high: Math.max(...per) * site.area, top };
}

/* Share of the new branch's sales that comes from our own nearby branches */
function impact(site) {
  const rows = BRANCHES.filter(b => b.x != null).map(b => ({ b, km: dist(site, b), share: 0.3 * Math.max(0, 1 - dist(site, b) / R_IMPACT) })).filter(r => r.share > 0);
  return { rows, share: rows.reduce((s, r) => s + r.share, 0) };
}

const WEIGHTS = { audience: 30, rivals: 20, access: 15, rent: 15, similar: 20 };
function factors(site, f) {
  return {
    audience: clamp(f.audience / 7000 * 100),
    rivals: clamp(100 - f.rivals * 15),
    access: f.access,
    rent: clamp(100 - (site.rent / site.area - 30000) / 1200),
    similar: similarity(f, BF[best.id])
  };
}
/* Weighted average. Visitor flow has no source yet, so it is left out, not counted as 0. */
function score(fc, w = WEIGHTS) {
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  return tot ? Math.round(Object.keys(w).reduce((s, k) => s + fc[k] * w[k], 0) / tot) : null;
}

function evaluate(site, w) {
  const f = facts(site), fc = factors(site, f), sales = salesRange(site, f), imp = impact(site);
  return { site, f, fc, score: score(fc, w), sales, imp };
}
const evaluateAll = w => SITES.map(s => evaluate(s, w)).sort((a, b) => b.score - a.score);

/* ---------- Money ---------- */
const RAMP = [0.6, 0.7, 0.8, 0.9, 0.95]; // first months of a new shop, share of normal sales
const ramp = m => RAMP[m] ?? 1;
const HORIZON = 60, TARGET = 24; // months
const defaults = e => ({
  sales: Math.round(e.sales.base / MLN), margin: FIL_PROJECT.margin,
  rent: e.site.rent / MLN, staff: Math.round(20 + e.site.area * 0.062), other: Math.round(8 + e.site.area * 0.026),
  repair: Math.round(e.site.area * 0.75), equip: Math.round(e.site.area * 0.45), stock: Math.round(e.site.area * 1.0)
});
/* i = inputs in mln UZS; share = sales moved from our own branches; k = scenario factor */
function money(i, share, k = 1) {
  const n = x => Math.max(0, Number(x) || 0), m = Math.min(n(i.margin), 100) / 100;
  const opex = n(i.rent) + n(i.staff) + n(i.other), invest = n(i.repair) + n(i.equip) + n(i.stock) + n(i.rent) * 2;
  const sales = n(i.sales) * k, netSales = sales * (1 - share), profit = netSales * m - opex;
  const cum = [-invest];
  let payback = null;
  for (let t = 0; t < HORIZON; t++) {
    cum.push(cum[t] + netSales * ramp(t) * m - opex);
    if (payback == null && cum[t + 1] >= 0) payback = t + 1;
  }
  const rampSum = Array.from({ length: TARGET }, (_, t) => ramp(t)).reduce((a, b) => a + b, 0), keep = m * (1 - share);
  return { opex, invest, sales, moved: sales * share, netSales, profit, cum, payback, breakEven: keep ? opex / keep : null, needed: keep ? (opex * TARGET + invest) / (rampSum * keep) : null };
}
function scenarios(e, i) {
  const k = { low: e.sales.low / e.sales.base, base: 1, high: e.sales.high / e.sales.base };
  return Object.fromEntries(Object.keys(k).map(s => [s, money(i, e.imp.share, k[s])]));
}
/* Open: pays back within 24 months in the base case, no monthly loss in the bad case, score 60+.
   Review: pays back within 36 months. Otherwise: do not open. */
function decide(e, sc) {
  const pb = sc.base.payback;
  if (pb != null && pb <= TARGET && sc.low.profit >= 0 && e.score >= 60) return 'open';
  return pb != null && pb <= 36 ? 'review' : 'no';
}

export { BF, CELLS, TARGET, WEIGHTS, best, decide, defaults, evaluate, evaluateAll, factors, impact, money, scenarios, score, similarBranches };
