
CREATE DATABASE IF NOT EXISTS drive_nest;
USE drive_nest;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    profile_picture VARCHAR(500) DEFAULT NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('car', 'bike', 'suv', 'luxury', 'van') NOT NULL,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    price_per_day DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    description TEXT DEFAULT NULL,
    features TEXT,
    mileage VARCHAR(50) DEFAULT NULL,
    availability_status ENUM('available', 'booked', 'maintenance') DEFAULT 'available',
    location VARCHAR(255) NOT NULL,
    seats INT,
    fuel_type ENUM('petrol', 'diesel', 'electric', 'hybrid'),
    transmission ENUM('manual', 'automatic'),
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_availability (availability_status),
    INDEX idx_location (location),
    INDEX idx_rating (rating)
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    pickup_location VARCHAR(255) DEFAULT NULL,
    return_location VARCHAR(255) DEFAULT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date)
);

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('credit_card', 'debit_card', 'upi', 'wallet') NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    INDEX idx_booking (booking_id),
    INDEX idx_status (payment_status),
    INDEX idx_transaction (transaction_id)
);

CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    booking_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    UNIQUE KEY unique_booking_review (booking_id),
    INDEX idx_user (user_id),
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_rating (rating)
);

DELIMITER //

CREATE TRIGGER IF NOT EXISTS after_review_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE vehicles
    SET
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE vehicle_id = NEW.vehicle_id),
        rating = (SELECT ROUND(AVG(rating), 2) FROM reviews WHERE vehicle_id = NEW.vehicle_id)
    WHERE id = NEW.vehicle_id;
END;
//

CREATE TRIGGER IF NOT EXISTS after_review_delete
AFTER DELETE ON reviews
FOR EACH ROW
BEGIN
    UPDATE vehicles
    SET
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE vehicle_id = OLD.vehicle_id),
        rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM reviews WHERE vehicle_id = OLD.vehicle_id), 0.00)
    WHERE id = OLD.vehicle_id;
END;
//

DELIMITER ;
USE drive_nest;

INSERT INTO users (email, password_hash, full_name, phone, role) VALUES
('admin@drivenest.com', '$2a$10$Hc0CMy4BuJ7WHyKdtTKOVeaOhuqLC8Z1D19NgEr2Z8XncBr7koPje', 'Admin User', '+91-9876543210', 'admin');

