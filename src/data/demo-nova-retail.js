import { G } from '../core/registry.js';
import { clamp, fmt, seeded } from '../core/utils.js';

/* ==========================================================================
   Demo workspace data — NOVA RETAIL GROUP (Retail & Distribution, Uzbekistan)
   24 branches · 680 employees · all figures USD, reporting month: November 2026
   ========================================================================== */
const D = {};
D.company = { name: 'Nova Retail Group', industry: 'Retail & Distribution', country: 'Uzbekistan', hq: 'Tashkent', branches: 24, employees: 680, currency: 'USD' };

D.months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
D.monthsFull = ['Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];
D.rev = [4.12, 3.21, 3.34, 3.62, 3.55, 3.71, 3.78, 3.69, 3.92, 4.05, 4.29, 4.82].map(v => v * 1e6);
D.revPY = D.rev.map((v, i) => v * [0.84, 0.83, 0.82, 0.85, 0.83, 0.84, 0.82, 0.83, 0.84, 0.83, 0.84, 0.83][i]);
D.margin = [27.6, 27.1, 27.3, 27.9, 27.5, 27.7, 27.6, 27.2, 27.8, 27.9, 27.74, 28.42];
D.gp = D.rev.map((v, i) => v * D.margin[i] / 100);
D.orders = [113200, 92400, 95100, 101800, 99200, 103100, 104900, 102300, 108800, 111600, 116920, 128450];
D.customers = [39800, 35100, 35900, 37200, 37000, 37900, 38300, 38100, 39000, 39600, 40120, 42810];
D.sources = [7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 12];
D.dq = [93.1, 93.4, 93.8, 94.2, 94.6, 94.9, 95.1, 95.4, 95.6, 95.7, 95.9, 96.8];

/* Weekly (last 12 weeks, Monday start) */
(function () {
  const end = new Date(2026, 10, 16), lbl = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(end); d.setDate(end.getDate() - i * 7); lbl.push(d.toLocaleString('en-US', { month: 'short', day: 'numeric' })); }
  D.weeks = lbl;
  D.revW = [0.93, 0.95, 0.98, 1.01, 0.99, 1.03, 1.05, 1.08, 1.12, 1.18, 1.23, 1.29].map(v => v * 1e6);
  D.revWPY = D.revW.map((v, i) => v * (0.82 + (i % 3) * 0.01));
  /* Daily (last 30 days to Nov 24) */
  const r = seeded(42), dl = [], dv = [], dpy = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(2026, 10, 24); d.setDate(d.getDate() - i);
    const wk = d.getDay() === 0 || d.getDay() === 6;
    dl.push(d.toLocaleString('en-US', { month: 'short', day: 'numeric' }));
    const v = 136000 + (29 - i) * 1650 + (wk ? 21000 : 0) + (r() - 0.5) * 12000;
    dv.push(Math.round(v)); dpy.push(Math.round(v * (0.8 + r() * 0.05)));
  }
  D.days = dl; D.revD = dv; D.revDPY = dpy;
})();

D.kpis = [
  { k: 'revenue', label: 'Total Revenue', icon: 'dollar', val: 4.82e6, prev: 4.29e6, f: v => fmt.usd(v), series: D.rev, tip: 'Net sales across all channels after returns and discounts. Source: gold.sales_daily (certified).', hero: true },
  { k: 'gp', label: 'Gross Profit', icon: 'trendUp', val: 1.37e6, prev: 1.19e6, f: v => fmt.usd(v), series: D.gp, tip: 'Revenue minus cost of goods sold. Gross margin 28.4% this month.' },
  { k: 'orders', label: 'Orders', icon: 'cart', val: 128450, prev: 116920, f: fmt.num, series: D.orders, tip: 'Completed orders across POS, e-commerce, wholesale and marketplaces.' },
  { k: 'customers', label: 'Active Customers', icon: 'users', val: 42810, prev: 40120, f: fmt.num, series: D.customers, tip: 'Unique customers with at least one purchase in the period (loyalty ID or online account).' },
  { k: 'sources', label: 'Data Sources', icon: 'plug', val: 12, prev: 10, f: v => String(v), series: D.sources, tip: '12 connected systems feeding the lakehouse. 2 added this month.', unit: 'connected', abs: true },
  { k: 'dq', label: 'Data Quality Score', icon: 'badge', val: 96.8, prev: 95.9, f: v => v.toFixed(1) + '%', series: D.dq, tip: 'Weighted pass rate of 64 validation rules across certified datasets.', pts: true }
];

D.channels = [
  { label: 'Retail stores (POS)', key: 'retail', value: 2.79e6, prev: 2.558e6, color: 'var(--c1)' },
  { label: 'Online store', key: 'online', value: 1.16e6, prev: 0.954e6, color: 'var(--c2)' },
  { label: 'Wholesale (B2B)', key: 'wholesale', value: 0.58e6, prev: 0.519e6, color: 'var(--c3)' },
  { label: 'Marketplaces', key: 'market', value: 0.29e6, prev: 0.259e6, color: 'var(--c4)' }
];
D.channels.forEach(c => c.delta = (c.value / c.prev - 1) * 100);

D.regions = [
  { label: 'Tashkent', value: 1831600, growth: 13.2, branches: 7 },
  { label: 'Samarkand', value: 674800, growth: 11.8, branches: 3 },
  { label: 'Bukhara', value: 530200, growth: 14.6, branches: 3 },
  { label: 'Fergana', value: 482000, growth: 9.4, branches: 2 },
  { label: 'Namangan', value: 385600, growth: 10.1, branches: 2 },
  { label: 'Andijan', value: 337400, growth: 8.7, branches: 2 },
  { label: 'Khorezm', value: 241000, growth: 12.9, branches: 2 },
  { label: 'Navoi', value: 192800, growth: 6.2, branches: 1 },
  { label: 'Kashkadarya', value: 144600, growth: 7.5, branches: 2 }
];

