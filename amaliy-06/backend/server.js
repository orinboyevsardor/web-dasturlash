// server.js — Tez Taom REST API (Express + MySQL)
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Barcha GET so'rovlari uchun umumiy qism (JOIN bilan kategoriya nomi)
const TANLASH = `
  SELECT m.id, m.nomi, m.narx, m.mavjud, m.rasm, m.teglar,
         m.kategoriya_id, k.nomi AS kategoriya
  FROM mahsulotlar m
  LEFT JOIN kategoriyalar k ON m.kategoriya_id = k.id`;

// Baza qatorini frontend kutgan ko'rinishga keltirish
const shakl = (r) => ({
  ...r,
  mavjud: Boolean(r.mavjud),
  teglar: r.teglar ? r.teglar.split(",") : [],
});

async function topish(id) {
  const [rows] = await db.query(`${TANLASH} WHERE m.id = ?`, [id]);
  return rows.length ? shakl(rows[0]) : null;
}

// async funksiyadagi xatoni ushlab, 500 qaytaradi (try/catch bir joyda)
const ushla = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    console.error(e); // tafsilot faqat konsolda
    res.status(500).json({ xato: "Server xatosi" });
  }
};

// Xato bo'lsa matn, aks holda null
async function tekshir(body) {
  const { nomi, narx, kategoriya_id, mavjud, rasm, teglar } = body || {};
  if (typeof nomi !== "string" || nomi.trim().length < 2 || nomi.length > 150)
    return "nomi majburiy (2–150 ta belgi)";
  if (typeof narx !== "number" || !(narx > 0) || narx >= 1e10)
    return "narx musbat son bo'lishi kerak";
  if (mavjud !== undefined && typeof mavjud !== "boolean")
    return "mavjud true yoki false bo'lishi kerak";
  if (rasm !== undefined && (typeof rasm !== "string" || rasm.length > 255))
    return "rasm 255 belgidan oshmagan matn bo'lishi kerak";
  if (teglar !== undefined && (!Array.isArray(teglar) || teglar.join(",").length > 255))
    return "teglar qisqa matnlar massivi bo'lishi kerak";
  if (!Number.isInteger(kategoriya_id))
    return "kategoriya_id majburiy (butun son)";
  const [k] = await db.query("SELECT id FROM kategoriyalar WHERE id = ?", [kategoriya_id]);
  if (!k.length) return "bunday kategoriya yo'q";
  return null;
}

const qiymatlar = (b) => [
  b.nomi.trim(),
  b.narx,
  b.mavjud ?? true,
  b.rasm || "rasmlar/bosh.svg",
  (b.teglar || []).join(","),
  b.kategoriya_id,
];

// ===== GET =====
app.get("/api/kategoriyalar", ushla(async (req, res) => {
  const [rows] = await db.query("SELECT id, nomi FROM kategoriyalar ORDER BY id");
  res.json(rows);
}));

app.get("/api/mahsulotlar", ushla(async (req, res) => {
  const q = `%${req.query.q || ""}%`;
  const [rows] = await db.query(`${TANLASH} WHERE m.nomi LIKE ? ORDER BY m.id`, [q]);
  res.json(rows.map(shakl));
}));

app.get("/api/mahsulotlar/:id", ushla(async (req, res) => {
  const m = await topish(Number(req.params.id) || 0);
  if (!m) return res.status(404).json({ xato: "Mahsulot topilmadi" });
  res.json(m);
}));

// ===== POST va PUT =====
app.post("/api/mahsulotlar", ushla(async (req, res) => {
  const xato = await tekshir(req.body);
  if (xato) return res.status(400).json({ xato });

  const [r] = await db.query(
    `INSERT INTO mahsulotlar (nomi, narx, mavjud, rasm, teglar, kategoriya_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    qiymatlar(req.body)
  );
  res.status(201).json(await topish(r.insertId));
}));

app.put("/api/mahsulotlar/:id", ushla(async (req, res) => {
  const id = Number(req.params.id) || 0;
  if (!(await topish(id))) return res.status(404).json({ xato: "Mahsulot topilmadi" });

  const xato = await tekshir(req.body);
  if (xato) return res.status(400).json({ xato });

  await db.query(
    `UPDATE mahsulotlar
     SET nomi = ?, narx = ?, mavjud = ?, rasm = ?, teglar = ?, kategoriya_id = ?
     WHERE id = ?`,
    [...qiymatlar(req.body), id]
  );
  res.json(await topish(id));
}));

// ===== DELETE =====
app.delete("/api/mahsulotlar/:id", ushla(async (req, res) => {
  const m = await topish(Number(req.params.id) || 0);
  if (!m) return res.status(404).json({ xato: "Mahsulot topilmadi" });

  await db.query("DELETE FROM mahsulotlar WHERE id = ?", [m.id]);
  res.json(m);
}));

// ===== Xatolarni ushlash va serverni ishga tushirish =====
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ xato: "JSON formati noto'g'ri" });
  console.error(err);
  res.status(500).json({ xato: "Server xatosi" });
});

app.listen(PORT, () => console.log(`Server ishlamoqda: http://localhost:${PORT}/api/mahsulotlar`));
