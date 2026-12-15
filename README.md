# YADROO Data

**The Intelligent Core of Enterprise Data** — koʻp filialli biznes (QSR, FMCG, Retail) uchun maʼlumotlar va AI platformasining interaktiv prototipi.

## Ishga tushirish

`index.html` faylini brauzerda oching yoki lokal server bilan:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Server, oʻrnatish yoki tashqi kutubxona shart emas (sof HTML, CSS va JavaScript).

## Loyiha tuzilishi

```
index.html                      # Asosiy sahifa: yuklash ekrani va ilova qobigʻi
assets/
├── css/
│   ├── 01-tokens.css           # Brend ranglari, shriftlar, oʻlchamlar
│   ├── 02-base.css ... 09-additions.css   # Umumiy uslublar
│   ├── pages/                  # Har bir sahifa uslubi
│   ├── executive/              # Rahbar rejimi va soha paketlari
│   └── pilot/yasa-home.css     # Yasa Home brendi
└── js/
    ├── core/                   # Yordamchi funksiyalar, ikonlar, holat, modal oynalar, jadval, grafiklar
    ├── i18n/                   # Tarjima tizimi (UZ / EN / RU) va oʻzbekcha lugʻat
    ├── data/                   # Demo maʼlumotlar: Nova Retail, QSR, FMCG, Retail paketlari
    ├── app/                    # Ilova qobigʻi (menyu, router, qidiruv), demo tur, ishga tushirish
    ├── pages/                  # Mutaxassis rejimi sahifalari
    │   ├── overview.js         #   Umumiy koʻrinish
    │   ├── data-sources.js     #   Maʼlumot manbalari
    │   ├── pipelines.js        #   Pipeline'lar (vizual quruvchi)
    │   ├── lakehouse.js        #   Lakehouse
    │   ├── sql-workspace.js    #   SQL ish maydoni
    │   ├── dashboards.js       #   Dashboard'lar
    │   ├── ai-intelligence.js  #   AI tahlil
    │   ├── data-catalog.js     #   Maʼlumotlar katalogi
    │   ├── data-quality.js     #   Maʼlumot sifati
    │   ├── governance.js       #   Boshqaruv va xavfsizlik
    │   └── settings.js         #   Sozlamalar
    ├── executive/              # Rahbar rejimi sahifalari
    │   ├── home.js             #   Bosh sahifa
    │   ├── reports.js          #   Hisobotlar
    │   ├── ai-assistant.js     #   AI yordamchi
    │   ├── connections.js      #   Ulanishlar (3 qadamli usta)
    │   ├── alerts-telegram.js  #   Ogohlantirishlar va Telegram
    │   └── settings.js         #   Rollar va sozlamalar
    └── pilot/
        ├── yasa-home.js        # Yasa Home pilot ish maydoni (mebel)
        └── roi-calculator.js   # ROI hisob-kitobi
```

Skriptlar `index.html`da belgilangan tartibda yuklanadi: avval `core` va `i18n`, keyin `data`, ilova qobigʻi, sahifalar va oxirida `app/boot.js`.

## Imkoniyatlar

- **Ikki rejim:** Rahbar (oddiy, 5 boʻlim) va Mutaxassis (toʻliq texnik vositalar).
- **Soha paketlari:** QSR, FMCG, Retail hamda Yasa Home pilot ish maydoni.
- **Tillar:** UZ / EN / RU. **Valyuta:** soʻm / $. Yorugʻ va qorongʻi mavzu.
- Sahifalar manzili: `index.html#/overview`, `#/reports`, `#/ai`, `#/connections` va h.k.
- Demo tur: `index.html?demo=1`

## Eslatma

Barcha raqamlar va kompaniyalar **namuna (demo) maʼlumot**. Haqiqiy integratsiyalar (iiko, 1C, Billz va h.k.) hali ulanmagan.