D.categories = [
  { label: 'Groceries & FMCG', value: 1.49e6, margin: 21.8, growth: 6.9 },
  { label: 'Home Appliances', value: 1.06e6, margin: 31.2, growth: 18.4 },
  { label: 'Electronics', value: 0.92e6, margin: 26.5, growth: 14.1 },
  { label: 'Household', value: 0.53e6, margin: 33.4, growth: 4.2 },
  { label: 'Apparel & Kids', value: 0.48e6, margin: 41.7, growth: 32.6 },
  { label: 'Personal Care', value: 0.34e6, margin: 36.9, growth: 5.8 }
];

D.products = [
  { sku: 'EL-2041', name: 'Wireless Earbuds Pro', cat: 'Electronics', rev: 186400, units: 3728, growth: 24.1, margin: 34.2, cover: 6.0, icon: 'zap' },
  { sku: 'HA-1187', name: 'Air Fryer 5.5L', cat: 'Home Appliances', rev: 172900, units: 2161, growth: 31.8, margin: 29.6, cover: 4.2, icon: 'box' },
  { sku: 'GR-0312', name: 'Basmati Rice 5kg', cat: 'Groceries & FMCG', rev: 148200, units: 16467, growth: 6.2, margin: 18.4, cover: 14.5, icon: 'box' },
  { sku: 'EL-3305', name: 'Smart TV 43" 4K', cat: 'Electronics', rev: 141700, units: 487, growth: 11.4, margin: 22.8, cover: 11.2, icon: 'cpu' },
  { sku: 'HH-0518', name: 'Laundry Detergent 6kg', cat: 'Household', rev: 118600, units: 9883, growth: -3.8, margin: 31.0, cover: 22.0, icon: 'box' },
  { sku: 'GR-0107', name: 'Sunflower Oil 5L', cat: 'Groceries & FMCG', rev: 112300, units: 14038, growth: -7.9, margin: 14.2, cover: 18.6, icon: 'box' },
  { sku: 'KD-2210', name: 'Kids Winter Jacket', cat: 'Apparel & Kids', rev: 98500, units: 2189, growth: 42.0, margin: 46.8, cover: 5.1, icon: 'tag' },
  { sku: 'HA-1420', name: 'Robot Vacuum S7', cat: 'Home Appliances', rev: 91200, units: 380, growth: -12.6, margin: 27.4, cover: 41.0, icon: 'cpu' },
  { sku: 'GR-0455', name: 'Green Tea 100 bags', cat: 'Groceries & FMCG', rev: 64800, units: 21600, growth: -5.1, margin: 24.9, cover: 26.0, icon: 'box' },
  { sku: 'PC-0920', name: 'Hair Dryer Ionic 2200W', cat: 'Personal Care', rev: 58300, units: 1457, growth: 9.6, margin: 38.1, cover: 9.4, icon: 'zap' }
];

D.branches = [
  ['Tashkent', 'Yunusabad', 318400, 32.6, 15.1], ['Tashkent', 'Chilanzar', 296200, 30.1, 12.4], ['Tashkent', 'Mirzo Ulugbek', 284700, 31.4, 14.8], ['Tashkent', 'Sergeli', 231500, 27.9, 11.2], ['Tashkent', 'Yakkasaray', 248900, 29.8, 13.6], ['Tashkent', 'Shaykhantahur', 236800, 30.6, 12.9], ['Tashkent', 'Almazar', 215100, 28.2, 10.7],
  ['Samarkand', 'Central', 312600, 29.4, 12.6], ['Samarkand', 'Siab', 208400, 27.1, 11.9], ['Samarkand', 'Kattakurgan', 153800, 25.6, 10.1],
  ['Bukhara', 'Central', 248700, 28.8, 15.9], ['Bukhara', 'Kogon', 151200, 26.2, 13.8], ['Bukhara', 'Gijduvan', 130300, 24.9, 12.7],
  ['Fergana', 'Central', 276400, 28.1, 9.8], ['Fergana', 'Kokand', 205600, 26.7, 8.9],
  ['Namangan', 'Central', 224900, 27.6, 10.6], ['Namangan', 'Chust', 160700, 24.4, 9.4],
  ['Andijan', 'Central', 198200, 27.3, 9.1], ['Andijan', 'Asaka', 139200, 25.1, 8.1],
  ['Khorezm', 'Urgench', 142600, 24.6, 13.4], ['Khorezm', 'Khiva', 98400, 21.3, 12.1],
  ['Navoi', 'Central', 192800, 22.8, 6.2],
  ['Kashkadarya', 'Karshi', 86300, 23.9, 8.2], ['Kashkadarya', 'Shakhrisabz', 58300, 22.1, 6.4]
].map((b, i) => { const r = seeded(100 + i)(); return { id: 'br' + (i + 1), code: 'NR-' + String(i + 1).padStart(2, '0'), region: b[0], name: b[0] + ' — ' + b[1], short: b[1], rev: b[2], margin: b[3], growth: b[4], orders: Math.round(b[2] / (35.4 + r * 4.2)), staff: Math.round(18 + b[2] / 14000) }; });

D.drivers = [
  { label: 'Online store', value: 206000 }, { label: 'Retail stores', value: 232000 }, { label: 'Wholesale', value: 61000 }, { label: 'Marketplaces', value: 31000 }
];

