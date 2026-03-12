-- ============================================
-- Stadium Tickets Database - Botola Pro
-- ============================================

CREATE DATABASE IF NOT EXISTS stadium_tickets;
USE stadium_tickets;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user','admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TEAMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    short_name VARCHAR(10) NOT NULL,
    city VARCHAR(100),
    logo VARCHAR(255),
    color1 VARCHAR(20),
    color2 VARCHAR(20)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- STADIUMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS stadiums (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(100),
    capacity INT DEFAULT 0,
    image VARCHAR(500),
    description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- MATCHES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team1_id INT NOT NULL,
    team2_id INT NOT NULL,
    stadium_id INT NOT NULL,
    match_date DATETIME NOT NULL,
    matchday INT DEFAULT 1,
    price_vip DECIMAL(10,2) DEFAULT 0,
    price_tribune DECIMAL(10,2) DEFAULT 0,
    price_populaire DECIMAL(10,2) DEFAULT 0,
    available_seats INT DEFAULT 0,
    seats_total INT DEFAULT 0,
    status ENUM('SCHEDULED','LIVE','FINISHED','CANCELLED') DEFAULT 'SCHEDULED',
    FOREIGN KEY (team1_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (team2_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (stadium_id) REFERENCES stadiums(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TICKETS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    match_id INT NOT NULL,
    seat_number VARCHAR(50),
    zone VARCHAR(20),
    quantity INT DEFAULT 1,
    total_price DECIMAL(10,2) DEFAULT 0,
    qr_code VARCHAR(255),
    booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- SEED: Admin user (password: admin123)
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
('Admin Botola', 'admin@botola.ma', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- ============================================
-- SEED: Teams (16 Botola Pro teams)
-- ============================================
INSERT INTO teams (id, name, short_name, city, logo, color1, color2) VALUES
(1,  'Wydad Athletic Club',       'WAC',  'Casablanca',  '', '#DC143C', '#FFFFFF'),
(2,  'Raja Club Athletic',        'RCA',  'Casablanca',  '/assets/teams/rca.png', '#00A651', '#FFFFFF'),
(3,  'AS FAR',                    'FAR',  'Rabat',       '/assets/teams/far.png', '#DC143C', '#FFFFFF'),
(4,  'FUS Rabat',                 'FUS',  'Rabat',       '', '#DC143C', '#FFFFFF'),
(5,  'Maghreb de Fes',            'MAS',  'Fes',         '/assets/teams/mas.png', '#FFD700', '#000000'),
(6,  'RS Berkane',                'RSB',  'Berkane',     '/assets/teams/rsb.png', '#FF6B00', '#000000'),
(7,  'Hassania Agadir',           'HUSA', 'Agadir',      '', '#003F8A', '#FFFFFF'),
(8,  'Ittihad de Tanger',         'IRT',  'Tanger',      '/assets/teams/irt.png', '#1A3C8F', '#FFFFFF'),
(9,  'Olympique Club de Safi',    'OCS',  'Safi',        '/assets/teams/ocs.png', '#1B2A4A', '#DC143C'),
(10, 'Difaa Hassani El Jadida',   'DHJ',  'El Jadida',   '/assets/teams/dhj.png', '#00A651', '#FFFFFF'),
(11, 'COD Meknes',                'CODM', 'Meknes',      '/assets/teams/codm.png','#DC143C', '#FFFFFF'),
(12, 'Union Touarga Sportif',     'UTS',  'Rabat',       '/assets/teams/uts.png', '#D4A017', '#FFFFFF'),
(13, 'Renaissance Zemamra',       'RSZ',  'Zemamra',     '/assets/teams/rsz.png', '#2E7BD6', '#FFFFFF'),
(14, 'Olympique Dcheira',         'ODJ',  'Dcheira',     '/assets/teams/odj.png', '#00A651', '#FFFFFF'),
(15, 'Kawkab Marrakech',          'KACM', 'Marrakech',   '/assets/teams/kacm.png','#8B1A1A', '#FFD700'),
(16, 'Union Yacoub El Mansour',   'UYM',  'Rabat',       '', '#00A651', '#FFFFFF');

-- ============================================
-- SEED: Stadiums (10 stadiums)
-- ============================================
INSERT INTO stadiums (id, name, city, capacity, image, description) VALUES
(1,  'Stade Mohammed V',                         'Casablanca',  67000, 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=1000&auto=format&fit=crop', 'Le fief des deux géants du football marocain : le Wydad et le Raja.'),
(2,  'Complexe Sportif Prince Moulay Abdellah',   'Rabat',       52000, 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=1000&auto=format&fit=crop', 'L''antre de l''AS FAR et de l''équipe nationale marocaine.'),
(3,  'Grand Stade de Tanger',                     'Tanger',      65000, 'https://images.unsplash.com/photo-1518605368461-1ee7e1620251?q=80&w=1000&auto=format&fit=crop', 'Ce joyau du Nord du Maroc accueille l''IR Tanger.'),
(4,  'Grand Stade d''Agadir',                     'Agadir',      45480, 'https://images.unsplash.com/photo-1627945037145-8120537482a0?q=80&w=1000&auto=format&fit=crop', 'Le Stade Adrar est l''enceinte du Hassania d''Agadir.'),
(5,  'Stade de Fès',                              'Fès',         45000, 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=1000&auto=format&fit=crop', 'Fief du Maghreb AS, monument de la ville spirituelle.'),
(6,  'Stade El Bachir',                           'Mohammedia',  10000, 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?q=80&w=1000&auto=format&fit=crop', 'Un stade chaleureux et intimiste.'),
(7,  'Stade Municipal de Berkane',                 'Berkane',     10000, 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=1000&auto=format&fit=crop', 'Le domicile de la RS Berkane.'),
(8,  'Stade Ahmed Choukri',                       'Zemamra',     5000,  'https://images.unsplash.com/photo-1551280857-2b9bbe52afa4?q=80&w=1000&auto=format&fit=crop', 'L''enceinte de la Renaissance Club Athletic Zemamra.'),
(9,  'Stade El Massira',                          'Safi',        15000, 'https://images.unsplash.com/photo-1596420551061-0d32f419cbae?q=80&w=1000&auto=format&fit=crop', 'Le stade de l''Olympique de Safi.'),
(10, 'Stade Municipal de Kénitra',                 'Kénitra',     25000, 'https://images.unsplash.com/photo-1508344928928-7137b29de218?q=80&w=1000&auto=format&fit=crop', 'Stade historique du KAC Kénitra.');

-- ============================================
-- SEED: Matches (8 matches - Journée 26)
-- ============================================
INSERT INTO matches (id, team1_id, team2_id, stadium_id, match_date, matchday, price_vip, price_tribune, price_populaire, available_seats, seats_total, status) VALUES
(1, 11, 8,  10, '2026-03-06 22:00:00', 26, 200, 100, 50,  5200,  8000,  'SCHEDULED'),
(2, 16, 4,  2,  '2026-03-06 22:00:00', 26, 150, 80,  40,  31000, 52000, 'SCHEDULED'),
(3, 15, 7,  3,  '2026-03-07 22:00:00', 26, 180, 90,  50,  9800,  15000, 'SCHEDULED'),
(4, 2,  9,  1,  '2026-03-07 22:00:00', 26, 400, 200, 100, 2100,  67000, 'SCHEDULED'),
(5, 13, 3,  10, '2026-03-07 22:00:00', 26, 150, 80,  40,  6700,  8000,  'SCHEDULED'),
(6, 12, 1,  2,  '2026-03-08 22:00:00', 26, 350, 180, 90,  1500,  52000, 'SCHEDULED'),
(7, 6,  10, 5,  '2026-03-08 22:00:00', 26, 160, 80,  40,  8400,  12000, 'SCHEDULED'),
(8, 14, 5,  6,  '2026-03-08 22:00:00', 26, 150, 70,  35,  38000, 45480, 'SCHEDULED');
