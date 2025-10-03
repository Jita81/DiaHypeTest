"""
Main FastAPI application entry point for DiaHypeTest Physical Activity Assessment.

This module initializes the FastAPI application with CORS middleware,
includes routers, and configures the application settings.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import activity
from app.config import settings

# Initialize FastAPI application
app = FastAPI(
    title="DiaHypeTest - Physical Activity Assessment API",
    description="API for assessing physical activity levels and their impact on diabetes risk",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(activity.router, prefix="/api/v1", tags=["activity"])


@app.get("/api/health")
async def health_check():
    """
    Health check endpoint to verify the API is running.
    
    Returns:
        dict: Status message indicating the API is healthy
    """
    return {"status": "healthy", "service": "DiaHypeTest Physical Activity API"}
