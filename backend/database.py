import sqlite3
import os

DATABASE_PATH = os.path.join(os.path.dirname(__file__), 'database.db')
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), 'schema.sql')

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn

def init_db():
    if not os.path.exists(SCHEMA_PATH):
        raise FileNotFoundError(f"Schema file not found at: {SCHEMA_PATH}")
    
    conn = get_db_connection()
    with open(SCHEMA_PATH, 'r', encoding='utf-8') as f:
        conn.executescript(f.read())
    
    # Check if admin user exists, if not create a default admin
    # Default admin credentials: admin / admin123
    from werkzeug.security import generate_password_hash
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM users WHERE username = ?", ('admin',))
    admin_exists = cursor.fetchone()
    if not admin_exists:
        hashed_password = generate_password_hash('admin123')
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
            ('admin', 'admin@budgetplatform.com', hashed_password, 'admin')
        )
        # Add default announcement
        cursor.execute(
            "INSERT INTO announcements (title, content) VALUES (?, ?)",
            ('Platforma Hoş Geldiniz!', 'Tüketici Tercihi ve Bütçe Analiz Platformu üniversite final projesi olarak yayına alınmıştır. Tüm simülatör, quiz ve eğitim modüllerini kullanabilirsiniz.')
        )
        conn.commit()
        print("Default admin and welcome announcement created.")
        
    conn.close()
    print("Database initialized successfully.")

def query_db(query, args=(), one=False):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(query, args)
    rv = cursor.fetchall()
    conn.close()
    return (dict(rv[0]) if rv else None) if one else [dict(row) for row in rv]

def execute_db(query, args=()):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(query, args)
    conn.commit()
    lastrowid = cursor.lastrowid
    conn.close()
    return lastrowid

if __name__ == '__main__':
    init_db()
