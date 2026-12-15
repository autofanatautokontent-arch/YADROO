import { G } from '../../core/registry.js';
import { $, $$, esc, fmt, uid, wait } from '../../core/utils.js';
import { ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, drawer, modal } from '../../core/overlays.js';
import { copyText, emptyState, fieldHTML, segHTML, selectHTML, setSeg } from '../../core/table.js';
import { L, tr } from '../../i18n/i18n.js';
import { chart } from '../../core/charts.js';
import { D } from '../../data/demo-nova-retail.js';
import { dec } from '../../data/industry-packs.js';
import { PAGES, go } from '../../layout/shell.js';
import { addAudit } from './data-sources.js';
import { SQL, SQL_EXAMPLES } from './sql-workspace.js';

/* ==========================================================================
   MODULE: AI Intelligence — governed, data-aware assistant (simulated)
   ========================================================================== */
const SUGGESTED = ['What was our revenue this month?', 'Which region performed best?', 'Which products have declining sales?', 'What is our inventory risk?', 'Compare this month with last month.', 'Which branches have the lowest gross margin?', 'What caused the revenue increase?', 'Forecast next month’s sales.'];
const AI = { convs: [], cur: null, busy: false, answers: {}, feed: 'all', mobileFeed: false };
AI.convs = [
  { id: 'c_new', title: 'New conversation', msgs: [], at: 'Now' },
  { id: 'c_1', title: 'November performance review', msgs: [], seed: ['What was our revenue this month?', 'Which region performed best?'], at: 'Yesterday' },
  { id: 'c_2', title: 'Inventory risk — winter season', msgs: [], seed: ['What is our inventory risk?'], at: 'Nov 21' },
  { id: 'c_3', title: 'Marketing budget reallocation', msgs: [], seed: ['Which marketing campaigns have the best ROI?'], at: 'Nov 18' },
  { id: 'c_4', title: 'Branch margin deep-dive', msgs: [], seed: ['Which branches have the lowest gross margin?'], at: 'Nov 12' }
];
AI.cur = 'c_new';
const conv = () => AI.convs.find(c => c.id === AI.cur);

