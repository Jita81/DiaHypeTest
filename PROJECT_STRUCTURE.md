# Project Structure

This document provides an overview of the DiaHypeTest project structure.

## 📁 Root Directory

```
workspace/
├── backend/                 # Python FastAPI backend
├── frontend/                # React + TypeScript frontend
├── README.md               # Main project documentation
├── CONTRIBUTING.md         # Contribution guidelines
├── DEPLOYMENT.md           # Deployment guide
├── LICENSE                 # MIT License
├── PROJECT_STRUCTURE.md    # This file
├── run-dev.sh             # Development startup script (Unix/macOS)
├── run-dev.bat            # Development startup script (Windows)
└── run-tests.sh           # Test runner script
```

## 🐍 Backend Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app initialization
│   ├── config.py                  # Configuration management
│   │
│   ├── models/                    # Data models
│   │   ├── __init__.py
│   │   └── activity.py           # Activity assessment models
│   │
│   ├── services/                  # Business logic
│   │   ├── __init__.py
│   │   └── activity_calculator.py # Activity calculations & risk assessment
│   │
│   └── routers/                   # API endpoints
│       ├── __init__.py
│       └── activity.py           # Activity routes
│
├── tests/                         # Test suite
│   ├── __init__.py
│   ├── conftest.py               # Test fixtures
│   ├── test_activity_calculator.py # Unit tests
│   └── test_api.py               # Integration tests
│
├── requirements.txt               # Python dependencies
├── pytest.ini                     # pytest configuration
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore rules
└── README.md                      # Backend documentation
```

### Key Backend Files

| File | Purpose |
|------|---------|
| `main.py` | FastAPI application entry point, CORS, routes |
| `config.py` | Environment variables and settings |
| `activity.py` (models) | Pydantic models for validation |
| `activity_calculator.py` | Core business logic for assessments |
| `activity.py` (routers) | REST API endpoints |

## ⚛️ Frontend Structure

```
frontend/
├── src/
│   ├── components/                # React components
│   │   ├── __tests__/            # Component tests
│   │   │   ├── ActivityForm.test.tsx
│   │   │   ├── Results.test.tsx
│   │   │   ├── Header.test.tsx
│   │   │   └── Guidelines.test.tsx
│   │   ├── ActivityForm.tsx      # Activity assessment form
│   │   ├── Results.tsx           # Results display
│   │   ├── Header.tsx            # App header
│   │   └── Guidelines.tsx        # WHO guidelines
│   │
│   ├── services/                  # API services
│   │   ├── __tests__/
│   │   │   └── api.test.ts
│   │   └── api.ts                # API client
│   │
│   ├── styles/                    # CSS stylesheets
│   │   ├── index.css             # Global styles & variables
│   │   ├── App.css               # App layout
│   │   ├── Form.css              # Form styles
│   │   ├── Results.css           # Results styles
│   │   ├── Header.css            # Header styles
│   │   └── Guidelines.css        # Guidelines styles
│   │
│   ├── types/                     # TypeScript types
│   │   └── activity.ts           # Type definitions
│   │
│   ├── test/                      # Test configuration
│   │   └── setup.ts              # Test setup
│   │
│   ├── App.tsx                    # Main App component
│   ├── App.test.tsx               # App tests
│   └── main.tsx                   # Application entry point
│
├── public/                        # Static assets
├── index.html                     # HTML template
├── package.json                   # Dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
├── vite.config.ts                 # Vite configuration
├── .eslintrc.cjs                  # ESLint configuration
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore rules
└── README.md                      # Frontend documentation
```

### Key Frontend Files

| File | Purpose |
|------|---------|
| `main.tsx` | Application entry point |
| `App.tsx` | Main app component, layout, state |
| `ActivityForm.tsx` | Form component with validation |
| `Results.tsx` | Results display with recommendations |
| `api.ts` | HTTP client for backend communication |
| `activity.ts` (types) | TypeScript type definitions |

## 🔄 Data Flow

```
User Input (ActivityForm)
    ↓
Form Validation (Client-side)
    ↓
API Request (api.ts)
    ↓
Backend Validation (Pydantic models)
    ↓
Business Logic (ActivityCalculator)
    ↓
Risk Assessment & Calculations
    ↓
API Response
    ↓
