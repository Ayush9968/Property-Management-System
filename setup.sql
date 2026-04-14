-- ==============================================================
-- UNIFIED SETUP SCRIPT FOR PROPERTY MANAGEMENT SYSTEM
-- This script creates the DB, all tables, and initial sample data.
-- ==============================================================

-- 1. Create and Use Database
CREATE DATABASE IF NOT EXISTS property_management;
USE property_management;

-- Disable safe updates for the cleanup phase
SET SQL_SAFE_UPDATES = 0;

-- 2. Cleanup (Drop tables in reverse order of dependencies)
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS maintenance_requests;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS properties;

-- 3. Create Properties Table
CREATE TABLE properties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(255) NOT NULL,
    rent DECIMAL(10, 2) NOT NULL,
    invitation_code VARCHAR(20) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create Tenants Table
CREATE TABLE tenants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    property_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
);

-- 5. Create Users Table (Handles Landlord & Tenant Auth)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('landlord', 'tenant') NOT NULL DEFAULT 'landlord',
    tenant_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

-- 6. Create Maintenance Requests Table
CREATE TABLE maintenance_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    issue TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending' or 'completed'
    property_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- 7. Create Payments Table
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    property_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date DATE NOT NULL,
    notes VARCHAR(255),
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- 8. Create Expenses Table
CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    category VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    expense_date DATE NOT NULL,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- 9. Insert Initial Sample Properties
INSERT INTO properties (address, rent, invitation_code) VALUES
('A-101, Sector 62, Noida', 15000.00, 'NOIDA62'),
('B-404, Sector 18, Noida', 22000.00, 'NOIDA18'),
('C-802, Greater Noida West', 12000.00, 'GNW802'),
('D-1210, Sector 137, Noida', 18500.00, 'NOIDA137'),
('E-301, Pari Chowk, Greater Noida', 25000.00, 'PARI301');

-- Re-enable safe updates
SET SQL_SAFE_UPDATES = 1;

SELECT 'Database setup successfully completed!' AS status;