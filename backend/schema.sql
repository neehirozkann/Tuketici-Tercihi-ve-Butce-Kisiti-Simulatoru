-- Tüketici Tercihi ve Bütçe Analiz Platformu SQLite Veritabanı Şeması

PRAGMA foreign_keys = ON;

-- Kullanıcılar tablosu
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user', -- 'user' veya 'admin'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Simülasyonlar tablosu
CREATE TABLE IF NOT EXISTS simulations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    budget REAL NOT NULL,
    product_x_price REAL NOT NULL,
    product_y_price REAL NOT NULL,
    alpha REAL NOT NULL DEFAULT 0.5,
    beta REAL NOT NULL DEFAULT 0.5,
    result TEXT NOT NULL, -- JSON string formatında tüm hesaplama sonuçları ve senaryolar
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Quiz Sonuçları tablosu
CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    score INTEGER NOT NULL, -- Başarı puanı (yüzde üzerinden, örn. 80)
    total_questions INTEGER NOT NULL DEFAULT 10,
    correct_answers INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Başarılar / Rozetler tablosu
CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    achievement_name TEXT NOT NULL, -- 'İlk Analiz', '10 Analiz Tamamlandı', 'Mikro İktisat Uzmanı', 'Bütçe Ustası'
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, achievement_name)
);

-- Duyurular tablosu
CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
