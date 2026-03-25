from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str
    role: str

class UserCreate(UserBase):
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class TokenData(BaseModel):
    username: Optional[str] = None

class CaseBase(BaseModel):
    title: str
    category: str
    plaintiff_name: str
    accused_name: str
    accused_mobile: Optional[str] = None
    accused_email: Optional[str] = None
    description: str
    accused_views: Optional[str] = None

class CaseRespond(BaseModel):
    accused_views: str

class CaseCreate(CaseBase):
    pass

class Case(CaseBase):
    id: int
    status: str
    created_at: datetime
    citizen_id: int
    lawyer_id: Optional[int] = None
    class Config:
        from_attributes = True

class Precedent(BaseModel):
    title: str
    summary: str

class AISuggestion(BaseModel):
    case_id: int
    confidence_percentage: float
    suggested_decision: str
    detailed_reasoning: str
    precedents_referenced: List[Precedent]
