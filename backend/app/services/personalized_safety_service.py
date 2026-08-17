class PersonalizedSafetyService:
    @staticmethod
    def evaluate(raw_ingredients, base_analysis, user_profile=None):
        allergies = user_profile.get("allergies", []) if user_profile else []
        diets = [d.get("diet_name", "").lower() for d in (user_profile.get("diets", []) if user_profile else [])]
        avoid_foods = [f.get("food_name", "").lower() for f in (user_profile.get("food_preferences", []) if user_profile else []) if f.get("preference_type") == "AVOID"]

        allergy_conflicts = []
        diet_conflicts = []
        avoid_conflicts = []

        processed_items = []

        for idx, item in enumerate(base_analysis):
            raw_ing = item.get("ingredient") or (raw_ingredients[idx] if idx < len(raw_ingredients) else "")
            raw_lower = raw_ing.lower()
            matched_lower = (item.get("matched_ingredient") or "").lower()

            conflict_type = "NONE"
            conflict_detail = ""
            conflict_severity = None

            # Allergy check
            for user_allergy in allergies:
                aname = user_allergy.get("allergy_name", "").lower()
                sev = user_allergy.get("severity", "Moderate")

                if aname and (aname in raw_lower or aname in matched_lower or raw_lower in aname or
                             (aname == "milk" and any(x in raw_lower for x in ["dairy", "whey", "casein", "butter", "cream"])) or
                             (aname == "peanut" and "groundnut" in raw_lower) or
                             (aname == "soy" and any(x in raw_lower for x in ["soybean", "lecithin"])) or
                             (aname == "wheat" and any(x in raw_lower for x in ["flour", "gluten", "semolina"]))):
                    conflict_type = "ALLERGY"
                    conflict_severity = sev
                    conflict_detail = f"Contains saved allergen: {user_allergy.get('allergy_name')} ({sev} Sensitivity)"
                    allergy_conflicts.append({"ingredient": raw_ing, "allergy": user_allergy.get("allergy_name"), "severity": sev})
                    break

            # Diet check
            if conflict_type == "NONE" and diets:
                for diet in diets:
                    is_violation = False
                    if "vegan" in diet or "vegetarian" in diet:
                        if any(x in raw_lower for x in ["milk", "cheese", "egg", "butter", "gelatin", "fish", "meat"]):
                            is_violation = True
                    elif "gluten free" in diet:
                        if any(x in raw_lower for x in ["wheat", "gluten", "barley", "rye", "semolina"]):
                            is_violation = True
                    elif "dairy free" in diet:
                        if any(x in raw_lower for x in ["milk", "butter", "cream", "whey", "casein"]):
                            is_violation = True
                    elif "low sugar" in diet:
                        if any(x in raw_lower for x in ["sugar", "high fructose corn syrup", "sucrose"]):
                            is_violation = True

                    if is_violation:
                        conflict_type = "DIET"
                        conflict_detail = f"Violates active diet plan: {diet.upper()}"
                        diet_conflicts.append({"ingredient": raw_ing, "diet": diet})
                        break

            # Avoid food check
            if conflict_type == "NONE" and avoid_foods:
                for avoid_f in avoid_foods:
                    if avoid_f in raw_lower or avoid_f in matched_lower:
                        conflict_type = "AVOID_LIST"
                        conflict_detail = f"Matches food in your personal Avoid List: '{avoid_f}'"
                        avoid_conflicts.append({"ingredient": raw_ing, "food": avoid_f})
                        break

            item_copy = dict(item)
            item_copy["ingredient"] = raw_ing
            item_copy["personalized_conflict"] = (conflict_type != "NONE")
            item_copy["conflict_type"] = conflict_type
            item_copy["conflict_detail"] = conflict_detail
            item_copy["severity"] = conflict_severity
            if conflict_type == "ALLERGY":
                item_copy["status"] = "Allergen"
            elif conflict_type == "DIET":
                item_copy["status"] = "Dietary Restriction"

            processed_items.append(item_copy)

        overall_status = "SAFE_FOR_PROFILE"
        header = "🟢 SAFE FOR YOUR PROFILE"
        subtext = "No conflict with saved profile preferences was identified. Always verify physical packaging."
        bg_class = "bg-emerald-500/10 border-emerald-500/30"
        text_class = "text-emerald-400"
        border_class = "border-emerald-500"

        if allergy_conflicts:
            overall_status = "NOT_SAFE"
            if len(allergy_conflicts) >= 2:
                header = "🔴 MULTIPLE ALLERGY CONFLICTS DETECTED"
                subtext = f"This product contains {len(allergy_conflicts)} ingredients matching your saved allergies."
            else:
                header = "🔴 NOT SAFE FOR YOUR PROFILE"
                subtext = f"Contains {allergy_conflicts[0]['ingredient']} which conflicts with your saved {allergy_conflicts[0]['allergy']} allergy."
            bg_class = "bg-rose-500/10 border-rose-500/30"
            text_class = "text-rose-400"
            border_class = "border-rose-500"
        elif diet_conflicts or avoid_conflicts:
            overall_status = "DIETARY_CONFLICT"
            header = "🟠 DIETARY CONFLICT DETECTED"
            subtext = "Product contains ingredients that conflict with your saved dietary plan or avoid list."
            bg_class = "bg-amber-500/10 border-amber-500/30"
            text_class = "text-amber-400"
            border_class = "border-amber-500"

        return {
            "overall_status": overall_status,
            "status_banner": {
                "header": header,
                "subtext": subtext,
                "bg_class": bg_class,
                "text_class": text_class,
                "border_class": border_class
            },
            "conflicts_summary": {
                "allergy_conflicts": allergy_conflicts,
                "diet_conflicts": diet_conflicts,
                "avoid_list_conflicts": avoid_conflicts
            },
            "items": processed_items
        }