/* ---------- Data sources ---------- */
D.sourceCatalog = [
  { id: '1c', name: '1C ERP', short: '1C', cat: 'ERP', kind: 'saas', status: 'connected', sync: 4, tables: 214, records: 48.6e6, desc: 'Accounting, procurement & stock movements', conn: 'Native connector · OData' },
  { id: 'pg', name: 'PostgreSQL', short: 'PG', cat: 'Database', kind: 'db', status: 'connected', sync: 2, tables: 86, records: 22.4e6, desc: 'E-commerce orders database (novaretail.uz)', conn: 'CDC · logical replication' },
  { id: 'mysql', name: 'MySQL', short: 'My', cat: 'Database', kind: 'db', status: 'connected', sync: 1, tables: 42, records: 96.1e6, desc: 'POS transactions — 24 branches', conn: 'CDC · binlog' },
  { id: 'mssql', name: 'Microsoft SQL Server', short: 'MS', cat: 'Database', kind: 'db', status: 'attention', sync: 184, tables: 58, records: 9.7e6, desc: 'Warehouse management system (WMS)', conn: 'JDBC · incremental', issue: 'Service account password expires in 2 days. Last 3 syncs failed authentication.' },
  { id: 'sap', name: 'SAP', short: 'SAP', cat: 'ERP', kind: 'saas', status: 'off', sync: null, tables: 0, records: 0, desc: 'SAP S/4HANA, ECC via RFC/OData', conn: 'Native connector' },
  { id: 'sf', name: 'Salesforce', short: 'SF', cat: 'CRM', kind: 'saas', status: 'off', sync: null, tables: 0, records: 0, desc: 'Accounts, opportunities, cases', conn: 'REST · Bulk API' },
  { id: 'hubspot', name: 'HubSpot', short: 'HS', cat: 'CRM', kind: 'saas', status: 'connected', sync: 12, tables: 24, records: 0.41e6, desc: 'Customer CRM & loyalty contacts', conn: 'REST · OAuth' },
  { id: 'shopify', name: 'Shopify', short: 'Sh', cat: 'E-commerce', kind: 'saas', status: 'connected', sync: 6, tables: 31, records: 3.2e6, desc: 'Online storefront catalog & checkout', conn: 'GraphQL · Webhooks' },
  { id: 'gsheets', name: 'Google Sheets', short: 'GS', cat: 'File', kind: 'file', status: 'attention', sync: 47, tables: 9, records: 0.02e6, desc: 'Regional sales targets & budgets', conn: 'OAuth · scheduled', issue: 'Schema drift: column "target_q4" renamed to "Q4 target" in 2 sheets.' },
  { id: 'excel', name: 'Excel', short: 'XL', cat: 'File', kind: 'file', status: 'connected', sync: 95, tables: 14, records: 0.08e6, desc: 'Supplier price lists (SharePoint)', conn: 'File sync · daily' },
  { id: 'rest', name: 'REST API', short: 'API', cat: 'API', kind: 'saas', status: 'connected', sync: 30, tables: 12, records: 1.9e6, desc: 'Marketing platforms (Meta, Google, Telegram Ads)', conn: 'HTTP · paginated' },
  { id: 'csv', name: 'CSV / JSON', short: '{ }', cat: 'File', kind: 'file', status: 'connected', sync: 360, tables: 7, records: 0.6e6, desc: 'Courier delivery exports', conn: 'Upload · SFTP' },
  { id: 'snowflake', name: 'Snowflake', short: 'SN', cat: 'Warehouse', kind: 'wh', status: 'off', sync: null, tables: 0, records: 0, desc: 'Cloud data warehouse share', conn: 'Secure share' },
  { id: 'bq', name: 'BigQuery', short: 'BQ', cat: 'Warehouse', kind: 'wh', status: 'connected', sync: 58, tables: 18, records: 12.3e6, desc: 'GA4 web analytics export', conn: 'Service account' },
  { id: 's3', name: 'Amazon S3', short: 'S3', cat: 'Storage', kind: 'wh', status: 'connected', sync: 120, tables: 22, records: 34.8e6, desc: 'Historical archive 2019–2024 (Parquet)', conn: 'IAM role' }
];

/* ---------- Pipelines ---------- */
D.pipelines = [
  { id: 'p1', name: 'Retail Sales Ingestion', src: 'MySQL · POS', dst: 'bronze.pos_transactions_raw', last: 6, status: 'completed', dur: 161, rows: 184220, sched: 'Every 15 min', owner: 'Timur Rakhimov' },
  { id: 'p2', name: 'Customer Data Sync', src: 'HubSpot CRM', dst: 'silver.customer_profiles', last: 1, status: 'running', dur: 74, rows: 42810, sched: 'Hourly', owner: 'Bekzod Tursunov' },
  { id: 'p3', name: 'Inventory Transformation', src: 'SQL Server · WMS', dst: 'gold.inventory_snapshot', last: 22, status: 'failed', dur: 48, rows: 0, sched: 'Every 30 min', owner: 'Timur Rakhimov', error: 'Login failed for user "svc_yadroo_wms" (SQLSTATE 28000)' },
  { id: 'p4', name: 'Marketing Attribution', src: 'REST API · BigQuery', dst: 'gold.marketing_campaigns', last: 412, status: 'completed', dur: 192, rows: 1204880, sched: 'Daily 02:00', owner: 'Jasur Alimov' },
  { id: 'p5', name: 'Financial Reporting Pipeline', src: '1C ERP', dst: 'gold.branch_performance', last: 1020, status: 'scheduled', dur: 236, rows: 864, sched: 'Daily 06:00', owner: 'Shahnoza Kadirova', next: 'in 4h 12m' },
  { id: 'p6', name: 'E-commerce Orders Stream', src: 'PostgreSQL · Shopify', dst: 'silver.sales_transactions', last: 0.5, status: 'running', dur: 0, rows: 3912, sched: 'Streaming', owner: 'Bekzod Tursunov' }
];
D.nodeTypes = {
  source: { label: 'Source', icon: 'database' }, ingest: { label: 'Ingestion', icon: 'download' }, transform: { label: 'Transformation', icon: 'wand' },
  join: { label: 'Join', icon: 'merge' }, aggregate: { label: 'Aggregate', icon: 'sliders' }, validate: { label: 'Validation', icon: 'badge' }, dest: { label: 'Destination', icon: 'layers' }
};
D.defaultFlow = [
  { t: 'source', name: 'MySQL · POS', d: '24 branch databases', cfg: { connection: 'pos-mysql-prod', tables: 'sales, sale_items, payments' } },
  { t: 'ingest', name: 'Incremental load', d: 'CDC · watermark updated_at', cfg: { mode: 'Incremental (CDC)', batch: '50,000 rows' } },
  { t: 'transform', name: 'Clean & standardize', d: 'Currency, SKU, timezone', cfg: { sql: 'Normalize SKU codes, convert UZS → USD at CBU daily rate, deduplicate receipts' } },
  { t: 'validate', name: 'Quality gate', d: '6 rules · block on critical', cfg: { rules: 'revenue > 0, sku exists, order_date valid', onFail: 'Quarantine rows' } },
  { t: 'dest', name: 'silver.sales_transactions', d: 'Lakehouse · Silver', cfg: { table: 'silver.sales_transactions', write: 'Merge (upsert)' } }
];