/* ---------- Answer engine: intent → grounded answer ---------- */
const AISRC = { sales: ['gold.sales_daily', 'table'], branch: ['gold.branch_performance', 'table'], inv: ['gold.inventory_snapshot', 'table'], mkt: ['gold.marketing_campaigns', 'table'], cust: ['silver.customer_profiles', 'table'], prod: ['silver.product_catalog', 'table'], rev: ['Revenue', 'hash'], gm: ['Gross Margin', 'hash'], roi: ['Marketing ROI', 'hash'], aov: ['Average Order Value', 'hash'], model: ['yadroo.forecast_v3', 'cpu'] };
function aiAnswerEn(qRaw) {
  const q = normQ(qRaw);
  const has = (...w) => w.some(x => q.includes(x));
  const usdK = v => '$' + (v / 1e3).toFixed(0) + 'K';
  if (has('forecast', 'predict', 'next month', 'projection', 'outlook')) {
    const fc = [5.21e6, 4.06e6, 4.18e6], lo = [4.98e6, 3.81e6, 3.90e6], hi = [5.44e6, 4.31e6, 4.46e6];
    const labels = D.months.concat(['Dec ’26', 'Jan ’27', 'Feb ’27']);
    return { intent: 'forecast', title: 'Revenue forecast — next 3 months',
      text: `December 2026 revenue is forecast at <b>$5.21M</b>, up <b>8.1%</b> on November, with an 80% confidence range of <b>$4.98M – $5.44M</b>. The uplift is driven by year-end holiday demand (December ran <b>+28%</b> above November’s run-rate last year) and continued online growth. Expect a seasonal dip to <b>$4.06M</b> in January.`,
      chart: { type: 'line', title: 'Actuals and forecast (USD)', o: { labels, series: [{ name: 'Actual', data: D.rev.concat([null, null, null]), color: 'var(--c1)', area: true }, { name: 'Forecast', data: Array(11).fill(null).concat([D.rev[11]], fc), color: 'var(--c3)', dash: true }], band: { lo: Array(12).fill(null).concat(lo), hi: Array(12).fill(null).concat(hi), color: 'var(--c3)', name: '80% confidence range' }, height: 230, yFmt: v => '$' + (v / 1e6).toFixed(1) + 'M', tipFmt: v => fmt.usd(v), marker: 11, markerLabel: 'Today' } },
      sources: ['sales', 'model', 'rev'], def: 'Revenue (certified): net sales of completed orders, USD. Forecast model: gradient-boosted trees with weekly seasonality, holidays (Navruz, Independence Day, New Year) and promotion calendar features.',
      sql: `SELECT month, revenue_p10, revenue_p50, revenue_p90\nFROM ML.FORECAST(yadroo.forecast_v3,\n  horizon => 3, confidence => 0.8)\nWHERE metric = 'revenue';`,
      conf: { lvl: 'Medium-high', pct: 87, note: 'Backtest error (MAPE) 3.9% over the last 6 months' },
      follow: ['What is our inventory risk?', 'Which products have declining sales?', 'Compare this month with last month.'] };
  }
  if (has('what if', 'what would', 'discount cap', 'cap discount', 'simulate', 'scenario')) {
    return { intent: 'whatif', title: 'Scenario: cap promotional discounts at 10%',
      text: `Capping promotional discounts at <b>10%</b> in the five lowest-margin branches would lift their blended gross margin from <b>22.6%</b> to about <b>24.4%</b> (+1.8 pt). Based on last year’s price elasticity (−1.3), revenue in those branches would fall by roughly <b>$24K/month</b> (−4.9%), while gross profit rises by about <b>$6K/month</b>.`,
      chart: { type: 'bar', title: 'Gross margin — current vs scenario', o: { labels: ['Khiva', 'Shakhrisabz', 'Navoi', 'Karshi', 'Chust'], series: [{ name: 'Current', data: [21.3, 22.1, 22.8, 23.9, 24.4], color: 'var(--cref)' }, { name: 'With 10% cap', data: [23.4, 23.8, 24.5, 25.4, 25.9], color: 'var(--c3)' }], height: 220, yFmt: v => v.toFixed(0) + '%', tipFmt: v => v.toFixed(1) + '%' } },
      sources: ['branch', 'sales', 'gm'], def: 'Gross Margin = (revenue − COGS) / revenue. Scenario uses category-level price elasticity estimated from 2025–2026 promotions.',
      sql: `SELECT branch_name, gross_margin,\n  simulate_margin(gross_margin, discount_cap => 0.10) AS scenario\nFROM gold.branch_performance\nWHERE month = DATE '2026-11-01'\nORDER BY gross_margin ASC LIMIT 5;`,
      conf: { lvl: 'Medium', pct: 72, note: 'Scenario estimate — elasticity varies by category' },
      follow: ['Which branches have the lowest gross margin?', 'Forecast next month’s sales.', 'What caused the revenue increase?'] };
  }
  if (has('cause', 'why', 'driver', 'drove', 'reason', 'explain the', 'behind')) {
    return { intent: 'drivers', title: 'What drove the +$530K increase',
      text: `Revenue grew by <b>$530K</b> (+12.4%) from October to November. The increase came from four drivers:<ul><li><b>Retail stores +$232K</b> — winter collection and appliance demand in Tashkent and Bukhara</li><li><b>Online store +$206K</b> (+21.6%) — the fastest-growing channel, helped by the Air Fryer promotion on Telegram Ads (ROAS 7.6×)</li><li><b>Wholesale +$61K</b> — two new B2B contracts in Samarkand</li><li><b>Marketplaces +$31K</b></li></ul>By region, <b>Tashkent</b> added the most (<b>+$214K</b>). By category, <b>Apparel & Kids</b> grew fastest (+32.6%) on seasonal demand.`,
      chart: { type: 'bar', title: 'Revenue added by channel, Nov vs Oct', o: { labels: D.drivers.map(x => x.label), series: [{ name: 'Revenue added', data: D.drivers.map(x => x.value), color: 'var(--c3)' }], height: 210, yFmt: v => '$' + (v / 1e3).toFixed(0) + 'K', tipFmt: v => '+' + fmt.usdFull(v), valueLabels: true } },
      sources: ['sales', 'branch', 'mkt', 'rev'], def: 'Revenue (certified). Contribution = channel revenue Nov − channel revenue Oct; contributions sum to the total change.',
      sql: `SELECT channel,\n  SUM(revenue) FILTER (WHERE month = '2026-11') -\n  SUM(revenue) FILTER (WHERE month = '2026-10') AS delta\nFROM gold.sales_daily\nGROUP BY channel ORDER BY delta DESC;`,
      conf: { lvl: 'High', pct: 94, note: 'Complete data for all 24 branches and 4 channels' },
      follow: ['Which region performed best?', 'Which marketing campaigns have the best ROI?', 'Forecast next month’s sales.'] };
  }
  if (has('compare', ' vs', 'versus', 'last month', 'previous month', 'month over month', 'mom')) {
    const rows = [['Revenue', '$4.29M', '$4.82M', '+12.4%'], ['Gross profit', '$1.19M', '$1.37M', '+15.1%'], ['Gross margin', '27.7%', '28.4%', '+0.7 pt'], ['Orders', '116,920', '128,450', '+9.9%'], ['Avg. order value', '$36.69', '$37.52', '+2.3%'], ['Active customers', '40,120', '42,810', '+6.7%']];
    return { intent: 'compare', title: 'November vs October 2026',
      text: `November outperformed October on every core metric. Revenue rose <b>12.4%</b> to <b>$4.82M</b>, and gross profit grew faster at <b>+15.1%</b> as margin improved by <b>0.7 pt</b> to 28.4%. Orders increased <b>9.9%</b> and average order value rose to <b>$37.52</b>, so growth came from both more orders and larger baskets.`,
      table: { cols: ['Metric', 'October', 'November', 'Change'], rows },
      chart: { type: 'bar', title: 'Revenue by channel — October vs November', o: { labels: ['Retail', 'Online', 'Wholesale', 'Market'], tipLabels: D.channels.map(c => c.label), series: [{ name: 'October', data: D.channels.map(c => c.prev), color: 'var(--cref)' }, { name: 'November', data: D.channels.map(c => c.value), color: 'var(--c1)' }], height: 210, yFmt: v => '$' + fmt.compact(v, 1), tipFmt: v => fmt.usd(v) } },
      sources: ['sales', 'rev', 'gm', 'aov'], def: 'All metrics from the certified semantic layer. Gross margin = (revenue − COGS) / revenue. AOV = revenue / orders.',
      sql: `SELECT metric, oct_2026, nov_2026,\n  (nov_2026 / oct_2026 - 1) AS change\nFROM semantic.compare_periods(\n  metrics => ['revenue','gross_profit','orders','aov','customers'],\n  current => '2026-11', previous => '2026-10');`,
      conf: { lvl: 'High', pct: 97, note: 'Both periods fully closed in 1C ERP' },
      follow: ['What caused the revenue increase?', 'Which region performed best?', 'Forecast next month’s sales.'] };
  }
  if (has('inventory', 'stock', 'replenish', 'overstock', 'supply')) {
    const risk = D.products.slice().sort((a, b) => a.cover - b.cover);
    return { intent: 'inventory', title: 'Inventory risk — next 7 days',
      text: `<b>14 SKUs</b> are projected to stock out within 7 days, putting about <b>$312K</b> of monthly revenue at risk. The most urgent are <b>Air Fryer 5.5L</b> (4.2 days of cover), <b>Kids Winter Jacket</b> (5.1 days) and <b>Wireless Earbuds Pro</b> (6.0 days), mostly in Tashkent and Samarkand. On the other side, <b>9 SKUs</b> are overstocked (over 30 days of cover), tying up <b>$186K</b> — led by Robot Vacuum S7 at 41 days.`,
      warn: 'The warehouse system (SQL Server) has not synced for 3 hours because of an authentication error, so actual stock may be lower than shown. Resolve the data source to refresh.',
      chart: { type: 'bar', title: 'Days of stock cover — top products', o: { labels: risk.map(p => p.name.split(' ').slice(0, 2).join(' ')), tipLabels: risk.map(p => p.name), series: [{ name: 'Days of cover', data: risk.map(p => p.cover), color: 'var(--c1)' }], colors: risk.map(p => p.cover < 7 ? 'var(--c2)' : 'var(--c1)'), height: 220, yFmt: v => v.toFixed(0) + 'd', tipFmt: v => v.toFixed(1) + ' days', xGap: 70 } },
      sources: ['inv', 'prod', 'sales'], def: 'Days of cover = units on hand ÷ forecast daily sell-through (28-day weighted). Stockout risk when cover < replenishment lead time (9 days).',
      sql: `SELECT sku, name, SUM(on_hand) AS on_hand,\n  AVG(days_of_cover) AS days_of_cover\nFROM gold.inventory_snapshot\nWHERE snapshot_date = CURRENT_DATE\nGROUP BY sku, name\nHAVING AVG(days_of_cover) < 7;`,
      conf: { lvl: 'Medium', pct: 78, note: 'Reduced: warehouse data is 3 hours stale' },
      follow: ['Which products have declining sales?', 'Forecast next month’s sales.', 'What caused the revenue increase?'], action: { label: 'Resolve WMS source', to: 'sources' } };
  }
  if (has('margin', 'profitab', 'branch', 'store perform')) {
    const low = D.branches.slice().sort((a, b) => a.margin - b.margin).slice(0, 5);
    return { intent: 'margin', title: 'Lowest gross margin branches',
      text: `The five branches with the lowest gross margin in November are <b>Khorezm — Khiva (21.3%)</b>, <b>Kashkadarya — Shakhrisabz (22.1%)</b>, <b>Navoi — Central (22.8%)</b>, <b>Kashkadarya — Karshi (23.9%)</b> and <b>Namangan — Chust (24.4%)</b>, against a network average of <b>28.4%</b>. All five run deeper discounts (14% vs 8% network average) and sell more groceries (46% of sales vs 31%), a lower-margin category. The best performer is Tashkent — Yunusabad at 32.6%.`,
      chart: { type: 'bar', title: 'Gross margin — lowest 5 vs network average', o: { labels: low.map(b => b.short).concat(['Network avg.']), tipLabels: low.map(b => b.name).concat(['All 24 branches']), series: [{ name: 'Gross margin', data: low.map(b => b.margin).concat([28.4]), color: 'var(--c1)' }], colors: low.map(() => 'var(--c2)').concat(['var(--cref)']), height: 210, yFmt: v => v.toFixed(0) + '%', tipFmt: v => v.toFixed(1) + '%', valueLabels: true } },
      sources: ['branch', 'gm'], def: 'Gross Margin = (SUM(revenue) − SUM(cogs)) / SUM(revenue) × 100, by branch, November 2026.',
      sql: `SELECT branch_name, region, gross_margin\nFROM gold.branch_performance\nWHERE month = DATE '2026-11-01'\nORDER BY gross_margin ASC\nLIMIT 5;`,
      conf: { lvl: 'High', pct: 95, note: 'COGS reconciled with 1C ERP on Nov 24' },
      follow: ['What would a 10% discount cap do to margin?', 'Which region performed best?', 'Compare this month with last month.'] };
  }
  if (has('churn', 'retention', 'at risk of', 'lapsed', 'losing customers')) {
    return { intent: 'churn', title: 'Customers at risk of churning',
      text: `<b>3,240 loyalty customers</b> (7.6% of active customers) have a churn probability above 0.7. Together they represent about <b>$186K</b> in expected lifetime value. The risk is concentrated in <b>Samarkand</b> and <b>Navoi</b>, where visit frequency dropped 38% over 60 days, mostly among grocery-focused households. Average days since last purchase rose from 21 to <b>47</b>.`,
      chart: { type: 'bar', title: 'High-risk customers by region', o: { labels: ['Samarkand', 'Navoi', 'Tashkent', 'Bukhara', 'Fergana', 'Other'], series: [{ name: 'Customers at risk', data: [980, 610, 720, 380, 290, 260], color: 'var(--c1)' }], height: 200, yFmt: v => fmt.compact(v, 0), tipFmt: fmt.num } },
      sources: ['cust', 'sales'], def: 'Churn score from yadroo.churn_v2 (90-day horizon). PII columns are excluded from AI processing by policy.',
      sql: `SELECT city AS region, COUNT(*) AS customers_at_risk\nFROM silver.customer_profiles\nWHERE churn_score > 0.7\nGROUP BY city ORDER BY 2 DESC;`,
      conf: { lvl: 'Medium-high', pct: 84, note: 'Model AUC 0.86 on October hold-out' },
      follow: ['Which marketing campaigns have the best ROI?', 'Which region performed best?', 'What caused the revenue increase?'] };
  }
  if (has('marketing', 'campaign', 'roi', 'roas', 'ads', 'advert', 'budget', 'spend')) {
    return { intent: 'marketing', title: 'Marketing ROI by platform',
      text: `Paid marketing returned <b>4.6×</b> overall in November ($91.3K spend). <b>SMS / Email</b> (8.5×) and <b>Telegram Ads</b> (7.6×) are the most efficient channels; the Air Fryer promotion on Telegram alone drove <b>$74.1K</b> in attributed revenue. <b>YouTube</b> is underperforming at <b>1.2×</b> ($18.9K spend). Shifting 40% of YouTube budget to Telegram and Instagram could add about <b>$41K/month</b>.`,
      chart: { type: 'bar', title: 'ROAS by platform (attributed revenue ÷ spend)', o: { labels: D.platforms.map(p => p.label.replace(' Ads', '').replace(' / ', '/')), tipLabels: D.platforms.map(p => p.label), series: [{ name: 'ROAS', data: D.platforms.map(p => p.roas), color: 'var(--c1)' }], colors: D.platforms.map(p => p.roas < 2 ? 'var(--c2)' : 'var(--c1)'), height: 210, yFmt: v => v.toFixed(0) + '×', tipFmt: v => v.toFixed(1) + '×', valueLabels: true } },
      sources: ['mkt', 'roi'], def: 'Marketing ROI (ROAS) = attributed revenue ÷ spend. Data-driven attribution, 7-day click window.',
      sql: `SELECT platform, SUM(spend) AS spend,\n  SUM(attributed_revenue) / SUM(spend) AS roas\nFROM gold.marketing_campaigns\nWHERE start_date >= DATE '2026-11-01'\nGROUP BY platform ORDER BY roas DESC;`,
      conf: { lvl: 'High', pct: 90, note: 'Attribution covers 92% of online orders' },
      follow: ['Which customers are at risk of churning?', 'What caused the revenue increase?', 'Forecast next month’s sales.'] };
  }
  if (has('declin', 'drop', 'falling', 'decreas', 'worst', 'underperform', 'losing')) {
    const dec = D.products.filter(p => p.growth < 0).sort((a, b) => a.growth - b.growth);
    return { intent: 'declining', title: 'Products with declining sales',
      text: `Four of the top products declined month over month:<ul><li><b>Robot Vacuum S7</b> −12.6% ($91.2K) — the next model launched at a competitor; we hold 41 days of stock</li><li><b>Sunflower Oil 5L</b> −7.9% ($112.3K) — shelf price is 6% higher since the Nov 3 supplier increase</li><li><b>Green Tea 100 bags</b> −5.1% ($64.8K)</li><li><b>Laundry Detergent 6kg</b> −3.8% ($118.6K)</li></ul>Together they lost <b>$27K</b> versus October, which the growth in appliances and kids’ apparel more than offset.`,
      chart: { type: 'bar', title: 'Month-over-month change (%)', o: { labels: dec.map(p => p.name.split(' ').slice(0, 2).join(' ')), tipLabels: dec.map(p => p.name), series: [{ name: 'MoM change', data: dec.map(p => p.growth), color: 'var(--c2)' }], height: 200, yFmt: v => v.toFixed(0) + '%', tipFmt: v => v.toFixed(1) + '%' } },
      sources: ['sales', 'prod', 'rev'], def: 'Revenue by SKU, November vs October 2026, top 25 products by revenue.',
      sql: `SELECT sku, name,\n  SUM(revenue) FILTER (WHERE month = '2026-11') AS nov,\n  SUM(revenue) FILTER (WHERE month = '2026-10') AS oct\nFROM silver.sales_transactions JOIN silver.product_catalog USING (sku)\nGROUP BY sku, name HAVING nov < oct;`,
      conf: { lvl: 'High', pct: 93, note: 'Causes are hypotheses from price and competitor signals' },
      follow: ['What is our inventory risk?', 'Which marketing campaigns have the best ROI?', 'Compare this month with last month.'] };
  }
  if (has('region', 'city', 'tashkent', 'samarkand', 'bukhara', 'where', 'location', 'perform')) {
    return { intent: 'region', title: 'Revenue by region',
      text: `<b>Tashkent</b> performed best with <b>$1.83M</b> in revenue, <b>38%</b> of the total, up 13.2% month over month. By growth rate, <b>Bukhara</b> led at <b>+14.6%</b>, followed by Tashkent (+13.2%) and Khorezm (+12.9%). <b>Navoi</b> grew slowest at +6.2%, and Kashkadarya has the smallest revenue ($145K across 2 branches).`,
      chart: { type: 'bar', title: 'Revenue by region, November 2026', o: { labels: D.regions.map(r => r.label.slice(0, 9)), tipLabels: D.regions.map(r => r.label), series: [{ name: 'Revenue', data: D.regions.map(r => r.value), color: 'var(--c1)' }], height: 220, yFmt: v => '$' + fmt.compact(v, 1), tipFmt: v => fmt.usd(v), xGap: 62, tipExtra: i => `<div class='tt-r'><span class='tt-k'>MoM growth</span><b>+${D.regions[i].growth}%</b></div>` } },
      sources: ['sales', 'branch', 'rev'], def: 'Revenue (certified) by branch region, November 2026, all channels. Online orders are attributed to the delivery region.',
      sql: SQL_EXAMPLES[0].code,
      conf: { lvl: 'High', pct: 96, note: 'All 24 branches reported' },
      follow: ['Which branches have the lowest gross margin?', 'What caused the revenue increase?', 'Compare this month with last month.'] };
  }
  if (has('order', 'aov', 'basket', 'transactions')) {
    return { intent: 'orders', title: 'Orders and average order value',
      text: `There were <b>128,450 orders</b> in November, up <b>9.9%</b> from October. Average order value rose <b>2.3%</b> to <b>$37.52</b>. Online orders have the highest AOV at <b>$52.10</b>, while wholesale orders average <b>$412.60</b> and are counted separately in B2B reporting.`,
      chart: { type: 'line', title: 'Orders per month', o: { labels: D.months, tipLabels: D.monthsFull, series: [{ name: 'Orders', data: D.orders, color: 'var(--c1)', area: true }], height: 210, yFmt: v => fmt.compact(v, 0), tipFmt: fmt.num } },
      sources: ['sales', 'aov'], def: 'Orders = COUNT(DISTINCT order_id), completed. AOV = revenue ÷ orders.',
      sql: `SELECT DATE_TRUNC('month', date) AS month,\n  SUM(orders) AS orders,\n  SUM(revenue) / SUM(orders) AS aov\nFROM gold.sales_daily GROUP BY 1 ORDER BY 1;`,
      conf: { lvl: 'High', pct: 97, note: '' }, follow: ['What was our revenue this month?', 'Compare this month with last month.', 'Which region performed best?'] };
  }
  if (has('revenue', 'sales', 'how much', 'this month', 'total', 'turnover', 'income')) {
    return { intent: 'revenue', title: 'Revenue this month',
      text: `Revenue reached <b>$4.82M</b>, up <b>12.4%</b> compared with the previous month ($4.29M). <b>Tashkent</b> contributed <b>38%</b> of total revenue. The <b>online channel</b> showed the strongest growth at <b>21.6%</b>. Year over year, November revenue is up <b>20.5%</b>.`,
      chart: { type: 'line', title: 'Monthly revenue, last 12 months (USD)', o: { labels: D.months, tipLabels: D.monthsFull, series: [{ name: '2026', data: D.rev, color: 'var(--c1)', area: true }, { name: 'Previous year', data: D.revPY, color: 'var(--cref)', dash: true }], height: 210, yFmt: v => '$' + (v / 1e6).toFixed(1) + 'M', tipFmt: v => fmt.usd(v) } },
      sources: ['sales', 'rev'], def: 'Revenue (certified): net sales value of completed orders after returns, discounts and VAT, converted to USD at the Central Bank of Uzbekistan daily rate.',
      sql: `SELECT SUM(revenue) AS revenue\nFROM gold.sales_daily\nWHERE date >= DATE '2026-11-01'\n  AND date <  DATE '2026-12-01';`,
      conf: { lvl: 'High', pct: 96, note: 'Data complete through 15:00 today' },
      follow: ['What caused the revenue increase?', 'Which region performed best?', 'Forecast next month’s sales.'] };
  }
  return { intent: 'fallback', title: null,
    text: `I couldn’t match “${esc(qRaw)}” to a certified metric or dataset, so I won’t guess. I can answer questions about <b>revenue, orders, regions, branches, margins, products, inventory, customers, marketing and forecasts</b> using governed data from the lakehouse.`,
    sources: [], def: null, sql: null, conf: null,
    follow: ['What was our revenue this month?', 'What is our inventory risk?', 'Which branches have the lowest gross margin?'], request: true };
}

