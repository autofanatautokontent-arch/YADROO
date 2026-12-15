import { I18N, UZ, UZR, UZT, addNames, names, ruLoad, trSub } from './i18n.js';

/* ==========================================================================
   Oʻzbekcha lugʻat (UI)
   ========================================================================== */
const uzLoad = raw => raw.split('\n').forEach(l => { const i = l.indexOf('|'); if (i > 0) UZ[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
const uzTpl = raw => raw.split('\n').forEach(l => { const i = l.indexOf('|'); if (i > 0) UZT[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
addNames([['Tashkent', 'Toshkent'], ['Samarkand', 'Samarqand'], ['Bukhara', 'Buxoro'], ['Fergana', 'Fargʻona'], ['Andijan', 'Andijon'], ['Khorezm', 'Xorazm'], ['Navoi', 'Navoiy'], ['Kashkadarya', 'Qashqadaryo'], ['Kashkadar', 'Qashqadar'],
  ['Yunusabad', 'Yunusobod'], ['Chilanzar', 'Chilonzor'], ['Mirzo Ulugbek', 'Mirzo Ulugʻbek'], ['Yakkasaray', 'Yakkasaroy'], ['Shaykhantahur', 'Shayxontohur'], ['Almazar', 'Olmazor'], ['Siab', 'Siyob'], ['Kattakurgan', 'Kattaqoʻrgʻon'],
  ['Gijduvan', 'Gʻijduvon'], ['Kokand', 'Qoʻqon'], ['Urgench', 'Urganch'], ['Khiva', 'Xiva'], ['Karshi', 'Qarshi'], ['Shakhrisabz', 'Shahrisabz'], ['Central', 'Markaziy'], ['Uzbekistan', 'Oʻzbekiston']]);
['Air', 'Wireless', 'Wireless Earbuds', 'Robot Vacuum', 'Smart TV', 'Kids Winter', 'Green Tea', 'Hair Dryer', 'Basmati Rice', 'Sunflower Oil', 'Laundry Detergent', 'Buckwheat 2kg', 'Power Bank 20000mAh', 'Google', 'Bekzod', 'Dilnoza', 'Malika', 'Rustam', 'Shahnoza', 'Timur', 'Sql', 'Esc', 'Enter', 'Shift ↵', 'Bronze', 'Silver', 'Gold', 'Lakehouse', 'YADROO Demo Enterprise', 'Nova Retail — Staging', 'Analytics Sandbox', 'Marketing', 'Marketing ROI', 'Production', 'Staging', 'Sandbox', 'Enterprise', 'Instagram', 'pg-ecom-prod', 'pos-mysql-prod', 'yadroo-connector', 'xy12345.eu-central-1', 'https://company.example.com', 'Winter Kids Collection', 'Air Fryer Promo', 'Black Friday Electronics', 'Loyalty Reactivation', 'Grocery Weekly Deals', 'Brand Awareness Q4', 'Back to School', 'Power BI connector', 'Telegram alerts bot', 'Courier export upload', 'Navoiy', 'Toshkent', 'Buxoro'].forEach(s => I18N.skip.add(s));

uzLoad(String.raw`Overview|Umumiy koʻrinish
Data Sources|Maʼlumot manbalari
Pipelines|Pipeline’lar
SQL Workspace|SQL ish maydoni
Dashboards|Dashboard’lar
AI Intelligence|AI tahlil
Data Catalog|Maʼlumotlar katalogi
Data Quality|Maʼlumot sifati
Governance|Boshqaruv
Settings|Sozlamalar
Data|Maʼlumotlar
Analytics|Tahlil
Intelligence|Intellekt
Trust|Ishonch
Workspace|Ish maydoni
Catalog|Katalog
Enterprise plan|Enterprise tarif
Help center|Yordam markazi
Help|Yordam
Head of Data & Analytics|Maʼlumotlar va tahlil boʻlimi rahbari
Switch workspace|Ish maydonini almashtirish
Toggle navigation|Navigatsiyani ochish/yopish
Toggle sidebar|Yon panelni yigʻish/yoyish
Breadcrumb|Joylashuv
Global search|Umumiy qidiruv
Search data, dashboards…|Maʼlumot, dashboard qidirish…
Command palette|Buyruqlar oynasi
Command palette  ⌘K|Buyruqlar oynasi  ⌘K
Toggle light / dark|Yorugʻ / qorongʻi rejim
Toggle theme|Mavzuni almashtirish
Notifications|Bildirishnomalar
Account menu|Hisob menyusi
Workspaces|Ish maydonlari
Create workspace|Ish maydoni yaratish
Workspace settings|Ish maydoni sozlamalari
Profile & organization|Profil va tashkilot
Notification preferences|Bildirishnoma sozlamalari
Start guided demo|Yoʻriqnomali demoni boshlash
Help & shortcuts|Yordam va tezkor tugmalar
Sign out|Chiqish
Mark all as read|Hammasini oʻqilgan deb belgilash
Notification settings|Bildirishnoma sozlamalari
Pipeline failed: Inventory Transformation|Pipeline xatosi: Zaxira maʼlumotlarini qayta ishlash
WMS authentication error · 22 min ago|WMS autentifikatsiya xatosi · 22 daqiqa oldin
New AI insight: inventory risk|Yangi AI xulosasi: zaxira xavfi
14 SKUs at stockout risk · 1h ago|14 ta SKU tugash xavfida · 1 soat oldin
SQL Server credentials expire in 2 days|SQL Server kirish maʼlumotlari 2 kundan keyin eskiradi
Data source needs attention · 3h ago|Maʼlumot manbasi eʼtibor talab qiladi · 3 soat oldin
Dashboard · yesterday|Dashboard · kecha
gold.inventory_snapshot certified|gold.inventory_snapshot sertifikatlandi
by Rustam Abdullaev · 2d ago|Rustam Abdullaev · 2 kun oldin
Pages|Sahifalar
Navigate|Oʻtish
Suggested|Tavsiya etiladi
Datasets|Maʼlumotlar toʻplamlari
Metrics|Koʻrsatkichlar
Pipelines using this source|Ushbu manbadan foydalanuvchi pipeline’lar
Actions|Amallar
Ask AI|AI’dan soʻrash
Connect a data source|Maʼlumot manbasini ulash
Run pipeline: Retail Sales Ingestion|Pipeline’ni ishga tushirish: Chakana savdo maʼlumotlarini yuklash
Create dashboard|Dashboard yaratish
Ask YADROO Intelligence|YADROO Intelligence’dan soʻrash
New SQL query|Yangi SQL soʻrov
Add data quality rule|Sifat qoidasini qoʻshish
Invite user|Foydalanuvchini taklif qilish
Open data lineage|Maʼlumotlar kelib chiqishini ochish
Toggle light / dark mode|Yorugʻ / qorongʻi rejimni almashtirish
Collapse / expand sidebar|Yon panelni yigʻish / yoyish
Type a command or search…|Buyruq yoki qidiruv soʻzini yozing…
Command|Buyruq
navigate|oʻtish
select|tanlash
toggle|almashtirish
No commands found|Buyruq topilmadi
Guides, shortcuts and support for YADROO Data.|YADROO Data boʻyicha qoʻllanmalar, tezkor tugmalar va yordam.
Search help articles…|Yordam maqolalarini qidirish…
Search help|Yordam qidirish
Guides|Qoʻllanmalar
Keyboard shortcuts|Tezkor tugmalar
Focus global search|Umumiy qidiruvga oʻtish
Toggle dark mode|Qorongʻi rejimni almashtirish
Run SQL query|SQL soʻrovni bajarish
Send AI question|AI’ga savol yuborish
Close dialogs|Oynalarni yopish
Guided product demo|Mahsulot boʻyicha yoʻriqnomali demo
A 4-minute walkthrough of the full YADROO journey — from source to AI answer.|YADROO’ning toʻliq yoʻli boʻyicha 4 daqiqalik koʻrgazma — manbadan AI javobigacha.
Enterprise support · 24/7 · avg. response 12 min|Enterprise yordam · 24/7 · oʻrtacha javob 12 daqiqa
Contact support|Yordam xizmatiga murojaat
Connecting your first data source|Birinchi maʼlumot manbasini ulash
Bronze, Silver and Gold layers explained|Bronze, Silver va Gold qatlamlari nima
How YADROO Intelligence grounds its answers|YADROO Intelligence javoblarini nimaga asoslaydi
Creating and sharing dashboards|Dashboard yaratish va ulashish
Writing data quality rules|Maʼlumot sifati qoidalarini yozish
Roles, groups and access policies|Rollar, guruhlar va ruxsat siyosatlari
Open Data Sources → Connect source. Choose a connector, name the connection, fill the configuration and run “Test connection”. YADROO validates network access, credentials and schema permissions before the first sync. Credentials are stored in the workspace vault and never shown again.|Maʼlumot manbalari → Manba ulash boʻlimini oching. Konnektorni tanlang, ulanishga nom bering, sozlamalarni toʻldiring va “Ulanishni tekshirish”ni bosing. YADROO birinchi sinxronlashdan oldin tarmoqqa kirish, kirish maʼlumotlari va sxema ruxsatlarini tekshiradi. Kirish maʼlumotlari ish maydoni seyfida saqlanadi va qayta koʻrsatilmaydi.
Bronze keeps raw data exactly as received. Silver holds cleaned, deduplicated and standardized tables with conformed keys. Gold contains business-ready datasets and certified metrics that power dashboards and YADROO Intelligence.|Bronze xom maʼlumotni qanday kelgan boʻlsa, shundayligicha saqlaydi. Silver tozalangan, takrorlardan xalos qilingan va standartlashtirilgan jadvallarni saqlaydi. Gold esa dashboard’lar va YADROO Intelligence uchun biznesga tayyor maʼlumotlar va sertifikatlangan koʻrsatkichlarni oʻz ichiga oladi.
YADROO Intelligence only answers from certified Gold datasets and semantic metrics you have access to. Every answer shows the datasets used, the metric definition or generated SQL, and a confidence label. Row-level and column-masking policies apply to AI answers exactly as they do to queries.|YADROO Intelligence faqat sizga ruxsat berilgan sertifikatlangan Gold maʼlumotlari va semantik koʻrsatkichlar asosida javob beradi. Har bir javobda foydalanilgan maʼlumotlar, koʻrsatkich taʼrifi yoki SQL hamda ishonch darajasi koʻrsatiladi. Qator va ustun darajasidagi siyosatlar AI javoblariga ham xuddi soʻrovlardagidek qoʻllanadi.
Use Dashboards → New dashboard, pick a dataset and visualization, add widgets and save. Share with people or groups as Viewer or Editor. Shared dashboards respect each viewer’s data permissions.|Dashboard’lar → Yangi dashboard’ni oching, maʼlumot va vizualizatsiyani tanlang, vidjet qoʻshing va saqlang. Odamlar yoki guruhlar bilan koʻruvchi yoki muharrir sifatida ulashing. Ulashilgan dashboard har bir koʻruvchining ruxsatlarini hisobga oladi.
Rules check a column against a condition — not null, greater than, unique, exists in reference, regex or freshness. Critical rules can block a pipeline and quarantine failing rows.|Qoidalar ustunni shartga koʻra tekshiradi — boʻsh emas, katta, noyob, maʼlumotnomada bor, regex yoki yangilik. Kritik qoidalar pipeline’ni toʻxtatib, xato qatorlarni karantinga olishi mumkin.
Roles grant capabilities (query, export, manage pipelines). Groups grant data access. Policies add column masking, row-level filters, export controls and AI guardrails on top.|Rollar imkoniyat beradi (soʻrov, eksport, pipeline boshqaruvi). Guruhlar maʼlumotlarga kirish beradi. Siyosatlar esa ustunlarni maskalash, qator filtrlari, eksport nazorati va AI cheklovlarini qoʻshadi.
This guide reflects the demo workspace configuration for Nova Retail Group.|Ushbu qoʻllanma Nova Retail Group demo ish maydoni sozlamalariga mos.
All guides|Barcha qoʻllanmalar
Helpful|Foydali
No articles found|Maqola topilmadi
Try another keyword or contact support.|Boshqa kalit soʻz bilan urinib koʻring yoki yordamga murojaat qiling.
Workspaces isolate data, users and compute for a team or environment.|Ish maydonlari jamoa yoki muhit uchun maʼlumotlar, foydalanuvchilar va hisoblash resurslarini ajratadi.
Workspace name|Ish maydoni nomi
Environment|Muhit
Development|Ishlab chiqish
Cancel|Bekor qilish
Enter at least 3 characters.|Kamida 3 ta belgi kiriting.
This field is required.|Bu maydon toʻldirilishi shart.
Welcome to YADROO Data|YADROO Data’ga xush kelibsiz
Your enterprise intelligence layer. Explore a live demo workspace for Nova Retail Group — 24 branches, 680 employees, 12 connected systems.|Korxonangizning intellektual qatlami. Nova Retail Group uchun jonli demo ish maydonini koʻrib chiqing — 24 filial, 680 xodim, 12 ta ulangan tizim.
Take the guided demo|Yoʻriqnomali demoni koʻrish
18 steps · about 4 minutes · you control the pace|18 qadam · taxminan 4 daqiqa · tezlikni oʻzingiz boshqarasiz
Autoplay for a presentation|Taqdimot uchun avtomatik rejim
Hands-free walkthrough — ideal for investor or customer meetings|Qoʻl tegizmasdan koʻrgazma — investor va mijozlar bilan uchrashuvlar uchun
Explore on my own|Oʻzim koʻrib chiqaman
Every screen is interactive · press ⌘K anytime|Har bir ekran interaktiv · istalgan vaqtda ⌘K ni bosing
Don’t show this again|Boshqa koʻrsatilmasin
Your business data, unified into intelligence.|Biznes maʼlumotlaringiz yagona intellektga birlashtirilgan.
Nova Retail Group · November 2026|Nova Retail Group · Noyabr 2026
All systems operational|Barcha tizimlar ishlamoqda
Executive dashboard|Rahbariyat dashboard’i
Ask YADROO|YADROO’dan soʻrash
Connected systems|Ulangan tizimlar
View all|Barchasi
Total Revenue|Jami daromad
Gross Profit|Yalpi foyda
Orders|Buyurtmalar
Active Customers|Faol mijozlar
Data Quality Score|Maʼlumot sifati balli
Net sales across all channels after returns and discounts. Source: gold.sales_daily (certified).|Qaytarish va chegirmalardan keyingi barcha kanallar boʻyicha sof savdo. Manba: gold.sales_daily (sertifikatlangan).
Revenue minus cost of goods sold. Gross margin 28.4% this month.|Daromad minus sotilgan tovarlar tannarxi. Bu oy yalpi marja 28.4%.
Completed orders across POS, e-commerce, wholesale and marketplaces.|POS, onlayn doʻkon, ulgurji savdo va marketpleyslardagi yakunlangan buyurtmalar.
Unique customers with at least one purchase in the period (loyalty ID or online account).|Davr mobaynida kamida bitta xarid qilgan noyob mijozlar (sodiqlik ID yoki onlayn hisob).
12 connected systems feeding the lakehouse. 2 added this month.|Lakehouse’ni maʼlumot bilan taʼminlayotgan 12 ta tizim. Bu oy 2 tasi qoʻshildi.
Weighted pass rate of 64 validation rules across certified datasets.|Sertifikatlangan maʼlumotlar boʻyicha 64 ta tekshiruv qoidasining vaznli oʻtish darajasi.
vs last year|oʻtgan yilga nisbatan
Compare with previous year|Oʻtgan yil bilan solishtirish
Details|Batafsil
Revenue trend|Daromad dinamikasi
Gross profit trend|Yalpi foyda dinamikasi
Orders trend|Buyurtmalar dinamikasi
Active customers trend|Faol mijozlar dinamikasi
Connected data sources trend|Ulangan manbalar dinamikasi
Data quality score trend|Maʼlumot sifati dinamikasi
Revenue trend chart|Daromad dinamikasi grafigi
Data quality score trend chart|Maʼlumot sifati dinamikasi grafigi
Monthly · last 12 months · USD|Oylik · oxirgi 12 oy · USD
Monthly · last 12 months|Oylik · oxirgi 12 oy
Weekly · last 12 weeks|Haftalik · oxirgi 12 hafta
Weekly · last 12 weeks · USD|Haftalik · oxirgi 12 hafta · USD
Daily · last 30 days|Kunlik · oxirgi 30 kun
Daily · last 30 days · USD|Kunlik · oxirgi 30 kun · USD
This year|Joriy yil
Current period|Joriy davr
Previous year|Oʻtgan yil
Generated 12 min ago|12 daqiqa oldin yaratildi
High confidence · 94%|Yuqori ishonch · 94%
Share TAS|TAS ulushi
Data sources used|Foydalanilgan manbalar
Explore insight|Xulosani oʻrganish
Ask a follow-up|Qoʻshimcha savol
Sales by channel|Kanallar boʻyicha savdo
November 2026 · share of total|Noyabr 2026 · umumiy ulush
Revenue by region|Hududlar boʻyicha daromad
Click a region to drill into branches|Filiallarni koʻrish uchun hududni bosing
Growth|Oʻsish
Revenue|Daromad
Recent business insights|Soʻnggi biznes xulosalari
Generated from certified data · updated 12 min ago|Sertifikatlangan maʼlumotlardan · 12 daqiqa oldin yangilangan
Top-performing products|Eng yaxshi mahsulotlar
By revenue · November 2026 · click a row for details|Daromad boʻyicha · Noyabr 2026 · batafsil uchun qatorni bosing
Export CSV|CSV eksport
Product|Mahsulot
Category|Kategoriya
Units|Dona
MoM|Oyma-oy
Margin|Marja
Stock cover|Zaxira kunlari
Total revenue|Jami daromad
MoM growth|Oyma-oy oʻsish
Retail stores (POS)|Chakana doʻkonlar (POS)
Online store|Onlayn doʻkon
Wholesale (B2B)|Ulgurji savdo (B2B)
Marketplaces|Marketpleyslar
Retail stores|Chakana doʻkonlar
Retail|Chakana
Online|Onlayn
Wholesale|Ulgurji
Market|Marketpleys
Groceries & FMCG|Oziq-ovqat va FMCG
Home Appliances|Maishiy texnika
Electronics|Elektronika
Household|Uy-roʻzgʻor buyumlari
Apparel & Kids|Kiyim va bolalar
Personal Care|Shaxsiy gigiyena
Groceries|Oziq-ovqat
Home|Uy
Apparel|Kiyim
Personal|Shaxsiy
Kids|Bolalar
Platform status|Platforma holati
Ingestion & connectors|Yuklash va konnektorlar
Lakehouse storage|Lakehouse xotirasi
SQL warehouse|SQL ombori
Governance & audit|Boshqaruv va audit
Operational|Ishlamoqda
1 data pipeline needs attention|1 ta pipeline eʼtibor talab qiladi
KPI detail|KPI tafsiloti
November 2026 · certified business metric|Noyabr 2026 · sertifikatlangan biznes koʻrsatkich
November 2026 · platform metric|Noyabr 2026 · platforma koʻrsatkichi
This month|Bu oy
Last month|Oʻtgan oy
Change|Oʻzgarish
12-month trend|12 oylik dinamika
Breakdown|Taqsimot
Definition|Taʼrif
Source dataset|Manba maʼlumotlari
Owner|Egasi
Refresh|Yangilanish
Every 15 minutes · last 3 min ago|Har 15 daqiqada · oxirgisi 3 daqiqa oldin
Certification|Sertifikat
Certified|Sertifikatlangan
Dilnoza Yusupova · Analytics|Dilnoza Yusupova · Tahlil
Open in SQL|SQL’da ochish
Healthy|Sogʻlom
Needs attention|Eʼtibor talab qiladi
Region drill-down|Hudud tafsiloti
Share of total|Umumiy ulush
Avg. gross margin|Oʻrtacha yalpi marja
Revenue by branch|Filiallar boʻyicha daromad
Branch|Filial
Gross margin|Yalpi marja
Open Retail Performance|Chakana savdo samaradorligini ochish
Ask about margins|Marja haqida soʻrash
Revenue (Nov)|Daromad (noyabr)
Units sold|Sotilgan dona
MoM growth %|Oyma-oy oʻsish %
Weekly revenue|Haftalik daromad
Stockout risk:|Tugash xavfi:
Average price|Oʻrtacha narx
Top region|Asosiy hudud
Source|Manba
Ask YADROO about this|Bu haqda YADROO’dan soʻrash
AI insight|AI xulosasi
Revenue increased by 12.4% this month|Bu oy daromad 12.4% ga oshdi
November 2026 vs October 2026 · generated by YADROO Intelligence|Noyabr va oktabr 2026 · YADROO Intelligence tomonidan yaratilgan
Contribution to growth by channel|Kanallarning oʻsishdagi hissasi
Region growth vs share|Hudud oʻsishi va ulushi
Revenue added|Qoʻshilgan daromad
Metric definition|Koʻrsatkich taʼrifi
Revenue = SUM(revenue) for completed orders, net of returns and discounts, USD.|Daromad = yakunlangan buyurtmalar boʻyicha SUM(revenue), qaytarish va chegirmalarsiz, USD.
Query logic|Soʻrov mantigʻi
Confidence|Ishonch darajasi
High · 94% — complete data for all 24 branches|Yuqori · 94% — barcha 24 filial boʻyicha toʻliq maʼlumot
Create alert|Ogohlantirish yaratish
Share|Ulashish
Ask follow-up|Qoʻshimcha savol
Generated by YADROO Intelligence from certified datasets|YADROO Intelligence sertifikatlangan maʼlumotlardan yaratgan
Business impact|Biznesga taʼsiri
Evidence|Dalillar
Evidence:|Dalillar:
Recommended action|Tavsiya etilgan harakat
Recommended:|Tavsiya:
Dismiss|Rad etish
Assign|Biriktirish
Investigate with AI|AI bilan tahlil qilish
Opportunity|Imkoniyat
High|Yuqori
Medium|Oʻrtacha
Low|Past
Critical|Kritik
Revenue anomaly detected — positive|Daromad anomaliyasi aniqlandi — ijobiy
Inventory risk identified|Zaxira xavfi aniqlandi
Customer churn risk|Mijozlarni yoʻqotish xavfi
Marketing efficiency opportunity|Marketing samaradorligi imkoniyati
Branch performance improvement|Filial samaradorligini oshirish
+$214K vs forecast|Prognozga nisbatan +$214K
$312K revenue at risk|$312K daromad xavf ostida
3,240 customers · $186K CLV|3,240 mijoz · $186K CLV
+$41K/month potential|Oyiga +$41K salohiyat
+1.8 pt margin potential|Marja +1.8 pt salohiyat
Tashkent revenue exceeded forecast by 13.2%, driven by the online channel and air fryer demand.|Toshkent daromadi prognozdan 13.2% oshdi — onlayn kanal va air fryer’ga talab hisobiga.
14 SKUs will stock out within 7 days at current sell-through, concentrated in Tashkent and Samarkand.|Joriy sotuv surʼatida 14 ta SKU 7 kun ichida tugaydi, asosan Toshkent va Samarqandda.
Loyalty members in Samarkand and Navoi show a 38% drop in visit frequency over 60 days.|Samarqand va Navoiydagi sodiqlik dasturi aʼzolarining tashrif chastotasi 60 kunda 38% ga tushgan.
YouTube brand campaign returns 1.2× ROAS versus 7.6× on Telegram Ads for similar audiences.|Oʻxshash auditoriya uchun YouTube brend kampaniyasi 1.2× ROAS beradi, Telegram Ads esa 7.6×.
Khiva, Shakhrisabz and Navoi run 6–7 points below average gross margin due to discount depth.|Xiva, Shahrisabz va Navoiy chuqur chegirmalar sababli oʻrtacha yalpi marjadan 6–7 punkt past.
gold.sales_daily: Tashkent $1.83M vs $1.62M forecast|gold.sales_daily: Toshkent $1.83M, prognoz $1.62M
Online orders +21.6% MoM|Onlayn buyurtmalar oyma-oy +21.6%
HA-1187 Air Fryer units +31.8%|HA-1187 Air Fryer sotuvi +31.8%
Air Fryer 5.5L: 4.2 days of cover|Air Fryer 5.5L: 4.2 kunlik zaxira
Kids Winter Jacket: 5.1 days of cover|Kids Winter Jacket: 5.1 kunlik zaxira
WMS sync stale for 3h — risk may be understated|WMS 3 soatdan beri sinxronlanmagan — xavf kam koʻrsatilgan boʻlishi mumkin
churn_score > 0.7 for 3,240 profiles|3,240 ta profilda churn_score > 0.7
Avg days since last visit: 47 (was 21)|Oxirgi tashrifdan beri oʻrtacha kunlar: 47 (avval 21)
Concentrated in Groceries segment|Oziq-ovqat segmentida toʻplangan
YouTube spend $18.9K → $22.7K attributed|YouTube xarajati $18.9K → $22.7K atributlangan
Telegram Ads $9.8K → $74.1K attributed|Telegram Ads $9.8K → $74.1K atributlangan
Audience overlap 64%|Auditoriya kesishuvi 64%
Khiva 21.3% vs 28.4% average|Xiva 21.3%, oʻrtacha 28.4%
Average discount 14% vs 8% network|Oʻrtacha chegirma 14%, tarmoqda 8%
Grocery mix 46% vs 31% network|Oziq-ovqat ulushi 46%, tarmoqda 31%
Increase Air Fryer allocation to Tashkent branches by 25% for December.|Dekabr uchun Toshkent filiallariga Air Fryer ajratmasini 25% ga oshiring.
Approve emergency replenishment of 6 SKUs and fix the WMS connection.|6 ta SKU uchun shoshilinch toʻldirishni tasdiqlang va WMS ulanishini tuzating.
Launch a targeted reactivation offer via SMS for high-CLV segments.|Yuqori CLV segmentlari uchun SMS orqali qaytarish taklifini ishga tushiring.
Shift 40% of YouTube budget to Telegram Ads and Instagram.|YouTube byudjetining 40% ini Telegram Ads va Instagram’ga oʻtkazing.
Cap promotional discounts at 10% and rebalance assortment toward appliances.|Aksiya chegirmalarini 10% bilan cheklang va assortimentni maishiy texnika tomon muvozanatlang.
Connect your business data. YADROO syncs every system into one governed lakehouse.|Biznes maʼlumotlaringizni ulang. YADROO har bir tizimni yagona boshqariladigan lakehouse’ga sinxronlaydi.
Sync all|Hammasini sinxronlash
Connect source|Manba ulash
Connected|Ulangan
Not connected|Ulanmagan
Records under management|Boshqaruvdagi yozuvlar
Search sources…|Manbalarni qidirish…
Search sources|Manbalarni qidirish
All|Hammasi
All categories|Barcha kategoriyalar
Database|Maʼlumotlar bazasi
CRM|CRM
E-commerce|Onlayn savdo
File|Fayl
Warehouse|Ombor
Storage|Xotira
Last sync|Oxirgi sinxronlash
Tables · records|Jadvallar · yozuvlar
Tables|Jadvallar
Sync now|Hozir sinxronlash
Connect|Ulash
Resolve|Tuzatish
More|Yana
Accounting, procurement & stock movements|Buxgalteriya, xaridlar va zaxira harakati
E-commerce orders database (novaretail.uz)|Onlayn buyurtmalar bazasi (novaretail.uz)
POS transactions — 24 branches|POS tranzaksiyalari — 24 filial
Warehouse management system (WMS)|Omborni boshqarish tizimi (WMS)
SAP S/4HANA, ECC via RFC/OData|SAP S/4HANA, ECC (RFC/OData orqali)
Accounts, opportunities, cases|Hisoblar, imkoniyatlar, murojaatlar
Customer CRM & loyalty contacts|Mijozlar CRM va sodiqlik kontaktlari
Online storefront catalog & checkout|Onlayn doʻkon katalogi va toʻlov
Regional sales targets & budgets|Hududiy savdo rejalari va byudjetlar
Supplier price lists (SharePoint)|Yetkazib beruvchilar narxnomalari (SharePoint)
Marketing platforms (Meta, Google, Telegram Ads)|Marketing platformalari (Meta, Google, Telegram Ads)
Courier delivery exports|Kuryer yetkazib berish eksportlari
Cloud data warehouse share|Bulutli maʼlumotlar ombori ulashmasi
GA4 web analytics export|GA4 veb-analitika eksporti
Historical archive 2019–2024 (Parquet)|2019–2024 tarixiy arxiv (Parquet)
Native connector · OData|Mahalliy konnektor · OData
CDC · logical replication|CDC · mantiqiy replikatsiya
CDC · binlog|CDC · binlog
JDBC · incremental|JDBC · inkremental
Native connector|Mahalliy konnektor
REST · Bulk API|REST · Bulk API
REST · OAuth|REST · OAuth
GraphQL · Webhooks|GraphQL · Webhooks
OAuth · scheduled|OAuth · jadval boʻyicha
File sync · daily|Fayl sinxronlash · har kuni
HTTP · paginated|HTTP · sahifalab
Upload · SFTP|Yuklash · SFTP
Secure share|Xavfsiz ulashish
Service account|Xizmat hisobi
IAM role|IAM roli
Service account password expires in 2 days. Last 3 syncs failed authentication.|Xizmat hisobi paroli 2 kundan keyin eskiradi. Oxirgi 3 ta sinxronlash autentifikatsiyadan oʻtmadi.
Schema drift: column "target_q4" renamed to "Q4 target" in 2 sheets.|Sxema oʻzgarishi: 2 ta varaqda "target_q4" ustuni "Q4 target" deb oʻzgartirilgan.
No sources match your filters|Filtrlarga mos manba topilmadi
Try a different search term or status — or connect a new system.|Boshqa qidiruv soʻzi yoki holatni tanlang — yoki yangi tizim ulang.
View ingested tables|Yuklangan jadvallarni koʻrish
Disconnect|Uzish
Configure|Sozlash
Connection name|Ulanish nomi
Sync schedule|Sinxronlash jadvali
Destination|Manzil
Bronze layer|Bronze qatlami
Silver layer|Silver qatlami
Credentials are stored in the workspace vault and are never displayed.|Kirish maʼlumotlari ish maydoni seyfida saqlanadi va hech qachon koʻrsatilmaydi.
Save changes|Oʻzgarishlarni saqlash
Real-time (CDC)|Real vaqtda (CDC)
Every 15 minutes|Har 15 daqiqada
Hourly|Har soatda
Daily at 02:00|Har kuni 02:00 da
Syncing will stop and downstream pipelines that read from this source will be paused. Ingested data in the lakehouse is kept.|Sinxronlash toʻxtaydi va bu manbadan oʻqiydigan pipeline’lar pauzaga qoʻyiladi. Lakehouse’dagi yuklangan maʼlumotlar saqlanib qoladi.
Service account|Xizmat hisobi
New password|Yangi parol
Demo — any value works|Demo — istalgan qiymat ishlaydi
Enter the rotated password (demo).|Yangilangan parolni kiriting (demo).
Tip: enable automatic rotation via your secret manager to avoid expiry.|Maslahat: muddati oʻtmasligi uchun maxfiy kalitlar menejerida avtomatik yangilashni yoqing.
Rotate & test|Yangilash va tekshirish
YADROO detected a renamed column and suggests this mapping:|YADROO nomi oʻzgargan ustunni aniqladi va quyidagi moslikni taklif qiladi:
Apply mapping|Moslikni qoʻllash
Demo mode — no real credentials are requested or stored.|Demo rejim — haqiqiy kirish maʼlumotlari soʻralmaydi va saqlanmaydi.
Choose source|Manba tanlash
Configure|Sozlash
Test connection|Ulanishni tekshirish
Done|Tayyor
Search 15 connectors…|15 ta konnektorni qidirish…
Search connectors|Konnektorlarni qidirish
Select a connector to continue|Davom etish uchun konnektorni tanlang
Selected:|Tanlandi:
Continue|Davom etish
No connector found|Konnektor topilmadi
Use REST API or CSV / JSON for custom systems.|Maxsus tizimlar uchun REST API yoki CSV / JSON’dan foydalaning.
Fill demo values|Demo qiymatlarni toʻldirish
Connection type|Ulanish turi
Direct connection (TLS)|Toʻgʻridan-toʻgʻri ulanish (TLS)
SSH tunnel|SSH tunnel
Private link|Xususiy kanal
OAuth 2.0|OAuth 2.0
API key|API kalit
Scheduled file sync|Jadval boʻyicha fayl sinxronlash
Manual upload|Qoʻlda yuklash
Key pair|Kalitlar juftligi
Host|Xost
Port|Port
Username|Foydalanuvchi nomi
Password|Parol
Demo placeholder|Demo qiymat
Instance / account URL|Instansiya / hisob URL
Base URL|Asosiy URL
Auth header|Avtorizatsiya sarlavhasi
Client ID|Mijoz ID
Client secret|Mijoz maxfiy kaliti
Location|Joylashuv
Format|Format
Header row|Sarlavha qatori
Account|Hisob
Project ID|Loyiha ID
Bucket|Bucket
Prefix|Prefiks
Dataset / warehouse|Maʼlumotlar / ombor
Service account key|Xizmat hisobi kaliti
IAM role ARN|IAM roli ARN
Shared drive / Regional targets|Umumiy disk / Hududiy rejalar
Give this connection a name (min. 3 characters).|Ulanishga nom bering (kamida 3 ta belgi).
Demo environment: values are simulated and discarded. In production, secrets go to the workspace vault (AES-256) and are never displayed again.|Demo muhit: qiymatlar simulyatsiya qilinadi va saqlanmaydi. Haqiqiy tizimda maxfiy kalitlar ish maydoni seyfiga (AES-256) tushadi va qayta koʻrsatilmaydi.
Back|Orqaga
Edit configuration|Sozlamani tahrirlash
Connect & start sync|Ulash va sinxronlashni boshlash
Testing|Tekshirilmoqda
Test passed|Tekshiruvdan oʻtdi
Connection test passed — ready to connect.|Ulanish tekshiruvdan oʻtdi — ulashga tayyor.
Estimated rows|Taxminiy qatorlar
Schedule|Jadval
Pipeline (suggested)|Pipeline (tavsiya)
Build a pipeline|Pipeline qurish
Turn raw data into clean, structured, analytics-ready datasets.|Xom maʼlumotni toza, tuzilgan va tahlilga tayyor maʼlumotlarga aylantiring.
View lakehouse|Lakehouse’ni koʻrish
New pipeline|Yangi pipeline
Runs today|Bugungi ishga tushirishlar
Success rate (7d)|Muvaffaqiyat darajasi (7 kun)
Rows processed today|Bugun qayta ishlangan qatorlar
Avg. duration|Oʻrtacha davomiylik
All pipelines|Barcha pipeline’lar
Click a pipeline to see its latest execution|Oxirgi bajarilishni koʻrish uchun pipeline’ni bosing
Running|Bajarilmoqda
Completed|Yakunlangan
Failed|Xatolik
Scheduled|Rejalashtirilgan
Pipeline|Pipeline
Source → Destination|Manba → Manzil
Last run|Oxirgi ishga tushirish
Status|Holat
Duration|Davomiylik
Records|Yozuvlar
Now|Hozir
streaming|oqimda
Streaming|Oqim
Every 15 min|Har 15 daqiqada
Every 30 min|Har 30 daqiqada
Daily 02:00|Har kuni 02:00
Daily 06:00|Har kuni 06:00
Run|Ishga tushirish
Retry|Qayta urinish
No pipelines in this state|Bu holatda pipeline yoʻq
Retail Sales Ingestion|Chakana savdo maʼlumotlarini yuklash
Customer Data Sync|Mijozlar maʼlumotlarini sinxronlash
Inventory Transformation|Zaxira maʼlumotlarini qayta ishlash
Marketing Attribution|Marketing atributsiyasi
Financial Reporting Pipeline|Moliyaviy hisobot pipeline’i
Financial Reporting|Moliyaviy hisobot
E-commerce Orders Stream|Onlayn buyurtmalar oqimi
Retail Sales → Silver|Chakana savdo → Silver
Untitled pipeline|Nomsiz pipeline
Visual pipeline builder · drag nodes · click an output port then an input port to connect|Vizual pipeline konstruktori · tugunlarni suring · ulash uchun chiqish, soʻng kirish portini bosing
Pipeline name|Pipeline nomi
Add node|Tugun qoʻshish
Remove|Olib tashlash
Save|Saqlash
Run pipeline|Pipeline’ni ishga tushirish
Unsaved changes|Saqlanmagan oʻzgarishlar
Pipeline settings|Pipeline sozlamalari
Select a node to configure it.|Sozlash uchun tugunni tanlang.
Every 15 minutes|Har 15 daqiqada
Daily at 02:00|Har kuni 02:00 da
On new data (event)|Yangi maʼlumot kelganda (hodisa)
Compute|Hisoblash resursi
Serverless · Small|Serverless · Kichik
Serverless · Medium|Serverless · Oʻrta
Dedicated · Large|Ajratilgan · Katta
Retries on failure|Xatolikda qayta urinishlar
Alert owners on failure|Xatolikda egalarini ogohlantirish
Alert on failure|Xatolikda ogohlantirish
Nodes|Tugunlar
Connections|Ulanishlar
Last saved|Oxirgi saqlash
2 days ago|2 kun oldin
just now|hozirgina
Source|Manba
Ingestion|Yuklash
Transformation|Transformatsiya
Join|Birlashtirish
Aggregate|Agregatsiya
Validation|Tekshiruv
Input|Kirish
Output — click, then click another node's input|Chiqish — bosing, soʻng boshqa tugunning kirishini bosing
Name|Nomi
Description|Tavsif
Preview output|Natijani koʻrish
Delete|Oʻchirish
Connection|Ulanish
Mode|Rejim
Batch|Paket
Sql|Sql
Rules|Qoidalar
OnFail|Xatolikda
Table|Jadval
Write|Yozish
Key|Kalit
Type|Turi
GroupBy|Guruhlash
Incremental load|Inkremental yuklash
24 branch databases|24 ta filial bazasi
CDC · watermark updated_at|CDC · updated_at belgisi
Incremental (CDC)|Inkremental (CDC)
50,000 rows|50,000 qator
Clean & standardize|Tozalash va standartlash
Currency, SKU, timezone|Valyuta, SKU, vaqt mintaqasi
Normalize SKU codes, convert UZS → USD at CBU daily rate, deduplicate receipts|SKU kodlarini normallashtirish, UZS → USD (MB kunlik kursi), takroriy cheklarni olib tashlash
Quality gate|Sifat nazorati
6 rules · block on critical|6 qoida · kritikda toʻxtatish
revenue > 0, sku exists, order_date valid|revenue > 0, sku mavjud, order_date toʻgʻri
Quarantine rows|Qatorlarni karantinga olish
Lakehouse · Silver|Lakehouse · Silver
Lakehouse · Gold|Lakehouse · Gold
Merge (upsert)|Birlashtirish (upsert)
Choose a source|Manbani tanlang
Choose a destination|Manzilni tanlang
Click to configure|Sozlash uchun bosing
Batch load|Paketli yuklash
Full refresh nightly|Har tunda toʻliq yangilash
Full refresh|Toʻliq yangilash
Enrich with catalog|Katalog bilan boyitish
Join product attributes|Mahsulot atributlarini qoʻshish
Join customers|Mijozlarni birlashtirish
customer_id → profiles|customer_id → profillar
Left join|Chap birlashtirish
Daily rollup|Kunlik jamlanma
Group by date, branch|Sana va filial boʻyicha guruhlash
Freshness check|Yangilik tekshiruvi
Max lag 60 min|Maks. kechikish 60 daqiqa
Alert only|Faqat ogohlantirish
PostgreSQL · E-commerce|PostgreSQL · Onlayn savdo
Last run succeeded|Oxirgi ishga tushirish muvaffaqiyatli
View processed data|Qayta ishlangan maʼlumotni koʻrish
Start time|Boshlanish vaqti
Rows processed|Qayta ishlangan qatorlar
Rows rejected|Rad etilgan qatorlar
Errors|Xatolar
Authentication failed|Autentifikatsiya muvaffaqiyatsiz
Login failed for user "svc_yadroo_wms" (SQLSTATE 28000). The SQL Server data source needs attention — rotate the service account password, then retry.|"svc_yadroo_wms" foydalanuvchisi kira olmadi (SQLSTATE 28000). SQL Server manbasi eʼtibor talab qiladi — xizmat hisobi parolini yangilang va qayta urinib koʻring.
Execution logs|Bajarilish loglari
Run history · last 14 runs|Ishga tushirishlar tarixi · oxirgi 14 ta
Open in builder|Konstruktorda ochish
Close|Yopish
Run now|Hozir ishga tushirish
Succeeded|Muvaffaqiyatli
Lakehouse|Lakehouse
One open, governed storage layer — raw data in, trusted intelligence out.|Yagona ochiq va boshqariladigan xotira qatlami — xom maʼlumot kiradi, ishonchli intellekt chiqadi.
Optimize tables|Jadvallarni optimallashtirish
Open SQL Workspace|SQL ish maydonini ochish
Data architecture|Maʼlumotlar arxitekturasi
Medallion layers · click a layer to filter datasets|Medalyon qatlamlari · maʼlumotlarni filtrlash uchun qatlamni bosing
Data flowing · last commit 3 min ago|Maʼlumot oqmoqda · oxirgi yozuv 3 daqiqa oldin
ERP, POS, CRM, e-commerce, files and marketing APIs.|ERP, POS, CRM, onlayn savdo, fayllar va marketing API’lari.
systems|tizim
rows/day|qator/kun
datasets|toʻplam
stored|saqlangan
Raw ingested data, stored exactly as received. Full history, replayable.|Xom yuklangan maʼlumot, qanday kelgan boʻlsa, shunday saqlanadi. Toʻliq tarix, qayta ishlatish mumkin.
Cleaned, deduplicated and standardized. Conformed keys, USD, Tashkent time.|Tozalangan, takrorlardan xalos qilingan va standartlashtirilgan. Yagona kalitlar, USD, Toshkent vaqti.
Business-ready datasets and certified metrics for BI and AI.|BI va AI uchun biznesga tayyor maʼlumotlar va sertifikatlangan koʻrsatkichlar.
Analytics / AI|Tahlil / AI
Dashboards, SQL, semantic metrics and YADROO Intelligence.|Dashboard’lar, SQL, semantik koʻrsatkichlar va YADROO Intelligence.
dashboards|dashboard
queries/day|soʻrov/kun
All layers|Barcha qatlamlar
Search datasets…|Maʼlumotlarni qidirish…
Search datasets|Maʼlumotlarni qidirish
10 tables · 700 GB · open Parquet format with ACID transaction log|10 ta jadval · 700 GB · ACID tranzaksiya jurnali bilan ochiq Parquet formati
Certified by data owner|Maʼlumot egasi tomonidan sertifikatlangan
Schema|Sxema
Updated|Yangilangan
No datasets found|Maʼlumotlar topilmadi
Try another layer or search term.|Boshqa qatlam yoki qidiruv soʻzini sinab koʻring.
Raw POS receipts as delivered by branch systems, append-only.|Filial tizimlaridan kelgan xom POS cheklari, faqat qoʻshiladi.
Raw 1C ERP documents (invoices, receipts, transfers).|Xom 1C ERP hujjatlari (hisob-fakturalar, kirimlar, koʻchirishlar).
Raw CRM contact records with unparsed properties.|Xususiyatlari ajratilmagan xom CRM kontaktlari.
Cleaned, deduplicated sales lines across all channels in USD.|Barcha kanallar boʻyicha tozalangan, takrorsiz savdo qatorlari, USD’da.
Unified customer profile — loyalty, online accounts and CRM merged.|Yagona mijoz profili — sodiqlik, onlayn hisoblar va CRM birlashtirilgan.
Master product catalog with categories, prices and landed cost.|Kategoriyalar, narxlar va tannarx bilan asosiy mahsulot katalogi.
Daily revenue, profit, orders and customers by channel and region. Powers executive KPIs.|Kanal va hudud boʻyicha kunlik daromad, foyda, buyurtmalar va mijozlar. Rahbariyat KPI’lari shu asosda.
Daily stock position per branch and SKU with forecast days of cover.|Filial va SKU boʻyicha kunlik zaxira holati va prognoz qilingan zaxira kunlari.
Campaign spend and attributed revenue across paid platforms.|Pullik platformalar boʻyicha kampaniya xarajatlari va atributlangan daromad.
Monthly P&L view per branch — revenue, gross margin, orders and growth.|Har bir filial boʻyicha oylik foyda va zarar — daromad, yalpi marja, buyurtmalar va oʻsish.
Follow|Kuzatish
Following|Kuzatilmoqda
Query in SQL|SQL’da soʻrov
Columns|Ustunlar
Size|Hajmi
Last updated|Oxirgi yangilanish
Sample records|Namuna yozuvlar
Metadata|Metamaʼlumotlar
Data quality|Maʼlumot sifati
Lineage|Kelib chiqish
Permissions|Ruxsatlar
Column|Ustun
Nullable|Boʻsh boʻlishi mumkin
Tags|Teglar
No · key|Yoʻq · kalit
Yes|Ha
PII · masked|PII · maskalangan
Contains PII|PII mavjud
Technical metadata|Texnik metamaʼlumotlar
Full name|Toʻliq nomi
Partitioned by|Boʻlinish ustuni
Clustered by|Klasterlash
Table version|Jadval versiyasi
Created|Yaratilgan
Parquet · ACID transaction log|Parquet · ACID tranzaksiya jurnali
Business context|Biznes konteksti
Domain|Soha
Usage (30d)|Foydalanish (30 kun)
SLA|SLA
Not certified|Sertifikatlanmagan
Quality score|Sifat balli
Validation rules|Tekshiruv qoidalari
Add rule|Qoida qoʻshish
Rule|Qoida
Severity|Muhimlik
Pass rate|Oʻtish darajasi
Failed rows|Xato qatorlar
Inherits 3 platform rules: not-null keys, freshness and row-count anomaly detection. All passing.|3 ta platforma qoidasi meros qilingan: kalitlar boʻsh emas, yangilik va qatorlar soni anomaliyasi. Barchasi oʻtmoqda.
Upstream sources and downstream consumers of this dataset|Ushbu maʼlumotlarning manbalari va isteʼmolchilari
Open full lineage|Toʻliq kelib chiqishni ochish
Access|Kirish huquqi
Effective permissions after policies are applied|Siyosatlar qoʻllangandan keyingi amaldagi ruxsatlar
Request access change|Kirish huquqini oʻzgartirishni soʻrash
Principal|Subyekt
Group|Guruh
Role|Rol
Service|Xizmat
Owner|Egasi
Read|Oʻqish
No access|Kirish yoʻq
All columns|Barcha ustunlar
PII masked|PII maskalangan
PII excluded|PII chiqarilgan
Row filter: region|Qator filtri: hudud
Read (own region)|Oʻqish (oʻz hududi)
Read (certified)|Oʻqish (sertifikatlangan)
Blocked — not certified|Bloklangan — sertifikatlanmagan
Access level|Kirish darajasi
Read + export|Oʻqish + eksport
Justification|Asos
Why do you need this access?|Bu kirish huquqi nima uchun kerak?
Please add a short justification.|Qisqacha asos yozing.
Duration|Muddat
7 days|7 kun
30 days|30 kun
90 days|90 kun
Permanent|Doimiy
Submit request|Soʻrov yuborish
Bronze|Bronze
raw|xom
conformed|moslashtirilgan
business-ready|biznesga tayyor
sales|savdo
finance|moliya
inventory|zaxira
marketing|marketing
customers|mijozlar
pii|pii
Query every layer of the lakehouse with governed, auditable SQL.|Lakehouse’ning har bir qatlamiga boshqariladigan va audit qilinadigan SQL bilan soʻrov yuboring.
Analytics SQL · Medium · running|Analytics SQL · Oʻrta · ishlamoqda
Analytics SQL · Medium|Analytics SQL · Oʻrta
Refresh catalog|Katalogni yangilash
Saved queries|Saqlangan soʻrovlar
Revenue by region|Hududlar boʻyicha daromad
Revenue & orders by channel|Kanallar boʻyicha daromad va buyurtmalar
Lowest-margin branches|Marjasi eng past filiallar
Top products this month|Bu oyning top mahsulotlari
Inventory at risk|Xavf ostidagi zaxira
Monthly revenue trend|Oylik daromad dinamikasi
Explain|Tushuntirish
New query|Yangi soʻrov
Close tab|Yorliqni yopish
Run a query to see results|Natijani koʻrish uchun soʻrovni bajaring
Press Run or ⌘↵. Results are limited to 10,000 rows in the workspace.|Ishga tushirish yoki ⌘↵ ni bosing. Ish maydonida natijalar 10,000 qator bilan cheklangan.
Results|Natijalar
Success|Muvaffaqiyatli
Preview · masked|Koʻrib chiqish · maskalangan
Chart|Grafik
Query information|Soʻrov maʼlumotlari
Warehouse|Ombor
Not run yet|Hali bajarilmagan
Rows|Qatorlar
Scanned|Skanerlangan
Cache|Kesh
Result cache hit|Natija keshdan olindi
Miss|Keshda yoʻq
Policies|Siyosatlar
Row-level security|Qator darajasidagi xavfsizlik
PII masking applied|PII maskalash qoʻllandi
History|Tarix
Queries you run in this session appear here.|Bu sessiyada bajarilgan soʻrovlar shu yerda koʻrinadi.
✕ failed|✕ xatolik
Only read-only SELECT / WITH statements are allowed in the SQL Workspace.|SQL ish maydonida faqat oʻqish uchun SELECT / WITH soʻrovlariga ruxsat beriladi.
Browse the catalog on the left for available tables.|Mavjud jadvallarni chapdagi katalogdan koʻring.
Query is empty.|Soʻrov boʻsh.
Write a SELECT statement or open a saved query.|SELECT soʻrovini yozing yoki saqlangan soʻrovni oching.
Save query|Soʻrovni saqlash
Folder|Jild
My queries|Mening soʻrovlarim
Shared · Analytics|Umumiy · Tahlil
Shared · Finance|Umumiy · Moliya
Name is required.|Nom kiritilishi shart.
Query explanation|Soʻrov tushuntirishi
Optimization tip:|Optimallashtirish boʻyicha maslahat:
Row-level security and PII masking are applied automatically for your role.|Rolingiz uchun qator darajasidagi xavfsizlik va PII maskalash avtomatik qoʻllanadi.
Turn data into decisions — every chart built on certified metrics.|Maʼlumotni qarorga aylantiring — har bir grafik sertifikatlangan koʻrsatkichlar asosida.
New dashboard|Yangi dashboard
Search dashboards…|Dashboard qidirish…
Search dashboards|Dashboard qidirish
Favorites|Sevimlilar
Created by me|Men yaratganlar
Add to favorites|Sevimlilarga qoʻshish
Remove from favorites|Sevimlilardan olib tashlash
No favorite dashboards yet|Hali sevimli dashboard yoʻq
Star a dashboard to pin it here for quick access.|Tez ochish uchun dashboard’ni yulduzcha bilan belgilang.
No dashboards found|Dashboard topilmadi
Try another search, or create a new dashboard.|Boshqa soʻz bilan qidiring yoki yangi dashboard yarating.
Executive Overview|Rahbariyat paneli
Retail Performance|Chakana savdo samaradorligi
Sales Analytics|Savdo tahlili
Inventory Intelligence|Zaxira tahlili
Financial Overview|Moliyaviy koʻrinish
Board-level view of revenue, profit, customers and growth drivers.|Kengash darajasida daromad, foyda, mijozlar va oʻsish omillari.
Branch-level sales, margins and growth across all 24 stores.|Barcha 24 doʻkon boʻyicha filial darajasidagi savdo, marja va oʻsish.
Channel, category and product performance with period comparisons.|Davrlar taqqoslanishi bilan kanal, kategoriya va mahsulot samaradorligi.
Stock cover, stockout risk and overstock exposure by branch.|Filiallar boʻyicha zaxira kunlari, tugash xavfi va ortiqcha zaxira.
Campaign spend, attributed revenue and ROAS across paid channels.|Pullik kanallar boʻyicha kampaniya xarajati, atributlangan daromad va ROAS.
Gross profit, margin and cost structure for the finance team.|Moliya jamoasi uchun yalpi foyda, marja va xarajatlar tuzilmasi.
All dashboards|Barcha dashboard’lar
Dashboard title|Dashboard nomi
Favorite|Sevimli
Add widget|Vidjet qoʻshish
Export|Eksport
Certified metrics|Sertifikatlangan koʻrsatkichlar
Date range|Sana oraligʻi
Filters|Filtrlar
Last 7 days|Oxirgi 7 kun
Last quarter|Oxirgi chorak
Year to date|Yil boshidan
All regions|Barcha hududlar
All channels|Barcha kanallar
Reset|Tiklash
vs prior period|oldingi davrga nisbatan
Widget options|Vidjet sozlamalari
Revenue by category|Kategoriyalar boʻyicha daromad
Category mix|Kategoriyalar ulushi
Revenue by channel|Kanallar boʻyicha daromad
Orders by channel|Kanallar boʻyicha buyurtmalar
Gross profit by category|Kategoriyalar boʻyicha yalpi foyda
Stock value by region|Hududlar boʻyicha zaxira qiymati
Inventory turnover|Zaxira aylanmasi
Stock by category|Kategoriyalar boʻyicha zaxira
ROAS by platform|Platformalar boʻyicha ROAS
Marketing spend|Marketing xarajati
Spend mix|Xarajatlar taqsimoti
Branch performance|Filiallar samaradorligi
Product performance|Mahsulotlar samaradorligi
Campaigns|Kampaniyalar
Filter rows…|Qatorlarni filtrlash…
Filter table|Jadvalni filtrlash
Staff|Xodimlar
Share of region|Hududdagi ulush
Orders|Buyurtmalar
Days of cover|Zaxira kunlari
Campaign|Kampaniya
Platform|Platforma
Spend|Xarajat
Attributed revenue|Atributlangan daromad
Active|Faol
Review|Koʻrib chiqish
Ended|Tugagan
Download data (CSV)|Maʼlumotlarni yuklab olish (CSV)
Save as PDF|PDF sifatida saqlash
Schedule email report|Email hisobotni rejalashtirish
Recipients|Qabul qiluvchilar
Frequency|Davriylik
Daily at 08:00|Har kuni 08:00 da
Weekly on Monday 08:00|Har dushanba 08:00 da
Monthly on the 1st|Har oyning 1-sanasida
PDF attachment|PDF ilova
Inline summary + link|Qisqacha matn + havola
Enter at least one valid email.|Kamida bitta toʻgʻri email kiriting.
Viewers only see data they are permitted to access.|Koʻruvchilar faqat ruxsat berilgan maʼlumotlarni koʻradi.
Add people or groups by name or email|Ism yoki email orqali odam yoki guruh qoʻshing
Enter a name or a valid email.|Ism yoki toʻgʻri email kiriting.
Can view|Koʻra oladi
Can edit|Tahrirlay oladi
Invite|Taklif qilish
Executives|Rahbariyat
Group · 2 members|Guruh · 2 aʼzo
Group · 3 members · row-level security|Guruh · 3 aʼzo · qator darajasidagi xavfsizlik
Link|Havola
Copy|Nusxalash
Anyone in Nova Retail Group with the link|Havolaga ega Nova Retail Group’dagi har kim
Can view · SSO required|Koʻra oladi · SSO talab qilinadi
Organization link access|Tashkilot havolasi orqali kirish
Edit widget|Vidjetni tahrirlash
Duplicate|Nusxa olish
Explain with AI|AI bilan tushuntirish
Widget title|Vidjet nomi
Visualization|Vizualizatsiya
Line|Chiziq
Bar|Ustun
Donut|Halqa
KPI|KPI
Metric|Koʻrsatkich
Group by|Guruhlash
Live preview|Jonli koʻrinish
Save widget|Vidjetni saqlash
Month|Oy
Week|Hafta
Region|Hudud
Channel|Kanal
Total|Jami
Other|Boshqa
Share|Ulush
Revenue|Daromad
Gross profit|Yalpi foyda
Active customers|Faol mijozlar
Avg. order value|Oʻrtacha chek
Stock value|Zaxira qiymati
Revenue at risk|Xavf ostidagi daromad
ROAS|ROAS
Build on certified Gold datasets and semantic metrics.|Sertifikatlangan Gold maʼlumotlari va semantik koʻrsatkichlar asosida quring.
Details & dataset|Tafsilotlar va maʼlumotlar
Add widgets|Vidjet qoʻshish
Review & save|Koʻrib chiqish va saqlash
Dashboard name|Dashboard nomi
Name must be at least 3 characters.|Nom kamida 3 ta belgidan iborat boʻlishi kerak.
What decisions will this dashboard support?|Bu dashboard qaysi qarorlarni qoʻllab-quvvatlaydi?
Select dataset|Maʼlumotlarni tanlang
Choose visualization|Vizualizatsiyani tanlang
Preview ·|Koʻrinish ·
No widgets yet. Configure one and click “Add widget”.|Hali vidjet yoʻq. Sozlang va “Vidjet qoʻshish”ni bosing.
Review|Koʻrib chiqish
Visibility|Koʻrinish huquqi
Private · share after saving|Shaxsiy · saqlangandan keyin ulashing
Save dashboard|Dashboard’ni saqlash
Ask questions. Discover patterns. Make better decisions.|Savol bering. Qonuniyatlarni toping. Yaxshiroq qaror qabul qiling.
Grounded in Nova Retail Group’s certified data — every answer shows its sources, logic and confidence.|Nova Retail Group’ning sertifikatlangan maʼlumotlariga asoslangan — har bir javob manbasi, mantigʻi va ishonch darajasini koʻrsatadi.
Governed by your access policies|Ruxsat siyosatlaringiz asosida
5 certified datasets|5 ta sertifikatlangan toʻplam
Semantic metrics|Semantik koʻrsatkichlar
Fully auditable|Toʻliq audit qilinadi
Suggested questions|Tavsiya etilgan savollar
New conversation|Yangi suhbat
Knowledge scope|Bilim doirasi
6 certified metrics|6 ta sertifikatlangan koʻrsatkich
Answers use certified data only. Your row-level and PII policies apply.|Javoblar faqat sertifikatlangan maʼlumotlardan. Qator va PII siyosatlaringiz qoʻllanadi.
Ask your business anything…|Biznesingiz haqida istalgan savolni bering…
Grounded in Gold layer · certified metrics · Nova Retail Group|Gold qatlamiga asoslangan · sertifikatlangan koʻrsatkichlar · Nova Retail Group
to send ·|— yuborish ·
new line|— yangi qator
Send|Yuborish
Insight feed|Xulosalar lentasi
Detected automatically · last scan 12 min ago|Avtomatik aniqlangan · oxirgi tekshiruv 12 daqiqa oldin
Scan for new insights|Yangi xulosalarni qidirish
Rescan|Qayta tekshirish
Risks|Xavflar
Opportunities|Imkoniyatlar
View details|Batafsil
Ask|Soʻrash
No insights in this view|Bu koʻrinishda xulosa yoʻq
Try another filter.|Boshqa filtrni tanlang.
Chat|Suhbat
Insights|Xulosalar
November performance review|Noyabr natijalari tahlili
Inventory risk — winter season|Zaxira xavfi — qishki mavsum
Marketing budget reallocation|Marketing byudjetini qayta taqsimlash
Branch margin deep-dive|Filiallar marjasi tahlili
Yesterday|Kecha
Certified data|Sertifikatlangan maʼlumot
AI-generated chart|AI yaratgan grafik
Data sources|Maʼlumot manbalari
View generated SQL|Yaratilgan SQL’ni koʻrish
View analysis|Tahlilni koʻrish
Add to dashboard|Dashboard’ga qoʻshish
Request a new metric|Yangi koʻrsatkich soʻrash
Helpful|Foydali
Not helpful|Foydali emas
Copy answer|Javobni nusxalash
Analysis|Tahlil
Methodology|Metodologiya
Generated SQL|Yaratilgan SQL
Share analysis|Tahlilni ulashish
Add chart to dashboard|Grafikni dashboard’ga qoʻshish
Add chart|Grafik qoʻshish
Dashboard|Dashboard
Actual|Haqiqiy
Forecast|Prognoz
80% confidence range|80% ishonch oraligʻi
Range|Oraliq
Today|Bugun
Current|Hozirgi
With 10% cap|10% cheklov bilan
October|Oktabr
November|Noyabr
Network avg.|Tarmoq oʻrtachasi
All 24 branches|Barcha 24 filial
Gross margin|Yalpi marja
Customers at risk|Xavf ostidagi mijozlar
MoM change|Oyma-oy oʻzgarish
Days of cover|Zaxira kunlari
Revenue|Daromad
Days|Kunlar
Discover, understand and trust every dataset and metric in your organization.|Tashkilotingizdagi har bir maʼlumotlar toʻplami va koʻrsatkichni toping, tushuning va ularga ishoning.
Request a dataset|Maʼlumot soʻrash
Business metrics|Biznes koʻrsatkichlari
All domains|Barcha sohalar
Sales|Savdo
Customers|Mijozlar
Inventory|Zaxira
Finance|Moliya
Certified only|Faqat sertifikatlanganlar
Search by name, description, column or owner…|Nom, tavsif, ustun yoki egasi boʻyicha qidirish…
Search catalog|Katalogni qidirish
queries · 30d|soʻrov · 30 kun
quality|sifat
No datasets match|Mos maʼlumotlar topilmadi
Try a broader search, another domain, or request a new dataset.|Kengroq qidiring, boshqa sohani tanlang yoki yangi maʼlumot soʻrang.
Business meaning|Biznes maʼnosi
Table name|Jadval nomi
Related dashboards|Bogʻliq dashboard’lar
Related pipelines|Bogʻliq pipeline’lar
PII columns are masked for all roles except Admin. Readable by Data Platform and Analytics groups.|PII ustunlari Administratordan boshqa barcha rollar uchun maskalangan. Maʼlumot platformasi va Tahlil guruhlari oʻqiy oladi.
Readable by Analytics, Finance, Executives and Regional Managers (own region only).|Tahlil, Moliya, Rahbariyat va Hududiy menejerlar (faqat oʻz hududi) oʻqiy oladi.
Readable by Data Platform and Analytics groups.|Maʼlumot platformasi va Tahlil guruhlari oʻqiy oladi.
Query|Soʻrov
Open in Lakehouse|Lakehouse’da ochish
The Data Platform team triages requests within one business day.|Maʼlumot platformasi jamoasi soʻrovlarni bir ish kuni ichida koʻrib chiqadi.
What data do you need?|Qanday maʼlumot kerak?
e.g. Daily footfall per branch|masalan, filiallar boʻyicha kunlik tashriflar
Describe the data you need.|Kerakli maʼlumotni tasvirlang.
Business purpose|Biznes maqsadi
Which decision will this support?|Bu qaysi qarorni qoʻllab-quvvatlaydi?
Priority|Ustuvorlik
Normal|Oddiy
High — needed this week|Yuqori — shu hafta kerak
Critical — blocking a decision|Kritik — qaror qabul qilishga toʻsqinlik qilmoqda
Semantic layer.|Semantik qatlam.
Certified metrics are defined once and reused everywhere — in dashboards, SQL and YADROO Intelligence — so every team gets the same number.|Sertifikatlangan koʻrsatkichlar bir marta taʼriflanadi va hamma joyda — dashboard’lar, SQL va YADROO Intelligence’da qayta ishlatiladi, shuning uchun har bir jamoa bir xil raqamni koʻradi.
Gross Margin|Yalpi marja
Average Order Value|Oʻrtacha chek qiymati
Customer Lifetime Value|Mijozning umrbod qiymati
Inventory Turnover|Zaxira aylanmasi
Net sales value of completed orders after returns, discounts and VAT, converted to USD at the Central Bank of Uzbekistan daily rate.|Qaytarishlar, chegirmalar va QQS’dan keyingi yakunlangan buyurtmalarning sof savdo qiymati, Oʻzbekiston Markaziy banki kunlik kursi boʻyicha USD’ga oʻtkazilgan.
Share of revenue retained after cost of goods sold. Primary profitability metric for branches and categories.|Tannarxdan keyin qoladigan daromad ulushi. Filiallar va kategoriyalar uchun asosiy rentabellik koʻrsatkichi.
Average revenue per completed order across all channels.|Barcha kanallar boʻyicha bitta yakunlangan buyurtmaga toʻgʻri keladigan oʻrtacha daromad.
Expected gross profit from a customer over 36 months, based on purchase frequency and retention.|Xarid chastotasi va saqlanib qolishga asoslangan, mijozdan 36 oyda kutiladigan yalpi foyda.
How many times average inventory is sold and replaced over 12 months.|Oʻrtacha zaxira 12 oyda necha marta sotilib, yangilanishi.
Attributed revenue returned per dollar of paid marketing spend (data-driven attribution, 7-day click).|Pullik marketingga sarflangan har bir dollarga toʻgʻri keladigan atributlangan daromad (maʼlumotga asoslangan atributsiya, 7 kunlik bosish).
Dataset|Maʼlumotlar
Ask about it|Bu haqda soʻrash
Continuous validation so every number in YADROO can be trusted.|Uzluksiz tekshiruv — YADROO’dagi har bir raqamga ishonish mumkin.
Run validation|Tekshiruvni ishga tushirish
Overall quality score|Umumiy sifat balli
Valid records|Toʻgʻri yozuvlar
Duplicate records|Takroriy yozuvlar
Missing values|Yetishmayotgan qiymatlar
Failed validations|Muvaffaqiyatsiz tekshiruvlar
0.02% of cells|kataklarning 0.02%
−32% vs last week|oʻtgan haftaga nisbatan −32%
Quality trend|Sifat dinamikasi
Weighted pass rate across certified datasets · last 30 days|Sertifikatlangan maʼlumotlar boʻyicha vaznli oʻtish darajasi · oxirgi 30 kun
Target (96%)|Maqsad (96%)
Dataset quality ranking|Maʼlumotlar sifati reytingi
Lowest scores need attention first|Eng past ballar birinchi navbatda eʼtibor talab qiladi
Rule builder|Qoida konstruktori
Define a check on any column — it runs on every pipeline execution|Istalgan ustun uchun tekshiruv belgilang — u har bir pipeline bajarilishida ishlaydi
Condition|Shart
Save rule|Qoidani saqlash
Recent incidents|Soʻnggi hodisalar
Opened automatically when a rule fails or data is late|Qoida buzilganda yoki maʼlumot kechikkanda avtomatik ochiladi
Not run|Bajarilmagan
Active|Faol
Run rule|Qoidani bajarish
Run this rule|Bu qoidani bajarish
Toggle rule|Qoidani yoqish/oʻchirish
Never|Hech qachon
Acknowledge|Qabul qilish
Open|Ochiq
Investigating|Oʻrganilmoqda
Resolved|Hal qilingan
is not null|boʻsh emas
is unique|noyob
is valid date ≤ today|toʻgʻri sana ≤ bugun
matches regex|regex’ga mos
freshness < 60 min|yangilik < 60 daqiqa
exists in silver.product_catalog.sku|silver.product_catalog.sku’da mavjud
Customer ID must not be empty|Mijoz ID boʻsh boʻlmasligi kerak
Revenue must be greater than zero|Daromad noldan katta boʻlishi kerak
Order date must be valid|Buyurtma sanasi toʻgʻri boʻlishi kerak
SKU must exist in product catalog|SKU mahsulot katalogida boʻlishi kerak
Phone matches +998 format|Telefon +998 formatiga mos
Customer ID is unique|Mijoz ID noyob
Stock on hand not negative|Ombordagi zaxira manfiy emas
Snapshot freshness < 60 min|Snapshot yangiligi < 60 daqiqa
List price within ±50% of cost|Narx tannarxning ±50% oraligʻida
ROAS not null for active campaigns|Faol kampaniyalarda ROAS boʻsh emas
Inventory snapshot is stale|Zaxira snapshot’i eskirgan
Schema drift in regional targets|Hududiy rejalarda sxema oʻzgarishi
Spike in invalid phone numbers|Notoʻgʻri telefon raqamlari keskin oshdi
Duplicate receipts from Kokand POS|Qoʻqon POS’dan takroriy cheklar
Late-arriving courier export|Kechikib kelgan kuryer eksporti
Upstream pipeline "Inventory Transformation" failed — WMS authentication error.|"Zaxira maʼlumotlarini qayta ishlash" pipeline’i xato berdi — WMS autentifikatsiya xatosi.
Column renamed in 2 of 9 sheets. Mapping suggested automatically.|9 ta varaqdan 2 tasida ustun nomi oʻzgargan. Moslik avtomatik taklif qilindi.
+2,140 records from Samarkand loyalty sign-ups missing country code.|Samarqanddagi sodiqlik roʻyxatidan oʻtishlarda +2,140 ta yozuvda mamlakat kodi yoʻq.
318 duplicates removed by dedup rule; root cause: POS retry after power outage.|318 ta takror qoida bilan olib tashlandi; sababi: elektr uzilishidan keyin POS qayta yuborgan.
File arrived 3h late; downstream refreshed automatically.|Fayl 3 soat kechikib keldi; keyingi bosqichlar avtomatik yangilandi.
Freshness check failed|Yangilik tekshiruvi muvaffaqiyatsiz
Snapshot is older than 60 minutes.|Snapshot 60 daqiqadan eski.
Regex, e.g. ^\+998\d{9}$|Regex, masalan ^\+998\d{9}$
Trusted, traceable and governed data — who can see what, and where every number comes from.|Ishonchli, kuzatiladigan va boshqariladigan maʼlumotlar — kim nimani koʻra oladi va har bir raqam qayerdan keladi.
Audit log|Audit jurnali
Add user|Foydalanuvchi qoʻshish
Users|Foydalanuvchilar
Roles|Rollar
Active policies|Faol siyosatlar
Audit events (24h)|Audit hodisalari (24 soat)
Least-privilege by default|Standart boʻyicha minimal huquqlar
2 denied · 1 failed sign-in|2 ta rad etilgan · 1 ta muvaffaqiyatsiz kirish
Roles & permissions|Rollar va ruxsatlar
Groups & ownership|Guruhlar va egalik
Access policies|Ruxsat siyosatlari
Data lineage|Maʼlumotlar kelib chiqishi
Change a role inline — every change is written to the audit log|Rolni shu yerda oʻzgartiring — har bir oʻzgarish audit jurnaliga yoziladi
Search users…|Foydalanuvchilarni qidirish…
Search users|Foydalanuvchilarni qidirish
User|Foydalanuvchi
Title|Lavozim
Last active|Oxirgi faollik
MFA|MFA
On|Yoqilgan
Off|Oʻchiq
Invited|Taklif qilingan
Suspended|Toʻxtatilgan
Pending invite|Taklif kutilmoqda
User actions|Foydalanuvchi amallari
Resend invitation|Taklifni qayta yuborish
Require MFA reset|MFA’ni qayta sozlashni talab qilish
View activity|Faollikni koʻrish
Suspend user|Foydalanuvchini toʻxtatish
Restore access|Kirishni tiklash
Admin|Administrator
Data Engineer|Maʼlumot muhandisi
Data Analyst|Maʼlumot tahlilchisi
Business User|Biznes foydalanuvchi
Executive|Rahbar
Data Platform|Maʼlumot platformasi
Finance Team|Moliya jamoasi
Regional Managers|Hududiy menejerlar
Supply Chain|Taʼminot zanjiri
Senior Data Engineer|Katta maʼlumot muhandisi
Lead Analyst|Yetakchi tahlilchi
Marketing Analyst|Marketing tahlilchisi
Financial Analyst|Moliyaviy tahlilchi
Chief Executive Officer|Bosh ijrochi direktor
Chief Financial Officer|Moliya direktori
Marketing Manager|Marketing menejeri
Supply Chain Manager|Taʼminot zanjiri menejeri
Invite a teammate to YADROO Demo Enterprise. They sign in with company SSO.|Hamkasbingizni YADROO Demo Enterprise’ga taklif qiling. U kompaniya SSO orqali kiradi.
Enter the person’s full name.|Toʻliq ism-familiyani kiriting.
Work email|Ish emaili
Use a valid @novaretail.uz email address.|Toʻgʻri @novaretail.uz email manzilidan foydalaning.
Job title|Lavozim
Role grants capabilities; group grants data access. Regional Managers only see rows for their own region.|Rol imkoniyat beradi; guruh maʼlumotlarga kirish beradi. Hududiy menejerlar faqat oʻz hududi qatorlarini koʻradi.
Send invitation email|Taklif emailini yuborish
A user with this email already exists.|Bu email bilan foydalanuvchi allaqachon mavjud.
Permission matrix|Ruxsatlar matritsasi
Click a cell to grant or revoke. Admin permissions are locked.|Ruxsat berish yoki olib qoʻyish uchun katakni bosing. Administrator ruxsatlari qulflangan.
All changes saved|Barcha oʻzgarishlar saqlandi
Discard|Bekor qilish
Capability|Imkoniyat
Admin permissions are locked|Administrator ruxsatlari qulflangan
View dashboards|Dashboard’larni koʻrish
Create & edit dashboards|Dashboard yaratish va tahrirlash
Query data in SQL Workspace|SQL ish maydonida soʻrov yuborish
Use YADROO Intelligence|YADROO Intelligence’dan foydalanish
Access unmasked PII|Maskasiz PII’ga kirish
Export data|Maʼlumotlarni eksport qilish
Manage pipelines|Pipeline’larni boshqarish
Manage data sources|Maʼlumot manbalarini boshqarish
Certify datasets & metrics|Maʼlumotlar va koʻrsatkichlarni sertifikatlash
Manage users & roles|Foydalanuvchilar va rollarni boshqarish
View audit logs|Audit jurnallarini koʻrish
Builds and runs pipelines, manages sources and certifies datasets.|Pipeline’larni quradi va ishga tushiradi, manbalarni boshqaradi va maʼlumotlarni sertifikatlaydi.
Queries data, builds dashboards and owns semantic metrics.|Maʼlumotlarga soʻrov yuboradi, dashboard quradi va semantik koʻrsatkichlarga egalik qiladi.
Views dashboards and asks YADROO Intelligence within their data scope.|Dashboard’larni koʻradi va oʻz maʼlumot doirasida YADROO Intelligence’ga savol beradi.
Owns ingestion, pipelines and the lakehouse.|Yuklash, pipeline’lar va lakehouse uchun masʼul.
Central analytics and certified metric owners.|Markaziy tahlil va sertifikatlangan koʻrsatkichlar egalari.
P&L, margin and branch financial reporting.|Foyda va zarar, marja hamda filiallar moliyaviy hisoboti.
Campaign performance and customer segments.|Kampaniyalar samaradorligi va mijoz segmentlari.
Row-level access to their own region only.|Faqat oʻz hududi qatorlariga kirish.
Executive dashboards and AI briefings.|Rahbariyat dashboard’lari va AI brifinglari.
All layers · write|Barcha qatlamlar · yozish
Silver, Gold · read|Silver, Gold · oʻqish
Gold finance · read|Gold moliya · oʻqish
Gold marketing · read|Gold marketing · oʻqish
Gold · own region|Gold · oʻz hududi
Dashboards · AI|Dashboard’lar · AI
Data ownership|Maʼlumotlarga egalik
Every domain has an accountable owner and a steward|Har bir soha masʼul egasi va kuratoriga ega
Steward|Kurator
PII · restricted|PII · cheklangan
Policies are enforced in SQL, dashboards, exports and AI answers alike.|Siyosatlar SQL, dashboard’lar, eksport va AI javoblarida bir xil qoʻllanadi.
New policy|Yangi siyosat
Mask customer phone numbers|Mijoz telefon raqamlarini maskalash
Regional row-level security|Hududiy qator darajasidagi xavfsizlik
Block PII export|PII eksportini bloklash
Time-bound contractor access|Pudratchilar uchun muddatli kirish
AI answers from certified data only|AI javoblari faqat sertifikatlangan maʼlumotdan
Require MFA for SQL Workspace|SQL ish maydoni uchun MFA talab qilish
Column masking|Ustunni maskalash
Row filter|Qator filtri
Export control|Eksport nazorati
Access expiry|Kirish muddati
AI guardrail|AI cheklovi
Authentication|Autentifikatsiya
All roles except Admin|Administratordan boshqa barcha rollar
All roles|Barcha rollar
All users|Barcha foydalanuvchilar
Auto-revoke after 30 days|30 kundan keyin avtomatik bekor qilinadi
Data Engineer, Data Analyst|Maʼlumot muhandisi, Maʼlumot tahlilchisi
Enforced|Qoʻllanmoqda
Disabled|Oʻchirilgan
New access policy|Yangi ruxsat siyosati
Policy name|Siyosat nomi
Applies to|Kimga taalluqli
Scope|Qamrov
Specify a table, column or feature.|Jadval, ustun yoki funksiyani koʻrsating.
Create policy|Siyosat yaratish
Immutable record of access, data and administrative events · retained 400 days|Kirish, maʼlumot va maʼmuriy hodisalarning oʻzgarmas qaydi · 400 kun saqlanadi
All events|Barcha hodisalar
Access & sign-in|Kirish va avtorizatsiya
Data & queries|Maʼlumotlar va soʻrovlar
Administration|Maʼmuriyat
Event type|Hodisa turi
Search…|Qidirish…
Search audit log|Audit jurnalini qidirish
Time|Vaqt
Actor|Bajaruvchi
Action|Harakat
Resource|Resurs
IP address|IP manzil
Result|Natija
Denied|Rad etildi
No events match|Mos hodisa yoʻq
Policy updated|Siyosat yangilandi
Pipeline run|Pipeline ishga tushirildi
Query executed|Soʻrov bajarildi
Export requested|Eksport soʻraldi
Dashboard viewed|Dashboard koʻrildi
AI answer generated|AI javobi yaratildi
Schema changed|Sxema oʻzgartirildi
Dashboard edited|Dashboard tahrirlandi
Connection failed|Ulanish muvaffaqiyatsiz
Dashboard shared|Dashboard ulashildi
Role assigned|Rol biriktirildi
Sign-in|Tizimga kirish
Dataset certified|Maʼlumotlar sertifikatlandi
User invited|Foydalanuvchi taklif qilindi
Permissions changed|Ruxsatlar oʻzgartirildi
Source synced|Manba sinxronlandi
Data source connected|Maʼlumot manbasi ulandi
Pipeline saved|Pipeline saqlandi
Tables optimized|Jadvallar optimallashtirildi
Quality rule created|Sifat qoidasi yaratildi
Validation run|Tekshiruv bajarildi
Dashboard created|Dashboard yaratildi
Dashboard exported|Dashboard eksport qilindi
Settings updated|Sozlamalar yangilandi
API key created|API kalit yaratildi
API key revoked|API kalit bekor qilindi
Access requested|Kirish soʻraldi
Source credentials rotated|Manba paroli yangilandi
Source configured|Manba sozlandi
Source disconnected|Manba uzildi
Policy created|Siyosat yaratildi
User suspended|Foydalanuvchi toʻxtatildi
User restored|Foydalanuvchi tiklandi
MFA reset|MFA qayta sozlandi
Web · Tashkent|Veb · Toshkent
Web · Samarkand|Veb · Samarqand
Unmatched question|Mos kelmagan savol
Revenue by region|Hududlar boʻyicha daromad
Permission matrix|Ruxsatlar matritsasi
Lakehouse · 10 tables|Lakehouse · 10 ta jadval
Audit log|Audit jurnali
Scheduler|Rejalashtiruvchi
End-to-end lineage|Toʻliq kelib chiqish zanjiri
Source → Pipeline → Dataset → Dashboard → AI Assistant · click any node to trace it|Manba → Pipeline → Maʼlumotlar → Dashboard → AI yordamchi · kuzatish uchun istalgan tugunni bosing
Show impact of WMS failure|WMS nosozligi taʼsirini koʻrsatish
Sources|Manbalar
AI|AI
Select a node to see everything upstream and downstream of it. YADROO traces lineage automatically from pipeline SQL — no manual documentation.|Tugunni tanlang — undan oldingi va keyingi barcha bosqichlar koʻrinadi. YADROO kelib chiqishni pipeline SQL’idan avtomatik kuzatadi — qoʻlda hujjatlashtirish shart emas.
ERP · OData|ERP · OData
24 branches · CDC|24 filial · CDC
Meta · Google · Telegram|Meta · Google · Telegram
Marketing APIs|Marketing API’lari
SQL Server · WMS|SQL Server · WMS
HubSpot CRM|HubSpot CRM
Failed 22 min ago|22 daqiqa oldin xatolik
Silver · 182.9M rows|Silver · 182.9M qator
Silver · PII masked|Silver · PII maskalangan
Gold · certified|Gold · sertifikatlangan
Gold · stale|Gold · eskirgan
Certified data only|Faqat sertifikatlangan maʼlumot
Origin node|Boshlangʻich tugun
End consumer|Yakuniy isteʼmolchi
Last run failed — downstream data is stale.|Oxirgi ishga tushirish xato bilan tugadi — keyingi maʼlumotlar eskirgan.
Health issue detected upstream of consumers.|Isteʼmolchilardan oldingi bosqichda muammo aniqlandi.
Impact analysis|Taʼsir tahlili
WMS failure affects 1 pipeline, 1 dataset, 1 dashboard and AI answers|WMS nosozligi 1 ta pipeline, 1 ta maʼlumotlar toʻplami, 1 ta dashboard va AI javoblariga taʼsir qiladi
Configure YADROO Demo Enterprise for Nova Retail Group.|Nova Retail Group uchun YADROO Demo Enterprise’ni sozlang.
Organization profile|Tashkilot profili
Users & teams|Foydalanuvchilar va jamoalar
API keys|API kalitlar
Integrations|Integratsiyalar
Billing & usage|Toʻlov va foydalanish
Appearance|Koʻrinish
Shown in navigation and shared links.|Navigatsiya va ulashilgan havolalarda koʻrinadi.
Workspace URL|Ish maydoni URL
Members sign in at this address.|Aʼzolar shu manzil orqali kiradi.
Data residency|Maʼlumotlar joylashuvi
Where data and compute are hosted.|Maʼlumotlar va hisoblash resurslari qayerda joylashgan.
Central Asia — Tashkent (uz-tas-1)|Markaziy Osiyo — Toshkent (uz-tas-1)
Europe — Frankfurt (eu-central-1)|Yevropa — Frankfurt (eu-central-1)
Locale|Mintaqaviy sozlamalar
Defaults for dates, numbers and currency.|Sana, raqam va valyuta uchun standart sozlamalar.
Time zone|Vaqt mintaqasi
Asia/Tashkent (UTC+5)|Osiyo/Toshkent (UTC+5)
Reporting currency|Hisobot valyutasi
USD — US Dollar|USD — AQSh dollari
UZS — Uzbekistani Som|UZS — Oʻzbek soʻmi
Fiscal year starts|Moliyaviy yil boshlanishi
January|Yanvar
April|Aprel
July|Iyul
FX source|Valyuta kursi manbasi
Central Bank of Uzbekistan (daily)|Oʻzbekiston Markaziy banki (har kuni)
Manual rate table|Qoʻlda kiritilgan kurslar jadvali
Changes are logged in the audit trail.|Oʻzgarishlar audit jurnaliga yoziladi.
Company|Kompaniya
Legal and display details for Nova Retail Group.|Nova Retail Group’ning yuridik va koʻrinish maʼlumotlari.
Company name|Kompaniya nomi
Industry|Soha
Retail & Distribution|Chakana savdo va distributsiya
Manufacturing|Ishlab chiqarish
Financial Services|Moliyaviy xizmatlar
Country|Mamlakat
Headquarters|Bosh ofis
Branches|Filiallar
Employees|Xodimlar
Logo|Logotip
Used on exports, shared dashboards and email reports.|Eksport, ulashilgan dashboard’lar va email hisobotlarda ishlatiladi.
Upload image|Rasm yuklash
PNG or SVG, at least 256 px|PNG yoki SVG, kamida 256 px
Your profile|Profilingiz
How you appear to teammates.|Hamkasblaringizga qanday koʻrinasiz.
Email|Email
Managed by Microsoft Entra ID|Microsoft Entra ID orqali boshqariladi
Seats|Oʻrinlar
Enterprise plan · billed annually.|Enterprise tarif · yillik toʻlov.
Manage users|Foydalanuvchilarni boshqarish
Teams|Jamoalar
Groups synced from your identity provider.|Identifikatsiya provayderingizdan sinxronlangan guruhlar.
Single sign-on|Yagona kirish (SSO)
Users authenticate with company credentials.|Foydalanuvchilar kompaniya hisob maʼlumotlari bilan kiradi.
Microsoft Entra ID · SAML 2.0|Microsoft Entra ID · SAML 2.0
Automatic provisioning (SCIM)|Avtomatik taʼminlash (SCIM)
Enforce MFA for all users|Barcha foydalanuvchilar uchun MFA majburiy
SCIM|SCIM
Enforce MFA|MFA majburiy
Programmatic access to YADROO. Keys inherit the scope you choose.|YADROO’ga dasturiy kirish. Kalitlar siz tanlagan qamrovni oladi.
Create key|Kalit yaratish
Revoke|Bekor qilish
Keys are shown only once at creation. Rotate keys every 90 days; YADROO alerts owners 14 days before expiry.|Kalitlar faqat yaratilganda bir marta koʻrsatiladi. Kalitlarni har 90 kunda yangilang; YADROO muddat tugashidan 14 kun oldin egalarini ogohlantiradi.
No API keys|API kalitlar yoʻq
Create a key to connect BI tools, scripts or bots.|BI vositalari, skriptlar yoki botlarni ulash uchun kalit yarating.
Read · Gold|Oʻqish · Gold
Read · All layers|Oʻqish · Barcha qatlamlar
Write · Bronze|Yozish · Bronze
Today|Bugun
Create API key|API kalit yaratish
Key name|Kalit nomi
e.g. Tableau connector|masalan, Tableau konnektori
Expires|Amal qilish muddati
1 year|1 yil
Key created|Kalit yaratildi
Copy it now — you won’t be able to see it again.|Hozir nusxalang — keyin uni qayta koʻra olmaysiz.
Demo key — it does not grant access to any real system.|Demo kalit — hech qanday haqiqiy tizimga kirish bermaydi.
Revoke key|Kalitni bekor qilish
Applications using this key will immediately lose access. This cannot be undone.|Bu kalitdan foydalanayotgan ilovalar darhol kirish huquqini yoʻqotadi. Buni qaytarib boʻlmaydi.
Alerts to #data-alerts and dashboard shares|#data-alerts kanaliga ogohlantirishlar va dashboard ulashishlar
YADROO alerts bot for executives|Rahbarlar uchun YADROO ogohlantirish boti
Post insights and alerts to channels|Kanallarga xulosa va ogohlantirishlar yuborish
Single sign-on and SCIM user provisioning|Yagona kirish va SCIM orqali foydalanuvchilarni taʼminlash
Scheduled reports from reports@novaretail.uz|reports@novaretail.uz manzilidan rejali hisobotlar
Send events to any HTTPS endpoint|Hodisalarni istalgan HTTPS manzilga yuborish
Email (SMTP)|Email (SMTP)
Enterprise plan · Annual|Enterprise tarif · Yillik
Renews January 15, 2027 · invoiced in USD|2027-yil 15-yanvarda yangilanadi · USD’da hisoblanadi
Compute units|Hisoblash birliklari
AI queries|AI soʻrovlari
6,820 of 10,000 CU|10,000 CU dan 6,820
700 GB of 2 TB|2 TB dan 700 GB
18,420 of 50,000|50,000 dan 18,420
Daily compute usage|Kunlik hisoblash sarfi
Compute units · last 30 days|Hisoblash birliklari · oxirgi 30 kun
Invoices|Hisob-fakturalar
Invoice|Hisob-faktura
Date|Sana
Amount|Summa
Paid|Toʻlangan
Download|Yuklab olish
Enterprise · monthly usage|Enterprise · oylik foydalanish
Enterprise · annual platform fee|Enterprise · yillik platforma toʻlovi
Events|Hodisalar
Choose what YADROO notifies you about.|YADROO sizni nimalar haqida xabardor qilishini tanlang.
Pipeline failures|Pipeline xatolari
When a pipeline fails or exceeds its SLA|Pipeline xato bersa yoki SLA’dan oshsa
Data quality incidents|Maʼlumot sifati hodisalari
Critical and high-severity rule failures|Kritik va yuqori muhim qoidalar buzilishi
AI insights digest|AI xulosalari dayjesti
Daily summary of new insights at 08:30|Har kuni 08:30 da yangi xulosalar xulosasi
Dashboard shares & comments|Dashboard ulashish va izohlar
When someone shares or mentions you|Kimdir siz bilan ulashsa yoki sizni eslatsa
Weekly executive summary|Haftalik rahbariyat hisoboti
Monday 08:00 · KPIs and top changes|Dushanba 08:00 · KPI va asosiy oʻzgarishlar
Usage & billing alerts|Foydalanish va toʻlov ogohlantirishlari
At 80% and 100% of plan limits|Tarif limitining 80% va 100% ida
Channels|Kanallar
Where notifications are delivered.|Bildirishnomalar qayerga yuboriladi.
In-app|Ilova ichida
Slack · #data-alerts|Slack · #data-alerts
Telegram · YADROO alerts bot|Telegram · YADROO ogohlantirish boti
Quiet hours|Tinch soatlar
Pause non-critical alerts.|Kritik boʻlmagan ogohlantirishlarni toʻxtatib turish.
to|dan
Asia/Tashkent|Osiyo/Toshkent
Theme|Mavzu
Choose how YADROO looks for you.|YADROO siz uchun qanday koʻrinishini tanlang.
Light|Yorugʻ
Dark|Qorongʻi
System|Tizim
Dark mode|Qorongʻi rejim
Quick toggle · also available with ⇧D|Tez almashtirish · ⇧D orqali ham
Density|Zichlik
Spacing of tables and lists.|Jadval va roʻyxatlardagi oraliqlar.
Comfortable|Qulay
Compact|Ixcham
Layout|Joylashuv
Navigation preferences.|Navigatsiya sozlamalari.
Collapse sidebar|Yon panelni yigʻish
Icon-only navigation for more space|Koʻproq joy uchun faqat belgili navigatsiya
Reduce motion|Animatsiyani kamaytirish
Minimize animations and transitions|Animatsiya va oʻtishlarni kamaytirish
Language & format|Til va format
Interface language and number formatting.|Interfeys tili va raqamlar formati.
Interface language|Interfeys tili
Number format|Raqam formati
Guided demo|Yoʻriqnomali demo
Autoplay|Avtomatik
End demo|Demoni tugatish
Next|Keyingi
Finish|Yakunlash
Introduce|Tanishtiruv
Transform|Qayta ishlash
Store|Saqlash
Analyze|Tahlil
Ask AI|AI’dan soʻrash
Welcome to YADROO Data|YADROO Data’ga xush kelibsiz
YADROO is the intelligent core of enterprise data. In this demo, Nova Retail Group — 24 branches across Uzbekistan — goes from raw systems to AI-powered decisions.|YADROO — korxona maʼlumotlarining intellektual yadrosi. Bu demoda Oʻzbekiston boʻylab 24 filialga ega Nova Retail Group xom tizimlardan AI asosidagi qarorlargacha boradi.
One view of the business|Biznesning yagona koʻrinishi
Six certified KPIs — revenue, profit, orders, customers, sources and data quality. Click any card to switch the trend chart below.|Oltita sertifikatlangan KPI — daromad, foyda, buyurtmalar, mijozlar, manbalar va maʼlumot sifati. Quyidagi grafikni almashtirish uchun istalgan kartani bosing.
12 systems, connected|12 ta tizim ulangan
1C ERP, POS, CRM, e-commerce, spreadsheets, marketing and the warehouse system all feed YADROO. Two need attention — the platform surfaces it automatically.|1C ERP, POS, CRM, onlayn savdo, jadvallar, marketing va ombor tizimi — barchasi YADROO’ga maʼlumot beradi. Ikkitasi eʼtibor talab qiladi — platforma buni avtomatik koʻrsatadi.
Every connector shows its status, freshness and volume. Filter by health, search, or sync on demand.|Har bir konnektor holati, yangiligi va hajmini koʻrsatadi. Holat boʻyicha filtrlang, qidiring yoki talab boʻyicha sinxronlang.
Connect a new source|Yangi manba ulash
Let’s connect SAP. The wizard asks for configuration only — in this demo nothing real is requested or stored.|Keling, SAP’ni ulaymiz. Ustoz faqat sozlamalarni soʻraydi — bu demoda hech qanday haqiqiy maʼlumot soʻralmaydi va saqlanmaydi.
Test and connect|Tekshirish va ulash
YADROO checks network, TLS, credentials, schemas and read-only permissions before the first sync — then lands the data in the Bronze layer.|YADROO birinchi sinxronlashdan oldin tarmoq, TLS, kirish maʼlumotlari, sxemalar va faqat oʻqish ruxsatlarini tekshiradi — keyin maʼlumotni Bronze qatlamiga joylaydi.
Raw data becomes clean and analytics-ready through visual pipelines: source → ingestion → transformation → validation → destination. Drag nodes, add steps, connect ports.|Xom maʼlumot vizual pipeline’lar orqali toza va tahlilga tayyor holga keladi: manba → yuklash → transformatsiya → tekshiruv → manzil. Tugunlarni suring, bosqich qoʻshing, portlarni ulang.
Run the pipeline|Pipeline’ni ishga tushiring
Each node executes in order. Logs stream live, and the quality gate quarantines 312 bad rows instead of letting them reach reports.|Har bir tugun navbat bilan bajariladi. Loglar jonli oqadi, sifat nazorati esa 312 ta yomon qatorni hisobotlarga oʻtkazmasdan karantinga oladi.
Processed data|Qayta ishlangan maʼlumot
Start time, duration, rows processed and rejected, errors — every run is measurable and auditable.|Boshlanish vaqti, davomiylik, qayta ishlangan va rad etilgan qatorlar, xatolar — har bir ishga tushirish oʻlchanadi va audit qilinadi.
The Lakehouse|Lakehouse
One governed storage layer. Bronze keeps raw data, Silver cleans and standardizes it, Gold holds business-ready datasets for BI and AI.|Yagona boshqariladigan xotira qatlami. Bronze xom maʼlumotni saqlaydi, Silver uni tozalaydi va standartlaydi, Gold esa BI va AI uchun biznesga tayyor maʼlumotlarni saqlaydi.
A Gold dataset|Gold maʼlumotlar toʻplami
gold.branch_performance: schema, sample records, metadata, quality, lineage and permissions — all in one place. Note the certified badge.|gold.branch_performance: sxema, namuna yozuvlar, metamaʼlumotlar, sifat, kelib chiqish va ruxsatlar — barchasi bir joyda. Sertifikat belgisiga eʼtibor bering.
Every dashboard is built on certified metrics, so finance, operations and executives see the same numbers.|Har bir dashboard sertifikatlangan koʻrsatkichlarga asoslangan, shuning uchun moliya, operatsiyalar va rahbariyat bir xil raqamlarni koʻradi.
Filter by date, region and channel — every KPI, chart and table updates together. Titles and widgets are editable; export or share in one click.|Sana, hudud va kanal boʻyicha filtrlang — har bir KPI, grafik va jadval birga yangilanadi. Sarlavha va vidjetlarni tahrirlash mumkin; bir bosishda eksport yoki ulashing.
YADROO Intelligence|YADROO Intelligence
Not a generic chatbot: an assistant grounded in governed company data, with access policies applied to every answer.|Oddiy chatbot emas: kompaniyaning boshqariladigan maʼlumotlariga asoslangan yordamchi, har bir javobga ruxsat siyosatlari qoʻllanadi.
Ask a business question|Biznes savol bering
Answers with evidence|Dalilli javoblar
Every answer shows its data sources, metric definition, generated SQL and a confidence level — so leaders can trust and verify it.|Har bir javob manbalari, koʻrsatkich taʼrifi, yaratilgan SQL va ishonch darajasini koʻrsatadi — rahbarlar unga ishonishi va tekshirishi mumkin.
Validation rules run on every pipeline. The score, trend, failing rules and incidents are visible to everyone — and you can add a rule in seconds.|Tekshiruv qoidalari har bir pipeline’da ishlaydi. Ball, dinamika, buzilgan qoidalar va hodisalar hammaga koʻrinadi — yangi qoidani soniyalarda qoʻshish mumkin.
Governance & lineage|Boshqaruv va kelib chiqish
Roles, policies and a complete audit log — plus end-to-end lineage from source to dashboard to AI. Here: everything that feeds YADROO Intelligence.|Rollar, siyosatlar va toʻliq audit jurnali — hamda manbadan dashboard va AI’gacha toʻliq kelib chiqish. Bu yerda: YADROO Intelligence’ni maʼlumot bilan taʼminlaydigan hamma narsa.
That’s YADROO Data.|Mana shu — YADROO Data.
From 12 disconnected systems to trusted, explainable decisions — in one governed platform.|12 ta tarqoq tizimdan ishonchli va tushunarli qarorlargacha — yagona boshqariladigan platformada.
12 sources, wizard-based|12 manba, ustoz yordamida
Visual pipelines + quality gates|Vizual pipeline’lar + sifat nazorati
Grounded AI with evidence|Dalilga asoslangan AI
Governance, lineage, audit|Boshqaruv, kelib chiqish, audit
Restart demo|Demoni qayta boshlash
“What caused the revenue increase?” — YADROO selects certified metrics, queries Gold tables and composes the answer.|“Daromad oʻsishiga nima sabab boʻldi?” — YADROO sertifikatlangan koʻrsatkichlarni tanlaydi, Gold jadvallariga soʻrov yuboradi va javob tayyorlaydi.
Uzbekistan|Oʻzbekiston
Tashkent region|Toshkent hududi
online channel|onlayn kanal
Data Platform team|Maʼlumot platformasi jamoasi
Line chart|Chiziqli grafik
Bar chart|Ustunli grafik
Donut chart|Halqali grafik
Previous page|Oldingi sahifa
Next page|Keyingi sahifa
Sales channel|Savdo kanali
Branch code|Filial kodi
Branch code (raw)|Filial kodi (xom)
Branch code (NR-01…NR-24)|Filial kodi (NR-01…NR-24)
Branch name|Filial nomi
Business date|Ish kuni sanasi
Business date of the sale|Savdo sanasi
Campaign key|Kampaniya kaliti
Campaign name|Kampaniya nomi
Campaign start|Kampaniya boshlanishi
Completed orders|Yakunlangan buyurtmalar
Cost of goods sold|Sotilgan tovarlar tannarxi
Current list price USD|Joriy narx, USD
Customer key|Mijoz kaliti
Customer name|Mijoz ismi
Document number|Hujjat raqami
First purchase date|Birinchi xarid sanasi
Forecast days of cover|Prognoz zaxira kunlari
Gross margin %|Yalpi marja %
Gross profit USD|Yalpi foyda, USD
Home city|Yashash shahri
HubSpot contact id|HubSpot kontakt ID
Ingestion timestamp|Yuklash vaqti
Landed unit cost|Birlik tannarxi
Loyalty / account ID|Sodiqlik / hisob ID
Mobile number (+998)|Mobil raqam (+998)
Model churn probability|Modelning ketish ehtimoli
Net revenue USD|Sof daromad, USD
Net revenue in USD|Sof daromad, USD’da
Product SKU|Mahsulot SKU
Product name|Mahsulot nomi
Raw JSON receipt|Xom JSON chek
Raw document JSON|Xom hujjat JSON
Raw properties JSON|Xom xususiyatlar JSON
Region of the branch|Filial hududi
Reporting month|Hisobot oyi
Return on ad spend|Reklama xarajatidan qaytim
Sellable flag|Sotuvga yaroqlilik belgisi
Snapshot date|Snapshot sanasi
Source partition|Manba boʻlimi
Spend USD|Xarajat, USD
Total spend USD|Jami xarajat, USD
Unique receipt identifier|Noyob chek identifikatori
Units in stock|Ombordagi dona
Value at cost USD|Tannarx boʻyicha qiymat, USD
Value segment|Qiymat segmenti
Attributed revenue (data-driven)|Atributlangan daromad (maʼlumotga asoslangan)
1C document type|1C hujjat turi
retail · online · wholesale · marketplace|chakana · onlayn · ulgurji · marketpleys
stockout · overstock · ok|tugash · ortiqcha · normal
Brand|Brend
Customer churn risk|Mijozlarni yoʻqotish xavfi
Toggle navigation|Navigatsiyani almashtirish
Upload|Yuklash
Personal Care|Shaxsiy gigiyena
Help|Yordam
Share TAS|TAS ulushi
Tashkent (41% of units)|Toshkent (donalarning 41%)
Year to date|Yil boshidan
Week|Hafta
Rule saved|Qoida saqlandi
Revenue reached|Daromad yetdi
Showing|Koʻrsatilmoqda
semantic layer|semantik qatlam
Revenue by SKU|SKU boʻyicha daromad
6 core metrics|6 ta asosiy koʻrsatkich
Revenue contribution|Daromad hissasi
Revenue forecast|Daromad prognozi
Churn score|Ketish bahosi
Orders, AOV|Buyurtmalar, oʻrtacha chek
Gross Margin scenario|Yalpi marja ssenariysi
Ask YADROO Intelligence a question…|YADROO Intelligence’ga savol bering…
Changes apply to new sessions within 60 seconds|Oʻzgarishlar 60 soniya ichida yangi sessiyalarga qoʻllanadi
Chart added to dashboard|Grafik dashboard’ga qoʻshildi
Dashboard saved|Dashboard saqlandi
Invitation sent|Taklif yuborildi
Permissions updated|Ruxsatlar yangilandi
Role updated|Rol yangilandi
User added|Foydalanuvchi qoʻshildi
Validation complete|Tekshiruv yakunlandi
Widget added to draft|Vidjet qoralamaga qoʻshildi
Widget updated|Vidjet yangilandi
Widget added|Vidjet qoʻshildi
Widget removed|Vidjet olib tashlandi
Widget duplicated|Vidjet nusxalandi
Syncing|Sinxronlanmoqda
Syncing…|Sinxronlanmoqda…
Test|Tekshirish
Quality|Sifat
This answer|Bu javob
External invite · SSO required|Tashqi taklif · SSO talab qilinadi
Initial sync started · just now|Dastlabki sinxronlash boshlandi · hozirgina
Run queued on Serverless · Small|Serverless · Kichik navbatiga qoʻyildi
Running on Analytics SQL · Medium…|Analytics SQL · Oʻrta’da bajarilmoqda…
Retry the Inventory Transformation pipeline to refresh stock data|Zaxira maʼlumotlarini yangilash uchun “Zaxira maʼlumotlarini qayta ishlash” pipeline’ini qayta ishga tushiring
Please complete the required fields|Majburiy maydonlarni toʻldiring
Or use “Fill demo values”|Yoki “Demo qiymatlarni toʻldirish”ni bosing
YADROO Data — Overview|YADROO Data — Umumiy koʻrinish
bronze layer|bronze qatlami
gold layer|gold qatlami
1 failed pipeline|1 ta xatolik bergan pipeline
Pipeline run completed|Pipeline bajarildi
Data source connected|Maʼlumot manbasi ulandi
Connection updated|Ulanish yangilandi
All sources up to date|Barcha manbalar yangilangan
Incremental sync started|Inkremental sinxronlash boshlandi
Pipeline saved|Pipeline saqlandi
New pipeline started|Yangi pipeline boshlandi
Add nodes, then connect output → input ports|Tugun qoʻshing, soʻng chiqish → kirish portlarini ulang
Select an input port to connect|Ulash uchun kirish portini tanlang
Click the left port of the target node|Maqsad tugunning chap portini bosing
Nodes connected|Tugunlar ulandi
A pipeline needs at least a source and a destination|Pipeline’da kamida manba va manzil boʻlishi kerak
Connect the nodes before running|Ishga tushirishdan oldin tugunlarni ulang
Click an output port, then an input port|Chiqish portini, soʻng kirish portini bosing
Optimization complete|Optimallashtirish yakunlandi
Access request submitted|Kirish soʻrovi yuborildi
Routed to the dataset owner for approval|Tasdiqlash uchun maʼlumot egasiga yuborildi
You’ll be notified about schema and quality changes|Sxema va sifat oʻzgarishlari haqida xabardor qilinasiz
Catalog refreshed|Katalog yangilandi
Query formatted|Soʻrov formatlandi
Query saved|Soʻrov saqlandi
CSV exported|CSV eksport qilindi
Query loaded from history|Soʻrov tarixdan yuklandi
Export ready|Eksport tayyor
Sample exported|Namuna eksport qilindi
Dashboard renamed|Dashboard nomi oʻzgartirildi
Dashboard data exported|Dashboard maʼlumotlari eksport qilindi
Preparing PDF…|PDF tayyorlanmoqda…
Use “Save as PDF” in the print dialog|Chop etish oynasida “PDF sifatida saqlash”ni tanlang
Report scheduled|Hisobot rejalashtirildi
Recipients will receive it every Monday at 08:00 (Tashkent)|Qabul qiluvchilar uni har dushanba 08:00 da oladi (Toshkent)
Link copied to clipboard|Havola nusxalandi
Added to favorites|Sevimlilarga qoʻshildi
Removed from favorites|Sevimlilardan olib tashlandi
A dashboard needs at least one widget|Dashboard’da kamida bitta vidjet boʻlishi kerak
Thanks — feedback recorded|Rahmat — fikringiz qayd etildi
Thanks — we’ll use this to improve|Rahmat — buni yaxshilash uchun ishlatamiz
Answer copied|Javob nusxalandi
Metric request sent|Koʻrsatkich soʻrovi yuborildi
The Analytics team (Dilnoza Yusupova) will review it|Tahlil jamoasi (Dilnoza Yusupova) uni koʻrib chiqadi
Scan complete|Tekshiruv yakunlandi
No new anomalies since last scan · 5 active insights|Oxirgi tekshiruvdan beri yangi anomaliya yoʻq · 5 ta faol xulosa
Rule saved|Qoida saqlandi
Rule passed|Qoida bajarildi
Rule failed|Qoida buzildi
Enter a regular expression|Regex ifodasini kiriting
An identical rule already exists|Xuddi shunday qoida allaqachon mavjud
Incident acknowledged|Hodisa qabul qilindi
Incident resolved|Hodisa hal qilindi
inventory snapshot is stale|zaxira snapshot’i eskirgan
Admin permissions cannot be changed|Administrator ruxsatlarini oʻzgartirib boʻlmaydi
Changes discarded|Oʻzgarishlar bekor qilindi
Policy created and enforced|Siyosat yaratildi va qoʻllanmoqda
Audit log exported|Audit jurnali eksport qilindi
MFA reset required at next sign-in|Keyingi kirishda MFA’ni qayta sozlash talab qilinadi
Access restored|Kirish tiklandi
Invitation re-sent|Taklif qayta yuborildi
Settings saved|Sozlamalar saqlandi
Logo uploaded|Logotip yuklandi
API key revoked|API kalit bekor qilindi
Following system theme|Tizim mavzusiga moslashtirildi
Reduced motion on|Animatsiya kamaytirildi
Animations on|Animatsiya yoqildi
Dark mode on|Qorongʻi rejim yoqildi
Light mode on|Yorugʻ rejim yoqildi
Support request created|Yordam soʻrovi yaratildi
Ticket YD-4821 · a specialist will reply within 15 minutes|YD-4821 murojaati · mutaxassis 15 daqiqa ichida javob beradi
Thanks for the feedback|Fikringiz uchun rahmat
Workspace created|Ish maydoni yaratildi
All notifications marked as read|Barcha bildirishnomalar oʻqilgan deb belgilandi
Alert created|Ogohlantirish yaratildi
You’ll be notified when revenue deviates ±8% from forecast|Daromad prognozdan ±8% ga chetlashganda xabardor qilinasiz
Insight link copied|Xulosa havolasi nusxalandi
Insight dismissed|Xulosa rad etildi
YADROO will learn from this feedback|YADROO bu fikrdan oʻrganadi
Insight assigned|Xulosa biriktirildi
Assigned to Rustam Abdullaev · Supply Chain|Rustam Abdullaev’ga biriktirildi · Taʼminot zanjiri
Request submitted|Soʻrov yuborildi
Ticket DATA-1187 · assigned to Data Platform|DATA-1187 murojaati · Maʼlumot platformasiga biriktirildi
Impact analysis|Taʼsir tahlili
Pipeline run completed|Pipeline bajarildi
Authentication error on SQL Server — resolve the data source first|SQL Server’da autentifikatsiya xatosi — avval maʼlumot manbasini tuzating
Scheduled tasks|Rejali vazifalar
Schema drift resolved|Sxema oʻzgarishi hal qilindi
nova_top_products_nov2026.csv · 10 rows|nova_top_products_nov2026.csv · 10 qator
Language: English|Til: Ingliz tili
Widget added to draft|Vidjet qoralamaga qoʻshildi
DATA|MAʼLUMOT
INTELLIGENCE|INTELLEKT
DECISIONS|QARORLAR
GROWTH|OʻSISH
Open dashboard|Dashboard’ni ochish
Open pipelines|Pipeline’larni ochish
Run it now|Hozir bajarish
Share it|Ulashish
Resolve source|Manbani tuzatish
View|Koʻrish`);

uzTpl(String.raw`{} min ago|{0} daqiqa oldin
{}h ago|{0} soat oldin
{}d ago|{0} kun oldin
Updated {} min ago|{0} daqiqa oldin yangilangan
Updated {}h ago|{0} soat oldin yangilangan
Updated {}d ago|{0} kun oldin yangilangan
Failed {} min ago|{0} daqiqa oldin xatolik
Next in {}h {}m|Keyingisi: {0} soat {1} daq
{}m {}s|{0} daq {1} s
{}s|{0} s
{} ms|{0} ms
{} views|{0} marta koʻrilgan
{} columns|{0} ta ustun
{} runs|{0} marta
{} members|{0} aʼzo
{} users|{0} foydalanuvchi
{} widgets|{0} ta vidjet
Widgets ({})|Vidjetlar ({0})
{} days|{0} kun
{} days of cover|{0} kunlik zaxira
{} days of stock cover across {} branches.|{1} filial boʻyicha {0} kunlik zaxira.
{} days of cover at current sell-through. Replenishment lead time is {} days.|joriy sotuv surʼatida {0} kunlik zaxira. Toʻldirish muddati {1} kun.
{} question · Nov {}|{0} ta savol · {1}-noy
{} questions · Nov {}|{0} ta savol · {1}-noy
{} question · Yesterday|{0} ta savol · Kecha
{} questions · Yesterday|{0} ta savol · Kecha
{} question · Now|{0} ta savol · Hozir
{} questions · Now|{0} ta savol · Hozir
{} branches · {} revenue · {} MoM|{0} filial · {1} daromad · oyma-oy {2}
{} sources · {} rows today|{0} manba · bugun {1} qator
{} GB scanned|{0} GB skanerlangan
{} MB scanned|{0} MB skanerlangan
{} KB scanned|{0} KB skanerlangan
{} active · {} without MFA|{0} faol · {1} MFA’siz
{} rules · evaluated on every pipeline run|{0} qoida · har bir pipeline ishga tushganda tekshiriladi
{} rules · toggle to enable or disable|{0} qoida · yoqish yoki oʻchirish uchun almashtiring
{} of {} rows · read at version {}|{1} qatordan {0} tasi · {2}-versiya boʻyicha
{} of {} rows · read at version {} · PII columns masked by policy|{1} qatordan {0} tasi · {2}-versiya · PII ustunlari siyosat boʻyicha maskalangan
{} queries · {} users|{0} soʻrov · {1} foydalanuvchi
{} of {} seats used|{1} ta oʻrindan {0} tasi band
{}/{} seats|{0}/{1} oʻrin
Compute {} used|Hisoblash {0} sarflangan
{} of {}|{1} dan {0}
{} defined|{0} ta belgilangan
of {} active rules|{0} ta faol qoidadan
of {}|/ {0}
Search {} connectors…|{0} ta konnektorni qidirish…
Draft · v{}|Qoralama · v{0}
Saved · v{}|Saqlandi · v{0}
✓ {} rows|✓ {0} qator
{} rows|{0} qator
{}B scanned|{0}B skanerlangan
{}MB scanned|{0}MB skanerlangan
{} failed sign-in|{0} ta muvaffaqiyatsiz kirish
vs {} last month|oʻtgan oy: {0}
{} pt vs last month|oʻtgan oyga nisbatan {0} pt
{} pt|{0} pt
Downstream impact ({})|Keyingi bosqichlarga taʼsir ({0})
Upstream ({})|Oldingi bosqichlar ({0})
Last used {} min ago|Oxirgi foydalanish: {0} daqiqa oldin
Last used {}h ago|Oxirgi foydalanish: {0} soat oldin
· opened {} min ago|· {0} daqiqa oldin ochilgan
· opened {}h ago|· {0} soat oldin ochilgan
· opened {}d ago|· {0} kun oldin ochilgan
{} certified datasets|{0} ta sertifikatlangan toʻplam
{} certified metrics|{0} ta sertifikatlangan koʻrsatkich
Fresh within {} min · {}|{0} daqiqa ichida yangilanadi · {1}
{} · time travel {} days|{0} · {1} kunlik tarix
Last full validation {} min ago|Oxirgi toʻliq tekshiruv {0} daqiqa oldin
Validating {} of {} rules…|{1} ta qoidadan {0} tasi tekshirilmoqda…
{} need attention|{0} ta eʼtibor talab qiladi
{} rules run · {} passed · {} need attention|{0} qoida bajarildi · {1} tasi oʻtdi · {2} tasi eʼtibor talab qiladi
{} records · {}|{0} yozuv · {1}
{} new rows · {} tables up to date|{0} yangi qator · {1} ta jadval yangilandi
Syncing {} sources|{0} ta manba sinxronlanmoqda
{} connections synced successfully|{0} ta ulanish muvaffaqiyatli sinxronlandi
{} rows · {} columns|{0} qator · {1} ustun
{} tables in nova_prod|nova_prod’da {0} ta jadval
{} rows ready in silver.sales_transactions|silver.sales_transactions’da {0} qator tayyor
{} tables discovered · initial sync started into the Bronze layer.|{0} ta jadval topildi · Bronze qatlamiga dastlabki sinxronlash boshlandi.
{} events · yadroo_audit_log.csv|{0} hodisa · yadroo_audit_log.csv
{} ta SKU|{0} ta SKU
Every {} min|Har {0} daqiqada
{} min|{0} daqiqa
{}% need attention|{0}% eʼtibor talab qiladi
Showing {}–{} of {}|{2} tadan {0}–{1} koʻrsatilmoqda
Certified metric · {}|Sertifikatlangan koʻrsatkich · {0}
Started {}:{}:{}|Boshlandi {0}:{1}:{2}
Ln {}, Col {}|Qator {0}, ustun {1}`);

UZR.push(
  [/^(.+) for (Admin|Data Engineer|Data Analyst|Business User|Executive): (granted|not granted)$/, (_, c, r, g) => `${trSub(c)} — ${trSub(r)}: ${g === 'granted' ? 'ruxsat berilgan' : 'ruxsat yoʻq'}`],
  [/^Role for (.+)$/, (_, n) => `${n} uchun rol`],
  [/^Toggle (.+)$/, (_, n) => `${trSub(n)} — yoqish/oʻchirish`],
  [/^Go to (.+)$/, (_, n) => `Oʻtish: ${trSub(n)}`],
  [/^Configure (.+)$/, (_, n) => `Sozlash: ${n}`],
  [/^Disconnect (.+)\?$/, (_, n) => `${n} uzilsinmi?`],
  [/^Resolve: (.+)$/, (_, n) => `Tuzatish: ${n}`],
  [/^Revoke “(.+)”\?$/, (_, n) => `“${trSub(n)}” bekor qilinsinmi?`],
  [/^Share “(.+)”$/, (_, n) => `Ulashish: “${trSub(n)}”`],
  [/^(Source|Ingestion|Transformation|Join|Aggregate|Validation|Destination) node added$/, (_, n) => `${trSub(n)} tuguni qoʻshildi`],
  [/^(Source|Ingestion|Transformation|Join|Aggregate|Validation|Destination) node$/, (_, n) => `${trSub(n)} tuguni`],
  [/^(Source|Ingestion|Transformation|Join|Aggregate|Validation|Destination): (.+)$/, (_, a, b) => `${trSub(a)}: ${trSub(b)}`],
  [/^(.+) region$/, (_, n) => `${names(n)} hududi`],
  [/^(.+) · (\d+) min read$/, (_, c, n) => `${trSub(c)} · ${n} daqiqalik oʻqish`],
  [/^Created (.+)$/, (_, d) => `Yaratilgan: ${trSub(d)}`],
  [/^(Mar 14, 2025) by (.+)$/, (_, d, n) => `${trSub(d)} · ${n}`],
  [/^Owner (.+?) · (.+)$/, (_, n, s) => `Egasi: ${n} · ${trSub(s)}`],
  [/^Owner (.+)$/, (_, n) => `Egasi: ${n}`],
  [/^(.+) · (NR-\d+)$/, (_, r, c) => `${names(r)} · ${c}`],
  [/^(Database|ERP|CRM|E-commerce|File|API|Warehouse|Storage) · (.+)$/, (_, a, b) => `${trSub(a)} · ${b === 'in use' ? 'foydalanilmoqda' : trSub(b)}`],
  [/^(.+) shared "(.+)"$/, (_, n, d) => `${n} “${trSub(d)}” dashboard’ini ulashdi`],
  [/^Column "(.+)" does not exist in (.+)$/, (_, c, t) => `"${c}" ustuni ${t} jadvalida yoʻq`],
  [/^Table or view not found: (.+)$/, (_, t) => `Jadval yoki koʻrinish topilmadi: ${t}`],
  [/^Syntax error at or near "(.+)" \(line (\d+)\)$/, (_, w, l) => `"${w}" yaqinida sintaksis xatosi (${l}-qator)`],
  [/^Available columns: (.+)$/, (_, c) => `Mavjud ustunlar: ${c}`],
  [/^Did you mean (.+)\?$/, (_, c) => `${c} nazarda tutilganmi?`],
  [/^(.+) must not be empty$/, (_, c) => `${c} boʻsh boʻlmasligi kerak`],
  [/^(.+) must be greater than zero$/, (_, c) => `${c} noldan katta boʻlishi kerak`],
  [/^(.+) must not be negative$/, (_, c) => `${c} manfiy boʻlmasligi kerak`],
  [/^(.+) must be unique$/, (_, c) => `${c} noyob boʻlishi kerak`],
  [/^(.+) must be a valid date$/, (_, c) => `${c} toʻgʻri sana boʻlishi kerak`],
  [/^(.+) fresher than 60 min$/, (_, c) => `${c} 60 daqiqadan yangi`],
  [/^(.+) matches pattern$/, (_, c) => `${c} shablonga mos`],
  [/^(.+?) Used by (\d+) people across (\d+) dashboards\.$/, (_, d, p, n) => `${trSub(d)} ${p} kishi ${n} ta dashboard’da foydalanadi.`],
  [/^Certified · (.+)$/, (_, d) => `Sertifikatlangan · ${trSub(d)}`],
  [/^Generated by YADROO Intelligence · (.+)$/, (_, d) => `YADROO Intelligence yaratgan · ${trSub(d)}`],
  [/^Guided demo · (.+)$/, (_, p) => `Yoʻriqnomali demo · ${trSub(p)}`],
  [/^([\d,]+) records · (.+)$/, (_, n, d) => `${n} yozuv · ${trSub(d)}`],
  [/^(.+) is required\.$/, (_, f) => `${trSub(f)} kiritilishi shart.`],
  [/^Custom dashboard on (.+)$/, (_, d) => `${d} asosidagi maxsus dashboard`],
  [/^(.+) by (month|week|region|channel|category|platform)$/, (_, m, d) => { const u = trSub(m); return `${{ month: 'Oylar', week: 'Haftalar', region: 'Hududlar', channel: 'Kanallar', category: 'Kategoriyalar', platform: 'Platformalar' }[d]} boʻyicha ${u.charAt(0).toLowerCase() + u.slice(1)}`; }],
  [/^(.+) trend chart$/, (_, m) => `${trSub(m)} dinamikasi grafigi`],
  [/^(.+) →$/, (_, x) => `${trSub(x)} →`],
  [/^Last used (.+)$/, (_, x) => `Oxirgi foydalanish: ${trSub(x)}`],
  [/^Updated (.+)$/, (_, x) => `Yangilangan: ${trSub(x)}`],
  [/^· (.+)$/, (_, x) => `· ${trSub(x)}`],
  [/^(.+) · ([a-z_]+\.[a-z_]+)$/, (_, a, d) => `${trSub(a)} · ${d}`],
  [/^e\.g\. (.+)$/, (_, x) => `masalan, ${trSub(x)}`],
  [/^Regional Manager — (.+)$/, (_, r) => `Hududiy menejer — ${names(r)}`],
  [/^(.+) synced$/, (_, n) => `${n} sinxronlandi`],
  [/^(.+) is healthy again$/, (_, n) => `${n} yana sogʻlom`],
  [/^(.+) disconnected$/, (_, n) => `${trSub(n)} uzildi`],
  [/^(.+) connected$/, (_, n) => `${trSub(n)} ulandi`],
  [/^(.+) started$/, (_, n) => `${trSub(n)} ishga tushdi`],
  [/^(.+) completed$/, (_, n) => `${trSub(n)} yakunlandi`],
  [/^(.+) failed$/, (_, n) => `${trSub(n)} xato bilan tugadi`],
  [/^Removed “(.+)”$/, (_, n) => `“${trSub(n)}” olib tashlandi`],
  [/^Switched to (.+)$/, (_, n) => `${n} ga oʻtildi`],
  [/^(Production|Staging|Sandbox|Development) environment · demo data shared across workspaces$/, (_, e) => `${trSub(e)} muhiti · demo maʼlumotlar ish maydonlari orasida umumiy`],
  [/^Welcome back, (.+)$/, (_, n) => `Xush kelibsiz, ${n}`],
  [/^Sign back in as (.+)$/, (_, n) => `${n} sifatida qayta kirish`],
  [/^Your session for (.+) has ended securely\.$/, (_, n) => `${n} dagi sessiyangiz xavfsiz yakunlandi.`],
  [/^Ask YADROO Intelligence: “(.+)”$/, (_, q) => `YADROO Intelligence’dan soʻrash: “${q}”`],
  [/^No matches for “(.+)”$/, (_, q) => `“${q}” boʻyicha hech narsa topilmadi`],
  [/^(.+) \((copy)\)$/, (_, n) => `${trSub(n)} (nusxa)`],
  [/^(.+): preview ready$/, (_, n) => `${trSub(n)}: natija tayyor`],
  [/^Rule (enabled|disabled)$/, (_, s) => s === 'enabled' ? 'Qoida yoqildi' : 'Qoida oʻchirildi'],
  [/^Policy (enforced|disabled)$/, (_, s) => s === 'enforced' ? 'Siyosat qoʻllanmoqda' : 'Siyosat oʻchirildi'],
  [/^Quality rule (enabled|disabled)$/, (_, s) => s === 'enabled' ? 'Sifat qoidasi yoqildi' : 'Sifat qoidasi oʻchirildi'],
  [/^Incident (.+)$/, (_, s) => `Hodisa: ${trSub(s.charAt(0).toUpperCase() + s.slice(1))}`],
  [/^Integration (connected|disconnected)$/, (_, s) => s === 'connected' ? 'Integratsiya ulandi' : 'Integratsiya uzildi'],
  [/^(.+): (.+) → (.+)$/, (_, n, a, b) => `${n}: ${trSub(a)} → ${trSub(b)}`],
  [/^(.+) → (Admin|Data Engineer|Data Analyst|Business User|Executive)$/, (_, n, r) => `${n} → ${trSub(r)}`],
  [/^(.+) · (Admin|Data Engineer|Data Analyst|Business User|Executive) · invitation sent$/, (_, n, r) => `${n} · ${trSub(r)} · taklif yuborildi`],
  [/^Density: (.+)$/, (_, d) => `Zichlik: ${trSub(d)}`],
  [/^Following system theme$/, () => 'Tizim mavzusiga moslashtirildi'],
  [/^(.+) · (Every 15 minutes|Hourly|Daily at 02:00|Real-time \(CDC\))$/, (_, a, b) => `${trSub(a)} · ${trSub(b)}`],
  [/^(.+) · syncing (\d+) tables$/, (_, n, t) => `${n} · ${t} ta jadval sinxronlanmoqda`],
  [/^(.+) is connected$/, (_, n) => `${n} ulandi`],
  [/^(.+) · (.+) · (\d+) nodes$/, (_, n, v, c) => `${trSub(n)} · ${v.replace('version', 'versiya')} · ${c} ta tugun`],
  [/^(.+) · (\d+) widgets$/, (_, n, c) => `${trSub(n)} · ${c} ta vidjet`],
  [/^(.+) · (Can view|Can edit)$/, (_, n, p) => `${n} · ${trSub(p)}`],
  [/^(.+ · .+)$/, (_, x) => x.split(' · ').map(trSub).join(' · ')]
);
['Asaka', 'Chust', 'Kogon', 'Namangan', 'Sergeli', 'Tableau', 'SMS/Email', 'SAP — Production', 'Nova Retail Group · Production', 'Nova Retail Group · Sandbox', 'Nova Retail Group · Staging', 'SUM(revenue), COUNT(*)', 'order_date, branch_id', 'orders, order_items', 'sales, sale_items, payments', 'LEFT JOIN silver.product_catalog USING (sku)', 'Air Fryer', 'Air Fryer 5.5L', 'Basmati Rice 5kg', 'Green Tea 100 bags', 'Hair Dryer Ionic 2200W', 'Kids Winter Jacket', 'Laundry Detergent 6kg', 'Robot Vacuum S7', 'Smart TV 43" 4K', 'Sunflower Oil 5L', 'Wireless Earbuds Pro'].forEach(x => I18N.skip.add(x));
UZR.unshift([/^(.+) is connected$/, (_, n) => `${n} ulandi`]);

/* Executive (Rahbar) mode — Uzbek strings */
uzLoad(`Home|Bosh sahifa
Reports|Hisobotlar
AI Assistant|AI yordamchi
Connections|Ulanishlar
View mode|Koʻrinish rejimi
Executive|Rahbar
Expert|Mutaxassis
Simple view for executives|Rahbarlar uchun sodda koʻrinish
All technical tools for data teams|Data jamoasi uchun barcha texnik vositalar
Search…|Qidirish…
This is a technical section|Bu texnik boʻlim
It is built for the data team. Switch to Expert mode to see all tools in the menu.|U data jamoasi uchun moʻljallangan. Barcha vositalarni menyuda koʻrish uchun Mutaxassis rejimiga oʻting.
Switch to Expert|Mutaxassis rejimiga oʻtish
Executive mode|Rahbar rejimi
Expert mode|Mutaxassis rejimi
Simple menu: Home, Reports, AI Assistant, Connections.|Sodda menyu: Bosh sahifa, Hisobotlar, AI yordamchi, Ulanishlar.
All technical tools are now in the menu.|Barcha texnik vositalar endi menyuda.
How your business is doing — at a glance.|Biznesingiz qanday ketyapti — bir qarashda.
Open full report|Toʻliq hisobotni ochish
Ask about your business — e.g. Which branch is falling behind?|Biznesingiz haqida soʻrang — masalan, qaysi filial orqada qolyapti?
Ask YADROO|YADROOʼdan soʻrang
Ask|Soʻrash
Click a number above to change the chart|Grafikni oʻzgartirish uchun yuqoridagi raqamni bosing
Needs your attention|Eʼtiboringizni talab qiladi
3 most important signals today|Bugungi eng muhim 3 ta signal
All insights|Barcha xulosalar
vs last month|oʻtgan oyga nisbatan
Ready-made reports for every part of the business. Same numbers for everyone.|Biznesning har bir yoʻnalishi uchun tayyor hisobotlar. Hamma uchun bir xil raqamlar.
Connect your business systems — 1C, POS, CRM, Excel. YADROO keeps everything in sync automatically.|Biznes tizimlaringizni ulang — 1C, POS, CRM, Excel. YADROO hammasini avtomatik yangilab turadi.
Welcome to YADROO|YADROOʼga xush kelibsiz
Everything a leader needs on one screen: key numbers, one trend chart and the three signals that matter today.|Rahbarga kerak boʻlgan hamma narsa bitta ekranda: asosiy raqamlar, bitta trend grafigi va bugungi 3 ta muhim signal.
Your key numbers|Asosiy raqamlaringiz
Revenue, gross profit, orders and customers — compared with last month. Click a card to see its trend below.|Daromad, yalpi foyda, buyurtmalar va mijozlar — oʻtgan oy bilan solishtirilgan. Pastda trendini koʻrish uchun kartani bosing.
Just ask|Shunchaki soʻrang
Type a question in plain words — in Uzbek or English — or tap a ready-made one. No SQL and no data team needed.|Savolni oddiy soʻzlar bilan — oʻzbek yoki ingliz tilida — yozing yoki tayyor savolni bosing. SQL ham, data jamoasi ham kerak emas.
“What caused the revenue increase?” — YADROO answers with numbers, a chart and the data sources it used.|“Daromad oʻsishiga nima sabab boʻldi?” — YADROO raqamlar, grafik va foydalanilgan maʼlumot manbalari bilan javob beradi.
Ready-made reports|Tayyor hisobotlar
Executive, branch, sales, inventory and marketing reports. Filter by date, region and channel; share or export in one click.|Rahbariyat, filial, savdo, zaxira va marketing hisobotlari. Sana, hudud va kanal boʻyicha filtrlang; bir bosishda ulashing yoki yuklab oling.
5 steps · about 1 minute · you control the pace|5 qadam · taxminan 1 daqiqa · tezlikni oʻzingiz boshqarasiz`);

/* Русский — shell and Expert-mode navigation (executive pages render Russian directly) */
ruLoad(`The intelligent core of enterprise data|Интеллектуальное ядро корпоративных данных
Initializing workspace…|Подготовка рабочего пространства…
Toggle sidebar|Свернуть меню
Toggle navigation|Меню
Toggle light / dark|Светлая / тёмная тема
Toggle theme|Тема
Notifications|Уведомления
Account menu|Меню аккаунта
Global search|Поиск
Language|Язык
Currency|Валюта
Breadcrumb|Навигация
Help|Помощь
Command palette  ⌘K|Палитра команд  ⌘K
Command palette|Палитра команд
Close|Закрыть
Dark mode on|Тёмная тема включена
Light mode on|Светлая тема включена
Overview|Обзор
Data|Данные
Data Sources|Источники данных
Pipelines|Пайплайны
Lakehouse|Lakehouse
Analytics|Аналитика
SQL Workspace|SQL-редактор
Dashboards|Дашборды
Intelligence|Интеллект
AI Intelligence|ИИ-аналитика
Trust|Доверие
Data Catalog|Каталог данных
Data Quality|Качество данных
Governance|Управление
Workspace|Рабочее пространство
Settings|Настройки
Alerts & Telegram|Уведомления и Telegram
Enterprise plan|Тариф Enterprise
Compute 68% used|Вычисления: 68%
86/120 seats|86/120 мест
Help center|Справка
Switch workspace|Сменить пространство
Head of Data & Analytics|Руководитель отдела данных
Production|Продакшн
Search data, dashboards…|Поиск данных, дашбордов…
Guided demo|Демо-тур
Autoplay|Автопоказ
Back|Назад
Next|Далее
Finish|Завершить
End demo|Завершить демо
Cancel|Отмена
Save|Сохранить
Workspaces|Рабочие пространства
Create workspace|Создать пространство
Workspace settings|Настройки пространства
Profile & organization|Профиль и организация
Notification preferences|Настройки уведомлений
Start guided demo|Запустить демо-тур
Help & shortcuts|Справка и горячие клавиши
Sign out|Выйти
Mark all as read|Отметить все прочитанными
Notification settings|Настройки уведомлений
Suggested|Рекомендуем
Export CSV|Экспорт CSV
Share|Поделиться
Refresh|Обновить`);

export { uzLoad, uzTpl };