/* ---------- Lakehouse datasets ---------- */
const COLS = {
  sales: [['transaction_id', 'STRING', 'Unique receipt identifier'], ['order_date', 'DATE', 'Business date of the sale'], ['branch_id', 'STRING', 'Branch code (NR-01…NR-24)'], ['region', 'STRING', 'Region of the branch'], ['channel', 'STRING', 'retail · online · wholesale · marketplace'], ['sku', 'STRING', 'Product SKU'], ['quantity', 'INT', 'Units sold'], ['revenue', 'DECIMAL(14,2)', 'Net revenue in USD'], ['cogs', 'DECIMAL(14,2)', 'Cost of goods sold'], ['customer_id', 'STRING', 'Loyalty / account ID', 'PII']],
  customers: [['customer_id', 'STRING', 'Customer key'], ['full_name', 'STRING', 'Customer name', 'PII'], ['phone', 'STRING', 'Mobile number (+998)', 'PII'], ['city', 'STRING', 'Home city'], ['segment', 'STRING', 'Value segment'], ['first_order', 'DATE', 'First purchase date'], ['lifetime_value', 'DECIMAL(12,2)', 'Total spend USD'], ['churn_score', 'DOUBLE', 'Model churn probability']],
  inventory: [['snapshot_date', 'DATE', 'Snapshot date'], ['branch_id', 'STRING', 'Branch code'], ['sku', 'STRING', 'Product SKU'], ['on_hand', 'INT', 'Units in stock'], ['days_of_cover', 'DOUBLE', 'Forecast days of cover'], ['stock_value', 'DECIMAL(14,2)', 'Value at cost USD'], ['risk_flag', 'STRING', 'stockout · overstock · ok']],
  products: [['sku', 'STRING', 'Product SKU'], ['name', 'STRING', 'Product name'], ['category', 'STRING', 'Category'], ['brand', 'STRING', 'Brand'], ['list_price', 'DECIMAL(10,2)', 'Current list price USD'], ['unit_cost', 'DECIMAL(10,2)', 'Landed unit cost'], ['active', 'BOOLEAN', 'Sellable flag']],
  marketing: [['campaign_id', 'STRING', 'Campaign key'], ['campaign', 'STRING', 'Campaign name'], ['platform', 'STRING', 'Meta · Google · Telegram'], ['spend', 'DECIMAL(12,2)', 'Spend USD'], ['attributed_revenue', 'DECIMAL(14,2)', 'Attributed revenue (data-driven)'], ['roas', 'DOUBLE', 'Return on ad spend'], ['start_date', 'DATE', 'Campaign start']],
  branch: [['month', 'DATE', 'Reporting month'], ['branch_id', 'STRING', 'Branch code'], ['branch_name', 'STRING', 'Branch name'], ['region', 'STRING', 'Region'], ['revenue', 'DECIMAL(14,2)', 'Net revenue USD'], ['gross_margin', 'DOUBLE', 'Gross margin %'], ['orders', 'INT', 'Completed orders'], ['revenue_growth', 'DOUBLE', 'MoM growth %']],
  rawpos: [['_ingest_ts', 'TIMESTAMP', 'Ingestion timestamp'], ['_source_file', 'STRING', 'Source partition'], ['payload', 'STRING', 'Raw JSON receipt'], ['branch_code', 'STRING', 'Branch code (raw)']],
  rawerp: [['_ingest_ts', 'TIMESTAMP', 'Ingestion timestamp'], ['doc_type', 'STRING', '1C document type'], ['doc_number', 'STRING', 'Document number'], ['payload', 'STRING', 'Raw document JSON']],
  rawcrm: [['_ingest_ts', 'TIMESTAMP', 'Ingestion timestamp'], ['contact_id', 'STRING', 'HubSpot contact id'], ['properties', 'STRING', 'Raw properties JSON', 'PII']],
  daily: [['date', 'DATE', 'Business date'], ['channel', 'STRING', 'Sales channel'], ['region', 'STRING', 'Region'], ['revenue', 'DECIMAL(14,2)', 'Net revenue USD'], ['gross_profit', 'DECIMAL(14,2)', 'Gross profit USD'], ['orders', 'INT', 'Orders'], ['customers', 'INT', 'Active customers']]
};
D.datasets = [
  { id: 'bronze.pos_transactions_raw', name: 'pos_transactions_raw', layer: 1, rows: 184.2e6, cols: COLS.rawpos, upd: 6, q: 91.4, owner: 'Timur Rakhimov', size: '412 GB', cat: 'Sales', desc: 'Raw POS receipts as delivered by branch systems, append-only.', usage: 38 },
  { id: 'bronze.erp_documents_raw', name: 'erp_documents_raw', layer: 1, rows: 48.6e6, cols: COLS.rawerp, upd: 4, q: 93.0, owner: 'Timur Rakhimov', size: '96 GB', cat: 'Finance', desc: 'Raw 1C ERP documents (invoices, receipts, transfers).', usage: 21 },
  { id: 'bronze.crm_contacts_raw', name: 'crm_contacts_raw', layer: 1, rows: 0.41e6, cols: COLS.rawcrm, upd: 12, q: 88.7, owner: 'Bekzod Tursunov', size: '3.1 GB', cat: 'Customers', desc: 'Raw CRM contact records with unparsed properties.', usage: 9 },
  { id: 'silver.sales_transactions', name: 'sales_transactions', layer: 2, rows: 182.9e6, cols: COLS.sales, upd: 3, q: 98.6, owner: 'Bekzod Tursunov', size: '186 GB', cat: 'Sales', desc: 'Cleaned, deduplicated sales lines across all channels in USD.', usage: 1284, cert: true },
  { id: 'silver.customer_profiles', name: 'customer_profiles', layer: 2, rows: 318420, cols: COLS.customers, upd: 1, q: 97.2, owner: 'Dilnoza Yusupova', size: '1.4 GB', cat: 'Customers', desc: 'Unified customer profile — loyalty, online accounts and CRM merged.', usage: 642, cert: true, pii: true },
  { id: 'silver.product_catalog', name: 'product_catalog', layer: 2, rows: 18640, cols: COLS.products, upd: 95, q: 99.4, owner: 'Rustam Abdullaev', size: '84 MB', cat: 'Inventory', desc: 'Master product catalog with categories, prices and landed cost.', usage: 911, cert: true },
  { id: 'gold.sales_daily', name: 'sales_daily', layer: 3, rows: 98640, cols: COLS.daily, upd: 3, q: 99.1, owner: 'Dilnoza Yusupova', size: '12 MB', cat: 'Sales', desc: 'Daily revenue, profit, orders and customers by channel and region. Powers executive KPIs.', usage: 2416, cert: true },
  { id: 'gold.inventory_snapshot', name: 'inventory_snapshot', layer: 3, rows: 447360, cols: COLS.inventory, upd: 22, q: 94.3, owner: 'Rustam Abdullaev', size: '220 MB', cat: 'Inventory', desc: 'Daily stock position per branch and SKU with forecast days of cover.', usage: 588, cert: true },
  { id: 'gold.marketing_campaigns', name: 'marketing_campaigns', layer: 3, rows: 2860, cols: COLS.marketing, upd: 412, q: 97.8, owner: 'Malika Ergasheva', size: '2 MB', cat: 'Marketing', desc: 'Campaign spend and attributed revenue across paid platforms.', usage: 302, cert: true },
  { id: 'gold.branch_performance', name: 'branch_performance', layer: 3, rows: 864, cols: COLS.branch, upd: 1020, q: 99.6, owner: 'Shahnoza Kadirova', size: '0.4 MB', cat: 'Finance', desc: 'Monthly P&L view per branch — revenue, gross margin, orders and growth.', usage: 734, cert: true }
];
D.layers = [
  { n: 1, name: 'Bronze', desc: 'Raw ingested data, stored exactly as received. Full history, replayable.', size: '512 GB' },
  { n: 2, name: 'Silver', desc: 'Cleaned, deduplicated and standardized. Conformed keys, USD, Tashkent time.', size: '188 GB' },
  { n: 3, name: 'Gold', desc: 'Business-ready datasets and certified metrics for BI and AI.', size: '235 MB' }
];

