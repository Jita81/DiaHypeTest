# DiaHypeTest - Diet Assessment Questionnaire

A comprehensive, production-ready diet and lifestyle risk assessment application for evaluating dietary risk factors related to diabetes and hypertension.

## 🎯 Overview

DiaHypeTest is a full-stack web application that helps users understand their dietary and lifestyle risk factors through an interactive questionnaire. The application provides personalized recommendations based on evidence-based risk assessment algorithms.

### Key Features

- **Comprehensive Assessment**: 20 evidence-based questions covering dietary habits, food frequency, lifestyle factors, and medical history
- **Risk Calculation**: Advanced scoring algorithm that evaluates overall and category-specific risk levels
- **Personalized Recommendations**: Actionable, prioritized recommendations based on individual responses
- **Accessible Design**: WCAG 2.1 AA compliant with proper ARIA labels and keyboard navigation
- **Production-Ready**: Comprehensive error handling, validation, security measures, and testing
- **Modern Stack**: TypeScript, React, Express, SQLite with clean architecture

## 📋 Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Accessibility](#accessibility)
- [Contributing](#contributing)
- [License](#license)

## 🏗 Architecture

### Technology Stack

#### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
- **Validation**: Zod
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest, Supertest

#### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Testing**: Vitest, React Testing Library
- **Styling**: CSS3 (Custom Properties, Flexbox, Grid)

### Project Structure

```
/workspace
├── backend/
│   ├── src/
│   │   ├── __tests__/          # Test files
│   │   ├── config/             # Configuration files
│   │   ├── database/           # Database schema and connection
│   │   ├── middleware/         # Express middleware
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic
│   │   ├── types/              # TypeScript types
│   │   ├── utils/              # Utility functions
│   │   └── index.ts            # Application entry point
│   ├── data/                   # SQLite database files
│   ├── logs/                   # Application logs
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── __tests__/          # Test files
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   ├── store/              # State management
│   │   ├── styles/             # CSS styles
│   │   ├── types/              # TypeScript types
│   │   ├── App.tsx             # Main app component
│   │   └── main.tsx            # Application entry point
│   ├── index.html
│   └── package.json
└── README.md
```

## ⚙️ Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Git**: Latest version

## 📦 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd workspace
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# NODE_ENV=development
# PORT=3001
# DATABASE_PATH=./data/diet_assessment.db
# CORS_ORIGIN=http://localhost:3000
# RATE_LIMIT_WINDOW_MS=900000
# RATE_LIMIT_MAX_REQUESTS=100
# LOG_LEVEL=info

# Build the application
npm run build
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# VITE_API_BASE_URL=http://localhost:3001
```

## 🚀 Development

### Running Backend

```bash
cd backend

# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start
```

The backend API will be available at `http://localhost:3001`

### Running Frontend

```bash
cd frontend

# Development mode with hot reload
npm run dev

# Production build
npm run build
npm run preview
```

The frontend will be available at `http://localhost:3000`

### Running Both Simultaneously

Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend && npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend && npm run dev
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run integration tests only
npm run test:integration

# Generate coverage report
npm test -- --coverage
```

**Coverage Requirements:**
- Branches: 80%
- Functions: 80%
- Lines: 80%
- Statements: 80%

### Frontend Tests

```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm test -- --coverage
```

### Linting

```bash
# Backend linting
cd backend
npm run lint

# Frontend linting
cd frontend
npm run lint
```

## 📚 API Documentation

### Base URL

```
http://localhost:3001/api
```

### Endpoints

#### 1. Get Questionnaire

**GET** `/api/questionnaire`

Retrieves the complete questionnaire including metadata and all questions.

**Response:**
```json
{
  "metadata": {
    "title": "Diet & Lifestyle Risk Assessment",
    "description": "This assessment evaluates your dietary habits...",
    "version": "1.0.0",
    "estimatedTime": 10,
    "totalQuestions": 20
  },
  "questions": [
    {
      "id": "dh_01",
      "text": "How many servings of fruits and vegetables...",
      "category": "dietary_habits",
      "type": "single_choice",
      "options": [
        {
          "value": "none",
          "label": "None or less than 1",
          "riskScore": 10
        }
      ],
      "validation": {
        "required": true
      }
    }
  ]
}
```

#### 2. Submit Questionnaire

**POST** `/api/questionnaire/submit`

Submits questionnaire responses and receives risk assessment results.

**Request Body:**
```json
{
  "responses": [
    {
      "questionId": "dh_01",
      "answer": "5+"
    },
    {
      "questionId": "dh_02",
      "answer": "rarely"
    }
  ]
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "overallScore": 25,
  "riskLevel": "low",
  "categoryScores": [
    {
      "category": "dietary_habits",
      "score": 5,
      "maxScore": 48,
      "riskLevel": "low"
    }
  ],
  "recommendations": [
    {
      "category": "dietary_habits",
      "priority": "medium",
      "title": "Improve Dietary Habits",
      "description": "Your current dietary habits...",
      "actionItems": [
        "Increase daily intake of fruits and vegetables..."
      ]
    }
  ],
  "submittedAt": "2024-01-15T10:30:00.000Z"
}
```

#### 3. Get Assessment by ID

**GET** `/api/questionnaire/assessment/:id`

Retrieves a previously completed assessment.

**Parameters:**
- `id` (string): Assessment ID

**Response:** Same as Submit Questionnaire response

#### 4. Get All Assessments

**GET** `/api/questionnaire/assessments?limit=50&offset=0`

Retrieves all assessments with pagination.

**Query Parameters:**
- `limit` (number, optional): Number of results (default: 50)
- `offset` (number, optional): Offset for pagination (default: 0)

**Response:**
```json
{
  "assessments": [...],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "count": 25
  }
}
```

#### 5. Get Statistics

**GET** `/api/questionnaire/statistics`

Retrieves aggregate statistics about all assessments.

**Response:**
```json
{
  "totalAssessments": 150,
  "averageScore": 42,
  "riskDistribution": {
    "low": 45,
    "moderate": 60,
    "high": 30,
    "very_high": 15
  }
}
```

#### 6. Health Check

**GET** `/health`

Checks if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

### Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message description",
  "details": {} // Optional additional details
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## 🔒 Security

### Implemented Security Measures

1. **Helmet**: Sets security-related HTTP headers
2. **CORS**: Configured to allow only specified origins
3. **Rate Limiting**: Prevents abuse (100 requests per 15 minutes)
4. **Input Validation**: Zod schema validation on all inputs
5. **SQL Injection Prevention**: Parameterized queries with better-sqlite3
6. **XSS Protection**: Content Security Policy headers
7. **Error Handling**: No sensitive information in error messages

### Security Best Practices

- Keep dependencies updated: `npm audit fix`
- Use environment variables for sensitive data
- Enable HTTPS in production
- Implement authentication/authorization for sensitive endpoints
- Regular security audits

## ♿ Accessibility

### WCAG 2.1 AA Compliance

- **Semantic HTML**: Proper use of headings, landmarks, and ARIA labels
- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Focus Management**: Visible focus indicators and logical tab order
- **Screen Reader Support**: ARIA labels, live regions, and descriptive text
- **Color Contrast**: Minimum 4.5:1 contrast ratio for text
- **Responsive Design**: Works on all screen sizes and devices
- **Reduced Motion**: Respects `prefers-reduced-motion` setting
- **Error Identification**: Clear error messages with instructions

### Testing Accessibility

Use tools like:
- axe DevTools
- WAVE Browser Extension
- Lighthouse Accessibility Audit
- Screen readers (NVDA, JAWS, VoiceOver)

## 🚢 Deployment

### Backend Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Set environment variables:**
   ```bash
   NODE_ENV=production
   PORT=3001
   DATABASE_PATH=/path/to/production/db
   CORS_ORIGIN=https://your-domain.com
   ```

3. **Run the application:**
   ```bash
   npm start
   ```

### Frontend Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Serve static files:**
   The `dist/` folder contains production-ready static files. Serve with:
   - Nginx
   - Apache
   - Vercel
   - Netlify
   - AWS S3 + CloudFront

### Environment Variables

#### Backend
- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port
- `DATABASE_PATH`: SQLite database path
- `CORS_ORIGIN`: Allowed CORS origin
- `RATE_LIMIT_WINDOW_MS`: Rate limit window
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window
- `LOG_LEVEL`: Logging level (error/warn/info/debug)

#### Frontend
- `VITE_API_BASE_URL`: Backend API URL

## 📊 Risk Assessment Algorithm

### Scoring System

1. **Question Scoring**: Each answer option has a risk score (0-10)
2. **Category Scoring**: Sum of all question scores in a category
3. **Overall Score**: Percentage of total risk score achieved
4. **Risk Levels**:
   - **Low**: 0-24%
   - **Moderate**: 25-49%
   - **High**: 50-74%
   - **Very High**: 75-100%

### Categories

1. **Dietary Habits** (5 questions): Daily eating patterns
2. **Food Frequency** (5 questions): Frequency of specific foods
3. **Lifestyle** (5 questions): Physical activity, sleep, stress
4. **Medical History** (5 questions): Personal and family health

### Recommendations

Generated based on:
- Category risk levels (moderate or higher)
- Priority (medical history always high)
- Evidence-based action items
- Personalized to user responses

## 🤝 Contributing

### Code Style

- TypeScript strict mode enabled
- ESLint configured for code quality
- Prettier for consistent formatting
- Meaningful variable and function names
- Comprehensive inline comments

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Ensure all tests pass
5. Update documentation
6. Submit pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact the development team
- Check documentation in `/docs` folder

## 🙏 Acknowledgments

- Evidence-based dietary guidelines from WHO and ADA
- Accessibility guidelines from W3C WAI
- Security best practices from OWASP

---

**Built with ❤️ for better health outcomes**