/* ---------- Page ---------- */
PAGES.ai = {
  title: 'AI Intelligence',
  render(v) {
    v.innerHTML = `
    <div class="ai-mobile-tabs">${segHTML('aiMob', [['chat', 'Chat'], ['feed', 'Insights']], AI.mobileFeed ? 'feed' : 'chat')}</div>
    <div class="ai-layout ${AI.mobileFeed ? 'show-feed' : ''}" id="aiLayout">
      <aside class="ai-side"><div class="card" style="flex:1">
        <div style="padding:14px"><button class="btn btn-ai" style="width:100%" data-a="aiNew">${ic('plus')}New conversation</button></div>
        <div class="tree-h" style="padding:0 18px 6px">History</div>
        <div style="padding:0 8px;overflow:auto;flex:1" id="convList"></div>
        <div class="tech-only" style="padding:14px 16px;border-top:1px solid var(--border)">
          <div class="tree-h" style="padding:0 0 6px">Knowledge scope</div>
          ${['gold.sales_daily', 'gold.branch_performance', 'gold.inventory_snapshot', 'gold.marketing_campaigns', 'silver.customer_profiles'].map(s => `<div class="scope-i">${ic('checkCircle')}${s}</div>`).join('')}
          <div class="scope-i" style="font-family:var(--font)">${ic('checkCircle')}6 certified metrics</div>
          <div class="note mt12" style="font-size:12px;padding:10px">${ic('shield')}<span>Answers use certified data only. Your row-level and PII policies apply.</span></div>
        </div></div></aside>
      <section class="card chat"><div class="chat-scroll" id="chatScroll"></div>
        <div class="composer"><div class="comp-box"><textarea id="aiInput" rows="1" placeholder="Ask your business anything…" aria-label="Ask YADROO Intelligence"></textarea><button class="btn btn-ai btn-icon" data-a="aiSend" id="aiSendBtn" aria-label="Send">${ic('send')}</button></div>
          <div class="comp-meta"><span class="row gap4">${ic('lock')}Grounded in Gold layer · certified metrics · Nova Retail Group</span><span><span class="kbd">Enter</span> to send · <span class="kbd">Shift ↵</span> new line</span></div></div></section>
      <aside class="ai-feed"><div class="card" style="flex:1"><div class="card-h" style="border-bottom:1px solid var(--border);padding-bottom:12px;flex-wrap:nowrap"><div><h3>Insight feed</h3><div class="sub">Detected automatically · last scan 12 min ago</div></div><button class="btn btn-ghost btn-sm btn-icon" data-a="aiRescan" aria-label="Rescan" data-tip="Scan for new insights">${ic('refresh')}</button></div>
        <div style="padding:12px 14px 0" class="chips" id="feedChips"></div>
        <div style="padding:12px 14px;overflow:auto;flex:1" id="feedList"></div></div></aside>
    </div>`;
    const inp = $('#aiInput');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); A.aiSend(); } });
    inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(140, inp.scrollHeight) + 'px'; });
    renderConvList(); renderChat(); renderFeed();
  }
};
function renderConvList() {
  const el = $('#convList'); if (!el) return;
  el.innerHTML = AI.convs.map(c => `<button class="conv-i ${c.id === AI.cur ? 'on' : ''}" data-a="aiConv" data-id="${c.id}"><b ${c.userTitle ? 'data-noi18n' : ''}>${esc(c.title)}</b><small>${(n => n ? n + (n === 1 ? ' question · ' : ' questions · ') : '')(c.msgs.length ? Math.ceil(c.msgs.length / 2) : (c.seed ? c.seed.length : 0))}${c.at}</small></button>`).join('');
}
function renderFeed() {
  const el = $('#feedList'); if (!el) return;
  const list = D.insights.filter(i => AI.feed === 'all' || (AI.feed === 'risk' && (i.sev === 'high' || i.sev === 'med')) || (AI.feed === 'opp' && i.sev === 'opp'));
  $('#feedChips').innerHTML = [['all', 'All'], ['risk', 'Risks'], ['opp', 'Opportunities']].map(([k, l]) => `<button class="chip ${AI.feed === k ? 'on' : ''}" data-a="aiFeedF" data-v="${k}" style="height:28px">${l}</button>`).join('');
  el.innerHTML = list.map(i => `<div class="ins-card"><div class="row between"><span class="sev ${i.sev}"><i></i>${i.sevL}</span><span class="muted" style="font-size:11.5px">${ic(i.icon)}</span></div><h4>${esc(i.title)}</h4><p>${esc(i.text)}</p>
    <div class="impact"><span class="muted">Business impact</span><b>${esc(i.impact)}</b></div>
    <div class="muted" style="font-size:12px;margin-top:8px"><b style="font-weight:500;color:var(--text-2)">Evidence:</b> ${esc(i.evidence[0])}</div>
    <div class="note" style="font-size:12px;padding:8px 10px;margin-top:8px">${ic('target')}<span><b style="font-weight:500;color:var(--text)">Recommended:</b> ${esc(i.action)}</span></div>
    <div class="row mt12"><button class="btn btn-sm" data-a="insightDetail" data-id="${i.id}">View details</button><button class="btn btn-ghost btn-sm" data-a="aiAskInsight" data-q="${esc(i.q)}">${ic('sparkles')}Ask</button></div></div>`).join('') || emptyState('sparkles', 'No insights in this view', 'Try another filter.');
}
A.aiFeedF = el => { AI.feed = el.dataset.v; renderFeed(); };
A.aiRescan = async el => { el.innerHTML = '<span class="spinner ai"></span>'; await wait(1400); el.innerHTML = ic('refresh'); toast('Scan complete', { type: 'ai', sub: 'No new anomalies since last scan · 5 active insights' }); };
A.aiAskInsight = el => { if (innerWidth <= 900) { AI.mobileFeed = false; $('#aiLayout').classList.remove('show-feed'); $$('.ai-mobile-tabs .seg button').forEach(b => b.classList.toggle('on', b.dataset.v === 'chat')); } AI.ask(el.dataset.q); };
A.aiMob = el => { setSeg(el); AI.mobileFeed = el.dataset.v === 'feed'; $('#aiLayout').classList.toggle('show-feed', AI.mobileFeed); };
A.aiNew = () => {
  const ex = AI.convs.find(c => !c.msgs.length && !c.seed);
  if (ex) AI.cur = ex.id; else { const c = { id: uid('c'), title: 'New conversation', msgs: [], at: 'Now' }; AI.convs.unshift(c); AI.cur = c.id; }
  renderConvList(); renderChat(); $('#aiInput').focus();
};
A.aiConv = el => {
  AI.cur = el.dataset.id; const c = conv();
  if (c.seed && !c.msgs.length) { c.seed.forEach(q0 => { const q = qL(q0), a = aiAnswer(q), id = uid('m'); AI.answers[id] = a; c.msgs.push({ role: 'user', text: q }, { role: 'ai', id, q }); }); }
  renderConvList(); renderChat();
};
function heroHTML() {
  return `<div class="ai-hero"><div class="ai-head" style="color:#C4B5FD"><span class="ai-orb">${ic('sparkles')}</span>YADROO Intelligence</div><h2>Ask questions. Discover patterns. Make better decisions.</h2><p>Grounded in Nova Retail Group’s certified data — every answer shows its sources, logic and confidence.</p>
    <div class="ah-badges"><span class="ah-b">${ic('shield')}Governed by your access policies</span><span class="ah-b">${ic('table')}5 certified datasets</span><span class="ah-b">${ic('hash')}Semantic metrics</span><span class="ah-b">${ic('eye')}Fully auditable</span></div></div>
    <div class="lbl" style="margin-bottom:10px">Suggested questions</div><div class="sugg" data-noi18n>${SUGGESTED.map(q => `<button data-a="aiSuggest" data-q="${esc(qL(q))}">${ic('sparkles')}${esc(qL(q))}</button>`).join('')}</div>`;
}
function renderChat() {
  const el = $('#chatScroll'); if (!el) return;
  const c = conv();
  if (!c.msgs.length) { el.innerHTML = heroHTML(); return; }
  el.innerHTML = c.msgs.map(m => m.role === 'user' ? userMsg(m.text) : aiMsg(m.id, AI.answers[m.id], false)).join('');
  c.msgs.filter(m => m.role === 'ai').forEach(m => mountAnswer(m.id));
  el.scrollTop = el.scrollHeight;
}
const userMsg = t => `<div class="msg user"><div class="bubble" data-noi18n>${esc(t)}</div></div>`;
function confBars(p) { const n = p >= 93 ? 5 : p >= 85 ? 4 : p >= 75 ? 3 : 2; return `<span class="conf-bars">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; }
function aiMsg(id, a, streaming) {
  const srcs = (a.sources || []).map(k => `<span class="src-chip">${ic(AISRC[k][1])}${AISRC[k][0]}</span>`).join('');
  return `<div class="msg" data-mid="${id}"><div class="ai-av">${ic('sparkles')}</div><div class="ai-body">
    <div class="row" style="font-size:12.5px;gap:6px;margin-bottom:6px"><b style="font-weight:500">YADROO Intelligence</b>${a.intent !== 'fallback' ? `<span class="badge b-ai" style="height:20px">${ic('badge')}Certified data</span>` : ''}</div>
    <div class="ai-ans" id="ans_${id}" data-noi18n>${streaming ? '' : ax(a, 'text')}</div>
    <div class="ai-rest" id="rest_${id}" style="${streaming ? 'display:none' : ''}">
      ${a.warn ? `<div class="note warn mt12">${ic('alert')}<span data-noi18n>${esc(ax(a, 'warn'))}</span></div>` : ''}
      ${a.table ? `<div class="evidence" style="margin-top:14px" data-noi18n><table class="tbl compact"><thead><tr>${ax(a, 'table').cols.map((c, i) => `<th class="${i ? 'r' : ''}">${c}</th>`).join('')}</tr></thead><tbody>${ax(a, 'table').rows.map(r => `<tr>${r.map((v, i) => `<td class="${i ? 'r tnum' : 'strong'} ${i === 3 ? 'pos' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      ${a.chart ? `<div class="ai-chart"><div class="ac-h"><span data-noi18n>${esc(ax(a, 'chartTitle'))}</span><span class="badge b-ai" style="height:20px">${ic('sparkles')}AI-generated chart</span></div><div class="chart" id="ch_${id}"></div></div>` : ''}
      ${a.sources.length ? `<div class="evidence">
        <div class="ev-row"><span class="ev-k">Data sources</span><div class="src-chips">${srcs}</div></div>
        <div class="ev-row tech-only"><span class="ev-k">Metric definition</span><span class="t2" data-noi18n>${esc(ax(a, 'def'))}</span></div>
        <div class="ev-row tech-only"><span class="ev-k">Query logic</span><details style="flex:1;min-width:0"><summary class="link-btn" style="cursor:pointer;list-style:revert">View generated SQL</summary><code style="margin-top:8px">${esc(a.sql)}</code></details></div>
        <div class="ev-row"><span class="ev-k">Confidence</span><span class="row" style="flex-wrap:wrap" data-noi18n>${confBars(a.conf.pct)}<b style="font-weight:500">${ax(a, 'lvl')} · ${a.conf.pct}%</b>${a.conf.note ? `<span class="muted">— ${esc(ax(a, 'note'))}</span>` : ''}</span></div></div>` : ''}
      <div class="ai-actions">
        ${a.sources.length ? `<button class="btn btn-sm" data-a="aiAnalysis" data-id="${id}">${ic('maximize')}View analysis</button><button class="btn btn-sm tech-only" data-a="aiToSQL" data-id="${id}">${ic('terminal')}Open in SQL</button>${a.chart ? `<button class="btn btn-sm" data-a="aiToDash" data-id="${id}">${ic('chart')}Add to dashboard</button>` : ''}` : ''}
        ${a.action ? `<button class="btn btn-sm btn-cta" data-a="go" data-to="${a.action.to}">${ic('wand')}${L(a.action.label, 'WMS manbasini tuzatish')}</button>` : ''}
        ${a.request ? `<button class="btn btn-sm" data-a="aiRequestMetric" data-q="${esc(id)}">${ic('plus')}Request a new metric</button>` : ''}
        <span class="ml-auto row gap4"><button class="btn btn-ghost btn-xs btn-icon" data-a="aiFeedback" data-v="up" aria-label="Helpful" data-tip="Helpful">${ic('thumbUp')}</button><button class="btn btn-ghost btn-xs btn-icon" data-a="aiFeedback" data-v="down" aria-label="Not helpful" data-tip="Not helpful">${ic('thumbDown')}</button><button class="btn btn-ghost btn-xs btn-icon" data-a="aiCopy" data-id="${id}" aria-label="Copy answer" data-tip="Copy answer">${ic('copy')}</button></span>
      </div>
      <div class="follow" data-noi18n>${a.follow.map(f => `<button data-a="aiSuggest" data-q="${esc(qL(f))}">${ic('arrowRight')}${esc(qL(f))}</button>`).join('')}</div>
    </div></div></div>`;
}
function mountAnswer(id) { const a = AI.answers[id]; if (a && a.chart) { const el = $('#ch_' + id); if (el) chart(el, a.chart.type, Object.assign({}, a.chart.o, { height: a.chart.o.height || 210 })); } }
AI.ask = async function (q) {
  q = qL((q || '').trim()); if (!q || AI.busy) return;
  if (S.route !== 'ai') { go('ai'); await wait(300); }
  const inp = $('#aiInput'); if (inp) { inp.value = ''; inp.style.height = 'auto'; }
  let c = conv(); if (!c.msgs.length && c.title === 'New conversation') { c.title = q.length > 42 ? q.slice(0, 40) + '…' : q; c.userTitle = true; renderConvList(); }
  AI.busy = true; $('#aiSendBtn') && ($('#aiSendBtn').disabled = true);
  const el = $('#chatScroll'); if (!c.msgs.length) el.innerHTML = '';
  c.msgs.push({ role: 'user', text: q }); el.insertAdjacentHTML('beforeend', userMsg(q));
  const a = aiAnswer(q), id = uid('m'); AI.answers[id] = a;
  const metricName = { revenue: 'Revenue', region: 'Revenue by region', declining: 'Revenue by SKU', inventory: 'Days of cover', compare: '6 core metrics', margin: 'Gross Margin', drivers: 'Revenue contribution', forecast: 'Revenue forecast', churn: 'Churn score', marketing: 'Marketing ROI', orders: 'Orders, AOV', whatif: 'Gross Margin scenario', fallback: 'semantic layer' }[a.intent];
  const tbls = a.sources.filter(k => AISRC[k][1] === 'table').map(k => AISRC[k][0]).join(', ');
  const steps = S.lang === 'uz'
    ? ['Savolingizni tahlil qilish', `Sertifikatlangan koʻrsatkichlarni tanlash: ${tr(metricName)}`, a.sources.length ? `Soʻrov: ${tbls}` : 'Semantik qatlamdan qidirish', 'Ruxsat siyosatlarini qoʻllash (qator darajasidagi xavfsizlik, PII maskalash)', 'Javobni tayyorlash']
    : ['Understanding your question', `Selecting certified metrics: ${metricName}`, a.sources.length ? `Querying ${tbls}` : 'Searching the semantic layer', 'Applying access policies (row-level security, PII masking)', 'Composing answer'];
  el.insertAdjacentHTML('beforeend', `<div class="msg" id="thinking"><div class="ai-av">${ic('sparkles')}</div><div class="ai-body"><div class="thinking">${steps.map((s, i) => `<div class="th pending" data-i="${i}"><span class="spinner ai" style="width:13px;height:13px"></span>${esc(s)}</div>`).join('')}</div></div></div>`);
  el.scrollTop = el.scrollHeight;
  for (let i = 0; i < steps.length; i++) {
    const th = $(`#thinking .th[data-i="${i}"]`); if (!th) break;
    th.classList.remove('pending'); await wait(300 + Math.random() * 220);
    th.innerHTML = ic('check') + esc(steps[i]);
  }
  await wait(160);
  const t = $('#thinking'); if (t) t.remove();
  if (!$('#chatScroll')) { AI.busy = false; c.msgs.push({ role: 'ai', id, q }); return; }
  el.insertAdjacentHTML('beforeend', aiMsg(id, a, true));
  const ans = $('#ans_' + id), atext = ax(a, 'text'), words = atext.split(' ');
  for (let i = 1; i <= words.length; i += 2) { ans.innerHTML = words.slice(0, i).join(' '); if (i % 8 === 1) el.scrollTop = el.scrollHeight; await wait(16); }
  ans.innerHTML = atext;
  const rest = $('#rest_' + id); rest.style.display = ''; rest.style.animation = 'viewIn .35s var(--ease)';
  mountAnswer(id); el.scrollTop = el.scrollHeight;
  c.msgs.push({ role: 'ai', id, q }); renderConvList();
  AI.busy = false; $('#aiSendBtn') && ($('#aiSendBtn').disabled = false);
  addAudit('AI answer generated', a.title || 'Unmatched question', 'ok', 'YADROO Intelligence');
};
A.aiSend = () => { const inp = $('#aiInput'); if (!inp.value.trim()) { inp.focus(); return; } AI.ask(inp.value); };
A.aiSuggest = el => AI.ask(el.dataset.q);
A.aiFeedback = el => { el.style.color = el.dataset.v === 'up' ? 'var(--pos-text)' : 'var(--neg-text)'; toast(el.dataset.v === 'up' ? 'Thanks — feedback recorded' : 'Thanks — we’ll use this to improve', { type: 'info', timeout: 2000 }); };
A.aiCopy = el => { const a = AI.answers[el.dataset.id]; const tmp = document.createElement('div'); tmp.innerHTML = ax(a, 'text'); copyText(tmp.textContent + (a.sources.length ? '\n\nSources: ' + a.sources.map(k => AISRC[k][0]).join(', ') : ''), 'Answer copied'); };
A.aiRequestMetric = () => { toast('Metric request sent', { type: 'ai', sub: 'The Analytics team (Dilnoza Yusupova) will review it' }); };
A.aiToSQL = el => { const a = AI.answers[el.dataset.id]; go('sql'); setTimeout(() => SQL.newTab(a.sql, (ax(a, 'title') || 'AI query').slice(0, 28), true), 80); };
A.aiAnalysis = el => {
  const a = AI.answers[el.dataset.id];
  const d = drawer({ title: esc(ax(a, 'title')), wide: true, head: `<div class="eyebrow" style="color:var(--violet-text)">${ic('sparkles')}Analysis</div>`, sub: 'Generated by YADROO Intelligence · ' + new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    body: `<div class="ai-ans">${ax(a, 'text')}</div>${a.chart ? `<div class="sec-title mt24">${esc(ax(a, 'chartTitle'))}</div><div class="chart mt8" id="anChart"></div>` : ''}
    ${a.table ? `<div class="card mt16" style="box-shadow:none"><table class="tbl"><thead><tr>${ax(a, 'table').cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${ax(a, 'table').rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
    <div class="sec-title mt24" style="margin-bottom:8px">Methodology</div><p class="t2" style="font-size:13.5px">${esc(ax(a, 'def'))}</p>
    <div class="sec-title mt24" style="margin-bottom:8px">Generated SQL</div><pre class="formula" style="margin:0">${esc(a.sql)}</pre>
    <div class="sec-title mt24" style="margin-bottom:8px">Lineage</div><div class="mini-lineage">${a.sources.filter(k => AISRC[k][1] === 'table').map(k => `<span class="ml-node">${AISRC[k][0]}</span>`).join('<span class="ml-arrow">+</span>')}<span class="ml-arrow">→</span><span class="ml-node cur">YADROO Intelligence</span><span class="ml-arrow">→</span><span class="ml-node">This answer</span></div>`,
    foot: `<button class="btn tech-only" data-a="aiToSQL" data-id="${el.dataset.id}">${ic('terminal')}Open in SQL</button><button class="btn btn-primary" data-a="shareInsight">${ic('share')}Share analysis</button>` });
  if (a.chart) setTimeout(() => chart($('#anChart', d), a.chart.type, Object.assign({}, a.chart.o, { height: 260 })), 30);
};
A.aiToDash = el => {
  const a = AI.answers[el.dataset.id];
  modal({ title: 'Add chart to dashboard', sub: esc(ax(a, 'chartTitle')), size: 'sm', body: fieldHTML('Dashboard', selectHTML('tgt', D.dashboards.map(d => [d.id, d.title]), 'executive-overview')), foot: `<div class="right"><button class="btn" data-a="closeModal">Cancel</button><button class="btn btn-primary" data-a="aiToDashDo" data-id="${el.dataset.id}">Add chart</button></div>` });
};
A.aiToDashDo = el => {
  const a = AI.answers[el.dataset.id], tgt = $('.modal [name=tgt]').value, d = D.dashboards.find(x => x.id === tgt);
  const map = { region: ['bar', 'revenue', 'region'], revenue: ['line', 'revenue', 'month'], compare: ['bar', 'revenue', 'channel'], drivers: ['bar', 'revenue', 'channel'], forecast: ['line', 'revenue', 'month'], margin: ['bar', 'margin', 'region'], inventory: ['bar', 'stock', 'category'], marketing: ['bar', 'roas', 'platform'], declining: ['bar', 'revenue', 'category'], churn: ['bar', 'customers', 'region'], orders: ['line', 'orders', 'month'], whatif: ['bar', 'margin', 'region'] }[a.intent] || ['bar', 'revenue', 'region'];
  d.widgets.push({ type: map[0], metric: map[1], dim: map[2], title: ax(a, 'chartTitle') });
  closeModal(); toast('Chart added to dashboard', { sub: d.title, action: () => go('dashboards/' + d.id), actionLabel: 'Open dashboard' });
};

/* ---------- Oʻzbekcha: savollarni tushunish va javoblar ---------- */
function normQ(q) {
  q = String(q).toLowerCase().replace(/[ʻ‘’`ʼ']/g, "'");
  const KW = [[/prognoz|bashorat|keyingi oy|kelgusi oy/, ' forecast'], [/ssenariy|cheklash|cheklasak|\bagar\b|qanday ta'sir/, ' what if'], [/sabab|nima uchun|\bnega\b|omil|nimadan/, ' cause'],
    [/solishtir|taqqosla|o'tgan oy|oldingi oy/, ' compare'], [/zaxira|ombor|qoldiq|tugash|inventar/, ' inventory'], [/marja|filial|rentabel|foydali/, ' margin'], [/ketish|churn|sodiq mijoz/, ' churn'],
    [/marketing|reklama|kampaniya|byudjet/, ' marketing'], [/pasay|kamay|tushayot|tushib/, ' declin'], [/hudud|viloyat|shahar|qayer|toshkent|samarqand|buxoro/, ' region'], [/buyurtma|o'rtacha chek/, ' orders'], [/daromad|savdo|tushum|qancha|bu oy/, ' revenue']];
  return q + KW.filter(([re]) => re.test(q)).map(([, w]) => w).join('');
}
const Q_UZ = {
  'What was our revenue this month?': 'Bu oy daromadimiz qancha boʻldi?', 'Which region performed best?': 'Qaysi hudud eng yaxshi natija koʻrsatdi?', 'Which products have declining sales?': 'Qaysi mahsulotlar savdosi pasaymoqda?',
  'What is our inventory risk?': 'Zaxira xavfimiz qanday?', 'Compare this month with last month.': 'Bu oyni oʻtgan oy bilan solishtir.', 'Which branches have the lowest gross margin?': 'Qaysi filiallarda yalpi marja eng past?',
  'What caused the revenue increase?': 'Daromad oʻsishiga nima sabab boʻldi?', 'Forecast next month’s sales.': 'Keyingi oy savdosini prognoz qil.', 'What would a 10% discount cap do to margin?': 'Chegirmani 10% bilan cheklash marjaga qanday taʼsir qiladi?',
  'Which customers are at risk of churning?': 'Qaysi mijozlar ketish xavfida?', 'Which marketing campaigns have the best ROI?': 'Qaysi marketing kampaniyalari eng yuqori ROI berdi?'
};
const qL = q => S.lang === 'uz' ? (Q_UZ[q] || q) : q;
const ax = (a, k) => {
  if (S.lang === 'uz' && a.uz && a.uz[k] != null) return a.uz[k];
  return { chartTitle: a.chart && a.chart.title, lvl: a.conf && a.conf.lvl, note: a.conf && a.conf.note }[k] ?? a[k];
};
const UZA = {
  forecast: { title: 'Daromad prognozi — keyingi 3 oy', chartTitle: 'Haqiqiy va prognoz (USD)', lvl: 'Oʻrtacha-yuqori', note: 'Oxirgi 6 oy boʻyicha backtest xatosi (MAPE) 3.9%',
    text: `2026-yil dekabr daromadi <b>$5.21M</b> boʻlishi prognoz qilinmoqda — bu noyabrga nisbatan <b>8.1%</b> koʻp, 80% ishonch oraligʻi <b>$4.98M – $5.44M</b>. Oʻsishni yil oxiridagi bayram talabi (oʻtgan yili dekabr noyabrdagi surʼatdan <b>+28%</b> yuqori boʻlgan) va onlayn savdoning davomli oʻsishi taʼminlaydi. Yanvarda mavsumiy pasayish bilan <b>$4.06M</b> kutilmoqda.`,
    def: 'Daromad (sertifikatlangan): yakunlangan buyurtmalarning sof savdosi, USD. Prognoz modeli: haftalik mavsumiylik, bayramlar (Navroʻz, Mustaqillik kuni, Yangi yil) va aksiyalar kalendari hisobga olingan gradient boosting.' },
  whatif: { title: 'Ssenariy: aksiya chegirmalarini 10% bilan cheklash', chartTitle: 'Yalpi marja — hozirgi va ssenariy', lvl: 'Oʻrtacha', note: 'Ssenariy bahosi — elastiklik kategoriyaga qarab farq qiladi',
    text: `Eng past marjali beshta filialda aksiya chegirmalarini <b>10%</b> bilan cheklash ularning umumiy yalpi marjasini <b>22.6%</b> dan taxminan <b>24.4%</b> gacha (+1.8 pt) oshiradi. Oʻtgan yilgi narx elastikligi (−1.3) asosida bu filiallarda daromad oyiga taxminan <b>$24K</b> (−4.9%) kamayadi, yalpi foyda esa oyiga taxminan <b>$6K</b> ga oshadi.`,
    def: 'Yalpi marja = (daromad − tannarx) / daromad. Ssenariy 2025–2026-yillardagi aksiyalardan hisoblangan kategoriya darajasidagi narx elastikligidan foydalanadi.' },
  drivers: { title: 'Daromadning +$530K oʻsishini nima taʼminladi', chartTitle: 'Kanallar boʻyicha qoʻshilgan daromad, noyabr va oktabr', lvl: 'Yuqori', note: 'Barcha 24 filial va 4 kanal boʻyicha toʻliq maʼlumot',
    text: `Oktabrdan noyabrga daromad <b>$530K</b> ga (+12.4%) oshdi. Oʻsish toʻrtta omildan keldi:<ul><li><b>Chakana doʻkonlar +$232K</b> — Toshkent va Buxorodagi qishki kolleksiya va maishiy texnikaga talab</li><li><b>Onlayn doʻkon +$206K</b> (+21.6%) — eng tez oʻsayotgan kanal, Telegram Ads’dagi Air Fryer aksiyasi yordam berdi (ROAS 7.6×)</li><li><b>Ulgurji savdo +$61K</b> — Samarqanddagi ikkita yangi B2B shartnoma</li><li><b>Marketpleyslar +$31K</b></li></ul>Hududlar boʻyicha eng koʻp hissani <b>Toshkent</b> qoʻshdi (<b>+$214K</b>). Kategoriyalar boʻyicha <b>Kiyim va bolalar</b> mavsumiy talab hisobiga eng tez oʻsdi (+32.6%).`,
    def: 'Daromad (sertifikatlangan). Hissa = kanalning noyabr daromadi − oktabr daromadi; hissalar yigʻindisi umumiy oʻzgarishga teng.' },
  compare: { title: 'Noyabr va oktabr, 2026', chartTitle: 'Kanallar boʻyicha daromad — oktabr va noyabr', lvl: 'Yuqori', note: '1C ERP’da ikkala davr ham toʻliq yopilgan',
    text: `Noyabr barcha asosiy koʻrsatkichlar boʻyicha oktabrdan yaxshiroq boʻldi. Daromad <b>12.4%</b> ga oshib <b>$4.82M</b> ga yetdi, marja <b>0.7 pt</b> ga yaxshilanib 28.4% boʻlgani uchun yalpi foyda tezroq — <b>+15.1%</b> oʻsdi. Buyurtmalar <b>9.9%</b> ga koʻpaydi, oʻrtacha chek esa <b>$37.52</b> gacha oshdi — demak, oʻsish ham buyurtmalar soni, ham savat hajmi hisobiga boʻldi.`,
    def: 'Barcha koʻrsatkichlar sertifikatlangan semantik qatlamdan. Yalpi marja = (daromad − tannarx) / daromad. Oʻrtacha chek = daromad / buyurtmalar.',
    table: { cols: ['Koʻrsatkich', 'Oktabr', 'Noyabr', 'Oʻzgarish'], rows: [['Daromad', '$4.29M', '$4.82M', '+12.4%'], ['Yalpi foyda', '$1.19M', '$1.37M', '+15.1%'], ['Yalpi marja', '27.7%', '28.4%', '+0.7 pt'], ['Buyurtmalar', '116,920', '128,450', '+9.9%'], ['Oʻrtacha chek', '$36.69', '$37.52', '+2.3%'], ['Faol mijozlar', '40,120', '42,810', '+6.7%']] } },
  inventory: { title: 'Zaxira xavfi — keyingi 7 kun', chartTitle: 'Zaxira kunlari — asosiy mahsulotlar', lvl: 'Oʻrtacha', note: 'Pasaytirilgan: ombor maʼlumotlari 3 soat eskirgan',
    text: `<b>14 ta SKU</b> 7 kun ichida tugashi kutilmoqda — bu oylik daromadning taxminan <b>$312K</b> qismini xavf ostiga qoʻyadi. Eng shoshilinchlari: <b>Air Fryer 5.5L</b> (4.2 kunlik zaxira), <b>Kids Winter Jacket</b> (5.1 kun) va <b>Wireless Earbuds Pro</b> (6.0 kun), asosan Toshkent va Samarqandda. Boshqa tomondan, <b>9 ta SKU</b> ortiqcha zaxirada (30 kundan ortiq) va <b>$186K</b> mablagʻni band qilib turibdi — birinchi oʻrinda 41 kunlik Robot Vacuum S7.`,
    warn: 'Ombor tizimi (SQL Server) autentifikatsiya xatosi sababli 3 soatdan beri sinxronlanmagan, shuning uchun haqiqiy zaxira koʻrsatilganidan kam boʻlishi mumkin. Yangilash uchun maʼlumot manbasini tuzating.',
    def: 'Zaxira kunlari = ombordagi birliklar ÷ prognoz qilingan kunlik sotuv (28 kunlik vaznli). Zaxira kunlari toʻldirish muddatidan (9 kun) kam boʻlsa — tugash xavfi.' },
  margin: { title: 'Yalpi marjasi eng past filiallar', chartTitle: 'Yalpi marja — eng past 5 ta va tarmoq oʻrtachasi', lvl: 'Yuqori', note: 'Tannarx 24-noyabrda 1C ERP bilan solishtirildi',
    text: `Noyabrda yalpi marjasi eng past beshta filial: <b>Xorazm — Xiva (21.3%)</b>, <b>Qashqadaryo — Shahrisabz (22.1%)</b>, <b>Navoiy — Markaziy (22.8%)</b>, <b>Qashqadaryo — Qarshi (23.9%)</b> va <b>Namangan — Chust (24.4%)</b>; tarmoq oʻrtachasi esa <b>28.4%</b>. Beshalasida ham chegirmalar chuqurroq (tarmoqdagi 8% ga nisbatan 14%) va oziq-ovqat ulushi yuqori (31% ga nisbatan 46%) — bu marjasi past kategoriya. Eng yaxshi natija — Toshkent — Yunusobod, 32.6%.`,
    def: 'Yalpi marja = (SUM(daromad) − SUM(tannarx)) / SUM(daromad) × 100, filiallar kesimida, 2026-yil noyabr.' },
  churn: { title: 'Ketish xavfi bor mijozlar', chartTitle: 'Hududlar boʻyicha yuqori xavfli mijozlar', lvl: 'Oʻrtacha-yuqori', note: 'Oktabr nazorat toʻplamida model AUC 0.86',
    text: `<b>3,240 nafar sodiqlik dasturi mijozi</b> (faol mijozlarning 7.6%) 0.7 dan yuqori ketish ehtimoliga ega. Ularning kutilayotgan umrbod qiymati jami taxminan <b>$186K</b>. Xavf asosan <b>Samarqand</b> va <b>Navoiy</b>da toʻplangan — u yerda oxirgi 60 kunda tashrif chastotasi 38% ga tushgan, asosan oziq-ovqat xarid qiluvchi oilalar orasida. Oxirgi xariddan beri oʻtgan oʻrtacha kunlar 21 dan <b>47</b> ga oshdi.`,
    def: 'Ketish bahosi yadroo.churn_v2 modelidan (90 kunlik ufq). Siyosatga koʻra PII ustunlari AI ishlovidan chiqarilgan.' },
  marketing: { title: 'Platformalar boʻyicha marketing ROI', chartTitle: 'Platformalar boʻyicha ROAS (atributlangan daromad ÷ xarajat)', lvl: 'Yuqori', note: 'Atributsiya onlayn buyurtmalarning 92% ini qamraydi',
    text: `Noyabrda pullik marketing umumiy <b>4.6×</b> qaytim berdi ($91.3K xarajat). <b>SMS / Email</b> (8.5×) va <b>Telegram Ads</b> (7.6×) eng samarali kanallar; faqat Telegram’dagi Air Fryer aksiyasining oʻzi <b>$74.1K</b> atributlangan daromad keltirdi. <b>YouTube</b> <b>1.2×</b> bilan past natija koʻrsatmoqda ($18.9K xarajat). YouTube byudjetining 40% ini Telegram va Instagram’ga oʻtkazish oyiga taxminan <b>$41K</b> qoʻshishi mumkin.`,
    def: 'Marketing ROI (ROAS) = atributlangan daromad ÷ xarajat. Maʼlumotlarga asoslangan atributsiya, 7 kunlik bosish oynasi.' },
  declining: { title: 'Savdosi pasayayotgan mahsulotlar', chartTitle: 'Oʻtgan oyga nisbatan oʻzgarish (%)', lvl: 'Yuqori', note: 'Sabablar narx va raqobatchi signallariga asoslangan farazlar',
    text: `Asosiy mahsulotlardan toʻrttasi oʻtgan oyga nisbatan pasaydi:<ul><li><b>Robot Vacuum S7</b> −12.6% ($91.2K) — raqobatchida keyingi model chiqdi; bizda 41 kunlik zaxira bor</li><li><b>Sunflower Oil 5L</b> −7.9% ($112.3K) — 3-noyabrdagi yetkazib beruvchi narx oshirishidan keyin javon narxi 6% yuqori</li><li><b>Green Tea 100 bags</b> −5.1% ($64.8K)</li><li><b>Laundry Detergent 6kg</b> −3.8% ($118.6K)</li></ul>Ular birgalikda oktabrga nisbatan <b>$27K</b> yoʻqotdi — buni maishiy texnika va bolalar kiyimidagi oʻsish ortigʻi bilan qopladi.`,
    def: 'SKU boʻyicha daromad, 2026-yil noyabr va oktabr, daromad boʻyicha top-25 mahsulot.' },
  region: { title: 'Hududlar boʻyicha daromad', chartTitle: 'Hududlar boʻyicha daromad, 2026-yil noyabr', lvl: 'Yuqori', note: 'Barcha 24 filial hisobot berdi',
    text: `<b>Toshkent</b> <b>$1.83M</b> daromad bilan eng yaxshi natija koʻrsatdi — bu jami daromadning <b>38%</b>i, oʻtgan oyga nisbatan +13.2%. Oʻsish surʼati boʻyicha <b>Buxoro</b> <b>+14.6%</b> bilan yetakchi, undan keyin Toshkent (+13.2%) va Xorazm (+12.9%). <b>Navoiy</b> eng sekin oʻsdi (+6.2%), Qashqadaryo esa eng kichik daromadga ega (2 ta filialda $145K).`,
    def: 'Daromad (sertifikatlangan) filial hududi boʻyicha, 2026-yil noyabr, barcha kanallar. Onlayn buyurtmalar yetkazib berish hududiga biriktiriladi.' },
  orders: { title: 'Buyurtmalar va oʻrtacha chek', chartTitle: 'Oylik buyurtmalar', lvl: 'Yuqori', note: '',
    text: `Noyabrda <b>128,450 ta buyurtma</b> boʻldi — oktabrdan <b>9.9%</b> koʻp. Oʻrtacha chek <b>2.3%</b> ga oshib <b>$37.52</b> ga yetdi. Eng yuqori oʻrtacha chek onlayn buyurtmalarda — <b>$52.10</b>; ulgurji buyurtmalar oʻrtacha <b>$412.60</b> va B2B hisobotida alohida hisoblanadi.`,
    def: 'Buyurtmalar = COUNT(DISTINCT order_id), yakunlangan. Oʻrtacha chek = daromad ÷ buyurtmalar.' },
  revenue: { title: 'Bu oydagi daromad', chartTitle: 'Oylik daromad, oxirgi 12 oy (USD)', lvl: 'Yuqori', note: 'Bugun soat 15:00 gacha maʼlumot toʻliq',
    text: `Daromad <b>$4.82M</b> ga yetdi — oʻtgan oyga ($4.29M) nisbatan <b>12.4%</b> koʻp. Jami daromadning <b>38%</b>i <b>Toshkent</b> hissasiga toʻgʻri keldi. Eng kuchli oʻsishni <b>onlayn kanal</b> koʻrsatdi — <b>21.6%</b>. Oʻtgan yilga nisbatan noyabr daromadi <b>20.5%</b> yuqori.`,
    def: 'Daromad (sertifikatlangan): qaytarishlar, chegirmalar va QQS chegirilgandan keyingi yakunlangan buyurtmalarning sof savdo qiymati, Oʻzbekiston Markaziy banki kunlik kursi boʻyicha USD’ga oʻtkazilgan.' }
};
function aiAnswer(q) {
  const r = aiAnswerEn(q);
  r.uz = r.intent === 'fallback'
    ? { text: `“${esc(q)}” savolini sertifikatlangan koʻrsatkich yoki maʼlumotlar toʻplamiga moslay olmadim, shuning uchun taxmin qilmayman. Lakehouse’dagi boshqariladigan maʼlumotlar asosida <b>daromad, buyurtmalar, hududlar, filiallar, marja, mahsulotlar, zaxira, mijozlar, marketing va prognozlar</b> boʻyicha savollarga javob bera olaman.` }
    : UZA[r.intent] || null;
  return r;
}

export { SUGGESTED, AI, conv, AISRC, aiAnswerEn, renderConvList, renderFeed, heroHTML, renderChat, userMsg, confBars, aiMsg, mountAnswer, normQ, Q_UZ, qL, ax, UZA, aiAnswer };

// Make these available to modules that load earlier (see core/registry.js)
Object.assign(G, { AI });
