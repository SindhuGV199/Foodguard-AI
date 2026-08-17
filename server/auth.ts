import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb, queryOne, queryAll, saveDb } from "./db.js";

const JWT_SECRET = process.env.JWT_SECRET || "foodguard_jwt_secret_key_99887766";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export async function registerHandler(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: "Name, email, and password are required." });
    }

    const db = await getDb();
    const existing = queryOne(db, "SELECT id FROM users WHERE email = ?", [email.toLowerCase().trim()]);

    if (existing) {
      return res.status(400).json({ success: false, error: "An account with this email already exists." });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    db.run("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
      name.trim(),
      email.toLowerCase().trim(),
      passwordHash,
    ]);

    const newUser = queryOne(db, "SELECT id, name, email FROM users WHERE email = ?", [email.toLowerCase().trim()]);
    if (!newUser) {
      return res.status(500).json({ success: false, error: "Failed to create user account." });
    }

    // Create empty profile
    db.run("INSERT INTO profiles (user_id) VALUES (?)", [newUser.id]);

    // Attach default 'Balanced Diet'
    const defaultDiet = queryOne(db, "SELECT id FROM diet_plans WHERE name = 'Balanced Diet'");
    if (defaultDiet) {
      db.run("INSERT INTO user_diet_preferences (user_id, diet_plan_id) VALUES (?, ?)", [newUser.id, defaultDiet.id]);
    }

    saveDb();

    const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: "7d" });

    return res.json({
      success: true,
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    });
  } catch (err: any) {
    console.error("Register Error:", err);
    return res.status(500).json({ success: false, error: err.message || "Registration failed." });
  }
}

export async function loginHandler(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Email and password are required." });
    }

    const db = await getDb();
    const user = queryOne(db, "SELECT * FROM users WHERE email = ?", [email.toLowerCase().trim()]);

    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password." });
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ success: false, error: "Invalid email or password." });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

    return res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err: any) {
    console.error("Login Error:", err);
    return res.status(500).json({ success: false, error: err.message || "Login failed." });
  }
}

export async function meHandler(req: Request, res: Response) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, error: "Authentication token missing." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string };

    const db = await getDb();
    const user = queryOne(db, "SELECT id, name, email FROM users WHERE id = ?", [decoded.userId]);

    if (!user) {
      return res.status(401).json({ success: false, error: "User no longer exists." });
    }

    return res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err: any) {
    return res.status(401).json({ success: false, error: "Invalid or expired token." });
  }
}

export async function getDemoUsersHandler(_req: Request, res: Response) {
  try {
    const db = await getDb();
    const users = queryAll(db, "SELECT id, name, email FROM users ORDER BY id ASC");
    return res.json({ success: true, users });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function getUserProfileFromToken(req: Request): Promise<any | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    const db = await getDb();
    
    // User basic info
    const user = queryOne(db, "SELECT id, name, email FROM users WHERE id = ?", [decoded.userId]);
    if (!user) return null;

    const profileRow = queryOne(db, "SELECT age FROM profiles WHERE user_id = ?", [user.id]);

    // Fetch user allergies
    const userAllergies = queryAll(
      db,
      `SELECT a.name as allergy_name, ua.severity 
       FROM user_allergies ua
       JOIN allergies a ON a.id = ua.allergy_id
       WHERE ua.user_id = ?`,
      [user.id]
    );

    // Fetch user diet plans
    const userDiets = queryAll(
      db,
      `SELECT dp.name as diet_name
       FROM user_diet_preferences udp
       JOIN diet_plans dp ON dp.id = udp.diet_plan_id
       WHERE udp.user_id = ?`,
      [user.id]
    );

    // Fetch food preferences
    const foodPrefs = queryAll(
      db,
      `SELECT food_name, preference_type 
       FROM food_preferences 
       WHERE user_id = ?`,
      [user.id]
    );

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      age: profileRow ? profileRow.age : undefined,
      allergies: userAllergies,
      diets: userDiets,
      food_preferences: foodPrefs,
    };
  } catch (e) {
    return null;
  }
}
