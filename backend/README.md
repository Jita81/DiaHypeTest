# DiaHypeTest Backend API

FastAPI backend for the DiaHypeTest Physical Activity Assessment application.

## 📁 Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Configuration and settings
│   ├── models/              # Pydantic models
│   │   ├── __init__.py
│   │   └── activity.py      # Activity assessment models
│   ├── services/            # Business logic
│   │   ├── __init__.py
│   │   └── activity_calculator.py  # Activity calculations
│   └── routers/             # API endpoints
│       ├── __init__.py
│       └── activity.py      # Activity assessment routes
├── tests/                   # Test suite
│   ├── __init__.py
│   ├── conftest.py         # Test fixtures
│   ├── test_activity_calculator.py
│   └── test_api.py
├── requirements.txt        # Python dependencies
├── pytest.ini             # pytest configuration
├── .env.example           # Environment variables template
└── README.md             # This file
```

## 🔧 Setup

### Prerequisites

- Python 3.11 or higher
- pip

### Installation

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

2. **Activate virtual environment:**
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

### Running the Server

**Development:**
```bash
uvicorn app.main:app --reload --port 8000
```

**Production:**
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

The API will be available at `http://localhost:8000`

## 📖 API Documentation

Interactive API documentation is available at:
- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`

## 🧪 Testing

### Run All Tests
```bash
pytest
```

### Run with Coverage
```bash
pytest --cov=app --cov-report=html
```

### Run Specific Tests
```bash
# Test a specific file
pytest tests/test_activity_calculator.py -v

# Test a specific class
pytest tests/test_activity_calculator.py::TestActivityMetrics -v

# Test a specific function
pytest tests/test_activity_calculator.py::TestActivityMetrics::test_high_activity_calculation -v
```

### View Coverage Report
```bash
# Generate HTML coverage report
pytest --cov=app --cov-report=html

# Open in browser (macOS)
open htmlcov/index.html

# Open in browser (Linux)
xdg-open htmlcov/index.html
```

## 📊 Key Components

### Activity Calculator Service

Located in `app/services/activity_calculator.py`, this service:
- Calculates MET-minutes from activity data
- Classifies overall activity level
- Assesses diabetes risk based on multiple factors
- Generates personalized recommendations

**Key Methods:**
- `calculate_metrics()`: Computes activity metrics
- `assess_diabetes_risk()`: Evaluates diabetes risk
- `_classify_activity_level()`: Determines activity level
- `_generate_recommendations()`: Creates personalized advice

### Models

Pydantic models in `app/models/activity.py`:
- `PhysicalActivityInput`: Request validation
- `ActivityMetrics`: Calculated metrics
- `DiabetesRiskAssessment`: Risk evaluation results
- `ActivityAssessmentResponse`: Complete response

### API Routes

Routes in `app/routers/activity.py`:
- `POST /api/v1/activity/assess`: Submit assessment
- `GET /api/v1/activity/guidelines`: Get WHO guidelines
- `GET /api/v1/activity/risk-info`: Get risk information
- `GET /api/health`: Health check

## 🔐 Environment Variables

Create a `.env` file with:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/diahypetest
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 📈 Performance Considerations

- Use async/await for I/O operations
- Implement caching for guidelines and risk info endpoints
- Add rate limiting for production
- Use connection pooling for database
- Enable response compression

## 🔒 Security Best Practices

- Validate all inputs with Pydantic
- Use environment variables for sensitive data
- Enable CORS only for trusted origins
- Implement rate limiting
- Use HTTPS in production
- Regular dependency updates
- Input sanitization

## 🚀 Deployment

### Using Docker

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Using Gunicorn

```bash
gunicorn app.main:app \
    -w 4 \
    -k uvicorn.workers.UvicornWorker \
    --bind 0.0.0.0:8000 \
    --access-logfile - \
    --error-logfile -
```

## 🐛 Debugging

Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

Use FastAPI debug mode:
```bash
uvicorn app.main:app --reload --log-level debug
```

## 📝 Code Style

- Follow PEP 8 style guide
- Use type hints for all functions
- Write docstrings for all public functions
- Keep functions focused and testable
- Use meaningful variable names

## 🤝 Contributing

1. Write tests for new features
2. Ensure all tests pass
3. Follow existing code style
4. Update documentation
5. Create pull request

## 📚 Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Pydantic Documentation](https://docs.pydantic.dev/)
- [pytest Documentation](https://docs.pytest.org/)
- [WHO Physical Activity Guidelines](https://www.who.int/publications/i/item/9789240015128)
