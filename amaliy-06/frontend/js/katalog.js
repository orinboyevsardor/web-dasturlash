// js/katalog.js — ma'lumot REST API (MySQL) dan olinadi

// GitHub Pages'da Node.js ishlamaydi: u yerda namunaviy fayl ko'rsatiladi
const LOKAL = ["localhost", "127.0.0.1", ""].includes(location.hostname);
const API = "http://localhost:3000/api/mahsulotlar";
const KATEGORIYA_API = "http://localhost:3000/api/kategoriyalar";

const konteyner = document.getElementById("konteyner");
const soni = document.getElementById("soni");
const boshXabar = document.getElementById("boshXabar");
const qidiruv = document.getElementById("qidiruv");
const kategoriya = document.getElementById("kategoriya");
const saralash = document.getElementById("saralash");
const yuklashHolati = document.getElementById("yuklashHolati");
const qoshishForma = document.getElementById("qoshishForma");
const formaXabari = document.getElementById("formaXabari");

let mahsulotlar = []; // serverdan keladi

const narxMatni = (n) => n.toLocaleString("ru-RU") + " so'm";

// ---- so'rov yuborish (xatolar bitta joyda) ----
async function sorov(url, sozlama) {
  let res;
  try {
    res = await fetch(url, sozlama);
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Server ishga tushirilganmi? (node server.js)");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.xato || "Server xatosi: " + res.status);
  return data;
}

async function yukla() {
  yuklashHolati.textContent = "Yuklanmoqda...";
  try {
    mahsulotlar = await sorov(LOKAL ? API : "demo-data.json");
    yuklashHolati.textContent = "";
  } catch (xato) {
    mahsulotlar = [];
    yuklashHolati.textContent = xato.message;
  }
  statistikaniChiqar();
  kategoriyalarniTuzish();
  yangila();
}

// ---- statistika ----
function statistikaniChiqar() {
  const jami = mahsulotlar.length;
  const ortacha = jami ? mahsulotlar.reduce((s, m) => s + m.narx, 0) / jami : 0;
  const maxNarx = mahsulotlar.reduce((mx, m) => Math.max(mx, m.narx), 0);
  const qimmat = mahsulotlar.find((m) => m.narx === maxNarx);
  document.getElementById("statJami").textContent = jami;
  document.getElementById("statOrtacha").textContent = narxMatni(Math.round(ortacha));
  document.getElementById("statQimmat").textContent = qimmat ? qimmat.nomi : "—";
}

function kategoriyalarniTuzish() {
  const tanlangan = kategoriya.value;
  const nomlar = [...new Set(mahsulotlar.map((m) => m.kategoriya))];
  kategoriya.replaceChildren(new Option("Barchasi", "hammasi"));
  nomlar.forEach((k) => kategoriya.append(new Option(k[0].toUpperCase() + k.slice(1), k)));
  kategoriya.value = nomlar.includes(tanlangan) ? tanlangan : "hammasi";
}

// ---- kartani yaratish (faqat textContent) ----
function tugmaYarat(matn, klass) {
  const tugma = document.createElement("button");
  tugma.type = "button";
  tugma.className = "tugma " + klass;
  tugma.textContent = matn;
  return tugma;
}

function kartaYarat(m) {
  const karta = document.createElement("article");
  karta.className = "karta";
  karta.dataset.id = m.id;

  const rasm = document.createElement("img");
  rasm.src = m.rasm;
  rasm.alt = m.nomi;
  rasm.width = 800;
  rasm.height = 500;
  rasm.loading = "lazy";

  const h3 = document.createElement("h3");
  h3.textContent = m.nomi;

  const narx = document.createElement("p");
  narx.textContent = narxMatni(m.narx);

  const holat = document.createElement("p");
  holat.textContent = m.mavjud ? "Mavjud" : "Hozircha yo'q";

  karta.append(rasm, h3, narx, holat,
    tugmaYarat("Batafsil", "batafsil"));
  if (LOKAL) karta.append(" ", tugmaYarat("O'chirish", "ochirish"));
  return karta;
}

function chiqar(royxat) {
  konteyner.innerHTML = "";
  royxat.forEach((m) => konteyner.append(kartaYarat(m)));
  soni.textContent = royxat.length;
  boshXabar.hidden = royxat.length !== 0;
}

// ---- qidiruv + filtr + saralash birgalikda ----
function yangila() {
  const soz = qidiruv.value.trim().toLowerCase();
  const kat = kategoriya.value;

  const royxat = mahsulotlar
    .filter((m) => m.nomi.toLowerCase().includes(soz))
    .filter((m) => kat === "hammasi" || m.kategoriya === kat);

  switch (saralash.value) {
    case "narx-osish":
      royxat.sort((a, b) => a.narx - b.narx);
      break;
    case "narx-kamayish":
      royxat.sort((a, b) => b.narx - a.narx);
      break;
    case "nom":
      royxat.sort((a, b) => a.nomi.localeCompare(b.nomi, "uz"));
      break;
  }
  chiqar(royxat);
}

// ---- yangi element: POST ----
qoshishForma.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tana = {
    nomi: qoshishForma.elements.nomi.value,
    kategoriya_id: Number(qoshishForma.elements.kategoriya.value),
    narx: Number(qoshishForma.elements.narx.value),
  };
  try {
    await sorov(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tana),
    });
    qoshishForma.reset();
    formaXabari.className = "muvaffaqiyat";
    formaXabari.textContent = "Taom qo'shildi";
    await yukla();
  } catch (xato) {
    formaXabari.className = "xato";
    formaXabari.textContent = xato.message; // 400 bo'lsa server xabari
  }
});

// ---- event delegation: batafsil va o'chirish ----
konteyner.addEventListener("click", async (e) => {
  const tugma = e.target.closest("button");
  if (!tugma) return;
  const id = Number(tugma.closest(".karta").dataset.id);
  const tanlangan = mahsulotlar.find((m) => m.id === id);
  if (!tanlangan) return;

  if (tugma.classList.contains("batafsil")) {
    modalOch(tanlangan);
  } else if (confirm(`«${tanlangan.nomi}» o'chirilsinmi?`)) {
    try {
      await sorov(`${API}/${id}`, { method: "DELETE" });
      await yukla();
    } catch (xato) {
      yuklashHolati.textContent = xato.message;
    }
  }
});

qidiruv.addEventListener("input", yangila);
kategoriya.addEventListener("change", yangila);
saralash.addEventListener("change", yangila);

// formadagi kategoriyalar bazadan olinadi
async function formaKategoriyalari() {
  try {
    const royxat = await sorov(KATEGORIYA_API);
    qoshishForma.elements.kategoriya.replaceChildren(
      ...royxat.map((k) => new Option(k.nomi, k.id))
    );
  } catch (xato) {
    formaXabari.className = "xato";
    formaXabari.textContent = xato.message;
  }
}

if (LOKAL) {
  formaKategoriyalari();
} else {
  document.getElementById("qoshishBolimi").hidden = true;
  document.getElementById("demoIzoh").hidden = false;
}
yukla();
