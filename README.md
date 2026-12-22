# YADROO Data

**The Intelligent Core of Enterprise Data** — koʻp filialli biznes (QSR, FMCG, Retail) uchun maʼlumotlar va AI platformasining interaktiv prototipi.

- **Rahbar rejimi**: Bosh sahifa, Hisobotlar, AI yordamchi, Ulanishlar, Telegram ogohlantirishlar, ROI hisob-kitobi, Sozlamalar.
- **Mutaxassis rejimi**: Pipelines, Lakehouse, SQL, Data Catalog, Data Quality, Governance.
- Soha paketlari: QSR, FMCG, Retail, hamda Yasa Home pilot ish maydoni.
- Tillar: UZ / EN / RU. Valyuta: soʻm / $.

## MVP rejimi (Yasa Home)

Ilova kirish sahifasisiz, toʻgʻridan-toʻgʻri **Yasa Home** pilot ish maydonida ochiladi. YADROO koʻp kompaniyali platforma: QSR, FMCG, Retail ish maydonlari va Mutaxassis rejimi ham ochiq.

- Mutaxassis rejimida ham kompaniya, foydalanuvchi va biznes sahifalari (Bosh sahifa, Hisobotlar, AI yordamchi) tanlangan ish maydoniniki boʻlib qoladi; Mutaxassis rejimi ularning ustiga texnik vositalarni qoʻshadi.
- AI yordamchi tayyor savollardan tashqari erkin savollarga ham ish maydoni raqamlaridan javob beradi (savdo, foyda, reja, filial yoki menejer nomi boʻyicha).
- Yuqori panelda "Sinxronlangan · N daq oldin" holati, bosilsa maʼlumotlar yangilanadi.
- Hisobotlarda "Excel" tugmasi sahifadagi jadvallarni haqiqiy CSV fayl qilib yuklab beradi.

Toʻliq koʻp sohali demo (QSR, FMCG, Retail va Mutaxassis rejimi) uchun manzilga `?full=1` qoʻshing.

## FIL: filial ochish boʻlimi

Yon menyudagi **Filial ochish (FIL)** boʻlimi keyingi filialni qayerda ochish va pul qachon qaytishini koʻrsatadi.

- Boʻlim **Pro** va **Enterprise** tariflarida ochiq. Free, Lite va Plus tariflarida qulf va tarifni oshirish sahifasi chiqadi. Qaysi tarifga nima ochiqligi `src/core/plan.js` dagi `FEATURES` da yozilgan.
- Tarif Sozlamalarda almashtiriladi yoki manzilga `?plan=free|lite|plus|pro|enterprise` qoʻshiladi. Toʻlov yoʻq va ruxsat faqat brauzerda tekshiriladi: haqiqiy sotuvdan oldin server tomonda ham tekshirish shart.
- Manzillar: `#/fil`, `#/fil/expansion`, `#/fil/location-evaluation/<id>`, `#/fil/financial-simulator/<id>`, `#/fil/ai-advisor`.
- Maʼlumot toʻqima (Demo Retail Group, Buxoro sxemasi). METER, GEOMOTIVE va boshqa tashqi manbalar ulanmagan. Odam oqimi bahoga kirmaydi.
- Hisob formulalari `src/pages/fil/model.js` da, ularning testi: `npm test`.

## Ishga tushirish

Node.js 20+ kerak.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tayyor sayt dist/ papkasiga
npm run preview  # build natijasini koʻrish
```

## Tuzilma (Vite + React)

```
index.html              Vite kirish sahifasi
vite.config.js
src/
  main.jsx              React ildizi
  App.jsx               Loader + ilova ramkasi, keyin ilovani ishga tushiradi
  components/           React komponentlar (Loader, AppLayout)
  app/                  modules.js (yuklash tartibi), start.js, boot.js
  core/                 utils, icons, state, actions, overlays, table, charts, registry
  i18n/                 tarjimalar (UZ / EN / RU)
  data/                 demo maʼlumotlar va soha paketlari
  layout/shell.js       sidebar, topbar, router
  pages/expert/         Mutaxassis rejimi sahifalari
  pages/executive/      Rahbar rejimi sahifalari
  pages/fil/            FIL: filial ochish boʻlimi
  pages/pilot/          Yasa Home pilot va ROI kalkulyator
  features/             guided tour
  styles/               CSS (index.css hammasini tartib bilan ulaydi)
```

Har bir fayl ES modul: kerakli narsalarni `import` qiladi va oʻzinikini `export` qiladi. Sahifalar `PAGES` / `XP` ga oʻzini roʻyxatdan oʻtkazadi, shuning uchun yangi fayl qoʻshsangiz uni `src/app/modules.js` ga ham yozing.

## Eslatma

Barcha raqamlar va kompaniyalar **namuna (demo) maʼlumot**. Haqiqiy integratsiyalar (iiko, 1C, Billz va h.k.) hali ulanmagan.