/* ---------- Dashboards ---------- */
D.dashboards = [
  { id: 'executive-overview', title: 'Executive Overview', desc: 'Board-level view of revenue, profit, customers and growth drivers.', owner: 'Sardor Nazarov', upd: 18, fav: true, kpis: ['revenue', 'gp', 'orders', 'customers'], widgets: [{ type: 'line', metric: 'revenue', dim: 'month', title: 'Revenue trend' }, { type: 'donut', metric: 'revenue', dim: 'channel', title: 'Revenue by channel' }, { type: 'bar', metric: 'revenue', dim: 'region', title: 'Revenue by region' }], table: 'branches', views: 1240 },
  { id: 'retail-performance', title: 'Retail Performance', desc: 'Branch-level sales, margins and growth across all 24 stores.', owner: 'Aziza Karimova', upd: 42, fav: true, kpis: ['revenue', 'margin', 'orders', 'aov'], widgets: [{ type: 'bar', metric: 'revenue', dim: 'region', title: 'Revenue by region' }, { type: 'line', metric: 'orders', dim: 'month', title: 'Orders trend' }, { type: 'donut', metric: 'revenue', dim: 'category', title: 'Category mix' }], table: 'branches', views: 986 },
  { id: 'sales-analytics', title: 'Sales Analytics', desc: 'Channel, category and product performance with period comparisons.', owner: 'Dilnoza Yusupova', upd: 95, fav: false, kpis: ['revenue', 'orders', 'aov', 'customers'], widgets: [{ type: 'line', metric: 'revenue', dim: 'week', title: 'Weekly revenue' }, { type: 'bar', metric: 'revenue', dim: 'category', title: 'Revenue by category' }, { type: 'donut', metric: 'orders', dim: 'channel', title: 'Orders by channel' }], table: 'products', views: 744 },
  { id: 'inventory-intelligence', title: 'Inventory Intelligence', desc: 'Stock cover, stockout risk and overstock exposure by branch.', owner: 'Rustam Abdullaev', upd: 22, fav: false, kpis: ['stock', 'risk', 'turnover', 'revenue'], widgets: [{ type: 'bar', metric: 'stock', dim: 'region', title: 'Stock value by region' }, { type: 'line', metric: 'turnover', dim: 'month', title: 'Inventory turnover' }, { type: 'donut', metric: 'stock', dim: 'category', title: 'Stock by category' }], table: 'products', views: 412 },
  { id: 'marketing-roi', title: 'Marketing ROI', desc: 'Campaign spend, attributed revenue and ROAS across paid channels.', owner: 'Malika Ergasheva', upd: 412, fav: false, kpis: ['spend', 'roas', 'revenue', 'customers'], widgets: [{ type: 'bar', metric: 'roas', dim: 'platform', title: 'ROAS by platform' }, { type: 'line', metric: 'spend', dim: 'month', title: 'Marketing spend' }, { type: 'donut', metric: 'spend', dim: 'platform', title: 'Spend mix' }], table: 'campaigns', views: 356 },
  { id: 'financial-overview', title: 'Financial Overview', desc: 'Gross profit, margin and cost structure for the finance team.', owner: 'Nodira Saidova', upd: 1020, fav: true, kpis: ['revenue', 'gp', 'margin', 'aov'], widgets: [{ type: 'line', metric: 'gp', dim: 'month', title: 'Gross profit trend' }, { type: 'bar', metric: 'gp', dim: 'category', title: 'Gross profit by category' }, { type: 'donut', metric: 'revenue', dim: 'region', title: 'Revenue by region' }], table: 'branches', views: 618 }
];
D.campaigns = [
  { id: 'c1', name: 'Winter Kids Collection', platform: 'Instagram', spend: 14200, rev: 98600, roas: 6.9, status: 'Active' },
  { id: 'c2', name: 'Air Fryer Promo', platform: 'Telegram Ads', spend: 9800, rev: 74100, roas: 7.6, status: 'Active' },
  { id: 'c3', name: 'Black Friday Electronics', platform: 'Google Ads', spend: 21400, rev: 118900, roas: 5.6, status: 'Active' },
  { id: 'c4', name: 'Loyalty Reactivation', platform: 'SMS / Email', spend: 3100, rev: 26400, roas: 8.5, status: 'Active' },
  { id: 'c5', name: 'Grocery Weekly Deals', platform: 'Instagram', spend: 11600, rev: 31200, roas: 2.7, status: 'Review' },
  { id: 'c6', name: 'Brand Awareness Q4', platform: 'YouTube', spend: 18900, rev: 22700, roas: 1.2, status: 'Review' },
  { id: 'c7', name: 'Back to School', platform: 'Google Ads', spend: 12300, rev: 52800, roas: 4.3, status: 'Ended' }
];
D.platforms = [{ label: 'Telegram Ads', spend: 9800, roas: 7.6 }, { label: 'Instagram', spend: 25800, roas: 5.0 }, { label: 'Google Ads', spend: 33700, roas: 5.1 }, { label: 'SMS / Email', spend: 3100, roas: 8.5 }, { label: 'YouTube', spend: 18900, roas: 1.2 }];

