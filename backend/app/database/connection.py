import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "foodguard_py.sqlite")

def get_db_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      age INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS allergies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      category TEXT
    );

    CREATE TABLE IF NOT EXISTS user_allergies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      allergy_id INTEGER NOT NULL,
      severity TEXT CHECK(severity IN ('Mild', 'Moderate', 'Severe')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (allergy_id) REFERENCES allergies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS diet_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS user_diet_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      diet_plan_id INTEGER NOT NULL,
      custom_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (diet_plan_id) REFERENCES diet_plans(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS food_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      preference_type TEXT CHECK(preference_type IN ('PREFERRED', 'AVOID')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS analysis_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      image_path TEXT,
      extracted_text TEXT,
      ingredients_detected TEXT,
      overall_result TEXT,
      analysis_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # Seed Default Data
    cursor.execute("SELECT COUNT(*) FROM allergies")
    if cursor.fetchone()[0] == 0:
        allergies = [
            ("Peanut", "Severe hypersensitivity to groundnuts and peanut proteins", "Nuts & Legumes"),
            ("Milk", "Allergy to dairy proteins (casein and whey)", "Dairy"),
            ("Soy", "Allergy to soybean proteins and derivatives", "Legumes"),
            ("Egg", "Allergy to avian egg whites or yolk proteins", "Poultry & Dairy"),
            ("Fish", "Hypersensitivity to finfish proteins", "Seafood"),
            ("Shellfish", "Allergy to crustaceans or mollusks", "Seafood"),
            ("Wheat", "IgE allergy to wheat proteins", "Grains & Gluten"),
            ("Tree Nuts", "Allergy to almonds, cashews, walnuts, hazelnuts, pecans, pistachios", "Tree Nuts"),
            ("Sesame", "Allergy to sesame seed proteins", "Seeds"),
            ("Gluten", "Celiac disease or non-celiac gluten sensitivity", "Grains & Gluten"),
            ("Almond", "Specific tree nut reaction to almond proteins", "Tree Nuts"),
            ("Cashew", "Specific tree nut reaction to cashew proteins", "Tree Nuts"),
        ]
        cursor.executemany("INSERT INTO allergies (name, description, category) VALUES (?, ?, ?)", allergies)

    cursor.execute("SELECT COUNT(*) FROM diet_plans")
    if cursor.fetchone()[0] == 0:
        diets = [
            ("Vegetarian", "Excludes meat, poultry, fish, and seafood."),
            ("Vegan", "Excludes all animal products including meat, poultry, fish, dairy, eggs, and honey."),
            ("Non-Vegetarian", "Standard diet with no animal product restrictions."),
            ("Keto", "Low-carb, high-fat diet excluding high-carbohydrate grains, sugars, and high-sugar fruits."),
            ("Low Sugar", "Limits added sugars, high fructose corn syrup, and refined sweeteners."),
            ("Gluten Free", "Strictly excludes wheat, gluten, barley, rye, and malt ingredients."),
            ("Dairy Free", "Strictly excludes milk, lactose, milk powder, whey, casein, butter, and cream."),
            ("High Protein", "Emphasizes protein-dense foods and whole ingredients."),
            ("Balanced Diet", "Focuses on whole foods and balanced macronutrient distribution."),
            ("Custom", "User-defined dietary needs and custom restrictions."),
        ]
        cursor.executemany("INSERT INTO diet_plans (name, description) VALUES (?, ?)", diets)

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
