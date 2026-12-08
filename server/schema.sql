-- Database tables for the Bangladesh Travel Guide.
-- This file is run automatically by:  npm run setup
-- (the database itself is created by the setup script).

-- 1. All tourist destinations
CREATE TABLE IF NOT EXISTS destinations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  location      VARCHAR(160) NOT NULL,
  description   VARCHAR(600) NOT NULL,
  image         VARCHAR(300) NOT NULL DEFAULT '',
  wiki_title    VARCHAR(120) NOT NULL DEFAULT '',
  lat           DOUBLE NOT NULL,
  lng           DOUBLE NOT NULL,
  best_time     VARCHAR(120) NOT NULL,
  how_to_go     VARCHAR(400) NOT NULL,
  highlights    TEXT NOT NULL,
  cost_per_day  INT NOT NULL DEFAULT 0
) DEFAULT CHARSET=utf8mb4;

-- 2. Admin accounts (the password is stored as a hash, never as plain text)
CREATE TABLE IF NOT EXISTS admins (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  username       VARCHAR(50) NOT NULL UNIQUE,
  password_hash  VARCHAR(300) NOT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

-- 3. Messages sent from the Contact form
CREATE TABLE IF NOT EXISTS messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;
