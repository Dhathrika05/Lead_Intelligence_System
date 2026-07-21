from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.upload import router as upload_router
from app.routes.import_data import router as import_router
from app.routes.dashboard import router as dashboard_router
from app.routes.analytics import router as analytics_router



app = FastAPI(title="Lead Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
    "https://lead-intelligence-system-122w-e23sjxlaz-dhathrika05s-projects.vercel.app",
    "https://lead-intelligence-system-122w-git-main-dhathrika05s-projects.vercel.app",],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(import_router)
app.include_router(dashboard_router)
app.include_router(
    analytics_router,
    prefix="/analytics",
    tags=["Analytics"],
    )


@app.get("/")
def home():
    return {"status": "Backend Running"}


@app.on_event("startup")
def show_routes():
    for route in app.routes:
        print("ROUTE:", getattr(route, "path", None))