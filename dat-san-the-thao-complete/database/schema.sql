-- ============================================================================
-- Database Schema: Hệ Thống Quản Lý & Đặt Sân Thể Thao Online
-- Thống nhất mô hình dữ liệu cho nhóm 4 thành viên (TV1 - TV4)
-- MySQL 8.0+
-- ============================================================================

CREATE DATABASE IF NOT EXISTS dat_san_the_thao
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dat_san_the_thao;

-- ----------------------------------------------------------------------------
-- 1. Bảng users (TV1 - Trưởng nhóm phụ trách)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  address VARCHAR(255) NULL,
  avatar_url VARCHAR(500) NULL,
  role ENUM('customer', 'owner', 'admin') NOT NULL DEFAULT 'customer',
  status ENUM('active', 'locked') NOT NULL DEFAULT 'active',
  refresh_token VARCHAR(512) NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Bảng sport_types & courts (TV2 phụ trách)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sport_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  sport_type_id INT NOT NULL,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  address VARCHAR(255) NOT NULL,
  district VARCHAR(100) NULL,
  city VARCHAR(100) DEFAULT 'TP.HCM',
  price_per_hour DECIMAL(12, 0) NOT NULL DEFAULT 100000,
  amenities JSON NULL,
  image_url VARCHAR(500) NULL,
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_courts_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_courts_sport_type FOREIGN KEY (sport_type_id) REFERENCES sport_types(id),
  INDEX idx_courts_sport (sport_type_id),
  INDEX idx_courts_city (city, district)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Bảng bookings (TV3 phụ trách)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(30) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  court_id INT NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_amount DECIMAL(12, 0) NOT NULL,
  booking_type ENUM('casual', 'fixed') NOT NULL DEFAULT 'casual',
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') NOT NULL DEFAULT 'pending',
  note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_court FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE,
  INDEX idx_bookings_court_date (court_id, booking_date)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Bảng payments (TV4 / VNPay phụ trách)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  payment_code VARCHAR(40) NOT NULL UNIQUE,
  provider ENUM('vnpay', 'cash', 'bank_transfer') NOT NULL DEFAULT 'vnpay',
  amount DECIMAL(12, 0) NOT NULL,
  status ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  transaction_ref VARCHAR(100) NULL,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Dữ liệu mẫu ban đầu (Loại sân)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO sport_types (id, name, slug) VALUES
  (1, 'Cầu Lông', 'cau-long'),
  (2, 'Pickleball', 'pickleball'),
  (3, 'Bóng Đá', 'bong-da');
