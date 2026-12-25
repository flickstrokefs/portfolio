import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import profile, projects, skills, contact, admin
from database import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize Neon PostgreSQL tables on startup
    init_db()
    yield

app = FastAPI(
    title="S/LAB Portfolio Field Notebook API",
    description="RESTful backend API for Sudhanshu Verma's multidisciplinary portfolio.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Set ALLOWED_ORIGINS to the exact frontend origins in production.
default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://portfolio.sudhanshuvermafs.workers.dev",
]

env_origins = os.getenv("ALLOWED_ORIGINS")
configured_origins = [orig.strip() for orig in env_origins.split(",") if orig.strip()] if env_origins else []
origins = list(dict.fromkeys([*default_origins, *configured_origins]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(profile.router)
app.include_router(projects.router)
app.include_router(skills.router)
app.include_router(contact.router)
app.include_router(admin.router)

@app.get("/", tags=["Health"])
def root_endpoint():
    return {
        "status": "ONLINE",
        "system": "S/LAB NOTEBOOK BACKEND API v1.0",
        "documentation": "/docs"
    }

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "code": 200}
