from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import auth, users, theme
from app.db.database import Base, engine

app = FastAPI(
    title="Resource Management API",
    description="Python FastAPI backend with Azure SQL Database",
    version="1.0.0"
)

# CORS middleware
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[settings.FRONTEND_URL, "http://localhost:80", "http://localhost:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )
# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://52.138.215.74",
        "http://52.138.215.74:80",
        "http://74.234.105.181",
        "http://74.234.105.181:80",
        "http://localhost:3000",
        "http://localhost:5000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(theme.router, prefix="/api/theme", tags=["Theme"])


@app.on_event("startup")
def startup_event():
    # Create tables
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {"message": "Resource Management API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
