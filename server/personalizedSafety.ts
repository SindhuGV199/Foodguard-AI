export interface UserAllergy {
  allergy_name: string;
  severity: "Mild" | "Moderate" | "Severe";
}

export interface UserDietPreference {
  diet_name: string;
}

export interface UserFoodPreference {
  food_name: string;
  preference_type: "PREFERRED" | "AVOID";
}

export interface FullUserProfile {
  id: number;
  name: string;
  email: string;
  age?: number;
  allergies: UserAllergy[];
  diets: UserDietPreference[];
  food_preferences: UserFoodPreference[];
}

export interface IngredientAnalysisItem {
  ingredient: string;
  matched_ingredient: string;
  category: string;
  status: "Allergen" | "Potential Concern" | "Dietary Restriction" | "Ingredient Information" | "No Specific Concern Identified";
  description: string;
  common_use: string;
  potential_concern: string;
  dietary_information: string;
  ai_explanation: string;
  personalized_conflict: boolean;
  conflict_type: "ALLERGY" | "DIET" | "AVOID_LIST" | "NONE";
  conflict_detail?: string;
  severity?: "Mild" | "Moderate" | "Severe";
}

export interface PersonalizedSafetyResult {
  overall_status: "NOT_SAFE" | "DIETARY_CONFLICT" | "SAFE_FOR_PROFILE" | "INSUFFICIENT_INFO";
  status_banner: {
    header: string;
    subtext: string;
    bg_class: string;
    text_class: string;
    border_class: string;
  };
  conflicts_summary: {
    allergy_conflicts: { ingredient: string; allergy: string; severity: string }[];
    diet_conflicts: { ingredient: string; diet: string }[];
    avoid_list_conflicts: { ingredient: string; food: string }[];
  };
  items: IngredientAnalysisItem[];
}

