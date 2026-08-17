import { Request, Response } from "express";
import { getDb, queryAll, queryOne, saveDb } from "./db.js";
import { getUserProfileFromToken } from "./auth.js";

export async function getProfileHandler(req: Request, res: Response) {
  try {
    const fullProfile = await getUserProfileFromToken(req);
    if (!fullProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized. Please log in." });
    }

    const db = await getDb();

    // Master list of available allergies for selection
    const allAllergies = queryAll(db, "SELECT id, name, description, category FROM allergies ORDER BY name ASC");

    // Master list of available diet plans for selection
    const allDietPlans = queryAll(db, "SELECT id, name, description FROM diet_plans ORDER BY name ASC");

    // Detailed user allergies list with DB IDs
    const userAllergiesWithIds = queryAll(
      db,
      `SELECT ua.id as user_allergy_id, a.id as allergy_id, a.name, a.category, ua.severity 
       FROM user_allergies ua
       JOIN allergies a ON a.id = ua.allergy_id
       WHERE ua.user_id = ?`,
      [fullProfile.id]
    );

    // Detailed user diet plans with DB IDs
    const userDietsWithIds = queryAll(
      db,
      `SELECT udp.id as user_diet_id, dp.id as diet_plan_id, dp.name, dp.description 
       FROM user_diet_preferences udp
       JOIN diet_plans dp ON dp.id = udp.diet_plan_id
       WHERE udp.user_id = ?`,
      [fullProfile.id]
    );

    // Detailed food preferences
    const userFoodPrefs = queryAll(
      db,
      `SELECT id, food_name, preference_type, created_at 
       FROM food_preferences 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [fullProfile.id]
    );

    return res.json({
      success: true,
      profile: {
        ...fullProfile,
        user_allergies_detail: userAllergiesWithIds,
        user_diets_detail: userDietsWithIds,
        food_preferences_detail: userFoodPrefs,
      },
      available_options: {
        allergies: allAllergies,
        diet_plans: allDietPlans,
      },
    });
  } catch (err: any) {
    console.error("Get Profile Error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function updateProfileHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { age } = req.body;
    const db = await getDb();

    db.run("UPDATE profiles SET age = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?", [age || null, userProfile.id]);
    saveDb();

    return res.json({ success: true, message: "Profile updated successfully." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function addAllergyHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { allergy_id, allergy_name, severity = "Moderate" } = req.body;
    const db = await getDb();

    let targetAllergyId = allergy_id;

    if (!targetAllergyId && allergy_name) {
      let existing = queryOne(db, "SELECT id FROM allergies WHERE LOWER(name) = LOWER(?)", [allergy_name.trim()]);
      if (!existing) {
        db.run("INSERT INTO allergies (name, description, category) VALUES (?, 'Custom user added allergy', 'Custom')", [
          allergy_name.trim(),
        ]);
        existing = queryOne(db, "SELECT id FROM allergies WHERE LOWER(name) = LOWER(?)", [allergy_name.trim()]);
      }
      if (existing) targetAllergyId = existing.id;
    }

    if (!targetAllergyId) {
      return res.status(400).json({ success: false, error: "Allergy ID or Name is required." });
    }

    // Check if already exists for user
    const existingUa = queryOne(db, "SELECT id FROM user_allergies WHERE user_id = ? AND allergy_id = ?", [
      userProfile.id,
      targetAllergyId,
    ]);

    if (existingUa) {
      db.run("UPDATE user_allergies SET severity = ? WHERE id = ?", [severity, existingUa.id]);
    } else {
      db.run("INSERT INTO user_allergies (user_id, allergy_id, severity) VALUES (?, ?, ?)", [
        userProfile.id,
        targetAllergyId,
        severity,
      ]);
    }

    saveDb();
    return res.json({ success: true, message: "Allergy updated in profile." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function removeAllergyHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { userAllergyId } = req.params;
    const db = await getDb();

    db.run("DELETE FROM user_allergies WHERE id = ? AND user_id = ?", [userAllergyId, userProfile.id]);
    saveDb();

    return res.json({ success: true, message: "Allergy removed from profile." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function addDietHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { diet_plan_id, diet_name } = req.body;
    const db = await getDb();

    let targetDietId = diet_plan_id;

    if (!targetDietId && diet_name) {
      const existing = queryOne(db, "SELECT id FROM diet_plans WHERE LOWER(name) = LOWER(?)", [diet_name.trim()]);
      if (existing) targetDietId = existing.id;
    }

    if (!targetDietId) {
      return res.status(400).json({ success: false, error: "Diet Plan ID or Name required." });
    }

    // Single active diet plan or multiple
    const existingDiet = queryOne(db, "SELECT id FROM user_diet_preferences WHERE user_id = ? AND diet_plan_id = ?", [
      userProfile.id,
      targetDietId,
    ]);

    if (!existingDiet) {
      db.run("INSERT INTO user_diet_preferences (user_id, diet_plan_id) VALUES (?, ?)", [userProfile.id, targetDietId]);
      saveDb();
    }

    return res.json({ success: true, message: "Diet preference added." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function removeDietHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { userDietId } = req.params;
    const db = await getDb();

    db.run("DELETE FROM user_diet_preferences WHERE id = ? AND user_id = ?", [userDietId, userProfile.id]);
    saveDb();

    return res.json({ success: true, message: "Diet preference removed." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function addFoodPrefHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { food_name, preference_type = "AVOID" } = req.body;

    if (!food_name) {
      return res.status(400).json({ success: false, error: "Food name is required." });
    }

    const db = await getDb();
    db.run("INSERT INTO food_preferences (user_id, food_name, preference_type) VALUES (?, ?, ?)", [
      userProfile.id,
      food_name.trim(),
      preference_type,
    ]);
    saveDb();

    return res.json({ success: true, message: "Food preference added." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function removeFoodPrefHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { prefId } = req.params;
    const db = await getDb();

    db.run("DELETE FROM food_preferences WHERE id = ? AND user_id = ?", [prefId, userProfile.id]);
    saveDb();

    return res.json({ success: true, message: "Food preference removed." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}
