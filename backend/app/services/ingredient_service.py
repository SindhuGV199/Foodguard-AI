import json
from typing import List, Dict, Any, Optional
from app.config import INGREDIENTS_JSON_PATH

class IngredientDatabase:
    def __init__(self):
        self.ingredients: List[Dict[str, Any]] = []
        self.load_ingredients()

    def load_ingredients(self):
        if INGREDIENTS_JSON_PATH.exists():
            with open(INGREDIENTS_JSON_PATH, "r", encoding="utf-8") as f:
                self.ingredients = json.load(f)
            print(f"[Database] Loaded {len(self.ingredients)} ingredients.")
        else:
            print(f"[Database Warning] {INGREDIENTS_JSON_PATH} not found.")

    def get_all() -> List[Dict[str, Any]]:
        return self.ingredients

    def find_exact_or_alias(self, query: str) -> Optional[Dict[str, Any]]:
        query_lower = query.strip().lower()
        
        for item in self.ingredients:
            if item.get("name", "").lower() == query_lower:
                return item
            
            aliases = [a.lower() for a in item.get("aliases", [])]
            if query_lower in aliases:
                return item
                
        return None

ingredient_db = IngredientDatabase()
