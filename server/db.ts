import fs from "fs";
import path from "path";
import initSqlJs, { Database } from "sql.js";
import bcrypt from "bcryptjs";

let db: Database | null = null;
const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "foodguard.sqlite");

export async function getDb(): Promise<Database> {
  if (db) return db;

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run("PRAGMA foreign_keys = ON;");

  // Create tables
  initSchema(db);
  saveDb();

  return db;
}

export function saveDb(): void {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error("Failed to save SQLite database to disk:", err);
  }
}

function initSchema(database: Database): void {
  // 1. Users Table
  database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Profiles Table
  database.run(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      age INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // 3. Allergies Table
  database.run(`
    CREATE TABLE IF NOT EXISTS allergies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      category TEXT
    );
  `);

  // 4. User Allergies Table
  database.run(`
    CREATE TABLE IF NOT EXISTS user_allergies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      allergy_id INTEGER NOT NULL,
      severity TEXT CHECK(severity IN ('Mild', 'Moderate', 'Severe')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (allergy_id) REFERENCES allergies(id) ON DELETE CASCADE
    );
  `);

  // 5. Diet Plans Table
  database.run(`
    CREATE TABLE IF NOT EXISTS diet_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT
    );
  `);

  // 6. User Diet Preferences Table
  database.run(`
    CREATE TABLE IF NOT EXISTS user_diet_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      diet_plan_id INTEGER NOT NULL,
      custom_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (diet_plan_id) REFERENCES diet_plans(id) ON DELETE CASCADE
    );
  `);

  // 7. Food Preferences Table (Foods to Avoid or Preferred)
  database.run(`
    CREATE TABLE IF NOT EXISTS food_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      preference_type TEXT CHECK(preference_type IN ('PREFERRED', 'AVOID')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // 8. Analysis History Table
  database.run(`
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
  `);

  // Seed Data
  seedInitialData(database);
}

function seedInitialData(database: Database): void {
  // Seed Allergies if empty
  const resAllergies = database.exec("SELECT COUNT(*) as count FROM allergies");
  const allergyCount = resAllergies[0]?.values[0][0] || 0;

  if (allergyCount === 0) {
    const defaultAllergies = [
      ["Peanut", "Severe hypersensitivity to groundnuts and peanut proteins", "Nuts & Legumes"],
      ["Milk", "Allergy to dairy proteins (casein and whey)", "Dairy"],
      ["Soy", "Allergy to soybean proteins and derivatives", "Legumes"],
      ["Egg", "Allergy to avian egg whites (ovalbumin) or yolk proteins", "Poultry & Dairy"],
      ["Fish", "Hypersensitivity to finfish proteins like parvalbumin", "Seafood"],
      ["Shellfish", "Allergy to crustaceans (shrimp, crab) or mollusks", "Seafood"],
      ["Wheat", "IgE allergy to wheat proteins", "Grains & Gluten"],
      ["Tree Nuts", "Allergy to almonds, cashews, walnuts, hazelnuts, pecans, pistachios", "Tree Nuts"],
      ["Sesame", "Allergy to sesame seed proteins", "Seeds"],
      ["Gluten", "Celiac disease or non-celiac gluten sensitivity", "Grains & Gluten"],
      ["Almond", "Specific tree nut reaction to almond proteins", "Tree Nuts"],
      ["Cashew", "Specific tree nut reaction to cashew proteins", "Tree Nuts"]
    ];

    const stmt = database.prepare("INSERT INTO allergies (name, description, category) VALUES (?, ?, ?)");
    for (const a of defaultAllergies) {
      stmt.run(a);
    }
    stmt.free();
  }

  // Seed Diet Plans if empty
  const resDiets = database.exec("SELECT COUNT(*) as count FROM diet_plans");
  const dietCount = resDiets[0]?.values[0][0] || 0;

  if (dietCount === 0) {
    const defaultDiets = [
      ["Vegetarian", "Excludes meat, poultry, fish, and seafood."],
      ["Vegan", "Excludes all animal products including meat, poultry, fish, dairy, eggs, and honey."],
      ["Non-Vegetarian", "Standard diet with no animal product restrictions."],
      ["Keto", "Low-carb, high-fat diet excluding high-carbohydrate grains, sugars, and high-sugar fruits."],
      ["Low Sugar", "Limits added sugars, high fructose corn syrup, and refined sweeteners."],
      ["Gluten Free", "Strictly excludes wheat, gluten, barley, rye, and malt ingredients."],
      ["Dairy Free", "Strictly excludes milk, lactose, milk powder, whey, casein, butter, and cream."],
      ["High Protein", "Emphasizes protein-dense foods and whole ingredients."],
      ["Balanced Diet", "Focuses on whole foods and balanced macronutrient distribution."],
      ["Custom", "User-defined dietary needs and custom restrictions."]
    ];

    const stmt = database.prepare("INSERT INTO diet_plans (name, description) VALUES (?, ?)");
    for (const d of defaultDiets) {
      stmt.run(d);
    }
    stmt.free();
  }

  // Seed Demo Users if no users exist
  const resUsers = database.exec("SELECT COUNT(*) as count FROM users");
  const userCount = resUsers[0]?.values[0][0] || 0;

  if (userCount === 0) {
    const passwordHash = bcrypt.hashSync("password123", 10);

    // User 1: Alex Rivera (Allergic to Peanut, Milk, Soy)
    database.run(
      "INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Alex Rivera (Allergic User)', 'alex@foodguard.ai', ?)",
      [passwordHash]
    );
    database.run("INSERT INTO profiles (user_id, age) VALUES (1, 28)");

    // Get allergy IDs
    const peanutId = getRowValue(database, "SELECT id FROM allergies WHERE name = 'Peanut'");
    const milkId = getRowValue(database, "SELECT id FROM allergies WHERE name = 'Milk'");
    const soyId = getRowValue(database, "SELECT id FROM allergies WHERE name = 'Soy'");

    if (peanutId) database.run("INSERT INTO user_allergies (user_id, allergy_id, severity) VALUES (1, ?, 'Severe')", [peanutId]);
    if (milkId) database.run("INSERT INTO user_allergies (user_id, allergy_id, severity) VALUES (1, ?, 'Severe')", [milkId]);
    if (soyId) database.run("INSERT INTO user_allergies (user_id, allergy_id, severity) VALUES (1, ?, 'Moderate')", [soyId]);

    const veganDietId = getRowValue(database, "SELECT id FROM diet_plans WHERE name = 'Vegan'");
    if (veganDietId) database.run("INSERT INTO user_diet_preferences (user_id, diet_plan_id) VALUES (1, ?)", [veganDietId]);

    database.run("INSERT INTO food_preferences (user_id, food_name, preference_type) VALUES (1, 'Palm Oil', 'AVOID')");
    database.run("INSERT INTO food_preferences (user_id, food_name, preference_type) VALUES (1, 'High Fructose Corn Syrup', 'AVOID')");

    // User 2: Jordan Lee (No Allergies)
    database.run(
      "INSERT INTO users (id, name, email, password_hash) VALUES (2, 'Jordan Lee (Standard Profile)', 'jordan@foodguard.ai', ?)",
      [passwordHash]
    );
    database.run("INSERT INTO profiles (user_id, age) VALUES (2, 34)");

    const balancedDietId = getRowValue(database, "SELECT id FROM diet_plans WHERE name = 'Balanced Diet'");
    if (balancedDietId) database.run("INSERT INTO user_diet_preferences (user_id, diet_plan_id) VALUES (2, ?)", [balancedDietId]);
  }
}

function getRowValue(database: Database, sql: string): any {
  const res = database.exec(sql);
  if (res.length > 0 && res[0].values.length > 0) {
    return res[0].values[0][0];
  }
  return null;
}

// Query Helper
export function queryAll(database: Database, sql: string, params: any[] = []): any[] {
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const result: any[] = [];
  while (stmt.step()) {
    result.push(stmt.getAsObject());
  }
  stmt.free();
  return result;
}

export function queryOne(database: Database, sql: string, params: any[] = []): any | null {
  const rows = queryAll(database, sql, params);
  return rows.length > 0 ? rows[0] : null;
}
