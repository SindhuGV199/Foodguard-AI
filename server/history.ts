import { Request, Response } from "express";
import { getDb, queryAll, queryOne, saveDb } from "./db.js";
import { getUserProfileFromToken } from "./auth.js";

export async function getHistoryHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const db = await getDb();
    const historyList = queryAll(
      db,
      `SELECT id, image_path, extracted_text, ingredients_detected, overall_result, created_at 
       FROM analysis_history 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [userProfile.id]
    );

    const parsedList = historyList.map((item) => ({
      ...item,
      ingredients_detected: item.ingredients_detected ? JSON.parse(item.ingredients_detected) : [],
    }));

    return res.json({ success: true, history: parsedList });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function getHistoryDetailHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { id } = req.params;
    const db = await getDb();

    const record = queryOne(
      db,
      `SELECT id, image_path, extracted_text, ingredients_detected, overall_result, analysis_json, created_at 
       FROM analysis_history 
       WHERE id = ? AND user_id = ?`,
      [id, userProfile.id]
    );

    if (!record) {
      return res.status(404).json({ success: false, error: "Scan record not found." });
    }

    return res.json({
      success: true,
      scan: {
        ...record,
        ingredients_detected: record.ingredients_detected ? JSON.parse(record.ingredients_detected) : [],
        analysis: record.analysis_json ? JSON.parse(record.analysis_json) : null,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function deleteHistoryHandler(req: Request, res: Response) {
  try {
    const userProfile = await getUserProfileFromToken(req);
    if (!userProfile) {
      return res.status(401).json({ success: false, error: "Unauthorized." });
    }

    const { id } = req.params;
    const db = await getDb();

    db.run("DELETE FROM analysis_history WHERE id = ? AND user_id = ?", [id, userProfile.id]);
    saveDb();

    return res.json({ success: true, message: "History record deleted." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

export async function saveAnalysisToHistory(
  userId: number,
  imagePath: string,
  extractedText: string,
  rawIngredients: string[],
  overallResult: string,
  fullAnalysisObject: any
): Promise<number | null> {
  try {
    const db = await getDb();
    db.run(
      `INSERT INTO analysis_history (user_id, image_path, extracted_text, ingredients_detected, overall_result, analysis_json) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        imagePath || "",
        extractedText || "",
        JSON.stringify(rawIngredients),
        overallResult,
        JSON.stringify(fullAnalysisObject),
      ]
    );

    saveDb();
    const inserted = queryOne(db, "SELECT last_insert_rowid() as id");
    return inserted ? inserted.id : null;
  } catch (err) {
    console.error("Failed to save analysis history:", err);
    return null;
  }
}
