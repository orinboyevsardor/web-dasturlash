# 6-amaliy ish — Tez Taom: MySQL va saytni internetga chiqarish

**Jonli havola:** https://orinboyevsardor.github.io/web-dasturlash/

**Talaba:** Orinboyev Sardor, 942-24-guruh

Jonli saytda katalog namunaviy `demo-data.json` dan o'qiladi (GitHub Pages'da Node.js ishlamaydi). API va baza o'z kompyuterda ishlaydi.

## Bazani yaratish
XAMPP'da MySQL'ni yoqing. phpMyAdmin → **Import**: avval `database/schema.sql`, keyin `database/seed.sql`.
Yoki terminalda (`amaliy-06` papkasida):
```bash
mysql -u root -p --default-character-set=utf8mb4 -e "source database/schema.sql"
mysql -u root -p --default-character-set=utf8mb4 -e "source database/seed.sql"
```
`database/queries.sql` — SQL so'rovlar (oxirgilari ma'lumotni o'zgartiradi; qayta tiklash uchun schema va seed ni yana ishga tushiring).

## Serverni ishga tushirish
```bash
cd backend
npm install
cp .env.example .env    # keyin .env ichida DB_USER va DB_PASS ni yozing
node server.js
```
Keyin `frontend/katalog.html` faylini brauzerda oching.

## Jadvallar (1:N)
```
kategoriyalar (1)                 mahsulotlar (N)
-----------------                 ----------------------------
id   INT PK AI        <──────┐    id             INT PK AI
nomi VARCHAR(100) UNIQUE     │    nomi           VARCHAR(150)
                             │    narx           DECIMAL(12,2)
                             │    mavjud         BOOLEAN
                             │    rasm           VARCHAR(255)
                             │    teglar         VARCHAR(255)
                             └─── kategoriya_id  INT FK
                                  yaratilgan     DATETIME
```

## Endpointlar
| Metod | URL | Tavsif | Javob kodi |
|---|---|---|---|
| GET | `/api/kategoriyalar` | Kategoriyalar ro'yxati | 200, 500 |
| GET | `/api/mahsulotlar` | Taomlar kategoriya nomi bilan (JOIN); `?q=` — LIKE qidiruv | 200, 500 |
| GET | `/api/mahsulotlar/:id` | Bitta taom | 200, 404, 500 |
| POST | `/api/mahsulotlar` | Qo'shish | 201, 400, 500 |
| PUT | `/api/mahsulotlar/:id` | Yangilash | 200, 400, 404, 500 |
| DELETE | `/api/mahsulotlar/:id` | O'chirish | 200, 404, 500 |

POST/PUT tanasi: `nomi`, `narx`, `kategoriya_id` — majburiy; `mavjud`, `rasm`, `teglar` — ixtiyoriy.

## Xavfsizlik
Barcha so'rovlar parametrli (`?`), parol `.env` da (GitHub'ga yuklanmaydi), texnik xato faqat server konsolida.

## Deploy
`.github/workflows/pages.yml` — `main` ga har push qilinganda `amaliy-06/frontend` GitHub Pages'ga chiqadi.
Bir marta: repo **Settings → Pages → Source: GitHub Actions**.
