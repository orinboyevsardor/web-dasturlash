// server.js — Tez Taom REST API (Node.js + Express)
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FAYL = path.join(__dirname, "data.json");
const KATEGORIYALAR = ["burger", "qoshimcha", "ichimlik", "milliy"];

app.use(cors()); // boshqa manzildagi frontend so'rov yubora olishi uchun
app.use(express.json()); // JSON tanani req.body ga o'qiydi

const oqi = () => JSON.parse(fs.readFileSync(FAYL, "utf8"));
const yoz = (d) => fs.writeFileSync(FAYL, JSON.stringify(d, null, 2) + "\n");

// ===== GET =====
// Ro'yxat (?q=matn bo'yicha qidiruv)
app.get("/api/mahsulotlar", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  res.json(oqi().filter((m) => m.nomi.toLowerCase().includes(q)));
});

// Bitta mahsulot
app.get("/api/mahsulotlar/:id", (req, res) => {
  const m = oqi().find((x) => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ xato: "Mahsulot topilmadi" });
  res.json(m);
});

// ===== POST va PUT =====
// Yangi mahsulot qo'shish
app.post("/api/mahsulotlar", (req, res) => {
  const xato = tekshir(req.body);
  if (xato) return res.status(400).json({ xato });

  const d = oqi();
  const id = d.reduce((max, m) => Math.max(max, m.id), 0) + 1;
  const yangi = { id, ...tozala(req.body) };
  d.push(yangi);
  yoz(d);
  res.status(201).json(yangi);
});

// Mahsulotni to'liq yangilash
app.put("/api/mahsulotlar/:id", (req, res) => {
  const d = oqi();
  const i = d.findIndex((m) => m.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ xato: "Mahsulot topilmadi" });

  const xato = tekshir(req.body);
  if (xato) return res.status(400).json({ xato });

  d[i] = { id: d[i].id, ...tozala(req.body) };
  yoz(d);
  res.json(d[i]);
});

// ===== DELETE =====
app.delete("/api/mahsulotlar/:id", (req, res) => {
  const d = oqi();
  const i = d.findIndex((m) => m.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ xato: "Mahsulot topilmadi" });

  const [ochirilgan] = d.splice(i, 1);
  yoz(d);
  res.json(ochirilgan);
});

// ===== Xatolarni ushlash va serverni ishga tushirish =====
// Noto'g'ri JSON yoki kutilmagan xato
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ xato: "JSON formati noto'g'ri" });
  console.error(err);
  res.status(500).json({ xato: "Server xatosi" });
});

app.listen(PORT, () => console.log(`Server ishlamoqda: http://localhost:${PORT}/api/mahsulotlar`));
