from fastapi import FastAPI
from app.routes.family import router as family_router
from app.routes.auth import router as auth_router

app = FastAPI()

app.include_router(family_router)
app.include_router(auth_router)