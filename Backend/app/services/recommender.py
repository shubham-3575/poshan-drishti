from typing import List, Dict, Any
from app.database.nutrition_data import IFCT_2017, ESTIMATED_COSTS_INR
from app.schemas import FoodSwapRequest, SwapRecommendation, FoodSwapResponse

NUTRIENT_KEY_MAP = {
    "Iron": "iron",
    "Vitamin_B12": "vitamin_b12",
    "Vitamin_A": "vitamin_a",
    "Calcium": "calcium",
    "Zinc": "zinc",
    "Folate": "folate"
}

def recommend_swaps(request: FoodSwapRequest) -> FoodSwapResponse:
    daily_budget = request.monthly_budget / 30.0
    
    recommendations = []
    total_cost = 0.0

    if len(request.deficiencies) > 0:
        budget_per_deficiency = daily_budget / len(request.deficiencies)
    else:
        budget_per_deficiency = daily_budget

    for defic in request.deficiencies:
        nut_key = NUTRIENT_KEY_MAP.get(defic)
        if not nut_key:
            continue

        food_scores = []
        for food_name, nutrients in IFCT_2017.items():
            amount = nutrients.get(nut_key, 0)
            cost = ESTIMATED_COSTS_INR.get(food_name, 9999.0)
            
            if amount > 0 and cost <= budget_per_deficiency:
                score = amount / cost
                food_scores.append((score, food_name, cost, amount))
        
        food_scores.sort(key=lambda x: x[0], reverse=True)
        
        top_swaps = []
        for rank in range(min(3, len(food_scores))):
            score, f_name, f_cost, f_amount = food_scores[rank]
            top_swaps.append({
                "food": f_name,
                "cost_per_100g": f_cost,
                f"provided_{nut_key}": f_amount
            })
            if rank == 0:
                total_cost += f_cost
                
        if top_swaps:
            recommendations.append(SwapRecommendation(
                nutrient=defic,
                suggested_foods=top_swaps
            ))

    return FoodSwapResponse(
        recommendations=recommendations,
        total_estimated_swap_cost=total_cost * 30.0 
    )
