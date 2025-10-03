# Sleep Assessment Backend API

FastAPI-based REST API for tracking and analyzing sleep patterns.

## Quick Start

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run server
python main.py
```

API will be available at `http://localhost:8000`

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

```bash
# Run all tests
pytest -v

# Run with coverage
pytest --cov=. --cov-report=html

# Run specific test file
pytest test_main.py -v
```

## Database

SQLite database (`sleep_assessment.db`) is created automatically on first run.

To reset the database, simply delete the `.db` file.

## Configuration

Key configurations in:
- `database.py` - Database URL
- `auth.py` - JWT secret key and expiration
- `main.py` - CORS settings

## Modules

- `main.py` - FastAPI app and endpoints
- `models.py` - SQLAlchemy ORM models
- `schemas.py` - Pydantic validation schemas
- `database.py` - Database configuration
- `auth.py` - Authentication utilities
- `analytics.py` - Sleep analysis algorithms

## Security

- JWT token authentication
- Bcrypt password hashing
- SQL injection protection via ORM
- Input validation with Pydantic
- CORS configuration

## Production Deployment

1. Set `SECRET_KEY` environment variable
2. Use PostgreSQL instead of SQLite
3. Enable HTTPS
4. Use production ASGI server (uvicorn with workers)
5. Add rate limiting
6. Enable logging and monitoring
