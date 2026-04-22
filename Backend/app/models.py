from typing import List, Optional, Dict
from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime

class UserBase(SQLModel):
    email: str = Field(index=True, unique=True)
    full_name: Optional[str] = None
    age: Optional[int] = None
    sex: Optional[str] = None
    weight: Optional[float] = None
    budget: Optional[float] = None

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    is_verified: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Password Reset
    reset_code: Optional[str] = None
    reset_code_expiry: Optional[datetime] = None
    
    # Relationships
    assessments: List["Assessment"] = Relationship(back_populates="user")

class AssessmentBase(SQLModel):
    overall_score: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Assessment(AssessmentBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    
    # Relationships
    user: User = Relationship(back_populates="assessments")
    nutrients: List["AssessmentNutrient"] = Relationship(back_populates="assessment")
    food_log: List["FoodLogEntry"] = Relationship(back_populates="assessment")

class AssessmentNutrient(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    assessment_id: int = Field(foreign_key="assessment.id")
    nutrient_name: str
    probability: float
    risk_level: str
    
    assessment: Assessment = Relationship(back_populates="nutrients")

class FoodLogEntry(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    assessment_id: int = Field(foreign_key="assessment.id")
    food_id: str
    frequency: str
    portion: str
    
    assessment: Assessment = Relationship(back_populates="food_log")