Results Display (Results component)
```

## 🧪 Test Structure

### Backend Tests

```
tests/
├── conftest.py                    # Shared fixtures
├── test_activity_calculator.py    # Unit tests for calculator
│   ├── TestActivityMetrics
│   ├── TestActivityLevelClassification
│   ├── TestDiabetesRiskAssessment
│   └── TestEdgeCases
└── test_api.py                    # Integration tests
    ├── TestHealthEndpoint
    ├── TestActivityAssessmentEndpoint
    ├── TestGuidelinesEndpoint
    └── TestRiskInfoEndpoint
```

### Frontend Tests

```
src/
├── components/__tests__/
│   ├── ActivityForm.test.tsx     # Form component tests
│   ├── Results.test.tsx          # Results component tests
│   ├── Header.test.tsx           # Header component tests
│   └── Guidelines.test.tsx       # Guidelines component tests
├── services/__tests__/
│   └── api.test.ts               # API service tests
└── App.test.tsx                  # App component tests
```

## 📦 Dependencies

### Backend Dependencies
- **FastAPI**: Web framework
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation
- **pytest**: Testing framework
- **httpx**: HTTP client for tests

### Frontend Dependencies
- **React**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool
- **Axios**: HTTP client
- **Vitest**: Testing framework
- **Testing Library**: React testing utilities

## 🎨 Styling Architecture

```
CSS Variables (index.css)
    ↓
Component-specific styles
    ↓
Responsive media queries
    ↓
Accessibility features
```

**CSS Organization:**
- Global variables for consistency
- Component-scoped styles
- Mobile-first responsive design
- Accessibility built-in

## 🔐 Configuration Files

### Backend
- `.env`: Environment variables (not in git)
- `.env.example`: Template for environment setup
- `pytest.ini`: Test configuration
- `requirements.txt`: Python packages

### Frontend
- `.env`: Environment variables (not in git)
- `.env.example`: Template for environment setup
- `tsconfig.json`: TypeScript compiler options
- `vite.config.ts`: Build configuration
- `.eslintrc.cjs`: Linting rules
- `package.json`: Dependencies & scripts

## 📝 Documentation Files

| File | Content |
|------|---------|
| `README.md` | Main project overview, setup, usage |
| `CONTRIBUTING.md` | Contribution guidelines |
| `DEPLOYMENT.md` | Production deployment guide |
| `LICENSE` | MIT license with disclaimer |
| `PROJECT_STRUCTURE.md` | This file |
| `backend/README.md` | Backend-specific documentation |
| `frontend/README.md` | Frontend-specific documentation |

## 🚀 Quick Start Scripts

| Script | Purpose |
|--------|---------|
| `run-dev.sh` | Start dev servers (Unix/macOS) |
| `run-dev.bat` | Start dev servers (Windows) |
| `run-tests.sh` | Run all tests |

## 📊 File Count by Type

**Backend:**
- Python files: ~10
- Test files: ~2
- Configuration files: ~5

**Frontend:**
- TypeScript/TSX files: ~15
- CSS files: ~6
- Test files: ~7
- Configuration files: ~6

**Total Lines of Code:**
- Backend: ~2,500 lines
- Frontend: ~2,800 lines
- Tests: ~1,500 lines
- Documentation: ~2,000 lines

## 🎯 Key Design Patterns

### Backend
- **Service Layer**: Business logic separated from routes
- **Dependency Injection**: FastAPI's DI for testability
- **Data Transfer Objects**: Pydantic models
- **Repository Pattern**: Ready for database integration

### Frontend
- **Component Composition**: Reusable, focused components
- **Container/Presentational**: Logic vs. presentation
- **Custom Hooks**: Reusable stateful logic (ready to add)
- **API Service Layer**: Centralized HTTP calls

## 🔄 Development Workflow

1. **Start Development**: Run `./run-dev.sh` or `run-dev.bat`
2. **Make Changes**: Edit files, auto-reload active
3. **Run Tests**: Run `./run-tests.sh` or manually
4. **Commit**: Use conventional commits
5. **Deploy**: Follow `DEPLOYMENT.md`

## 📚 Learning Path

**For New Contributors:**

1. Start with `README.md` for overview
2. Read `CONTRIBUTING.md` for guidelines
3. Explore `backend/README.md` for API details
4. Review `frontend/README.md` for UI structure
5. Check test files to understand expectations
6. Review `DEPLOYMENT.md` for production setup

## 🎓 Code Examples

Each major component includes:
- Comprehensive inline comments
- Type hints (Python) / Types (TypeScript)
- Error handling
- Validation
- Tests

Refer to individual files for implementation details.

---

**Last Updated**: 2025-10-03
**Version**: 1.0.0
