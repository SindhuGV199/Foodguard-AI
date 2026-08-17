export interface Statistics {
  total: number;
  allergens: number;
  potential_concerns: number;
  dietary_restrictions: number;
  informational: number;
}

export interface IngredientAnalysisItem {
  ingredient: string;
  matched_ingredient: string;
  category: string;
  status: "Allergen" | "Potential Concern" | "Dietary Restriction" | "Ingredient Information" | "No Specific Concern Identified" | string;
  description: string;
  common_use: string;
  potential_concern: string;
  dietary_information: string;
  ai_explanation: string;
  personalized_conflict?: boolean;
  conflict_type?: "ALLERGY" | "DIET" | "AVOID_LIST" | "NONE";
  conflict_detail?: string;
  severity?: "Mild" | "Moderate" | "Severe";
  retrieved_context?: string[];
}

export interface StatusBanner {
  header: string;
  subtext: string;
  bg_class: string;
  text_class: string;
  border_class: string;
}

export interface ConflictsSummary {
  allergy_conflicts: { ingredient: string; allergy: string; severity: string }[];
  diet_conflicts: { ingredient: string; diet: string }[];
  avoid_list_conflicts: { ingredient: string; food: string }[];
}

export interface AnalyzeResponse {
  success: boolean;
  user_profile?: any;
  extracted_text: string;
  ingredients: string[];
  statistics: Statistics;
  summary: string;
  overall_status?: "NOT_SAFE" | "DIETARY_CONFLICT" | "SAFE_FOR_PROFILE" | "INSUFFICIENT_INFO";
  status_banner?: StatusBanner;
  conflicts_summary?: ConflictsSummary;
  analysis: IngredientAnalysisItem[];
  error?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface FullProfile {
  id: number;
  name: string;
  email: string;
  age?: number;
  allergies: { allergy_name: string; severity: "Mild" | "Moderate" | "Severe" }[];
  diets: { diet_name: string }[];
  food_preferences: { food_name: string; preference_type: "PREFERRED" | "AVOID" }[];
  user_allergies_detail: { user_allergy_id: number; allergy_id: number; name: string; category: string; severity: string }[];
  user_diets_detail: { user_diet_id: number; diet_plan_id: number; name: string; description: string }[];
  food_preferences_detail: { id: number; food_name: string; preference_type: "PREFERRED" | "AVOID"; created_at: string }[];
}

export interface AvailableOptions {
  allergies: { id: number; name: string; description: string; category: string }[];
  diet_plans: { id: number; name: string; description: string }[];
}

export interface ProfileResponse {
  success: boolean;
  profile: FullProfile;
  available_options: AvailableOptions;
  error?: string;
}

export interface HistoryItem {
  id: number;
  image_path: string;
  extracted_text: string;
  ingredients_detected: string[];
  overall_result: string;
  created_at: string;
  analysis?: any;
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem("foodguard_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function loginUser(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Login failed");
  localStorage.setItem("foodguard_token", data.token);
  return data;
}

export async function registerUser(name: string, email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Registration failed");
  localStorage.setItem("foodguard_token", data.token);
  return data;
}

export async function getMe(): Promise<User | null> {
  const token = localStorage.getItem("foodguard_token");
  if (!token) return null;
  try {
    const res = await fetch("/api/auth/me", {
      headers: getAuthHeader(),
    });
    const data = await res.json();
    return data.success ? data.user : null;
  } catch (e) {
    return null;
  }
}

export async function getDemoUsers(): Promise<User[]> {
  try {
    const res = await fetch("/api/auth/demo-users");
    const data = await res.json();
    return data.success ? data.users : [];
  } catch (e) {
    return [];
  }
}

export async function getProfile(): Promise<ProfileResponse> {
  const res = await fetch("/api/profile", {
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to load profile");
  return data;
}

export async function updateProfileAge(age: number): Promise<void> {
  const res = await fetch("/api/profile/update", {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getAuthHeader() },
    body: JSON.stringify({ age }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to update profile");
}

export async function addAllergy(allergy_id?: number, allergy_name?: string, severity: string = "Moderate"): Promise<void> {
  const res = await fetch("/api/profile/allergies", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeader() },
    body: JSON.stringify({ allergy_id, allergy_name, severity }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to add allergy");
}

export async function removeAllergy(userAllergyId: number): Promise<void> {
  const res = await fetch(`/api/profile/allergies/${userAllergyId}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to remove allergy");
}

export async function addDiet(diet_plan_id?: number, diet_name?: string): Promise<void> {
  const res = await fetch("/api/profile/diets", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeader() },
    body: JSON.stringify({ diet_plan_id, diet_name }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to add diet plan");
}

export async function removeDiet(userDietId: number): Promise<void> {
  const res = await fetch(`/api/profile/diets/${userDietId}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to remove diet plan");
}

export async function addFoodPreference(food_name: string, preference_type: "PREFERRED" | "AVOID" = "AVOID"): Promise<void> {
  const res = await fetch("/api/profile/food-preferences", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeader() },
    body: JSON.stringify({ food_name, preference_type }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to add food preference");
}

export async function removeFoodPreference(prefId: number): Promise<void> {
  const res = await fetch(`/api/profile/food-preferences/${prefId}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to remove food preference");
}

export async function getHistory(): Promise<HistoryItem[]> {
  const res = await fetch("/api/history", {
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to fetch scan history");
  return data.history;
}

export async function getHistoryDetail(id: number): Promise<HistoryItem> {
  const res = await fetch(`/api/history/${id}`, {
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to fetch history details");
  return data.scan;
}

export async function deleteHistory(id: number): Promise<void> {
  const res = await fetch(`/api/history/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to delete scan record");
}

export async function analyzeLabelImage(
  imageFile?: File,
  base64Data?: string,
  sampleText?: string,
  demoUserId?: number
): Promise<AnalyzeResponse> {
  try {
    let payload: any = {};

    if (base64Data) {
      payload.image = base64Data;
    } else if (imageFile) {
      const base64 = await fileToBase64(imageFile);
      payload.image = base64;
    } else if (sampleText) {
      payload.sampleLabelText = sampleText;
    } else {
      throw new Error("No image or sample text provided.");
    }

    if (demoUserId) {
      payload.demoUserId = demoUserId;
    }

    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const data: AnalyzeResponse = await response.json();
    return data;
  } catch (error: any) {
    console.error("API error during analysis:", error);
    throw error;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}
