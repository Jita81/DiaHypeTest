"""
Sleep Assessment API - Main Application Entry Point
Provides RESTful endpoints for tracking and analyzing sleep patterns
"""

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
import uvicorn

from database import engine, Base, get_db
from models import SleepSession, User
from schemas import (
    SleepSessionCreate,
    SleepSessionResponse,
    SleepAnalysis,
    HealthInsights,
    UserCreate,
    UserResponse,
    Token
)
from auth import (
    create_access_token,
    verify_password,
    get_password_hash,
    decode_token
)
from analytics import SleepAnalyzer

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sleep Assessment API",
    description="Track and analyze sleep patterns to understand health impacts",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Validate JWT token and return current user"""
    token = credentials.credentials
    payload = decode_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    return user


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "message": "Sleep Assessment API is running",
        "version": "1.0.0"
    }


@app.post("/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=hashed_password
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@app.post("/auth/login", response_model=Token)
async def login(email: str, password: str, db: Session = Depends(get_db)):
    """Authenticate user and return JWT token"""
    user = db.query(User).filter(User.email == email).first()
    
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "username": user.username
        }
    }


@app.post("/sleep", response_model=SleepSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_sleep_session(
    session_data: SleepSessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new sleep session record"""
    # Validate times
    if session_data.wake_time <= session_data.bed_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Wake time must be after bed time"
        )
    
    # Calculate duration
    duration = (session_data.wake_time - session_data.bed_time).total_seconds() / 3600
    
    # Validate duration (reasonable sleep duration: 1-16 hours)
    if duration < 1 or duration > 16:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sleep duration must be between 1 and 16 hours"
        )
    
    new_session = SleepSession(
        user_id=current_user.id,
        bed_time=session_data.bed_time,
        wake_time=session_data.wake_time,
        duration_hours=duration,
        quality_rating=session_data.quality_rating,
        mood_rating=session_data.mood_rating,
        energy_level=session_data.energy_level,
        notes=session_data.notes
    )
    
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    
    return new_session


@app.get("/sleep", response_model=List[SleepSessionResponse])
async def get_sleep_sessions(
    skip: int = 0,
    limit: int = 100,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve user's sleep sessions with optional date filtering"""
    query = db.query(SleepSession).filter(SleepSession.user_id == current_user.id)
    
    if start_date:
        query = query.filter(SleepSession.bed_time >= start_date)
    if end_date:
        query = query.filter(SleepSession.bed_time <= end_date)
    
    sessions = query.order_by(SleepSession.bed_time.desc()).offset(skip).limit(limit).all()
    
    return sessions


@app.get("/sleep/{session_id}", response_model=SleepSessionResponse)
async def get_sleep_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve a specific sleep session"""
    session = db.query(SleepSession).filter(
        SleepSession.id == session_id,
        SleepSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sleep session not found"
        )
    
    return session


@app.put("/sleep/{session_id}", response_model=SleepSessionResponse)
async def update_sleep_session(
    session_id: int,
    session_data: SleepSessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing sleep session"""
    session = db.query(SleepSession).filter(
        SleepSession.id == session_id,
        SleepSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sleep session not found"
        )
    
    # Validate and update
    if session_data.wake_time <= session_data.bed_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Wake time must be after bed time"
        )
    
    duration = (session_data.wake_time - session_data.bed_time).total_seconds() / 3600
    
    session.bed_time = session_data.bed_time
    session.wake_time = session_data.wake_time
    session.duration_hours = duration
    session.quality_rating = session_data.quality_rating
    session.mood_rating = session_data.mood_rating
    session.energy_level = session_data.energy_level
    session.notes = session_data.notes
    
    db.commit()
    db.refresh(session)
    
    return session


@app.delete("/sleep/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_sleep_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a sleep session"""
    session = db.query(SleepSession).filter(
        SleepSession.id == session_id,
        SleepSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sleep session not found"
        )
    
    db.delete(session)
    db.commit()
    
    return None


@app.get("/analysis", response_model=SleepAnalysis)
async def get_sleep_analysis(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive sleep pattern analysis for the specified period"""
    # Get sleep sessions for the specified period
    start_date = datetime.now() - timedelta(days=days)
    sessions = db.query(SleepSession).filter(
        SleepSession.user_id == current_user.id,
        SleepSession.bed_time >= start_date
    ).order_by(SleepSession.bed_time).all()
    
    if not sessions:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No sleep data found for the specified period"
        )
    
    analyzer = SleepAnalyzer(sessions)
    analysis = analyzer.get_comprehensive_analysis()
    
    return analysis


@app.get("/insights", response_model=HealthInsights)
async def get_health_insights(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get health insights based on sleep patterns"""
    start_date = datetime.now() - timedelta(days=days)
    sessions = db.query(SleepSession).filter(
        SleepSession.user_id == current_user.id,
        SleepSession.bed_time >= start_date
    ).order_by(SleepSession.bed_time).all()
    
    if not sessions:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No sleep data found for the specified period"
        )
    
    analyzer = SleepAnalyzer(sessions)
    insights = analyzer.get_health_insights()
    
    return insights


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
