-- 10 dan ortiq SQL so'rov (schema.sql va seed.sql dan keyin)
SET NAMES utf8mb4;
USE tez_taom;

-- 1. Narxi 20 000 so'mdan qimmat, mavjud bo'lgan taomlar: eng qimmat 5 tasi
SELECT nomi, narx FROM mahsulotlar
WHERE narx > 20000 AND mavjud = TRUE
ORDER BY narx DESC
LIMIT 5;

-- 2. Nomida "somsa" so'zi bor taomlar (LIKE bilan qidiruv)
SELECT id, nomi, narx FROM mahsulotlar
WHERE nomi LIKE '%somsa%';

-- 3. Jami taomlar soni va o'rtacha narx
SELECT COUNT(*) AS jami, ROUND(AVG(narx), 2) AS ortacha_narx
FROM mahsulotlar;

-- 4. Eng qimmat va eng arzon narx
SELECT MAX(narx) AS eng_qimmat, MIN(narx) AS eng_arzon
FROM mahsulotlar;

-- 5. Har bir kategoriyadagi taomlar soni va narxlar yig'indisi (GROUP BY)
SELECT kategoriya_id, COUNT(*) AS soni, SUM(narx) AS jami_narx
FROM mahsulotlar
GROUP BY kategoriya_id;

-- 6. INNER JOIN: taomlar kategoriya nomi bilan
SELECT m.nomi, m.narx, k.nomi AS kategoriya
FROM mahsulotlar m
INNER JOIN kategoriyalar k ON m.kategoriya_id = k.id
ORDER BY k.nomi, m.nomi;

-- 7. LEFT JOIN: barcha kategoriyalar, taomi yo'qlari ham (desert = 0)
SELECT k.nomi AS kategoriya, COUNT(m.id) AS soni
FROM kategoriyalar k
LEFT JOIN mahsulotlar m ON m.kategoriya_id = k.id
GROUP BY k.id, k.nomi;

-- 8. O'rtacha narxi 15 000 so'mdan yuqori kategoriyalar (HAVING)
SELECT k.nomi, ROUND(AVG(m.narx), 2) AS ortacha
FROM kategoriyalar k
INNER JOIN mahsulotlar m ON m.kategoriya_id = k.id
GROUP BY k.id, k.nomi
HAVING AVG(m.narx) > 15000;

-- 9. UPDATE: Hot-dog yana sotuvda
UPDATE mahsulotlar SET mavjud = TRUE
WHERE nomi = 'Hot-dog';

-- 10. UPDATE: ichimliklar narxi 10% ga oshirildi
UPDATE mahsulotlar SET narx = narx * 1.10
WHERE kategoriya_id = 3;

-- 11. DELETE: bitta taomni o'chirish (WHERE shart!)
DELETE FROM mahsulotlar
WHERE nomi = 'Qora choy';
