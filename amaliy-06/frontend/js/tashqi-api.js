// js/tashqi-api.js — Open-Meteo API (kalit talab qilmaydi)

const qidirForma = document.getElementById("qidirForma");
const shaharInput = document.getElementById("shahar");
const qidirTugma = document.getElementById("qidirTugma");
const holat = document.getElementById("holat");
const natija = document.getElementById("natija");

// fetch + response.ok tekshiruvi bitta joyda
async function jsonOl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Server javobi: " + res.status);
  return res.json();
}

function kartaQosh(nom, qiymat) {
  const karta = document.createElement("div");
  karta.className = "stat";
  const q = document.createElement("span");
  q.className = "stat-qiymat";
  q.textContent = qiymat;
  const n = document.createElement("span");
  n.textContent = nom;
  karta.append(q, n);
  natija.append(karta);
}

function chiqar(joy, havo) {
  const yomgir = havo.precipitation > 0;
  const shamol = havo.wind_speed_10m > 30;
  kartaQosh("Shahar", `${joy.name}, ${joy.country || ""}`);
  kartaQosh("Harorat", `${havo.temperature_2m} °C`);
  kartaQosh("Namlik", `${havo.relative_humidity_2m} %`);
  kartaQosh("Shamol tezligi", `${havo.wind_speed_10m} km/soat`);
  kartaQosh("Yog'ingarchilik", `${havo.precipitation} mm`);
  kartaQosh("Yetkazish", yomgir || shamol ? "Kechikishi mumkin" : "Odatdagidek");
}

async function qidir(nom) {
  holat.textContent = "Yuklanmoqda...";
  holat.classList.remove("xato");
  natija.replaceChildren();
  qidirTugma.disabled = true;

  try {
    // 1) shahar nomidan koordinata
    const geo = await jsonOl(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nom)}&count=1`
    );
    if (!geo.results) throw new Error("Bunday shahar topilmadi");
    const joy = geo.results[0];

    // 2) koordinata bo'yicha ob-havo
    const data = await jsonOl(
      `https://api.open-meteo.com/v1/forecast?latitude=${joy.latitude}&longitude=${joy.longitude}` +
      "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=auto"
    );
    chiqar(joy, data.current);
    holat.textContent = "";
  } catch (xato) {
    // fetch tarmoq xatosida TypeError beradi
    holat.textContent = xato instanceof TypeError
      ? "Xatolik: internet aloqasini tekshiring"
      : "Xatolik: " + xato.message;
    holat.classList.add("xato");
  } finally {
    qidirTugma.disabled = false;
  }
}

qidirForma.addEventListener("submit", (e) => {
  e.preventDefault();
  const nom = shaharInput.value.trim();
  if (nom) qidir(nom);
});