/* ---------- Governance ---------- */
D.roles = ['Admin', 'Data Engineer', 'Data Analyst', 'Business User', 'Executive'];
D.users = [
  ['Aziza Karimova', 'aziza.karimova', 'Admin', 'Data Platform', 'Head of Data & Analytics', 0.2, 'Active'],
  ['Timur Rakhimov', 'timur.rakhimov', 'Data Engineer', 'Data Platform', 'Senior Data Engineer', 0.6, 'Active'],
  ['Bekzod Tursunov', 'bekzod.tursunov', 'Data Engineer', 'Data Platform', 'Data Engineer', 3, 'Active'],
  ['Dilnoza Yusupova', 'dilnoza.yusupova', 'Data Analyst', 'Analytics', 'Lead Analyst', 1.4, 'Active'],
  ['Jasur Alimov', 'jasur.alimov', 'Data Analyst', 'Marketing', 'Marketing Analyst', 26, 'Active'],
  ['Shahnoza Kadirova', 'shahnoza.kadirova', 'Data Analyst', 'Finance Team', 'Financial Analyst', 5, 'Active'],
  ['Sardor Nazarov', 'sardor.nazarov', 'Executive', 'Executives', 'Chief Executive Officer', 18, 'Active'],
  ['Nodira Saidova', 'nodira.saidova', 'Executive', 'Executives', 'Chief Financial Officer', 44, 'Active'],
  ['Malika Ergasheva', 'malika.ergasheva', 'Business User', 'Marketing', 'Marketing Manager', 7, 'Active'],
  ['Kamola Ismoilova', 'kamola.ismoilova', 'Business User', 'Regional Managers', 'Regional Manager — Tashkent', 52, 'Active'],
  ['Otabek Kholmatov', 'otabek.kholmatov', 'Business User', 'Regional Managers', 'Regional Manager — Samarkand', 190, 'Active'],
  ['Rustam Abdullaev', 'rustam.abdullaev', 'Business User', 'Supply Chain', 'Supply Chain Manager', 9, 'Active'],
  ['Laylo Tosheva', 'laylo.tosheva', 'Business User', 'Regional Managers', 'Regional Manager — Bukhara', 0, 'Invited']
].map((u, i) => ({ id: 'u' + i, name: u[0], email: u[1] + '@novaretail.uz', role: u[2], group: u[3], title: u[4], last: u[5] * 60, status: u[6], mfa: i !== 10 && i !== 12, initials: u[0].split(' ').map(x => x[0]).join('') }));
D.perms = [
  { k: 'view_dash', label: 'View dashboards', v: [1, 1, 1, 1, 1] },
  { k: 'create_dash', label: 'Create & edit dashboards', v: [1, 1, 1, 0, 0] },
  { k: 'sql', label: 'Query data in SQL Workspace', v: [1, 1, 1, 0, 0] },
  { k: 'ai', label: 'Use YADROO Intelligence', v: [1, 1, 1, 1, 1] },
  { k: 'pii', label: 'Access unmasked PII', v: [1, 0, 0, 0, 0] },
  { k: 'export', label: 'Export data', v: [1, 1, 1, 0, 1] },
  { k: 'pipelines', label: 'Manage pipelines', v: [1, 1, 0, 0, 0] },
  { k: 'sources', label: 'Manage data sources', v: [1, 1, 0, 0, 0] },
  { k: 'certify', label: 'Certify datasets & metrics', v: [1, 1, 0, 0, 0] },
  { k: 'users', label: 'Manage users & roles', v: [1, 0, 0, 0, 0] },
  { k: 'audit', label: 'View audit logs', v: [1, 0, 0, 0, 1] }
];
D.groups = [
  { name: 'Data Platform', members: 3, desc: 'Owns ingestion, pipelines and the lakehouse.', access: 'All layers · write', icon: 'cpu' },
  { name: 'Analytics', members: 1, desc: 'Central analytics and certified metric owners.', access: 'Silver, Gold · read', icon: 'chart' },
  { name: 'Finance Team', members: 2, desc: 'P&L, margin and branch financial reporting.', access: 'Gold finance · read', icon: 'dollar' },
  { name: 'Marketing', members: 2, desc: 'Campaign performance and customer segments.', access: 'Gold marketing · read', icon: 'target' },
  { name: 'Regional Managers', members: 3, desc: 'Row-level access to their own region only.', access: 'Gold · own region', icon: 'mapPin' },
  { name: 'Executives', members: 2, desc: 'Executive dashboards and AI briefings.', access: 'Dashboards · AI', icon: 'building' }
];
D.policies = [
  { id: 'pol1', name: 'Mask customer phone numbers', type: 'Column masking', scope: 'silver.customer_profiles.phone', applies: 'All roles except Admin', on: true },
  { id: 'pol2', name: 'Regional row-level security', type: 'Row filter', scope: 'gold.* where region = user.region', applies: 'Regional Managers', on: true },
  { id: 'pol3', name: 'Block PII export', type: 'Export control', scope: 'Columns tagged PII', applies: 'All roles', on: true },
  { id: 'pol4', name: 'Time-bound contractor access', type: 'Access expiry', scope: 'Group: Contractors', applies: 'Auto-revoke after 30 days', on: true },
  { id: 'pol5', name: 'AI answers from certified data only', type: 'AI guardrail', scope: 'YADROO Intelligence', applies: 'All users', on: true },
  { id: 'pol6', name: 'Require MFA for SQL Workspace', type: 'Authentication', scope: 'SQL Workspace', applies: 'Data Engineer, Data Analyst', on: false }
];
D.audit = (function () {
  const acts = [
    ['Aziza Karimova', 'Policy updated', 'Mask customer phone numbers', 'ok'], ['Timur Rakhimov', 'Pipeline run', 'Retail Sales Ingestion', 'ok'], ['Dilnoza Yusupova', 'Query executed', 'gold.sales_daily', 'ok'],
    ['Jasur Alimov', 'Export requested', 'silver.customer_profiles', 'denied'], ['Sardor Nazarov', 'Dashboard viewed', 'Executive Overview', 'ok'], ['YADROO Intelligence', 'AI answer generated', 'Revenue by region', 'ok'],
    ['Bekzod Tursunov', 'Schema changed', 'silver.customer_profiles', 'ok'], ['Malika Ergasheva', 'Dashboard edited', 'Marketing ROI', 'ok'], ['Timur Rakhimov', 'Connection failed', 'Microsoft SQL Server', 'failed'],
    ['Nodira Saidova', 'Dashboard shared', 'Financial Overview', 'ok'], ['Aziza Karimova', 'Role assigned', 'Laylo Tosheva → Business User', 'ok'], ['Shahnoza Kadirova', 'Query executed', 'gold.branch_performance', 'ok'],
    ['Kamola Ismoilova', 'Sign-in', 'Web · Tashkent', 'ok'], ['Otabek Kholmatov', 'Sign-in', 'Web · Samarkand', 'failed'], ['Rustam Abdullaev', 'Dataset certified', 'gold.inventory_snapshot', 'ok']
  ];
  const out = []; const r = seeded(7); let t = Date.now() - 4 * 60000;
  for (let i = 0; i < 42; i++) { const a = acts[i % acts.length]; out.push({ id: 'a' + i, ts: new Date(t), user: a[0], action: a[1], res: a[2], ip: `10.24.${Math.floor(r() * 40)}.${Math.floor(r() * 250)}`, result: a[3] }); t -= (8 + r() * 70) * 60000; }
  return out;
})();

