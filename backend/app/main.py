from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.upload import router as upload_router
from app.routes.import_data import router as import_router
from app.routes.embeddings import router as embeddings_router
from app.routes.search import router as search_router
from app.routes.colleges import router as colleges_router
from app.routes.dashboard import router as dashboard_router

app = FastAPI(title="Lead Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(import_router)
app.include_router(embeddings_router)
app.include_router(search_router)
app.include_router(colleges_router)
app.include_router(dashboard_router)


@app.get("/")
def home():
    return {"status": "Backend Running"}


@app.on_event("startup")
def show_routes():
    for route in app.routes:
        print("ROUTE:", getattr(route, "path", None))