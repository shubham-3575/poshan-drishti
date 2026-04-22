from pydantic import BaseModel
from typing import List, Dict, Any

class FoodItem(BaseModel):
    food: str
    frequency: str
    portion: str

class AssessRiskRequest(BaseModel):
    age: int
    sex: str
    weight: float
    food_log: List[FoodItem]
    monthly_budget: float

class DeficiencyResult(BaseModel):
    probability: float
    risk: str

class AssessRiskResponse(BaseModel):
    overall_risk_score: float
    deficiencies: Dict[str, DeficiencyResult]
    monthly_budget_inr: float

class SwapRecommendation(BaseModel):
    nutrient: str
    suggested_foods: List[Dict[str, Any]]
    
class FoodSwapResponse(BaseModel):
    recommendations: List[SwapRecommendation]
    total_estimated_swap_cost: float

class FoodSwapRequest(BaseModel):
    deficiencies: List[str]
    monthly_budget: float

class AlternativeSwapRequest(BaseModel):
    target_food_id: str
    limit: int = 3

class SwapAlternativeItem(BaseModel):
    food: str
    similarity_score: float

class AlternativeSwapResponse(BaseModel):
    target_food: str
    alternatives: List[SwapAlternativeItem]
