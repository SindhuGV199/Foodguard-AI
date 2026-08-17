from pydantic import BaseModel
from typing import List, Optional, Any

class HealthResponse(BaseModel):
    status: str

class Statistics(BaseModel):
    total: int
    allergens: int
    potential_concerns: int
    dietary_restrictions: int
    informational: int

class IngredientAnalysisItem(BaseModel):
    ingredient: str
    matched_ingredient: str
    category: str
    status: str  # Allergen | Potential Concern | Dietary Restriction | Ingredient Information | No Specific Concern Identified
    description: str
    common_use: str
    potential_concern: str
    dietary_information: str
    ai_explanation: str
    retrieved_context: List[str]

class AnalyzeResponse(BaseModel):
    success: bool
    extracted_text: str
    ingredients: List[str]
    statistics: Statistics
    summary: str
    analysis: List[IngredientAnalysisItem]
    error: Optional[str] = None
