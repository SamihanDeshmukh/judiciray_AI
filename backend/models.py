from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(String(20)) # Citizen, Lawyer, Judge, CourtStaff

class Case(Base):
    __tablename__ = "cases"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255))
    category = Column(String(100))
    plaintiff_name = Column(String(255))
    accused_name = Column(String(255))
    accused_mobile = Column(String(20), nullable=True)
    accused_email = Column(String(100), nullable=True)
    status = Column(String(50), default="Registered")
    description = Column(Text)
    accused_views = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    citizen_id = Column(Integer, ForeignKey("users.id"))
    lawyer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    evidence = relationship("Evidence", back_populates="case")
    summons = relationship("Summons", back_populates="case")

class Evidence(Base):
    __tablename__ = "evidence"
    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"))
    document_name = Column(String(255))
    description = Column(Text)
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    
    case = relationship("Case", back_populates="evidence")

class Summons(Base):
    __tablename__ = "summons"
    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"))
    issued_date = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String(50), default="Issued")
    accused_reply = Column(Text, nullable=True)
    
    case = relationship("Case", back_populates="summons")
