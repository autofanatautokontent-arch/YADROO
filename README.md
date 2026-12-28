# YADROO Data

**The Intelligent Core of Enterprise Data** — koʻp filialli biznes (QSR, FMCG, Retail) uchun maʼlumotlar va AI platformasining interaktiv prototipi.

- **Rahbar rejimi**: Bosh sahifa, Hisobotlar, AI yordamchi, Ulanishlar, Telegram ogohlantirishlar, ROI hisob-kitobi, Sozlamalar.
- **Mutaxassis rejimi**: Pipelines, Lakehouse, SQL, Data Catalog, Data Quality, Governance.
- Soha paketlari: QSR, FMCG, Retail, hamda Yasa Home, Dunyo Family va Vintex pilot ish maydonlari.
- Tillar: UZ / EN / RU. Valyuta: soʻm / $.

## MVP rejimi (Yasa Home)

Ilova kirish sahifasisiz, toʻgʻridan-toʻgʻri **Yasa Home** pilot ish maydonida ochiladi. YADROO koʻp kompaniyali platforma: QSR, FMCG, Retail ish maydonlari va Mutaxassis rejimi ham ochiq.

- Mutaxassis rejimida ham kompaniya, foydalanuvchi va biznes sahifalari (Bosh sahifa, Hisobotlar, AI yordamchi) tanlangan ish maydoniniki boʻlib qoladi; Mutaxassis rejimi ularning ustiga texnik vositalarni qoʻshadi.
- AI yordamchi tayyor savollardan tashqari erkin savollarga ham ish maydoni raqamlaridan javob beradi (savdo, foyda, reja, filial yoki menejer nomi boʻyicha).
- Yuqori panelda "Sinxronlangan · N daq oldin" holati, bosilsa maʼlumotlar yangilanadi.
- Hisobotlarda "Excel" tugmasi sahifadagi jadvallarni haqiqiy CSV fayl qilib yuklab beradi.

Toʻliq koʻp sohali demo (QSR, FMCG, Retail va Mutaxassis rejimi) uchun manzilga `?full=1` qoʻshing.

## Vintex demosi (qurilish mollari, B2B)

`?ws=vintex` yoki `#vintex` bilan ochiladi; `npm run build:vintex` shu ish maydoni bilan ochiladigan build tayyorlaydi (`dist-vintex/`). Barcha raqamlar taxminiy (`sample: 1`).

**Qarzlar** boʻlimi (`src/pages/executive/debts.js`) `debts` maʼlumoti bor har qanday ish maydonida chiqadi: qarzdorlar, undirish rejasi, kutilayotgan tushum, limitlar, menejerlar, akt sverka. Hamma summa hisob-fakturalardan hisoblanadi.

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
  pages/pilot/          Yasa Home pilot va ROI kalkulyator
  features/             guided tour
  styles/               CSS (index.css hammasini tartib bilan ulaydi)
```

Har bir fayl ES modul: kerakli narsalarni `import` qiladi va oʻzinikini `export` qiladi. Sahifalar `PAGES` / `XP` ga oʻzini roʻyxatdan oʻtkazadi, shuning uchun yangi fayl qoʻshsangiz uni `src/app/modules.js` ga ham yozing.

## Eslatma

Barcha raqamlar va kompaniyalar **namuna (demo) maʼlumot**. Haqiqiy integratsiyalar (iiko, 1C, Billz va h.k.) hali ulanmagan.
