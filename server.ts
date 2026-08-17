import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

import { getDb, queryOne, queryAll } from "./server/db.js";
import {
  registerHandler,
  loginHandler,
  meHandler,
  getDemoUsersHandler,
  getUserProfileFromToken,
} from "./server/auth.js";
import {
  getProfileHandler,
  updateProfileHandler,
  addAllergyHandler,
  removeAllergyHandler,
  addDietHandler,
  removeDietHandler,
  addFoodPrefHandler,
  removeFoodPrefHandler,
} from "./server/profile.js";
import {
  getHistoryHandler,
  getHistoryDetailHandler,
  deleteHistoryHandler,
  saveAnalysisToHistory,
} from "./server/history.js";
import { evaluatePersonalizedSafety, FullUserProfile } from "./server/personalizedSafety.js";

// Initialize Express App
const app = express();
const PORT = 3000;

// Body parser limits for base64 image uploads
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Load local RAG knowledge base ingredients
const ingredientsPath = path.join(process.cwd(), "src", "data", "ingredients.json");
let knowledgeBase: any[] = [];

try {
  if (fs.existsSync(ingredientsPath)) {
    const rawData = fs.readFileSync(ingredientsPath, "utf-8");
    knowledgeBase = JSON.parse(rawData);
    console.log(`[RAG Engine] Loaded ${knowledgeBase.length} ingredients into knowledge base.`);
  }
} catch (err) {
  console.error("Failed to load ingredients knowledge base:", err);
}

// Helper to clean JSON markdown wrappers from LLM output with auto-repair for truncation
function cleanAndParseJson(text: string): any {
  if (!text) return {};
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Attempt auto-repair for truncated JSON string
    try {
      let repaired = cleaned;
      // Remove trailing incomplete property or comma
      repaired = repaired.replace(/,\s*("[^"]*")?\s*:\s*("[^"]*)?$/, "");
      repaired = repaired.replace(/,\s*$/, "");

      // Count open and close structures
      let openBrackets = 0;
      let openBraces = 0;
      let inString = false;
      let escaped = false;

      for (let i = 0; i < repaired.length; i++) {
        const char = repaired[i];
        if (escaped) {
          escaped = false;
          continue;
        }
        if (char === '\\') {
          escaped = true;
          continue;
        }
        if (char === '"') {
          inString = !inString;
          continue;
        }
        if (!inString) {
          if (char === '{') openBraces++;
          else if (char === '}') openBraces = Math.max(0, openBraces - 1);
          else if (char === '[') openBrackets++;
          else if (char === ']') openBrackets = Math.max(0, openBrackets - 1);
        }
      }

      if (inString) repaired += '"';
      repaired = repaired.replace(/,\s*$/, "");

      for (let i = 0; i < openBrackets; i++) repaired += "]";
      for (let i = 0; i < openBraces; i++) repaired += "}";

      return JSON.parse(repaired);
    } catch (e2) {
      throw e; // rethrow original error if auto-repair fails
    }
  }
}

// Call OpenRouter Chat Completions API
const callOpenRouter = async (
  messages: any[],
  responseFormatJson: boolean = false,
  modelName?: string,
  maxTokens: number = 4096
): Promise<string> => {
  const apiKey = process.env.OPENROUTER_API_KEY || "";
  if (!apiKey) {
    console.warn("OPENROUTER_API_KEY is not defined in environment variables.");
  }

  // Handle invalid/deprecated model names gracefully
  let requestedModel = modelName || process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";
  if (requestedModel === "google/gemini-2.0-flash-001" || requestedModel.includes("gemini-2.0")) {
    requestedModel = "google/gemini-2.5-flash";
  }

  const candidateModels = [
    requestedModel,
    "google/gemini-2.5-flash",
    "google/gemini-3.5-flash",
    "google/gemini-2.5-flash-lite"
  ];
  // Remove duplicates while preserving order
  const modelsToTry = Array.from(new Set(candidateModels));

  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    const payload: any = {
      model,
      messages,
      max_tokens: maxTokens,
    };

    if (responseFormatJson) {
      payload.response_format = { type: "json_object" };
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
          "X-Title": "FoodGuard AI",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content || "";
      return content;
    } catch (err: any) {
      console.warn(`Attempt with model ${model} failed:`, err.message);
      lastError = err;
      // If error is 404 or model issue, try next model candidate
      if (err.message && (err.message.includes("404") || err.message.includes("No endpoints found"))) {
        continue;
      }
    }
  }

  throw lastError || new Error("Failed to get response from OpenRouter API.");
};

