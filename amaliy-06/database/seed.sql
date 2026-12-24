-- Boshlang'ich ma'lumotlar (schema.sql dan keyin ishga tushiriladi)
SET NAMES utf8mb4;
USE tez_taom;

-- 5-kategoriyada hali taom yo'q: LEFT JOIN va INNER JOIN farqini ko'rsatadi
INSERT INTO kategoriyalar (id, nomi) VALUES
  (1, 'burger'),
  (2, 'qoshimcha'),
  (3, 'ichimlik'),
  (4, 'milliy'),
  (5, 'desert');

INSERT INTO mahsulotlar (nomi, narx, mavjud, rasm, teglar, kategoriya_id) VALUES
  ('«Urganch» lavashi', 32000, TRUE, 'rasmlar/lavash.jpg', 'go''shtli,mashhur', 1),
  ('«Dabl Chizburger»', 38000, TRUE, 'rasmlar/chizburger.jpg', 'pishloqli,mashhur', 1),
  ('«Zinger» tovuq burger', 29000, TRUE, 'rasmlar/zinger.jpg', 'achchiq,tovuq', 1),
  ('Hot-dog', 18000, FALSE, 'rasmlar/hotdog.jpg', 'yangi,tezkor', 1),
  ('Kartoshka fri', 14000, TRUE, 'rasmlar/fri.jpg', 'qo''shimcha,vegetarian', 2),
  ('Qishloqcha kartoshka', 16000, TRUE, 'rasmlar/qishloqcha.jpg', 'qo''shimcha,achchiq', 2),
  ('Mevali limonad', 12000, TRUE, 'rasmlar/limonad.jpg', 'sovuq,tabiiy', 3),
  ('Cola 0,5 l', 9000, TRUE, 'rasmlar/cola.jpg', 'sovuq', 3),
  ('Ko''k choy', 6000, TRUE, 'rasmlar/choy.jpg', 'issiq,tabiiy', 3),
  ('Somsa (go''shtli)', 9000, TRUE, 'rasmlar/somsa.jpg', 'milliy,chegirma', 4),
  ('Qatlama', 11000, TRUE, 'rasmlar/qatlama.jpg', 'milliy,chegirma', 4),
  ('Chuchvara', 25000, FALSE, 'rasmlar/chuchvara.jpg', 'milliy,issiq', 4),
  ('Tovuqli lavash', 28000, TRUE, 'rasmlar/lavash.jpg', 'tovuq', 1),
  ('Qora choy', 5000, TRUE, 'rasmlar/choy.jpg', 'issiq', 3),
  ('Tovuqli somsa', 8000, TRUE, 'rasmlar/somsa.jpg', 'milliy,tovuq', 4);
