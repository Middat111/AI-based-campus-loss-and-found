from fastapi import FastAPI, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.routes.auth import router as auth_router
from app.api.routes.admin import router as admin_router

app = FastAPI(title="Campus Lost and Found")

app.include_router(auth_router)
app.include_router(admin_router)


@app.get("/")
def home():
    return {"message": "Backend chal raha hai"}


@app.get("/db-test")
def db_test(db: Session = Depends(get_db)):
    count = db.execute(
        text("select count(*) from university_members")
    ).scalar()

    return {
        "database": "connected",
        "university_members": count
    }