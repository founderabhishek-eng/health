from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base

# Import models so SQLAlchemy creates all tables
from app.models import user, family, medical_report  # noqa: F401

from app.routes.auth import router as auth_router
from app.routes.family import router as family_router
from app.routes.reports import router as reports_router

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Health Monitor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(family_router)
app.include_router(reports_router)


@app.get("/")
def root():
    return {"status": "Health Monitor API running"}
