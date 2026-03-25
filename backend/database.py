from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# IMPORTANT: Update this URL with your MySQL credentials
 # Format: mysql+pymysql://<username>:<password>@<host>:<port>/<database_name>
 # Example: "mysql+pymysql://root:password@localhost:3306/judiciary_db"
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:root214@localhost:3306/judiciary_db")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
