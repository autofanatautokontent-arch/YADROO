import test from 'node:test';
import assert from 'node:assert/strict';
import { SITES } from '../src/data/fil-demo.js';
import { WEIGHTS, decide, defaults, evaluate, evaluateAll, money, scenarios, score } from '../src/pages/fil/model.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≈ ${b}`);
const inp = { sales: 500, margin: 40, rent: 30, staff: 50, other: 20, repair: 300, equip: 200, stock: 400 };

test('profit counts the sales moved from our own branches', () => {
  const r = money(inp, 0.2);
  near(r.profit, 500 * 0.8 * 0.4 - 100); near(r.moved, 100); near(r.invest, 960);
});
test('payback is the first month the balance reaches zero', () => {
  const r = money(inp, 0);
  assert.ok(r.cum[r.payback] >= 0 && r.cum[r.payback - 1] < 0);
});
test('selling exactly the needed amount returns the money in 24 months', () => {
  const need = money(inp, 0.1).needed;
  near(money({ ...inp, sales: need }, 0.1).cum[24], 0, 1e-6);
  near(money({ ...inp, sales: money(inp, 0.1).breakEven }, 0.1).profit, 0);
});
test('empty and zero inputs never give NaN', () => {
  const r = money({ sales: '', margin: 0 }, 0);
  assert.equal(r.needed, null); assert.equal(r.profit, 0);
  assert.equal(score({ audience: 1, rivals: 1, access: 1, rent: 1, similar: 1 }, { audience: 0, rivals: 0, access: 0, rent: 0, similar: 0 }), null);
});
test('every site: ordered range, score 0–100, own branches lose less than the new one sells', () => {
  for (const s of SITES) {
    const e = evaluate(s);
    assert.ok(e.sales.low <= e.sales.base && e.sales.base <= e.sales.high);
    assert.ok(e.score >= 0 && e.score <= 100 && e.imp.share < 1);
  }
});
test('weights change the ranking score, decisions follow the rule', () => {
  const s = SITES[1];
  assert.notEqual(evaluate(s).score, evaluate(s, { ...WEIGHTS, rent: 50 }).score);
  const kinds = new Set(evaluateAll().map(e => decide(e, scenarios(e, defaults(e)))));
  assert.deepEqual([...kinds].sort(), ['no', 'open', 'review']);
});
