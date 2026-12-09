import os
import sqlite3
import secrets
from typing import Optional, Dict, Any, List

try:
    import bcrypt
except ImportError:
    bcrypt = None

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kisanmarket.db")

def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            token TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL,
            mobile TEXT DEFAULT '',
            state TEXT DEFAULT 'Maharashtra',
            district TEXT DEFAULT 'Nashik',
            village TEXT DEFAULT '',
            preferred_language TEXT DEFAULT 'HI',
            crops TEXT DEFAULT 'Red Onion, Tomato',
            farm_size TEXT DEFAULT '5 Acres',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
        """)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS sell_listings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            crop TEXT NOT NULL,
            quantity_kg REAL NOT NULL,
            expected_price REAL NOT NULL,
            mandi_location TEXT NOT NULL,
            selling_date TEXT NOT NULL,
            status TEXT DEFAULT 'Active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
        """)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            user_message TEXT NOT NULL,
            ai_response TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
        """)
        conn.commit()

def hash_password(password: str) -> str:
    """Hash password using bcrypt. Falls back to SHA-256 if bcrypt not available."""
    if bcrypt:
        salt = bcrypt.gensalt(rounds=12)
        return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")
    # Fallback for environments without bcrypt (not recommended for production)
    import hashlib
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def verify_password(password: str, password_hash: str) -> bool:
    """Verify password against hash. Supports both bcrypt and legacy SHA-256."""
    if bcrypt:
        try:
            return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
        except ValueError:
            # Not a bcrypt hash, try legacy
            pass
    # Legacy SHA-256 verification
    import hashlib
    return hashlib.sha256(password.encode("utf-8")).hexdigest() == password_hash

def create_user(email: str, password: str, full_name: str, mobile: str = "", state: str = "Maharashtra", district: str = "Nashik", village: str = "", preferred_language: str = "HI", crops: str = "Red Onion, Tomato", farm_size: str = "5 Acres") -> Dict[str, Any]:
    pwd_hash = hash_password(password)
    token = secrets.token_hex(32)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("INSERT INTO users (email, password_hash, token) VALUES (?, ?, ?)", (email.lower().strip(), pwd_hash, token))
        user_id = cursor.lastrowid
        cursor.execute("""
            INSERT INTO profiles (user_id, full_name, email, mobile, state, district, village, preferred_language, crops, farm_size)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (user_id, full_name.strip(), email.lower().strip(), mobile.strip(), state.strip(), district.strip(), village.strip(), preferred_language, crops, farm_size))
        conn.commit()
    return get_user_by_token(token)

def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),))
        row = cursor.fetchone()
        if not row:
            return None
        if not verify_password(password, row["password_hash"]):
            return None
        token = secrets.token_hex(32)
        cursor.execute("UPDATE users SET token = ? WHERE id = ?", (token, row["id"]))
        conn.commit()
    return get_user_by_token(token)

def get_user_by_token(token: str) -> Optional[Dict[str, Any]]:
    if not token:
        return None
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT u.id as user_id, u.email, u.token, p.full_name, p.mobile, p.state, p.district, p.village, p.preferred_language, p.crops, p.farm_size
            FROM users u
            JOIN profiles p ON u.id = p.user_id
            WHERE u.token = ?
        """, (token,))
        row = cursor.fetchone()
        if not row:
            return None
        return dict(row)

def update_user_profile(user_id: int, full_name: str, mobile: str, state: str, district: str, village: str, preferred_language: str, crops: str, farm_size: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE profiles
            SET full_name = ?, mobile = ?, state = ?, district = ?, village = ?, preferred_language = ?, crops = ?, farm_size = ?, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?
        """, (full_name, mobile, state, district, village, preferred_language, crops, farm_size, user_id))
        conn.commit()

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT token FROM users WHERE id = ?", (user_id,))
        row = cursor.fetchone()
        if row:
            return get_user_by_token(row["token"])
    return None

def create_sell_listing(user_id: int, crop: str, quantity_kg: float, expected_price: float, mandi_location: str, selling_date: str) -> Dict[str, Any]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO sell_listings (user_id, crop, quantity_kg, expected_price, mandi_location, selling_date)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (user_id, crop, quantity_kg, expected_price, mandi_location, selling_date))
        conn.commit()
        listing_id = cursor.lastrowid
        cursor.execute("SELECT * FROM sell_listings WHERE id = ?", (listing_id,))
        return dict(cursor.fetchone())

def get_user_sell_listings(user_id: int) -> List[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM sell_listings WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
        return [dict(row) for row in cursor.fetchall()]

def log_chat_history(user_id: int, user_message: str, ai_response: str):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO chat_history (user_id, user_message, ai_response)
            VALUES (?, ?, ?)
        """, (user_id, user_message, ai_response))
        conn.commit()

# Initialize DB on module import
init_db()