INSERT INTO users (email, password_hash, full_name, phone, role) VALUES
('john.doe@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'John Doe', '+91-9876543211', 'customer'),
('jane.smith@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Jane Smith', '+91-9876543212', 'customer');

INSERT INTO vehicles (name, type, brand, model, year, price_per_day, image_url, description, features, mileage, availability_status, location, seats, fuel_type, transmission) VALUES
('Honda City Premium', 'car', 'Honda', 'City', 2023, 2500.00,
 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800',
 'A sleek and comfortable sedan perfect for city drives and weekend getaways.',
 'AC, Music System, GPS, Airbags', '17 km/l', 'available', 'Mumbai', 5, 'petrol', 'automatic'),

('Hyundai Verna Elite', 'car', 'Hyundai', 'Verna', 2024, 2800.00,
 'https://images.unsplash.com/photo-1619405399517-d7fce0f13302?w=800',
 'Premium sedan with sunroof and advanced safety features.',
 'AC, Sunroof, GPS, Bluetooth', '20 km/l', 'available', 'Delhi', 5, 'diesel', 'automatic'),

('Maruti Swift Dzire', 'car', 'Maruti', 'Swift Dzire', 2023, 2000.00,
 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
 'Fuel-efficient compact car ideal for daily city commutes.',
 'AC, Music System, Power Windows', '23 km/l', 'available', 'Bangalore', 5, 'petrol', 'manual'),

('Toyota Corolla', 'car', 'Toyota', 'Corolla', 2024, 3200.00,
 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
 'Reliable hybrid sedan with cruise control and premium audio.',
 'AC, Cruise Control, GPS, Premium Audio', '24 km/l', 'available', 'Mumbai', 5, 'hybrid', 'automatic'),

('Mahindra Thar Adventure', 'suv', 'Mahindra', 'Thar', 2023, 4500.00,
 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
 'Rugged off-road SUV built for adventure and tough terrains.',
 '4WD, AC, Music System, Off-road Ready', '14 km/l', 'available', 'Goa', 4, 'diesel', 'manual'),

('Toyota Fortuner Premium', 'suv', 'Toyota', 'Fortuner', 2024, 6000.00,
 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
 'Full-size premium SUV with 7 seats, leather interior and sunroof.',
 '4WD, Leather Seats, Sunroof, GPS, Premium Audio', '12 km/l', 'available', 'Delhi', 7, 'diesel', 'automatic'),

('Hyundai Creta Luxury', 'suv', 'Hyundai', 'Creta', 2024, 3800.00,
 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
 'Stylish compact SUV with wireless charging and panoramic sunroof.',
 'AC, Sunroof, GPS, Wireless Charging', '16 km/l', 'available', 'Pune', 5, 'petrol', 'automatic'),

('Royal Enfield Classic 350', 'bike', 'Royal Enfield', 'Classic 350', 2023, 800.00,
 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800',
 'Iconic cruiser bike with retro styling and modern ABS braking.',
 'ABS, Digital Console, USB Charging', '35 km/l', 'available', 'Bangalore', 2, 'petrol', 'manual'),

('Honda Activa 6G', 'bike', 'Honda', 'Activa 6G', 2024, 500.00,
 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800',
 'India''s most trusted scooter, great for city errands.',
 'LED Lights, Digital Console, Storage', '50 km/l', 'available', 'Mumbai', 2, 'petrol', 'automatic'),

('Bajaj Pulsar NS200', 'bike', 'Bajaj', 'Pulsar NS200', 2023, 900.00,
 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800',
 'Sporty naked street fighter with aggressive styling.',
 'ABS, Digital Console, LED Lights', '40 km/l', 'available', 'Delhi', 2, 'petrol', 'manual'),

('KTM Duke 390', 'bike', 'KTM', 'Duke 390', 2024, 1200.00,
 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=800',
 'High-performance street bike with TFT display and multiple ride modes.',
 'ABS, TFT Display, Ride Modes, Quick Shifter', '30 km/l', 'available', 'Pune', 2, 'petrol', 'manual'),

('Mercedes-Benz E-Class', 'luxury', 'Mercedes-Benz', 'E-Class', 2024, 12000.00,
 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
 'The ultimate expression of luxury with massage seats and MBUX infotainment.',
 'Leather Seats, Sunroof, Premium Audio, Massage Seats, GPS', '11 km/l', 'available', 'Mumbai', 5, 'petrol', 'automatic'),

('BMW 5 Series', 'luxury', 'BMW', '5 Series', 2024, 11000.00,
 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
 'Driver-focused luxury sedan with head-up display and live cockpit.',
 'Leather Seats, Sunroof, HUD, Premium Audio, GPS', '12 km/l', 'available', 'Delhi', 5, 'diesel', 'automatic'),

('Audi A6', 'luxury', 'Audi', 'A6', 2024, 11500.00,
 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
 'Sophisticated executive sedan with virtual cockpit and Matrix LED headlights.',
 'Virtual Cockpit, Matrix LED, Premium Audio, GPS', '12 km/l', 'available', 'Bangalore', 5, 'petrol', 'automatic'),

('Toyota Innova Crysta', 'van', 'Toyota', 'Innova Crysta', 2023, 4000.00,
 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=800',
 'Spacious 7-seater MPV perfect for family trips and group travel.',
 'AC, Music System, GPS, Spacious', '13 km/l', 'available', 'Mumbai', 7, 'diesel', 'manual'),

('Maruti Ertiga', 'van', 'Maruti', 'Ertiga', 2024, 2800.00,
 'https://images.unsplash.com/photo-1552889762-3e7e6f9e0e8e?w=800',
 'Compact and affordable 7-seater for family travel on a budget.',
 'AC, Music System, GPS, Family Friendly', '20 km/l', 'available', 'Bangalore', 7, 'petrol', 'manual');

INSERT INTO bookings (user_id, vehicle_id, start_date, end_date, pickup_location, return_location, total_price, status) VALUES
(2, 1, '2026-02-20', '2026-02-23', 'Mumbai Airport', 'Mumbai Airport', 7500.00, 'confirmed'),
(3, 5, '2026-02-18', '2026-02-22', 'Goa Central', 'Goa Central', 18000.00, 'confirmed'),
(2, 8, '2026-02-15', '2026-02-16', 'Bangalore City Center', 'Bangalore City Center', 800.00, 'completed');

INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) VALUES
(1, 7500.00, 'credit_card', 'completed', 'TXN1234567890'),
(2, 18000.00, 'upi', 'completed', 'TXN1234567891'),
(3, 800.00, 'debit_card', 'completed', 'TXN1234567892');