// Helper function: Match ingredient against local Knowledge Base (RAG retrieval)
function retrieveIngredientContext(rawIngredient: string): { matched: any | null; score: number; contextText: string } {
  const normalized = rawIngredient.trim().toLowerCase();

  if (!normalized) {
    return { matched: null, score: 0, contextText: "No context retrieved." };
  }

  let bestMatch: any = null;
  let highestScore = 0;

  for (const item of knowledgeBase) {
    const nameLower = item.name.toLowerCase();

    if (normalized === nameLower) {
      bestMatch = item;
      highestScore = 1.0;
      break;
    }

    if (normalized.includes(nameLower) || nameLower.includes(normalized)) {
      if (0.8 > highestScore) {
        bestMatch = item;
        highestScore = 0.8;
      }
    }

    if (item.aliases && Array.isArray(item.aliases)) {
      for (const alias of item.aliases) {
        const aliasLower = alias.toLowerCase();
        if (normalized === aliasLower) {
          bestMatch = item;
          highestScore = 0.95;
          break;
        }
        if (normalized.includes(aliasLower) || aliasLower.includes(normalized)) {
          if (0.75 > highestScore) {
            bestMatch = item;
            highestScore = 0.75;
          }
        }
      }
    }
  }

  if (bestMatch) {
    const contextText = `Ingredient: ${bestMatch.name}. Category: ${bestMatch.category}. Allergen: ${bestMatch.allergen}. Description: ${bestMatch.description}. Common Use: ${bestMatch.common_use}. Potential Concern: ${bestMatch.potential_concern}. Dietary Info: ${bestMatch.dietary_information}. Caution: ${bestMatch.caution}.`;
    return { matched: bestMatch, score: highestScore, contextText };
  }

  return {
    matched: null,
    score: 0,
    contextText: `No specific match in local vector database for "${rawIngredient}". Treat with general ingredient information analysis.`,
  };
}

// Helper to fetch profile by user ID for demo multi-user testing
async function fetchUserProfileById(userId: number): Promise<FullUserProfile | null> {
  try {
    const db = await getDb();
    const user = queryOne(db, "SELECT id, name, email FROM users WHERE id = ?", [userId]);
    if (!user) return null;

    const profileRow = queryOne(db, "SELECT age FROM profiles WHERE user_id = ?", [user.id]);

    const userAllergies = queryAll(
      db,
      `SELECT a.name as allergy_name, ua.severity 
       FROM user_allergies ua
       JOIN allergies a ON a.id = ua.allergy_id
       WHERE ua.user_id = ?`,
      [user.id]
    );

    const userDiets = queryAll(
      db,
      `SELECT dp.name as diet_name
       FROM user_diet_preferences udp
       JOIN diet_plans dp ON dp.id = udp.diet_plan_id
       WHERE udp.user_id = ?`,
      [user.id]
    );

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

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "healthy" });
});

// Auth API Routes
app.post("/api/auth/register", registerHandler);
app.post("/api/auth/login", loginHandler);
app.get("/api/auth/me", meHandler);
app.get("/api/auth/demo-users", getDemoUsersHandler);

// Profile API Routes
app.get("/api/profile", getProfileHandler);
app.put("/api/profile/update", updateProfileHandler);
app.post("/api/profile/allergies", addAllergyHandler);
app.delete("/api/profile/allergies/:userAllergyId", removeAllergyHandler);
app.post("/api/profile/diets", addDietHandler);
app.delete("/api/profile/diets/:userDietId", removeDietHandler);
app.post("/api/profile/food-preferences", addFoodPrefHandler);
app.delete("/api/profile/food-preferences/:prefId", removeFoodPrefHandler);

// History API Routes
app.get("/api/history", getHistoryHandler);
app.get("/api/history/:id", getHistoryDetailHandler);
app.delete("/api/history/:id", deleteHistoryHandler);

