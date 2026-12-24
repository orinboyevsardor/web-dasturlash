-- Tez Taom ma'lumotlar bazasi (MySQL 8 / MariaDB)
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS tez_taom
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tez_taom;

-- avval bog'langan jadval o'chiriladi
DROP TABLE IF EXISTS mahsulotlar;
DROP TABLE IF EXISTS kategoriyalar;

CREATE TABLE kategoriyalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE mahsulotlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(150) NOT NULL,
  narx DECIMAL(12,2) NOT NULL,
  mavjud BOOLEAN NOT NULL DEFAULT TRUE,
  rasm VARCHAR(255) NOT NULL DEFAULT 'rasmlar/bosh.svg',
  teglar VARCHAR(255) NOT NULL DEFAULT '',
  kategoriya_id INT NOT NULL,
  yaratilgan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (kategoriya_id) REFERENCES kategoriyalar(id)
);