export function evaluatePersonalizedSafety(
  rawIngredients: string[],
  ragResults: any[],
  baseAnalysisList: any[],
  userProfile?: FullUserProfile | null
): PersonalizedSafetyResult {
  // If no user logged in or empty profile, return standard analysis
  const allergies = userProfile?.allergies || [];
  const diets = userProfile?.diets.map((d) => d.diet_name.toLowerCase()) || [];
  const avoidFoods = userProfile?.food_preferences
    .filter((f) => f.preference_type === "AVOID")
    .map((f) => f.food_name.toLowerCase()) || [];

  const allergyConflicts: { ingredient: string; allergy: string; severity: string }[] = [];
  const dietConflicts: { ingredient: string; diet: string }[] = [];
  const avoidConflicts: { ingredient: string; food: string }[] = [];

  const processedItems: IngredientAnalysisItem[] = baseAnalysisList.map((item, idx) => {
    const rawIng = item.ingredient || rawIngredients[idx] || "";
    const rawLower = rawIng.toLowerCase();
    const matchedLower = (item.matched_ingredient || "").toLowerCase();
    const categoryLower = (item.category || "").toLowerCase();
    const descLower = (item.description || "").toLowerCase();

    let conflictType: "ALLERGY" | "DIET" | "AVOID_LIST" | "NONE" = "NONE";
    let conflictDetail = "";
    let conflictSeverity: "Mild" | "Moderate" | "Severe" | undefined = undefined;

    // 1. Allergy Check against saved user allergies
    for (const userAllergy of allergies) {
      const allergyNameLower = userAllergy.allergy_name.toLowerCase();
      
      const isAllergyMatch =
        rawLower.includes(allergyNameLower) ||
        allergyNameLower.includes(rawLower) ||
        matchedLower.includes(allergyNameLower) ||
        allergyNameLower.includes(matchedLower) ||
        (allergyNameLower === "milk" && (rawLower.includes("dairy") || rawLower.includes("whey") || rawLower.includes("casein") || rawLower.includes("butter") || rawLower.includes("cream"))) ||
        (allergyNameLower === "peanut" && (rawLower.includes("groundnut") || rawLower.includes("peanut"))) ||
        (allergyNameLower === "soy" && (rawLower.includes("soybean") || rawLower.includes("lecithin"))) ||
        (allergyNameLower === "wheat" && (rawLower.includes("flour") || rawLower.includes("gluten") || rawLower.includes("semolina") || rawLower.includes("maida"))) ||
        (allergyNameLower === "egg" && (rawLower.includes("albumin") || rawLower.includes("egg")));

      if (isAllergyMatch) {
        conflictType = "ALLERGY";
        conflictSeverity = userAllergy.severity;
        conflictDetail = `Contains saved allergen: ${userAllergy.allergy_name} (${userAllergy.severity} Sensitivity)`;
        allergyConflicts.push({
          ingredient: rawIng,
          allergy: userAllergy.allergy_name,
          severity: userAllergy.severity,
        });
        break;
      }
    }

    // 2. Diet Preference Check (if no allergy conflict)
    if (conflictType === "NONE" && diets.length > 0) {
      for (const diet of diets) {
        let isDietViolation = false;

        if (diet.includes("vegan") || diet.includes("vegetarian")) {
          if (
            rawLower.includes("milk") ||
            rawLower.includes("cheese") ||
            rawLower.includes("egg") ||
            rawLower.includes("butter") ||
            rawLower.includes("gelatin") ||
            rawLower.includes("fish") ||
            rawLower.includes("poultry") ||
            rawLower.includes("meat") ||
            matchedLower.includes("milk") ||
            matchedLower.includes("egg")
          ) {
            isDietViolation = true;
          }
        }

        if (diet.includes("gluten free")) {
          if (
            rawLower.includes("wheat") ||
            rawLower.includes("gluten") ||
            rawLower.includes("barley") ||
            rawLower.includes("rye") ||
            rawLower.includes("semolina")
          ) {
            isDietViolation = true;
          }
        }

        if (diet.includes("dairy free")) {
          if (
            rawLower.includes("milk") ||
            rawLower.includes("butter") ||
            rawLower.includes("cream") ||
            rawLower.includes("whey") ||
            rawLower.includes("casein") ||
            rawLower.includes("lactose")
          ) {
            isDietViolation = true;
          }
        }

        if (diet.includes("low sugar")) {
          if (
            rawLower.includes("sugar") ||
            rawLower.includes("high fructose corn syrup") ||
            rawLower.includes("sucrose") ||
            rawLower.includes("syrup")
          ) {
            isDietViolation = true;
          }
        }

        if (isDietViolation) {
          conflictType = "DIET";
          conflictDetail = `Violates active diet plan: ${diet.toUpperCase()}`;
          dietConflicts.push({
            ingredient: rawIng,
            diet: diet,
          });
          break;
        }
      }
    }

    // 3. Avoid List Check (if no allergy or diet conflict)
    if (conflictType === "NONE" && avoidFoods.length > 0) {
      for (const avoidFood of avoidFoods) {
        if (rawLower.includes(avoidFood) || avoidFood.includes(rawLower) || matchedLower.includes(avoidFood)) {
          conflictType = "AVOID_LIST";
          conflictDetail = `Matches food in your personal Avoid List: "${avoidFood}"`;
          avoidConflicts.push({
            ingredient: rawIng,
            food: avoidFood,
          });
          break;
        }
      }
    }

    return {
      ...item,
      ingredient: rawIng,
      personalized_conflict: conflictType !== "NONE",
      conflict_type: conflictType,
      conflict_detail: conflictDetail,
      severity: conflictSeverity,
      status: conflictType === "ALLERGY" ? "Allergen" : conflictType === "DIET" ? "Dietary Restriction" : item.status,
    };
  });

  // Calculate Overall Status and Banner Header
  let overallStatus: "NOT_SAFE" | "DIETARY_CONFLICT" | "SAFE_FOR_PROFILE" | "INSUFFICIENT_INFO" = "SAFE_FOR_PROFILE";

  const severeAllergies = allergyConflicts.filter((a) => a.severity === "Severe");
  const hasMultipleAllergies = allergyConflicts.length >= 2;

  let header = "";
  let subtext = "";
  let bg_class = "";
  let text_class = "";
  let border_class = "";

  if (allergyConflicts.length > 0) {
    overallStatus = "NOT_SAFE";
    if (hasMultipleAllergies) {
      header = "🔴 MULTIPLE ALLERGY CONFLICTS DETECTED";
      subtext = `This product contains ${allergyConflicts.length} ingredients matching your saved allergies: ${allergyConflicts.map((a) => a.ingredient).join(", ")}.`;
    } else {
      header = "🔴 NOT SAFE FOR YOUR PROFILE";
      subtext = `Contains ${allergyConflicts[0].ingredient} which conflicts with your saved ${allergyConflicts[0].allergy} allergy (${allergyConflicts[0].severity} sensitivity).`;
    }
    bg_class = "bg-rose-500/10 border-rose-500/30";
    text_class = "text-rose-400";
    border_class = "border-rose-500";
  } else if (dietConflicts.length > 0 || avoidConflicts.length > 0) {
    overallStatus = "DIETARY_CONFLICT";
    header = "🟠 DIETARY CONFLICT DETECTED";
    const conflictNames = [...dietConflicts.map((d) => d.ingredient), ...avoidConflicts.map((a) => a.ingredient)];
    subtext = `Product contains ingredients that conflict with your saved dietary plan or avoid list: ${conflictNames.join(", ")}.`;
    bg_class = "bg-amber-500/10 border-amber-500/30";
    text_class = "text-amber-400";
    border_class = "border-amber-500";
  } else if (processedItems.length === 0) {
    overallStatus = "INSUFFICIENT_INFO";
    header = "⚪ INSUFFICIENT INFORMATION";
    subtext = "Unclear label scan or no readable ingredients recognized. Please scan a clearer ingredient label.";
    bg_class = "bg-slate-500/10 border-slate-500/30";
    text_class = "text-slate-300";
    border_class = "border-slate-500";
  } else {
    overallStatus = "SAFE_FOR_PROFILE";
    const profileName = userProfile ? userProfile.name : "Saved Profile";
    header = "🟢 SAFE FOR YOUR PROFILE";
    subtext = `No conflict with ${profileName}'s saved allergy and dietary preferences was identified. Always verify physical product packaging.`;
    bg_class = "bg-emerald-500/10 border-emerald-500/30";
    text_class = "text-emerald-400";
    border_class = "border-emerald-500";
  }

  return {
    overall_status: overallStatus,
    status_banner: {
      header,
      subtext,
      bg_class,
      text_class,
      border_class,
    },
    conflicts_summary: {
      allergy_conflicts: allergyConflicts,
      diet_conflicts: dietConflicts,
      avoid_list_conflicts: avoidConflicts,
    },
    items: processedItems,
  };
}
