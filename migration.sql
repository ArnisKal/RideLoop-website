CREATE DATABASE RideLoop;
USE RideLoop;

CREATE TABLE users(
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cities(
id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
`name` VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE rent_places(
id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
`name` VARCHAR(100) NOT NULL,
city_id INT NOT NULL,
FOREIGN KEY	(city_id) REFERENCES cities(id)
);

CREATE TABLE bikes(
id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
color VARCHAR(50) NOT NULL,
`type` ENUM ('street', 'mountain','electric') NOT NULL,
place_id INT NOT NULL,
`status` ENUM ('Active','Not active','Retired'),
FOREIGN KEY (place_id) REFERENCES rent_places(id),
INDEX idx_bikes_place (place_id, `type`, `status`)
);

CREATE TABLE prices(
  `type` ENUM('street','mountain','electric') PRIMARY KEY,
  price_per_hour DECIMAL(6,2) NOT NULL,
  price_per_day  DECIMAL(6,2) NOT NULL
);

CREATE TABLE rentals(
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  bike_id INT NOT NULL,
  start_place_id INT NOT NULL,
  end_place_id INT NULL,                
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME NULL,
  `status` ENUM('active','completed','cancelled') NOT NULL DEFAULT 'active',
  total_price DECIMAL(8,2) NULL,        -- calculated when the ride ends
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (bike_id) REFERENCES bikes(id),
  FOREIGN KEY (start_place_id) REFERENCES rent_places(id),
  FOREIGN KEY (end_place_id) REFERENCES rent_places(id),
  INDEX idx_rentals_user (user_id, `status`),
  INDEX idx_rentals_bike (bike_id, `status`)
);

CREATE TABLE payments(
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  rental_id INT NOT NULL,
  amount DECIMAL(8,2) NOT NULL,
  `status` ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  paid_at DATETIME NULL,
  FOREIGN KEY (rental_id) REFERENCES rentals(id)
);

CREATE TABLE reviews(
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  rental_id INT NOT NULL UNIQUE,        
  rating TINYINT NOT NULL,
  comment VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (rating BETWEEN 1 AND 5),
  FOREIGN KEY (rental_id) REFERENCES rentals(id)
);

CREATE TABLE maintenance_log(
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bike_id INT NOT NULL,
  note VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bike_id) REFERENCES bikes(id)
);


ALTER TABLE users
  ADD phone VARCHAR(30) NULL,
  ADD `role` ENUM('user','admin') NOT NULL DEFAULT 'user';

ALTER TABLE rent_places
  ADD address VARCHAR(150) NULL,
  ADD latitude  DECIMAL(9,6) NULL,      
  ADD longitude DECIMAL(9,6) NULL,
  ADD capacity  INT NOT NULL DEFAULT 10; 

ALTER TABLE bikes
  ADD model VARCHAR(100) NULL,
  ADD image VARCHAR(255) NULL;