// Main Analysis Endpoint (OCR + RAG + LLM + Personalized Safety Engine)
app.post("/api/analyze", async (req, res) => {
  try {
    const { image, sampleLabelText, demoUserId } = req.body;

    if (!image && !sampleLabelText) {
      return res.status(400).json({
        success: false,
        error: "Please upload an image file or provide label text.",
      });
    }

    // Determine Active User Profile
    let userProfile: FullUserProfile | null = await getUserProfileFromToken(req);

    if (!userProfile && demoUserId) {
      userProfile = await fetchUserProfileById(Number(demoUserId));
    }

    let extractedText = "";
    let base64Data = "";
    let mimeType = "image/png";

    if (image) {
      if (image.startsWith("data:")) {
        const parts = image.split(";base64,");
        mimeType = parts[0].replace("data:", "") || "image/png";
        base64Data = parts[1];
      } else {
        base64Data = image;
      }

      // Step 1: OCR & Ingredient Extraction via OpenRouter Vision
      const ocrPrompt = `You are an expert food label OCR scanner.
Analyze this food label image carefully.
1. Extract ALL text present in the Ingredients list.
2. Clean and normalize the text (remove unnecessary packaging slogans, weights, or manufacturing addresses).
3. Return a clean JSON object with:
   - "extracted_text": Full cleaned OCR string of the ingredients section.
   - "ingredients": Array of individual parsed ingredient strings (e.g. ["Wheat Flour", "Sugar", "Palm Oil", "Soy Lecithin", "Sodium Benzoate"]).
   
Return strictly valid JSON with keys "extracted_text" and "ingredients".`;

      const ocrMessages = [
        {
          role: "user",
          content: [
            { type: "text", text: ocrPrompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Data}`,
              },
            },
          ],
        },
      ];

      const ocrResponseText = await callOpenRouter(ocrMessages, true);

      try {
        const parsedOcr = cleanAndParseJson(ocrResponseText);
        extractedText = parsedOcr.extracted_text || "Ingredients label scanned.";
      } catch (e) {
        extractedText = ocrResponseText || "Extracted ingredient list from packaging label.";
      }
    } else if (sampleLabelText) {
      extractedText = sampleLabelText;
    }

    // Step 2: Clean & parse ingredient list into individual strings
    const parsePrompt = `Clean and split this ingredient label text into an array of distinct individual ingredient names.
Remove percentages, parenthesis contents if they are just percentages, but keep compound items like "Milk Solids" or "Soy Lecithin".

Text: "${extractedText}"

Return JSON array of strings under key "ingredients".`;

    const parseResponseText = await callOpenRouter(
      [{ role: "user", content: parsePrompt }],
      true
    );

    let rawIngredients: string[] = [];
    try {
      const parsed = cleanAndParseJson(parseResponseText);
      rawIngredients = parsed.ingredients || [];
    } catch (e) {
      rawIngredients = extractedText
        .split(/[,;\n\u2022•]+/)
        .map((s) => s.replace(/\([^)]*\)/g, "").trim())
        .filter((s) => s.length > 1);
    }

    if (!rawIngredients || rawIngredients.length === 0) {
      rawIngredients = extractedText
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1);
    }

    // Step 3: RAG Retrieval for each ingredient
    const ragResults = rawIngredients.map((ing) => {
      const retrieved = retrieveIngredientContext(ing);
      return {
        ingredient: ing,
        matched: retrieved.matched,
        contextText: retrieved.contextText,
      };
    });

    // Step 4: Base AI Analysis & Risk Classification
    const conciseRagContext = ragResults.map(r => ({
      ingredient: r.ingredient,
      matched: r.matched ? r.matched.name : "Unmatched",
      category: r.matched ? r.matched.category : "General",
      context: r.contextText
    }));

    const promptRAG = `You are FoodGuard AI, an expert food safety information assistant.

Analyze the following list of food ingredients using the provided retrieved context for each. Keep descriptions and explanations concise (1 short sentence each).
User Profile Context: ${
      userProfile
        ? `User Name: ${userProfile.name}, Saved Allergies: ${userProfile.allergies
            .map((a) => `${a.allergy_name} (${a.severity})`)
            .join(", ")}, Diets: ${userProfile.diets.map((d) => d.diet_name).join(", ")}, Foods to Avoid: ${userProfile.food_preferences
            .filter((p) => p.preference_type === "AVOID")
            .map((p) => p.food_name)
            .join(", ")}`
        : "Standard General Profile"
    }

Classification rules:
Classify each ingredient into EXACTLY ONE status:
- "Allergen" (If it is a major allergen like Wheat, Milk, Soy, Peanut, Tree Nuts, Egg, Fish, Shellfish, Sesame, Gluten)
- "Potential Concern" (If it is a chemical preservative, artificial dye, BHT/BHA, trans fat, titanium dioxide, excessive high fructose corn syrup)
- "Dietary Restriction" (If it involves vegan/vegetarian/gluten-free/keto or sugar restriction)
- "Ingredient Information" (Standard additive, acidulant, emulsifier like citric acid, baking soda, pectin)
- "No Specific Concern Identified" (Safe basic food ingredient like water, salt, rice, oats)

Retrieved Contexts:
${JSON.stringify(conciseRagContext)}

Provide a JSON response object with key "analysis" containing an array where each item has:
- "ingredient": Original ingredient name
- "matched_ingredient": Name of matched ingredient or original
- "category": Short category (e.g. "Emulsifier", "Preservative", "Major Allergen", "Sweetener", "Grain")
- "status": One of ["Allergen", "Potential Concern", "Dietary Restriction", "Ingredient Information", "No Specific Concern Identified"]
- "description": Concise 1 sentence description
- "common_use": Short common use
- "potential_concern": Short caution or "None identified"
- "dietary_information": Suitable diets or restriction notes
- "ai_explanation": Short, easy-to-understand personalized explanation

Return strictly valid JSON under top-level key "analysis".`;

    const analysisResponseText = await callOpenRouter(
      [{ role: "user", content: promptRAG }],
      true,
      undefined,
      4096
    );

    let baseAnalysisList: any[] = [];
    try {
      const parsedAnalysis = cleanAndParseJson(analysisResponseText);
      baseAnalysisList = parsedAnalysis.analysis || [];
    } catch (e) {
      console.error("Failed to parse LLM analysis JSON:", e);
      baseAnalysisList = ragResults.map((r) => ({
        ingredient: r.ingredient,
        matched_ingredient: r.matched ? r.matched.name : r.ingredient,
        category: r.matched ? r.matched.category : "General Ingredient",
        status: r.matched && r.matched.allergen && r.matched.allergen !== "None" ? "Allergen" : "Ingredient Information",
        description: r.matched ? r.matched.description : "Standard food label ingredient.",
        common_use: r.matched ? r.matched.common_use : "Food formulation component.",
        potential_concern: r.matched ? r.matched.potential_concern : "No specific concern identified.",
        dietary_information: r.matched ? r.matched.dietary_information : "Standard food ingredient.",
        ai_explanation: r.matched ? r.matched.caution : "No specific concern identified from available information.",
        retrieved_context: [r.contextText],
      }));
    }

    // Step 5: Evaluate Personalized Safety Engine
    const personalizedResult = evaluatePersonalizedSafety(rawIngredients, ragResults, baseAnalysisList, userProfile);

    // Step 6: Statistics Calculation
    const statistics = {
      total: personalizedResult.items.length,
      allergens: personalizedResult.items.filter((a) => a.status === "Allergen").length,
      potential_concerns: personalizedResult.items.filter((a) => a.status === "Potential Concern").length,
      dietary_restrictions: personalizedResult.items.filter((a) => a.status === "Dietary Restriction").length,
      informational: personalizedResult.items.filter(
        (a) => a.status === "Ingredient Information" || a.status === "No Specific Concern Identified"
      ).length,
    };

    // Step 7: Generate Overall Executive Summary
    const summaryPrompt = `Generate a 2-3 sentence executive AI food safety summary for a product containing these analyzed ingredients:
User Profile: ${userProfile ? userProfile.name : "Guest Profile"}
Status Banner: ${personalizedResult.status_banner.header}
Detected Conflicts: ${JSON.stringify(personalizedResult.conflicts_summary)}
Allergen items: ${personalizedResult.items.filter((a) => a.status === "Allergen").map((a) => a.ingredient).join(", ") || "None"}

Keep it calm, clear, and reassuring while highlighting key allergens or personalized conflicts if any exist.`;

    const summaryResponseText = await callOpenRouter(
      [{ role: "user", content: summaryPrompt }],
      false
    );

    const summaryText =
      summaryResponseText ||
      "Label analysis complete. Review the detected allergens and personalized safety evaluation above.";

    const fullAnalysisOutput = {
      success: true,
      user_profile: userProfile
        ? {
            id: userProfile.id,
            name: userProfile.name,
            allergies: userProfile.allergies,
            diets: userProfile.diets,
            food_preferences: userProfile.food_preferences,
          }
        : null,
      extracted_text: extractedText,
      ingredients: rawIngredients,
      statistics,
      summary: summaryText,
      overall_status: personalizedResult.overall_status,
      status_banner: personalizedResult.status_banner,
      conflicts_summary: personalizedResult.conflicts_summary,
      analysis: personalizedResult.items,
    };

    // Save to Analysis History in database if user exists
    if (userProfile) {
      await saveAnalysisToHistory(
        userProfile.id,
        image ? "uploaded_scan_image" : "sample_text_scan",
        extractedText,
        rawIngredients,
        personalizedResult.overall_status,
        fullAnalysisOutput
      );
    }

    return res.json(fullAnalysisOutput);
  } catch (error: any) {
    console.error("Error analyzing ingredient label:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to analyze ingredient label. Please try again with a clearer image.",
    });
  }
});

async function startServer() {
  // Ensure SQLite DB is initialized on boot
  await getDb();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FoodGuard AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
