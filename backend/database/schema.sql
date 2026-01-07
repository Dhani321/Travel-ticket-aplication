-- TravelBook Database Schema
-- Run this SQL script in MySQL/MariaDB

CREATE DATABASE IF NOT EXISTS travelbook_db;
USE travelbook_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Routes Table
CREATE TABLE IF NOT EXISTS routes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  origin VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_origin_destination (origin, destination)
);

-- Schedules Table
CREATE TABLE IF NOT EXISTS schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  route_id INT NOT NULL,
  departure_time DATETIME NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  duration VARCHAR(50) NOT NULL,
  total_seats INT NOT NULL,
  available_seats INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
  INDEX idx_route_date (route_id, departure_time)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  schedule_id INT NOT NULL,
  booking_code VARCHAR(50) UNIQUE NOT NULL,
  passenger_name VARCHAR(255) NOT NULL,
  passenger_phone VARCHAR(20) NOT NULL,
  seats INT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_schedule_id (schedule_id),
  INDEX idx_booking_code (booking_code)
);

-- Insert sample admin user (password: admin123)
INSERT INTO users (name, email, password, phone, role) VALUES 
('Admin', 'admin@travelbook.com', '$2a$10$rQZ0YvZ8lXzK4.8YXqKJw.vHXKZPfkF9x0j6D5YhHqZKj3.yXqKJw', '081234567890', 'admin');

-- Insert sample routes
INSERT INTO routes (origin, destination, price, duration, description) VALUES 
('Jakarta', 'Bandung', 150000, '3 jam', 'Rute Jakarta - Bandung via Tol Cipularang'),
('Jakarta', 'Surabaya', 350000, '12 jam', 'Rute Jakarta - Surabaya via Pantura'),
('Bandung', 'Yogyakarta', 250000, '8 jam', 'Rute Bandung - Yogyakarta via Tol Trans Jawa'),
('Surabaya', 'Malang', 80000, '2 jam', 'Rute Surabaya - Malang via Tol Surabaya-Malang'),
('Jakarta', 'Semarang', 200000, '6 jam', 'Rute Jakarta - Semarang via Tol Trans Jawa');

-- Insert sample schedules (for next 7 days)
INSERT INTO schedules (route_id, departure_time, total_seats, available_seats) VALUES 
(1, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 6 HOUR, 30, 30),
(1, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 14 HOUR, 30, 30),
(2, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 8 HOUR, 40, 40),
(2, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 20 HOUR, 40, 40),
(3, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 7 HOUR, 35, 35),
(4, DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR, 25, 25),
(5, DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 10 HOUR, 30, 30);
