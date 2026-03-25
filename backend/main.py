from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
import os
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
import schemas
from database import engine, get_db, SessionLocal
from ai_engine import generate_mock_ai_suggestion
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
import auth

# Create database tables
models.Base.metadata.create_all(bind=engine)

# Seed default user for testing
def seed_default_user():
    db = SessionLocal()
    try:
        users_to_seed = [
            {"username": "citizen", "hashed_password": "password", "role": "Citizen"},
            {"username": "lawyer", "hashed_password": "password", "role": "Lawyer"},
            {"username": "staff", "hashed_password": "password", "role": "CourtStaff"},
            {"username": "judge", "hashed_password": "password", "role": "Judge"}
        ]
        
        for user_data in users_to_seed:
            user = db.query(models.User).filter(models.User.username == user_data["username"]).first()
            if not user:
                new_user = models.User(**user_data)
                db.add(new_user)
        db.commit()
    except Exception as e:
        print(f"Error seeding user: {e}")
    finally:
        db.close()

seed_default_user()

app = FastAPI(title="AI Judiciary System API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:[0-9]+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Judiciary System API"}

@app.post("/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = models.User(username=user.username, hashed_password=user.password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username)
    except JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.username == token_data.username).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/login", response_model=schemas.Token)
def login(credentials: schemas.LoginRequest, db: Session = Depends(get_db)):
    """JWT login endpoint"""
    user = db.query(models.User).filter(
        models.User.username == credentials.username
    ).first()
    
    if not user or not auth.verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
        
    access_token_expires = auth.timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "user": user}

@app.post("/cases/", response_model=schemas.Case)
def create_case(case: schemas.CaseCreate, citizen_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_case = models.Case(**case.dict(), citizen_id=citizen_id)
    db.add(db_case)
    db.commit()
    db.refresh(db_case)
    
    # Simulate sending SMS and Email
    if case.accused_mobile or case.accused_email:
        print(f"\n[SYSTEM LOG] --- SIMULATED NOTIFICATION ---")
        if case.accused_mobile:
            print(f"[SMS NOTIFICATION] To: {case.accused_mobile}. Message: You have been accused in a new case: '{case.title}'. Please log in to defend yourself.")
        if case.accused_email:
            print(f"[EMAIL NOTIFICATION] To: {case.accused_email}. Subject: You have been accused in a new case: '{case.title}'. Please log in to defend yourself.")
        print("-------------------------------------------\n")

    return db_case

@app.get("/cases/", response_model=list[schemas.Case])
def read_all_cases(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """Returns all registered cases for Staff and Lawyer portals to view"""
    cases = db.query(models.Case).all()
    return cases

@app.get("/cases/my-cases", response_model=list[schemas.Case])
def read_my_cases(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """Returns cases where the user is the plaintiff or the accused"""
    cases = db.query(models.Case).filter(
        (models.Case.citizen_id == current_user.id) |
        (models.Case.accused_name == current_user.username)
    ).all()
    return cases

@app.get("/cases/{case_id}", response_model=schemas.Case)
def read_case(case_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if case is None:
        raise HTTPException(status_code=404, detail="Case not found")
    return case

@app.put("/cases/{case_id}/respond", response_model=schemas.Case)
def respond_case(case_id: int, response: schemas.CaseRespond, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """Allows an accused user to submit their views on a case"""
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if case is None:
        raise HTTPException(status_code=404, detail="Case not found")
    if case.accused_name != current_user.username:
        raise HTTPException(status_code=403, detail="You are not authorized to respond to this case as the accused")
    
    case.accused_views = response.accused_views
    db.commit()
    db.refresh(case)
    return case

@app.get("/cases/{case_id}/ai-suggestion", response_model=schemas.AISuggestion)
def get_ai_suggestion(case_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Generates an AI suggestion for the specified case.
    This route is intended to be called from the Judge's dashboard.
    """
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if case is None:
        raise HTTPException(status_code=404, detail="Case not found")
        
    suggestion = generate_mock_ai_suggestion(case)
    return suggestion

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/cases/{case_id}/upload")
async def upload_evidence(case_id: int, files: list[UploadFile] = File(...), db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    uploaded_filenames = []
    for file in files:
        file_location = os.path.join(UPLOAD_DIR, f"case_{case_id}_{file.filename}")
        with open(file_location, "wb+") as file_object:
            file_object.write(await file.read())
        uploaded_filenames.append(file.filename)
        
    return {"message": "Files uploaded successfully", "files": uploaded_filenames}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8005)
