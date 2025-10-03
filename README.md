# Sleep Assessment Application

A comprehensive full-stack application for tracking and analyzing sleep patterns to understand their impact on health. Built with FastAPI (Python) backend and React (TypeScript) frontend.

## 🌟 Features

### Core Functionality
- **Sleep Tracking**: Log sleep sessions with bed time, wake time, and subjective ratings
- **Quality Ratings**: Track sleep quality, mood, and energy levels (1-10 scale)
- **Data Analysis**: Comprehensive statistical analysis of sleep patterns
- **Health Insights**: AI-powered recommendations based on sleep data
- **Data Visualization**: Interactive charts showing trends and patterns
- **User Authentication**: Secure JWT-based authentication system

### Analytics & Insights
- Average sleep duration, quality, mood, and energy tracking
- Sleep consistency scoring
- Sleep debt calculation
- Weekday pattern analysis
- Correlation analysis between sleep metrics and health indicators
- Personalized health recommendations
- Overall sleep health score (0-100)

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.8+
- **Database**: SQLite (easily upgradeable to PostgreSQL)
- **ORM**: SQLAlchemy
- **Authentication**: JWT tokens with bcrypt password hashing
- **API Documentation**: Auto-generated OpenAPI/Swagger docs

### Frontend (React)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Charts**: Recharts for data visualization
- **Styling**: Custom CSS with CSS variables
- **HTTP Client**: Axios

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn package manager

## 🚀 Getting Started

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment:
```bash
# On Unix/macOS
python -m venv venv
source venv/bin/activate

# On Windows
python -m venv venv
venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the backend server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file (optional):
```bash
cp ../.env.example .env.local
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🧪 Testing

### Backend Tests

Run pytest tests:
```bash
cd backend
pytest test_main.py -v
pytest test_analytics.py -v
```

Run all tests with coverage:
```bash
pytest --cov=. --cov-report=html
```

### Frontend Tests

Run Vitest tests:
```bash
cd frontend
npm test
```

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

#### Sleep Sessions
- `POST /sleep` - Create new sleep session
- `GET /sleep` - Get all sleep sessions (with filters)
- `GET /sleep/{id}` - Get specific sleep session
- `PUT /sleep/{id}` - Update sleep session
- `DELETE /sleep/{id}` - Delete sleep session

#### Analysis
- `GET /analysis?days=30` - Get sleep analysis for period
- `GET /insights?days=30` - Get health insights

## 📖 Usage Guide

### 1. Create an Account
- Navigate to the registration page
- Enter email, username, and password (min 8 characters)
- You'll be automatically logged in after registration

### 2. Log Sleep Sessions
- Click "Log Sleep" or "New Session"
- Enter bed time and wake time
- Rate sleep quality (1-10)
- Optionally rate mood and energy levels
- Add notes if desired
- Save the session

### 3. View Analysis
- Navigate to the "Analysis" page
- Select time period (7, 14, 30, or 90 days)
- View charts showing:
  - Sleep duration trends
  - Quality, mood, and energy trends
  - Weekday patterns

### 4. Get Insights
- Navigate to the "Insights" page
- View your overall sleep health score
- Read personalized recommendations
- Check correlations between sleep metrics

## 🔒 Security Features

- **Password Hashing**: Bcrypt with salt
- **JWT Tokens**: Secure token-based authentication
- **CORS Protection**: Configured for specific origins
- **Input Validation**: Pydantic models for API validation
- **SQL Injection Protection**: SQLAlchemy ORM prevents SQL injection
- **XSS Protection**: React's built-in XSS protection

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Accessible**: WCAG compliant with semantic HTML
- **Modern UI**: Clean, intuitive interface with smooth animations
- **Dark Mode Ready**: CSS variables make theming easy
- **Loading States**: Clear feedback during async operations
- **Error Handling**: User-friendly error messages

## 📊 Data Model

### User
- id, email, username, hashed_password, created_at

### Sleep Session
- id, user_id, bed_time, wake_time, duration_hours
- quality_rating (1-10), mood_rating (1-10), energy_level (1-10)
- notes, created_at, updated_at

## 🛠️ Development

### Project Structure

```
/workspace
├── backend/
│   ├── main.py              # FastAPI application
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # Authentication utilities
│   ├── analytics.py         # Sleep analysis algorithms
│   ├── requirements.txt     # Python dependencies
│   ├── test_main.py         # Integration tests
│   └── test_analytics.py    # Unit tests
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── pages/           # Page components
│   │   ├── App.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   ├── package.json         # Node dependencies
│   └── vite.config.ts       # Vite configuration
└── README.md                # This file
```

### Adding New Features

1. **Backend**: Add new endpoints in `main.py`, models in `models.py`, schemas in `schemas.py`
2. **Frontend**: Add new pages in `src/pages/`, components in `src/components/`
3. **Tests**: Add tests in `test_*.py` (backend) or `*.test.tsx` (frontend)

## 🔧 Configuration

### Backend Configuration
- Database URL can be changed in `database.py`
- JWT secret key should be set via environment variable in production
- CORS origins configured in `main.py`

### Frontend Configuration
- API URL set in `.env.local` or defaults to `http://localhost:8000`
- Proxy configuration in `vite.config.ts`

## 📈 Performance Considerations

- **Database Indexing**: Indexes on user_id and bed_time for fast queries
- **Pagination**: API endpoints support pagination
- **Lazy Loading**: Frontend uses code splitting
- **Caching**: Browser caching for static assets
- **Optimized Queries**: Efficient SQL queries with SQLAlchemy

## 🚢 Deployment

### Backend Deployment
1. Set environment variables (SECRET_KEY, DATABASE_URL)
2. Use a production WSGI server (uvicorn, gunicorn)
3. Enable HTTPS
4. Use PostgreSQL or MySQL for production database

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Serve static files from `dist/` directory
3. Configure environment variables
4. Use CDN for static assets

## 🤝 Contributing

This is a production-ready template. To customize:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Update documentation
6. Submit a pull request

## 📝 Best Practices Implemented

### Code Quality
- Type hints in Python
- TypeScript for type safety
- Comprehensive error handling
- Input validation
- Inline documentation

### Testing
- Unit tests for business logic
- Integration tests for API endpoints
- Mock data for testing
- Test coverage reporting

### Security
- Secure authentication
- Password hashing
- SQL injection prevention
- XSS protection
- CSRF protection ready

### Documentation
- Inline code comments
- API documentation
- README with examples
- Type definitions

## 📞 Support

For issues or questions:
1. Check the API documentation at `/docs`
2. Review the inline code comments
3. Check browser console for frontend errors
4. Check backend logs for API errors

## 📄 License

This is a sample application for educational purposes. Feel free to use and modify as needed.

## 🙏 Acknowledgments

- FastAPI for the excellent web framework
- React team for the frontend library
- Recharts for beautiful charts
- SQLAlchemy for the ORM
- All open-source contributors

---

**Built with ❤️ for better sleep and better health**
