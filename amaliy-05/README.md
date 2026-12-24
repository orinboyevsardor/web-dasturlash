# 5-amaliy ish — Tez Taom: tashqi API va o'z REST API

**Talaba:** Orinboyev Sardor, 942-24-guruh

## Ishga tushirish
```bash
cd backend
npm install
node server.js
```
Server: http://localhost:3000. Keyin `frontend/katalog.html` faylini brauzerda oching.

## Endpointlar
| Metod | URL | Tavsif | Javob kodi |
|---|---|---|---|
| GET | `/api/mahsulotlar` | Barcha taomlar; `?q=matn` — nom bo'yicha qidiruv | 200 |
| GET | `/api/mahsulotlar/:id` | Bitta taom | 200, 404 |
| POST | `/api/mahsulotlar` | Yangi taom qo'shish | 201, 400 |
| PUT | `/api/mahsulotlar/:id` | Taomni to'liq yangilash | 200, 400, 404 |
| DELETE | `/api/mahsulotlar/:id` | Taomni o'chirish | 200, 404 |

POST/PUT tanasi: `nomi` (kamida 2 belgi), `kategoriya` (burger, qoshimcha, ichimlik, milliy), `narx` (musbat son) — majburiy; `mavjud`, `rasm`, `teglar` — ixtiyoriy.

## Tekshirish (curl, Git Bash)
```bash
curl "http://localhost:3000/api/mahsulotlar?q=somsa"
curl http://localhost:3000/api/mahsulotlar/1
curl -X POST http://localhost:3000/api/mahsulotlar -H "Content-Type: application/json" -d '{"nomi":"Pitsa","kategoriya":"burger","narx":45000}'
curl -X PUT http://localhost:3000/api/mahsulotlar/13 -H "Content-Type: application/json" -d '{"nomi":"Pitsa katta","kategoriya":"burger","narx":60000}'
curl -X DELETE http://localhost:3000/api/mahsulotlar/13
```

## Tashqi API
`frontend/api-sahifa.html` — Open-Meteo (kalitsiz): shahar nomi bo'yicha ob-havo. Yuklanish va xato holatlari `js/tashqi-api.js` da.
