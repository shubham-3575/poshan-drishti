from app.database.nutrition_data import IFCT_2017
import math
from typing import List, Dict

def get_nutritional_alternatives(target_food_id: str, limit: int = 3) -> List[Dict]:
    """Finds the most nutritionally similar food items based on micronutrient profiles."""
    if target_food_id not in IFCT_2017:
        return []

    target_nutrients = IFCT_2017[target_food_id]
    similarities = []
    
    for food_id, nutrients in IFCT_2017.items():
        if food_id == target_food_id:
            continue
            
        score = 0
        valid_keys = 0
        for key, target_val in target_nutrients.items():
            comp_val = nutrients.get(key, 0)
            
            if target_val == 0 and comp_val == 0:
                score += 1.0
                valid_keys += 1
            elif target_val == 0 or comp_val == 0:
                score += 0.0
                valid_keys += 1
            else:
                ratio = min(target_val, comp_val) / max(target_val, comp_val)
                score += ratio
                valid_keys += 1
                
        final_similarity_percentage = (score / valid_keys) if valid_keys > 0 else 0
        
        if final_similarity_percentage > 0.30:
            similarities.append({
                "food": food_id,
                "similarity_score": final_similarity_percentage
            })
            
    similarities.sort(key=lambda x: x["similarity_score"], reverse=True)
    return similarities[:limit]