/* ---------- Data quality ---------- */
D.rules = [
  { id: 'r1', name: 'Customer ID must not be empty', ds: 'silver.sales_transactions', col: 'customer_id', cond: 'is not null', sev: 'High', pass: 99.2, failed: 1463, on: true },
  { id: 'r2', name: 'Revenue must be greater than zero', ds: 'silver.sales_transactions', col: 'revenue', cond: '> 0', sev: 'Critical', pass: 99.98, failed: 312, on: true },
  { id: 'r3', name: 'Order date must be valid', ds: 'silver.sales_transactions', col: 'order_date', cond: 'is valid date ≤ today', sev: 'High', pass: 100, failed: 0, on: true },
  { id: 'r4', name: 'SKU must exist in product catalog', ds: 'silver.sales_transactions', col: 'sku', cond: 'exists in silver.product_catalog.sku', sev: 'Critical', pass: 99.7, failed: 5488, on: true },
  { id: 'r5', name: 'Phone matches +998 format', ds: 'silver.customer_profiles', col: 'phone', cond: 'matches ^\\+998\\d{9}$', sev: 'Medium', pass: 96.1, failed: 12418, on: true },
  { id: 'r6', name: 'Customer ID is unique', ds: 'silver.customer_profiles', col: 'customer_id', cond: 'is unique', sev: 'High', pass: 99.4, failed: 1902, on: true },
  { id: 'r7', name: 'Stock on hand not negative', ds: 'gold.inventory_snapshot', col: 'on_hand', cond: '>= 0', sev: 'High', pass: 98.6, failed: 6262, on: true },
  { id: 'r8', name: 'Snapshot freshness < 60 min', ds: 'gold.inventory_snapshot', col: 'snapshot_date', cond: 'freshness < 60 min', sev: 'Critical', pass: 0, failed: 1, on: true, fail: true },
  { id: 'r9', name: 'List price within ±50% of cost', ds: 'silver.product_catalog', col: 'list_price', cond: 'between unit_cost and unit_cost*3', sev: 'Low', pass: 99.1, failed: 168, on: true },
  { id: 'r10', name: 'ROAS not null for active campaigns', ds: 'gold.marketing_campaigns', col: 'roas', cond: 'is not null', sev: 'Medium', pass: 100, failed: 0, on: false }
];
D.incidents = [
  { id: 'i1', sev: 'high', title: 'Inventory snapshot is stale', ds: 'gold.inventory_snapshot', age: 22, status: 'Open', detail: 'Upstream pipeline "Inventory Transformation" failed — WMS authentication error.' },
  { id: 'i2', sev: 'med', title: 'Schema drift in regional targets', ds: 'Google Sheets · targets_2026', age: 47, status: 'Investigating', detail: 'Column renamed in 2 of 9 sheets. Mapping suggested automatically.' },
  { id: 'i3', sev: 'med', title: 'Spike in invalid phone numbers', ds: 'silver.customer_profiles', age: 260, status: 'Investigating', detail: '+2,140 records from Samarkand loyalty sign-ups missing country code.' },
  { id: 'i4', sev: 'low', title: 'Duplicate receipts from Kokand POS', ds: 'bronze.pos_transactions_raw', age: 1440, status: 'Resolved', detail: '318 duplicates removed by dedup rule; root cause: POS retry after power outage.' },
  { id: 'i5', sev: 'low', title: 'Late-arriving courier export', ds: 'CSV / JSON · deliveries', age: 2880, status: 'Resolved', detail: 'File arrived 3h late; downstream refreshed automatically.' }
];
D.dqTrend = (function () { const r = seeded(9), o = []; let v = 95.6; for (let i = 0; i < 30; i++) { v += (r() - 0.42) * 0.25; if (i === 18) v -= 0.9; if (i === 19) v += 0.6; o.push(+clamp(v, 94.2, 97.4).toFixed(2)); } o[29] = 96.8; return o; })();

