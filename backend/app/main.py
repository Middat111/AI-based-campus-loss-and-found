from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.routes.auth import router as auth_router
from app.api.routes.admin import router as admin_router
from app.api.routes.items import router as items_router
from app.api.routes.uploads import router as uploads_router

app = FastAPI(title="Campus Lost and Found")

# Allow the React app (localhost:5173) to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(items_router)
app.include_router(uploads_router)


@app.get("/")
def home():
    return {"message": "Backend is running"}


@app.get("/db-test")
def db_test(db: Session = Depends(get_db)):
    count = db.execute(
        text("select count(*) from university_members")
    ).scalar()

    return {
        "database": "connected",
        "university_members": count
    }