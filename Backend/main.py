from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session, select
from typing import List

from app.schemas import AssessRiskRequest, AssessRiskResponse, DeficiencyResult, FoodSwapRequest, FoodSwapResponse, AlternativeSwapRequest, AlternativeSwapResponse
from app.services.ml_service import predict_risks
from app.services.recommender import recommend_swaps
from app.services.alternatives import get_nutritional_alternatives
from app.database.db_config import create_db_and_tables, get_session
from app.models import User, Assessment, AssessmentNutrient, FoodLogEntry
from app.services.auth_service import get_password_hash, verify_password, create_access_token, decode_access_token
from app.services.email_service import generate_reset_code, send_reset_email
from datetime import datetime, timedelta

app = FastAPI(title="NutriSense AI Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), session: Session = Depends(get_session)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    email = payload.get("sub")
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@app.get("/")
def read_root():
    return {"message": "Welcome to NutriSense AI Backend API"}

@app.post("/api/assess-risk", response_model=AssessRiskResponse)
def assess_risk(request: AssessRiskRequest):
    if not request.food_log:
        raise HTTPException(status_code=400, detail="Food log cannot be empty. Please select at least one item.")
    try:
        print(f"DEBUG: Assessing risk for age={request.age}, sex={request.sex}")
        risk_report = predict_risks(request)
        print(f"DEBUG: Risk Report Keys: {list(risk_report.keys())}")
        
        overall_score = 0.0
        if risk_report:
            overall_score = sum(rep["probability"] for rep in risk_report.values()) / len(risk_report)
        
        deficiencies = {
            nut: DeficiencyResult(probability=data["probability"], risk=data["risk"])
            for nut, data in risk_report.items()
        }
        print(f"DEBUG: Overall Score: {overall_score}")
        
        return AssessRiskResponse(
            overall_risk_score=overall_score,
            deficiencies=deficiencies,
            monthly_budget_inr=request.monthly_budget
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/user/save-assessment")
def save_assessment(data: AssessRiskResponse, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    try:
        assessment = Assessment(
            user_id=current_user.id,
            overall_score=data.overall_risk_score
        )
        session.add(assessment)
        session.commit()
        session.refresh(assessment)
        
        for nut, res in data.deficiencies.items():
            db_nut = AssessmentNutrient(
                assessment_id=assessment.id,
                nutrient_name=nut,
                probability=res.probability,
                risk_level=res.risk
            )
            session.add(db_nut)
        session.commit()
        return {"status": "success", "message": "Assessment saved to history"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/food-swaps", response_model=FoodSwapResponse)
def generate_food_swaps(request: FoodSwapRequest):
    try:
        swaps_report = recommend_swaps(request)
        return swaps_report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/alternative-swap", response_model=AlternativeSwapResponse)
def get_alternative(request: AlternativeSwapRequest):
    try:
        results = get_nutritional_alternatives(request.target_food_id, request.limit)
        return AlternativeSwapResponse(
            target_food=request.target_food_id,
            alternatives=[{"food": res["food"], "similarity_score": res["similarity_score"]} for res in results]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AUTH ENDPOINTS
@app.post("/api/auth/register")
def register(user_data: dict, session: Session = Depends(get_session)):
    # Check if user exists
    existing = session.exec(select(User).where(User.email == user_data['email'])).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Extract profile data with safe casting
    try:
        age_val = int(user_data.get('age')) if user_data.get('age') else None
        weight_val = float(user_data.get('weight')) if user_data.get('weight') else None
        budget_val = float(user_data.get('budget')) if user_data.get('budget') else None
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="Age, Weight, and Budget must be numeric")

    new_user = User(
        email=user_data['email'],
        full_name=user_data.get('full_name'),
        hashed_password=get_password_hash(user_data['password']),
        age=age_val,
        sex=user_data.get('sex'),
        weight=weight_val,
        budget=budget_val,
        is_verified=True 
    )
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    
    # Handle optional migration data (guest assessment)
    migration_data = user_data.get("migration_results")
    if migration_data:
        assessment = Assessment(
            user_id=new_user.id,
            overall_score=migration_data["overall_risk_score"]
        )
        session.add(assessment)
        session.commit()
        session.refresh(assessment)
        
        # Save nutrients
        for nut, data in migration_data["deficiencies"].items():
            db_nut = AssessmentNutrient(
                assessment_id=assessment.id,
                nutrient_name=nut,
                probability=data["probability"],
                risk_level=data["risk"]
            )
            session.add(db_nut)
        
        session.commit()

    access_token = create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer", "user": new_user}

@app.post("/api/auth/login")
def login(user_data: dict, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == user_data['email'])).first()
    if not user or not verify_password(user_data['password'], user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    # Handle optional migration data on login
    migration_results = user_data.get("migration_results")
    if migration_results:
        assessment = Assessment(
            user_id=user.id,
            overall_score=migration_results["overall_risk_score"]
        )
        session.add(assessment)
        session.commit()
        session.refresh(assessment)
        
        for nut, data in migration_results["deficiencies"].items():
            db_nut = AssessmentNutrient(
                assessment_id=assessment.id,
                nutrient_name=nut,
                probability=data["probability"],
                risk_level=data["risk"]
            )
            session.add(db_nut)
        session.commit()

    access_token = create_access_token(data={"sub": user.email})
    print(f"DEBUG: Login successful for {user.email}")
    response_data = {"access_token": access_token, "token_type": "bearer", "user": user.dict(exclude={"hashed_password"})}
    print(f"DEBUG: Returning response payload keys: {list(response_data.keys())}")
    return response_data

@app.post("/api/auth/forgot-password")
def forgot_password(data: dict, session: Session = Depends(get_session)):
    email = data.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
        
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        # For security, we don't reveal if the user exists. We just return success.
        return {"message": "If this email is registered, a code has been sent."}
    
    code = generate_reset_code()
    user.reset_code = code
    user.reset_code_expiry = datetime.utcnow() + timedelta(minutes=10)
    
    session.add(user)
    session.commit()
    
    send_reset_email(email, code)
    
    return {"message": "Success! Check your email for the code."}

@app.post("/api/auth/reset-password")
def reset_password(data: dict, session: Session = Depends(get_session)):
    email = data.get("email")
    code = data.get("code")
    new_password = data.get("password")
    
    if not all([email, code, new_password]):
        raise HTTPException(status_code=400, detail="Missing required fields")
        
    user = session.exec(select(User).where(User.email == email)).first()
    
    if not user or user.reset_code != code:
        raise HTTPException(status_code=400, detail="Invalid email or reset code")
        
    if user.reset_code_expiry < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Reset code has expired")
        
    user.hashed_password = get_password_hash(new_password)
    user.reset_code = None
    user.reset_code_expiry = None
    
    session.add(user)
    session.commit()
    
    return {"message": "Password updated successfully! You can now log in."}

@app.get("/api/user/history")
def get_user_history(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    statement = select(Assessment).where(Assessment.user_id == current_user.id).order_by(Assessment.timestamp.desc())
    results = session.exec(statement).all()
    
    history = []
    for assess in results:
        history.append({
            "id": assess.id,
            "overall_score": assess.overall_score,
            "timestamp": assess.timestamp,
            "deficiencies": {n.nutrient_name: {"probability": n.probability, "risk": n.risk_level} for n in assess.nutrients}
        })
    return history
