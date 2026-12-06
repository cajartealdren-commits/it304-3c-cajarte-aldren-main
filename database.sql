-- Museum Collection Catalog: tables and sample data.
-- The server imports this file into YOUR database whenever it changes
-- (that resets the tables, so keep your sample data in here).
-- Do NOT add CREATE DATABASE or USE lines; the server picks the database for you.

CREATE TABLE artifacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  accession_no VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  origin VARCHAR(150) NOT NULL DEFAULT '',
  era VARCHAR(100) NOT NULL DEFAULT '',
  gallery_location VARCHAR(120) NOT NULL DEFAULT '',
  condition_status ENUM('Excellent', 'Good', 'Fair', 'Needs Restoration') NOT NULL DEFAULT 'Good',
  acquisition_year SMALLINT UNSIGNED NULL,
  description TEXT,
  image_path VARCHAR(255) NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO artifacts
  (accession_no, title, category, origin, era, gallery_location, condition_status, acquisition_year, description)
VALUES
  (
    'MUS-2026-001',
    'Manunggul Burial Jar Replica',
    'Pottery',
    'Palawan, Philippines',
    'Late Neolithic (890-710 BCE)',
    'Gallery A - Pre-Colonial Hall',
    'Excellent',
    2019,
    'Secondary burial jar featuring two figures rowing a boat on the lid, symbolizing the journey of the soul to the afterlife.'
  ),
  (
    'MUS-2026-002',
    'Hand-Woven T''nalak Ceremonial Cloth',
    'Textiles',
    'Lake Sebu, South Cotabato',
    '20th Century',
    'Gallery B - Indigenous Textiles',
    'Good',
    2021,
    'Traditional abaca fiber cloth dyed using natural pigments and woven with geometric patterns inspired by dreams.'
  ),
  (
    'MUS-2026-003',
    'Ifugao Bulul Rice Deity Figure',
    'Sculpture',
    'Cordillera Region, Luzon',
    'Early 1900s',
    'Gallery A - Heritage Woodwork',
    'Good',
    2018,
    'Carved narra wood anthropomorphic figure traditionally placed in rice granaries to guard the harvest.'
  ),
  (
    'MUS-2026-004',
    'Spanish Colonial Galleon Navigation Astrolabe',
    'Historical Document',
    'Cebu City, Visayas',
    '17th Century',
    'Gallery C - Maritime History',
    'Fair',
    2020,
    'Brass maritime instrument used by galleon navigators to determine latitude along the Manila-Acapulco trade route.'
  ),
  (
    'MUS-2026-005',
    'Butuan Gold Filigree Ear Ornament',
    'Jewelry',
    'Butuan, Agusan del Norte',
    '10th-13th Century',
    'Gallery D - Gold & Treasures',
    'Excellent',
    2022,
    'Intricately crafted 21-karat gold ornament showcasing advanced pre-Hispanic metalworking techniques.'
  ),
  (
    'MUS-2026-006',
    'Mindanao Brass Kulintang Gong Set',
    'Musical Instrument',
    'Lanao del Sur, Mindanao',
    'Mid-20th Century',
    'Gallery B - Cultural Arts',
    'Needs Restoration',
    2017,
    'Eight-piece graduated brass gong ensemble mounted on a carved wooden frame; requires frame joint stabilization.'
  );

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'Curator',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default logins:
--   Curator:   admin / admin123
--   Visitor:   visitor / visitor123 (view-only)
INSERT INTO users (username, full_name, password_hash, role) VALUES
  ('admin', 'Museum Curator', '$2y$10$RpFD5KDCvqWTd/R9gZFMVeYODoO/B.YPswEsXLi54jx13LzfyRdW2', 'Curator'),
  ('visitor', 'Museum Visitor', '$2y$10$E705R9RskpZ06Yr13StTKuSP7.ZJ/1RPIAsLtiyx6L6dzKInkQhfy', 'Visitor');