INSERT INTO reviews (user_id, vehicle_id, booking_id, rating, comment) VALUES
(2, 8, 3, 5, 'Amazing ride! The Royal Enfield was in perfect condition and very comfortable for a day trip around Bangalore.');

INSERT INTO users (email, password_hash, full_name, phone, role) VALUES
('user4@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 4', '+91-9876500004', 'customer'),
('user5@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 5', '+91-9876500005', 'customer'),
('user6@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 6', '+91-9876500006', 'customer'),
('user7@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 7', '+91-9876500007', 'customer'),
('user8@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 8', '+91-9876500008', 'customer'),
('user9@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 9', '+91-9876500009', 'customer'),
('user10@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 10', '+91-9876500010', 'customer'),
('user11@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 11', '+91-9876500011', 'customer'),
('user12@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 12', '+91-9876500012', 'customer'),
('user13@email.com', '$2a$10$fmDGo2osp90nTuy84AW3xebyX7czu5wki3OhxSIpdkpvZGLDWy3cm', 'Test User 13', '+91-9876500013', 'customer');

INSERT INTO vehicles (name, type, brand, model, year, price_per_day, image_url, description, features, mileage, availability_status, location, seats, fuel_type, transmission) VALUES
('Model 13', 'suv', 'Toyota', 'XYZ-13', 2024, 4251.00, 'https://images.unsplash.com/photo-1549317661-bd32c8eb0c64?w=800', 'A great suv.', 'AC, GPS', '15 km/l', 'available', 'Mumbai', 5, 'petrol', 'automatic'),
('Model 14', 'luxury', 'Honda', 'XYZ-14', 2024, 6194.00, 'https://images.unsplash.com/photo-1503376760362-e10eb8bef393?w=800', 'A great luxury.', 'AC, GPS', '15 km/l', 'available', 'Delhi', 5, 'petrol', 'automatic'),
('Model 15', 'luxury', 'Hyundai', 'XYZ-15', 2024, 4534.00, 'https://images.unsplash.com/photo-1550355291-bbee04aaed2f?w=800', 'A great luxury.', 'AC, GPS', '15 km/l', 'available', 'Bangalore', 5, 'petrol', 'automatic'),
('Model 16', 'suv', 'Ford', 'XYZ-16', 2024, 3563.00, 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800', 'A great suv.', 'AC, GPS', '15 km/l', 'available', 'Hyderabad', 5, 'petrol', 'automatic'),
('Model 17', 'car', 'Tesla', 'XYZ-17', 2024, 7714.00, 'https://images.unsplash.com/photo-1511919884224-bca54c7d0d01?w=800', 'A great car.', 'AC, GPS', '15 km/l', 'available', 'Chennai', 5, 'petrol', 'automatic'),
('Model 18', 'car', 'BMW', 'XYZ-18', 2024, 3309.00, 'https://images.unsplash.com/photo-1502877338535-466e6d6cb65f?w=800', 'A great car.', 'AC, GPS', '15 km/l', 'available', 'Kolkata', 5, 'petrol', 'automatic'),
('Model 19', 'van', 'Audi', 'XYZ-19', 2024, 5065.00, 'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=800', 'A great van.', 'AC, GPS', '15 km/l', 'available', 'Pune', 5, 'petrol', 'automatic'),
('Model 20', 'van', 'Mercedes', 'XYZ-20', 2024, 5397.00, 'https://images.unsplash.com/photo-1489824904114-8c156696e6d5?w=800', 'A great van.', 'AC, GPS', '15 km/l', 'available', 'Ahmedabad', 5, 'petrol', 'automatic'),
('Model 21', 'car', 'Kia', 'XYZ-21', 2024, 1715.00, 'https://images.unsplash.com/photo-1506015391300-51a8af0bcfea?w=800', 'A great car.', 'AC, GPS', '15 km/l', 'available', 'Jaipur', 5, 'petrol', 'automatic'),
('Model 22', 'suv', 'Nissan', 'XYZ-22', 2024, 6656.00, 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800', 'A great suv.', 'AC, GPS', '15 km/l', 'available', 'Surat', 5, 'petrol', 'automatic');

INSERT INTO bookings (user_id, vehicle_id, start_date, end_date, pickup_location, return_location, total_price, status) VALUES
(4, 4, '2026-03-05', '2026-03-07', 'Loc1', 'Loc2', 14728.00, 'completed'),
(5, 5, '2026-03-06', '2026-03-08', 'Loc1', 'Loc2', 3047.00, 'completed'),
(6, 6, '2026-03-07', '2026-03-09', 'Loc1', 'Loc2', 14341.00, 'completed'),
(7, 7, '2026-03-08', '2026-03-10', 'Loc1', 'Loc2', 7108.00, 'completed'),
(8, 8, '2026-03-09', '2026-03-11', 'Loc1', 'Loc2', 11814.00, 'completed'),
(9, 9, '2026-03-10', '2026-03-12', 'Loc1', 'Loc2', 11283.00, 'completed'),
(10, 10, '2026-03-11', '2026-03-13', 'Loc1', 'Loc2', 6860.00, 'completed'),
(11, 11, '2026-03-12', '2026-03-14', 'Loc1', 'Loc2', 12667.00, 'completed'),
(12, 12, '2026-03-13', '2026-03-15', 'Loc1', 'Loc2', 9288.00, 'completed'),
(13, 13, '2026-03-14', '2026-03-16', 'Loc1', 'Loc2', 9474.00, 'completed');

INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) VALUES
(4, 14728.00, 'credit_card', 'completed', 'TXN_NEW_4'),
(5, 3047.00, 'credit_card', 'completed', 'TXN_NEW_5'),
(6, 14341.00, 'credit_card', 'completed', 'TXN_NEW_6'),
(7, 7108.00, 'credit_card', 'completed', 'TXN_NEW_7'),
(8, 11814.00, 'credit_card', 'completed', 'TXN_NEW_8'),
(9, 11283.00, 'credit_card', 'completed', 'TXN_NEW_9'),
(10, 6860.00, 'credit_card', 'completed', 'TXN_NEW_10'),
(11, 12667.00, 'credit_card', 'completed', 'TXN_NEW_11'),
(12, 9288.00, 'credit_card', 'completed', 'TXN_NEW_12'),
(13, 9474.00, 'credit_card', 'completed', 'TXN_NEW_13');

INSERT INTO reviews (user_id, vehicle_id, booking_id, rating, comment) VALUES
(4, 4, 4, 4, 'Great service and very reliable vehicle 4!'),
(5, 5, 5, 3, 'Great service and very reliable vehicle 5!'),
(6, 6, 6, 5, 'Great service and very reliable vehicle 6!'),
(7, 7, 7, 5, 'Great service and very reliable vehicle 7!'),
(8, 8, 8, 5, 'Great service and very reliable vehicle 8!'),
(9, 9, 9, 4, 'Great service and very reliable vehicle 9!'),
(10, 10, 10, 4, 'Great service and very reliable vehicle 10!'),
(11, 11, 11, 4, 'Great service and very reliable vehicle 11!'),
(12, 12, 12, 3, 'Great service and very reliable vehicle 12!'),
(13, 13, 13, 4, 'Great service and very reliable vehicle 13!');
