-- Create and use the SMS database
CREATE DATABASE IF NOT EXISTS SMS;
USE SMS;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') DEFAULT 'staff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100),
  unit VARCHAR(50),
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Warehouse table
CREATE TABLE IF NOT EXISTS warehouses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(200),
  capacity INT DEFAULT 0,
  manager VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- StockTransaction table (CRUD)
CREATE TABLE IF NOT EXISTS stock_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  warehouse_id INT NOT NULL,
  transaction_type ENUM('stock_in', 'stock_out') NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  notes TEXT,
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
);

-- Sample data
INSERT INTO users (fullname, email, password, role) VALUES
('Admin StockHub', 'admin@stockhub.rw', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
-- Default password: password

INSERT INTO products (name, category, unit, unit_price, description) VALUES
('Rice 25kg', 'Food', 'Bag', 35000, 'Premium long grain rice'),
('Cooking Oil 5L', 'Food', 'Jerry Can', 12000, 'Refined sunflower oil'),
('Sugar 50kg', 'Food', 'Bag', 45000, 'White refined sugar'),
('Cement 50kg', 'Construction', 'Bag', 8500, 'Portland cement'),
('Iron Sheet 3m', 'Construction', 'Sheet', 22000, 'Galvanized iron roofing sheet');

INSERT INTO warehouses (name, location, capacity, manager) VALUES
('Main Warehouse', 'Kigali, Kimisagara', 10000, 'Jean Pierre'),
('Branch Store A', 'Kigali, Nyabugogo', 5000, 'Marie Claire'),
('Branch Store B', 'Kigali, Remera', 3000, 'Eric Mugisha');

INSERT INTO stock_transactions (product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date) VALUES
(1, 1, 'stock_in', 100, 35000, 'Initial stock', CURDATE()),
(2, 1, 'stock_in', 50, 12000, 'Initial stock', CURDATE()),
(3, 2, 'stock_in', 80, 45000, 'New delivery', CURDATE()),
(1, 1, 'stock_out', 20, 35000, 'Customer order', CURDATE()),
(4, 3, 'stock_in', 200, 8500, 'Construction supply', CURDATE());
