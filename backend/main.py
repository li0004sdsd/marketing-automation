from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from routers import auth as auth_router
from routers import campaigns as campaigns_router
from routers import workflows as workflows_router
from routers import events as events_router
from routers import analytics as analytics_router

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Marketing Automation Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3025"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(campaigns_router.router)
app.include_router(workflows_router.router)
app.include_router(events_router.router)
app.include_router(analytics_router.router)


@app.get("/health")
def health():
    return {"status": "ok"}
