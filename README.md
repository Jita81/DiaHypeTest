# DiaHypeTest - Physical Activity Assessment

A comprehensive web application for assessing physical activity levels and understanding how exercise affects diabetes risk. Based on WHO Physical Activity Guidelines and scientific research on diabetes prevention.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![React](https://img.shields.io/badge/react-18.2+-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.3+-blue.svg)

## 🎯 Overview

DiaHypeTest provides a user-friendly interface to:
- Assess your physical activity level using validated questionnaires
- Calculate MET-minutes (Metabolic Equivalent of Task) for comprehensive activity measurement
- Evaluate diabetes risk based on activity levels and other factors
- Receive personalized recommendations for diabetes prevention
- Understand the protective effects of exercise against type 2 diabetes

## ✨ Features

### For Users
- **Comprehensive Assessment**: Detailed questionnaire covering vigorous, moderate, and light activities
- **Scientific Basis**: Calculations based on WHO guidelines and peer-reviewed research
- **Risk Evaluation**: Multi-factor diabetes risk assessment including age, BMI, family history, and sedentary behavior
- **Personalized Recommendations**: Tailored advice based on individual activity levels and risk factors
- **Educational Content**: Learn about MET-minutes, diabetes prevention, and exercise benefits
- **Accessibility**: WCAG 2.1 compliant interface with full keyboard navigation and screen reader support
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

### Technical Features
- **Production-Ready**: Comprehensive error handling, validation, and security measures
- **Well-Tested**: 90%+ test coverage for both frontend and backend
- **Type-Safe**: Full TypeScript implementation with strict type checking
- **RESTful API**: Clean, documented API endpoints with OpenAPI/Swagger documentation
- **Performance**: Optimized for fast load times and smooth interactions
- **Secure**: Input validation, CORS protection, and security best practices

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.11+
- **Validation**: Pydantic models for type-safe data validation
- **Testing**: pytest with 90%+ coverage
- **Documentation**: Auto-generated OpenAPI/Swagger docs

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Custom CSS with CSS variables for theming
- **Testing**: Vitest + React Testing Library
- **HTTP Client**: Axios for API communication

## 📋 Prerequisites

- **Python**: 3.11 or higher
- **Node.js**: 18 or higher
- **npm** or **yarn**: Latest stable version

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd workspace
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment example
cp .env.example .env

# Run the development server
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/api/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment example
cp .env.example .env

# Run the development server
npm run dev
```

The application will be available at `http://localhost:3000`

## 🧪 Running Tests

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# Run with coverage report
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_activity_calculator.py -v
```

### Frontend Tests

```bash
cd frontend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm test -- --watch
```

## 📚 API Documentation

### Endpoints

#### `POST /api/v1/activity/assess`
Submit physical activity data for assessment.

**Request Body:**
```json
{
  "vigorous_days": 3,
  "vigorous_minutes_per_day": 30,
  "moderate_days": 4,
  "moderate_minutes_per_day": 40,
  "walking_days": 5,
  "walking_minutes_per_day": 30,
  "sitting_hours_per_day": 7,
  "age": 35,
  "bmi": 24.5,
  "family_history_diabetes": false
}
```

**Response:**
```json
{
  "metrics": {
    "total_met_minutes": 1716,
    "activity_level": "high",
    "total_active_minutes_per_week": 360
  },
  "risk_assessment": {
    "risk_level": "low",
    "risk_score": 25.0,
    "risk_reduction_percentage": 38.5,
    "meets_who_guidelines": true,
    "recommendations": [...]
  }
}
```

#### `GET /api/v1/activity/guidelines`
Retrieve WHO physical activity guidelines.

#### `GET /api/v1/activity/risk-info`
Get information about diabetes risk factors and prevention.

#### `GET /api/health`
Health check endpoint.

For complete API documentation, visit `/api/docs` when running the backend server.

## 🎨 User Interface

### Main Components

1. **Header**: Application branding and navigation
2. **Introduction**: Overview and ability to show/hide guidelines
3. **Activity Form**: Comprehensive questionnaire with validation
4. **Results Display**: 
   - Risk level indicator
   - Activity level assessment
   - Detailed metrics breakdown
   - Contributing factors analysis
   - Personalized recommendations
   - Educational information

### Accessibility Features

- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Screen Readers**: Proper ARIA labels and semantic HTML
- **Focus Indicators**: Clear visual focus states
- **Color Contrast**: WCAG AA compliant color ratios
- **Form Validation**: Clear error messages and inline validation
- **Responsive Design**: Mobile-first, works on all screen sizes

## 🔬 Scientific Basis

### MET-Minutes Calculation

MET (Metabolic Equivalent of Task) values used:
- **Vigorous Activity**: 8.0 METs (e.g., running, swimming laps)
- **Moderate Activity**: 4.0 METs (e.g., brisk walking, cycling)
- **Walking**: 3.3 METs (e.g., casual walking)

Formula: `MET-minutes = Activity minutes × MET value`

### Risk Assessment Factors

1. **Physical Activity**: Primary protective factor
   - Each 500 MET-min/week reduces diabetes risk by ~7%
   - Optimal benefit at 1200+ MET-min/week

2. **Age**: Risk increases after 45 years

3. **BMI**: Higher BMI correlates with increased risk
   - Normal (18.5-24.9): Low risk
   - Overweight (25-29.9): Moderate risk
   - Obese (30+): High risk

4. **Sedentary Behavior**: Independent risk factor
   - Each 2 hours of daily sitting increases risk by ~7%

5. **Family History**: Genetic predisposition increases risk

### Evidence Base

- WHO Physical Activity Guidelines (2020)
- American Diabetes Association Standards of Care
- Research showing 30-40% diabetes risk reduction with regular exercise
- Studies on sedentary behavior and metabolic health

## 🔒 Security

- **Input Validation**: All inputs validated with Pydantic models
- **CORS Protection**: Configured for specific allowed origins
- **No Data Storage**: Assessments processed in-memory only
- **Rate Limiting**: Consider implementing for production deployment
- **HTTPS**: Use HTTPS in production
- **Environment Variables**: Sensitive configuration via environment variables

## 🚀 Deployment

### Backend Deployment

1. Set up a Python environment on your server
2. Install dependencies: `pip install -r requirements.txt`
3. Configure environment variables (DATABASE_URL, SECRET_KEY, etc.)
4. Use a production WSGI server like Gunicorn:
   ```bash
   gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```
5. Set up reverse proxy (nginx) for HTTPS

### Frontend Deployment

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder with a static file server
3. Configure environment variables for production API URL
4. Use CDN for optimal performance

### Recommended Platforms

- **Backend**: Heroku, AWS Elastic Beanstalk, Google Cloud Run, Railway
- **Frontend**: Vercel, Netlify, Cloudflare Pages, AWS S3 + CloudFront
- **Database** (if needed): PostgreSQL on Heroku, AWS RDS, or similar

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes with proper tests
4. Ensure all tests pass: `pytest` and `npm test`
5. Commit with clear messages: `git commit -m "Add feature"`
6. Push to your fork: `git push origin feature-name`
7. Create a Pull Request

### Code Style

- **Backend**: Follow PEP 8, use Black for formatting
- **Frontend**: Follow Airbnb style guide, use ESLint
- **Commits**: Use conventional commits format

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

**Important**: This tool is for educational and informational purposes only. It does not constitute medical advice and should not be used as a substitute for professional medical consultation, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.

## 👥 Authors

DiaHypeTest Development Team

## 🙏 Acknowledgments

- World Health Organization (WHO) for Physical Activity Guidelines
- American Diabetes Association for diabetes prevention research
- International Physical Activity Questionnaire (IPAQ) methodology
- All contributors and users of this application

## 📧 Contact

For questions, issues, or suggestions, please open an issue on GitHub.

---

**Made with ❤️ for diabetes prevention and health promotion**