/* ---------- Semantic metrics ---------- */
D.metrics = [
  { id: 'revenue', name: 'Revenue', val: '$4.82M', def: 'Net sales value of completed orders after returns, discounts and VAT, converted to USD at the Central Bank of Uzbekistan daily rate.', formula: 'SUM(revenue)\n  WHERE status = \'completed\'', ds: 'gold.sales_daily', owner: 'Dilnoza Yusupova' },
  { id: 'gm', name: 'Gross Margin', val: '28.4%', def: 'Share of revenue retained after cost of goods sold. Primary profitability metric for branches and categories.', formula: '(SUM(revenue) - SUM(cogs))\n  / SUM(revenue) * 100', ds: 'gold.branch_performance', owner: 'Shahnoza Kadirova' },
  { id: 'aov', name: 'Average Order Value', val: '$37.52', def: 'Average revenue per completed order across all channels.', formula: 'SUM(revenue) / COUNT(DISTINCT order_id)', ds: 'gold.sales_daily', owner: 'Dilnoza Yusupova' },
  { id: 'clv', name: 'Customer Lifetime Value', val: '$412', def: 'Expected gross profit from a customer over 36 months, based on purchase frequency and retention.', formula: 'AVG(order_value) * purchase_freq\n  * gross_margin * expected_lifetime', ds: 'silver.customer_profiles', owner: 'Dilnoza Yusupova' },
  { id: 'turnover', name: 'Inventory Turnover', val: '7.8×', def: 'How many times average inventory is sold and replaced over 12 months.', formula: 'SUM(cogs_12m) / AVG(stock_value)', ds: 'gold.inventory_snapshot', owner: 'Rustam Abdullaev' },
  { id: 'roi', name: 'Marketing ROI', val: '4.6×', def: 'Attributed revenue returned per dollar of paid marketing spend (data-driven attribution, 7-day click).', formula: 'SUM(attributed_revenue)\n  / SUM(spend)', ds: 'gold.marketing_campaigns', owner: 'Malika Ergasheva' }
];

/* ---------- AI insights feed ---------- */
D.insights = [
  { id: 'ins1', sev: 'opp', sevL: 'Opportunity', icon: 'trendUp', title: 'Revenue anomaly detected — positive', impact: '+$214K vs forecast', text: 'Tashkent revenue exceeded forecast by 13.2%, driven by the online channel and air fryer demand.', evidence: ['gold.sales_daily: Tashkent $1.83M vs $1.62M forecast', 'Online orders +21.6% MoM', 'HA-1187 Air Fryer units +31.8%'], action: 'Increase Air Fryer allocation to Tashkent branches by 25% for December.', q: 'What caused the revenue increase?' },
  { id: 'ins2', sev: 'high', sevL: 'High', icon: 'box', title: 'Inventory risk identified', impact: '$312K revenue at risk', text: '14 SKUs will stock out within 7 days at current sell-through, concentrated in Tashkent and Samarkand.', evidence: ['Air Fryer 5.5L: 4.2 days of cover', 'Kids Winter Jacket: 5.1 days of cover', 'WMS sync stale for 3h — risk may be understated'], action: 'Approve emergency replenishment of 6 SKUs and fix the WMS connection.', q: 'What is our inventory risk?' },
  { id: 'ins3', sev: 'med', sevL: 'Medium', icon: 'users', title: 'Customer churn risk', impact: '3,240 customers · $186K CLV', text: 'Loyalty members in Samarkand and Navoi show a 38% drop in visit frequency over 60 days.', evidence: ['churn_score > 0.7 for 3,240 profiles', 'Avg days since last visit: 47 (was 21)', 'Concentrated in Groceries segment'], action: 'Launch a targeted reactivation offer via SMS for high-CLV segments.', q: 'Which customers are at risk of churning?' },
  { id: 'ins4', sev: 'opp', sevL: 'Opportunity', icon: 'target', title: 'Marketing efficiency opportunity', impact: '+$41K/month potential', text: 'YouTube brand campaign returns 1.2× ROAS versus 7.6× on Telegram Ads for similar audiences.', evidence: ['YouTube spend $18.9K → $22.7K attributed', 'Telegram Ads $9.8K → $74.1K attributed', 'Audience overlap 64%'], action: 'Shift 40% of YouTube budget to Telegram Ads and Instagram.', q: 'Which marketing campaigns have the best ROI?' },
  { id: 'ins5', sev: 'low', sevL: 'Low', icon: 'building', title: 'Branch performance improvement', impact: '+1.8 pt margin potential', text: 'Khiva, Shakhrisabz and Navoi run 6–7 points below average gross margin due to discount depth.', evidence: ['Khiva 21.3% vs 28.4% average', 'Average discount 14% vs 8% network', 'Grocery mix 46% vs 31% network'], action: 'Cap promotional discounts at 10% and rebalance assortment toward appliances.', q: 'Which branches have the lowest gross margin?' }
];

/* ---------- Notifications ---------- */
D.notifs = [
  { id: 'n1', icon: 'alert', tone: 'neg', title: 'Pipeline failed: Inventory Transformation', sub: 'WMS authentication error · 22 min ago', route: 'pipelines', unread: true },
  { id: 'n2', icon: 'sparkles', tone: 'ai', title: 'New AI insight: inventory risk', sub: '14 SKUs at stockout risk · 1h ago', route: 'ai', unread: true },
  { id: 'n3', icon: 'plug', tone: 'warn', title: 'SQL Server credentials expire in 2 days', sub: 'Data source needs attention · 3h ago', route: 'sources', unread: true },
  { id: 'n4', icon: 'share', tone: 'blue', title: 'Nodira Saidova shared "Financial Overview"', sub: 'Dashboard · yesterday', route: 'dashboards/financial-overview', unread: false },
  { id: 'n5', icon: 'badge', tone: 'pos', title: 'gold.inventory_snapshot certified', sub: 'by Rustam Abdullaev · 2d ago', route: 'catalog', unread: false }
];

export { D, COLS };
