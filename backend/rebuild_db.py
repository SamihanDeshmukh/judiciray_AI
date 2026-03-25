import os

db_path = "sql_app.db"

if os.path.exists(db_path):
    try:
        os.remove(db_path)
        print("Old database deleted.")
    except Exception as e:
        print(f"Error deleting database: {e}")

from database import engine, SessionLocal
import models
from main import seed_default_user

# Recreate tables
models.Base.metadata.create_all(bind=engine)
print("New database tables created.")

# Seed users
seed_default_user()
print("All 4 test users successfully seeded.")
