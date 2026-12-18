-- Struktur database AgroSmart. Aman dijalankan berulang (IF NOT EXISTS).
-- Untuk phpMyAdmin / hosting: pilih dulu database tujuan (misal agrosmart atau u123_agrosmart), lalu import file ini.

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(191) NULL UNIQUE,
  phone         VARCHAR(15)  NULL UNIQUE,
  password_hash VARCHAR(100) NULL,
  google_id     VARCHAR(64)  NULL UNIQUE,
  avatar_url    VARCHAR(500) NULL,
  bio           VARCHAR(100) NULL,
  role          ENUM('anggota', 'pengurus') NOT NULL DEFAULT 'anggota',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Kode undangan KWT (hanya yang punya kode bisa mendaftar)
CREATE TABLE IF NOT EXISTS invite_codes (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code       VARCHAR(32) NOT NULL UNIQUE,
  is_active  TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ===== Tahap B2: Diskusi komunitas =====
CREATE TABLE IF NOT EXISTS discussions (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  title      VARCHAR(150) NOT NULL,
  body       TEXT NOT NULL,
  tag        ENUM('Diskusi', 'Tanya Jawab', 'Tips') NOT NULL DEFAULT 'Diskusi',
  photo_url  VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_discussions_created (created_at)
);

CREATE TABLE IF NOT EXISTS comments (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  discussion_id INT UNSIGNED NOT NULL,
  user_id       INT UNSIGNED NOT NULL,
  body          VARCHAR(1000) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_comments_discussion (discussion_id, created_at)
);

-- Satu orang hanya bisa like / simpan satu diskusi satu kali (PRIMARY KEY gabungan)
CREATE TABLE IF NOT EXISTS discussion_likes (
  discussion_id INT UNSIGNED NOT NULL,
  user_id       INT UNSIGNED NOT NULL,
  PRIMARY KEY (discussion_id, user_id),
  FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS discussion_saves (
  discussion_id INT UNSIGNED NOT NULL,
  user_id       INT UNSIGNED NOT NULL,
  PRIMARY KEY (discussion_id, user_id),
  FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ===== Tahap B3: Artikel, Tanaman, Perawatan rutin =====
CREATE TABLE IF NOT EXISTS plants (
  id               VARCHAR(30) PRIMARY KEY,
  name             VARCHAR(50) NOT NULL,
  icon             ENUM('flame','cherry','leaf','salad','carrot','bean','wheat','sprout','banana') NOT NULL,
  color            CHAR(7) NOT NULL,
  base_water       TINYINT UNSIGNED NOT NULL,
  fertilize_every  SMALLINT UNSIGNED NOT NULL,
  pest_check_every SMALLINT UNSIGNED NOT NULL,
  tip              VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_plants (
  user_id  INT UNSIGNED NOT NULL,
  plant_id VARCHAR(30) NOT NULL,
  added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, plant_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
);

-- Catatan terakhir kali tugas perawatan dikerjakan (pupuk / hama / gulma)
CREATE TABLE IF NOT EXISTS care_logs (
  user_id  INT UNSIGNED NOT NULL,
  plant_id VARCHAR(30) NOT NULL,
  task_id  VARCHAR(20) NOT NULL,
  done_on  DATE NOT NULL,
  PRIMARY KEY (user_id, plant_id, task_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS articles (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  summary      VARCHAR(255) NOT NULL DEFAULT '',
  content      MEDIUMTEXT NOT NULL,
  tag          ENUM('Tips','Artikel','Tutorial','Video') NOT NULL DEFAULT 'Artikel',
  kind         ENUM('chili','rice','leaf','drone','hydro','pest','soil','tomato') NOT NULL DEFAULT 'leaf',
  video_url    VARCHAR(255) NULL,
  read_minutes TINYINT UNSIGNED NOT NULL DEFAULT 3,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- "Dibaca" dihitung per anggota (satu anggota = satu kali), bukan per refresh
CREATE TABLE IF NOT EXISTS article_reads (
  article_id INT UNSIGNED NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  PRIMARY KEY (article_id, user_id),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS article_favorites (
  article_id INT UNSIGNED NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  PRIMARY KEY (article_id, user_id),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ===== Tahap B4: Diagnosis AI, riwayat, rencana perawatan penyakit =====
-- Mencatat setiap pemakaian AI (untuk membatasi kuota harian per anggota)
CREATE TABLE IF NOT EXISTS ai_usage (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_usage_user_time (user_id, created_at)
);

-- Hasil diagnosis. saved = 0 berarti belum disimpan ke riwayat (dihapus otomatis setelah 1 hari)
CREATE TABLE IF NOT EXISTS diagnoses (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL,
  plant         VARCHAR(60)  NOT NULL,
  disease       VARCHAR(120) NOT NULL,
  healthy       TINYINT(1) NOT NULL,
  confidence    TINYINT UNSIGNED NOT NULL,
  symptoms      TEXT NOT NULL,
  cause         TEXT NOT NULL,
  treatment     TEXT NOT NULL,   -- daftar (JSON)
  prevention    TEXT NOT NULL,   -- daftar (JSON)
  plan          TEXT NOT NULL,   -- langkah perawatan berkala (JSON)
  duration_days SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  article_id    INT UNSIGNED NULL,
  photo_thumb   MEDIUMTEXT NULL, -- foto kecil (data URL JPEG)
  model         VARCHAR(60) NOT NULL DEFAULT '',
  saved         TINYINT(1) NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL,
  INDEX idx_diagnoses_user (user_id, saved, created_at)
);

CREATE TABLE IF NOT EXISTS care_plans (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL,
  diagnosis_id  INT UNSIGNED NULL UNIQUE,
  plant         VARCHAR(60)  NOT NULL,
  disease       VARCHAR(120) NOT NULL,
  start_date    DATE NOT NULL,
  duration_days SMALLINT UNSIGNED NOT NULL,
  steps         TEXT NOT NULL,   -- JSON: [{id, label, everyDays}]
  article_id    INT UNSIGNED NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (diagnosis_id) REFERENCES diagnoses(id) ON DELETE SET NULL,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL,
  INDEX idx_care_plans_user (user_id, created_at)
);

CREATE TABLE IF NOT EXISTS care_plan_logs (
  plan_id INT UNSIGNED NOT NULL,
  step_id VARCHAR(20) NOT NULL,
  done_on DATE NOT NULL,
  PRIMARY KEY (plan_id, step_id),
  FOREIGN KEY (plan_id) REFERENCES care_plans(id) ON DELETE CASCADE
);

-- Status baca & sembunyikan notifikasi per pengguna
CREATE TABLE IF NOT EXISTS notification_reads (
  user_id   INT UNSIGNED NOT NULL,
  notif_key VARCHAR(80) NOT NULL,
  dismissed TINYINT(1) NOT NULL DEFAULT 0,
  read_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notif_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
