# Lifestyle Assessment Component

A unified, production-ready lifestyle assessment component that integrates diet, activity, and sleep data to provide comprehensive health insights and personalized recommendations.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Tests](https://img.shields.io/badge/tests-passing-brightgreen.svg)

## 🌟 Features

- **Unified Assessment**: Seamlessly integrate diet, activity, and sleep tracking in a single workflow
- **Smart Scoring**: Intelligent algorithm that calculates health scores based on evidence-based guidelines
- **Personalized Recommendations**: AI-driven suggestions tailored to individual lifestyle patterns
- **Trend Visualization**: Interactive charts showing progress over time using Recharts
- **Responsive Design**: Beautiful, modern UI that works on all devices
- **Fully Accessible**: WCAG 2.1 AA compliant with full keyboard navigation and screen reader support
- **Production Ready**: Comprehensive error handling, validation, and security features
- **Well Tested**: >80% code coverage with unit and integration tests

## 📋 Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [API Documentation](#api-documentation)
- [Component Documentation](#component-documentation)
- [Testing](#testing)
- [Security](#security)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🚀 Installation

### Prerequisites

- Node.js >= 16.x
- npm >= 8.x

### Install Dependencies

```bash
npm install
```

## ⚡ Quick Start

### Development Mode

Run both frontend and backend in development mode:

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Run Frontend Only

```bash
npm run dev:client
```

### Run Backend Only

```bash
npm run dev:server
```

### Production Build

```bash
npm run build
npm start
```

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 18 with Hooks
- Vite for fast builds and HMR
- Recharts for data visualization
- Axios for API communication
- CSS Modules for styling

**Backend:**
- Node.js with Express
- Zod for schema validation
- Helmet for security headers
- Express Rate Limit for DDoS protection
- CORS for cross-origin requests

### Project Structure

```
/workspace
├── src/
│   ├── client/              # Frontend React application
│   │   ├── components/      # React components
│   │   │   ├── LifestyleAssessment/
│   │   │   │   ├── LifestyleAssessment.jsx
│   │   │   │   ├── DietForm.jsx
│   │   │   │   ├── ActivityForm.jsx
│   │   │   │   ├── SleepForm.jsx
│   │   │   │   └── AssessmentResults.jsx
│   │   │   ├── AssessmentHistory/
│   │   │   │   └── AssessmentHistory.jsx
│   │   │   ├── TrendsView/
│   │   │   │   └── TrendsView.jsx
│   │   │   └── common/      # Reusable components
│   │   │       ├── FormField.jsx
│   │   │       ├── ScoreCard.jsx
│   │   │       └── RecommendationsList.jsx
│   │   ├── services/        # API services
│   │   │   └── api.js
│   │   ├── styles/          # CSS files
│   │   ├── App.jsx          # Root component
│   │   └── main.jsx         # Entry point
│   ├── server/              # Backend Express application
│   │   ├── models/          # Data models and validation
│   │   │   └── lifestyleAssessment.js
│   │   ├── routes/          # API routes
│   │   │   └── lifestyle.js
│   │   ├── middleware/      # Express middleware
│   │   │   └── errorHandler.js
│   │   └── index.js         # Server entry point
│   └── tests/               # Test files
│       ├── client/          # Frontend tests
│       └── server/          # Backend tests
├── dist/                    # Production build output
├── index.html               # HTML entry point
├── package.json
├── vite.config.js
└── jest.config.js
```

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Endpoints

#### Create Assessment

```http
POST /lifestyle/assessment
```

**Request Body:**

```json
{
  "date": "2025-10-03T12:00:00.000Z",
  "userId": "optional-user-id",
  "diet": {
    "waterIntake": 2.5,
    "fruits": 3,
    "vegetables": 4,
    "proteins": 2,
    "grains": 3,
    "dairy": 2,
    "sugaryDrinks": 0,
    "fastFood": 0,
    "meals": 3,
    "calories": 2000,
    "notes": "Optional notes"
  },
  "activity": {
    "steps": 10000,
    "exerciseDuration": 30,
    "exerciseType": "cardio",
    "intensity": "moderate",
    "sedentaryTime": 360,
    "activeMinutes": 90,
    "notes": "Optional notes"
  },
  "sleep": {
    "duration": 8,
    "quality": "good",
    "bedtime": "22:30",
    "wakeTime": "06:30",
    "interruptions": 1,
    "napDuration": 0,
    "notes": "Optional notes"
  }
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "assessment_1234567890_abc123",
    "date": "2025-10-03T12:00:00.000Z",
    "diet": { ... },
    "activity": { ... },
    "sleep": { ... },
    "scores": {
      "overall": 85,
      "diet": 90,
      "activity": 80,
      "sleep": 85
    },
    "recommendations": {
      "diet": [],
      "activity": ["Increase daily steps to 10,000"],
      "sleep": []
    },
    "createdAt": "2025-10-03T12:00:00.000Z"
  }
}
```

#### Get Assessment

```http
GET /lifestyle/assessment/:id
```

#### Get All Assessments

```http
GET /lifestyle/assessments?userId=xxx&startDate=xxx&endDate=xxx&limit=100
```

#### Get Trends

```http
GET /lifestyle/trends?userId=xxx&days=30
```

#### Delete Assessment

```http
DELETE /lifestyle/assessment/:id
```

#### Health Check

```http
GET /health
```

### Validation Rules

**Diet:**
- `waterIntake`: 0-20 liters (required)
- `fruits`: 0-20 servings (required)
- `vegetables`: 0-20 servings (required)
- `proteins`: 0-20 servings (required)
- `grains`: 0-20 servings (required)
- `dairy`: 0-20 servings (required)
- `sugaryDrinks`: 0-20 servings (required)
- `fastFood`: 0-20 servings (required)
- `meals`: 0-10 (optional)
- `calories`: 0-10000 (optional)
- `notes`: max 500 characters (optional)

**Activity:**
- `steps`: 0-100000 (optional)
- `exerciseDuration`: 0-1440 minutes (required)
- `exerciseType`: cardio|strength|flexibility|sports|mixed|none (optional)
- `intensity`: low|moderate|high (optional)
- `sedentaryTime`: 0-1440 minutes (optional)
- `activeMinutes`: 0-1440 minutes (optional)
- `notes`: max 500 characters (optional)

**Sleep:**
- `duration`: 0-24 hours (required)
- `quality`: poor|fair|good|excellent (required)
- `bedtime`: HH:MM format (optional)
- `wakeTime`: HH:MM format (optional)
- `interruptions`: 0-20 (optional)
- `napDuration`: 0-240 minutes (optional)
- `notes`: max 500 characters (optional)

## 🧩 Component Documentation

### LifestyleAssessment

Main component that orchestrates the assessment flow.

**Props:**
- `onComplete: () => void` - Callback when assessment is completed

**Usage:**

```jsx
import LifestyleAssessment from './components/LifestyleAssessment/LifestyleAssessment';

<LifestyleAssessment onComplete={() => console.log('Assessment complete!')} />
```

### FormField

Reusable, accessible form field component.

**Props:**
- `label: string` - Field label
- `type: string` - Input type (text, number, select, textarea, time)
- `value: any` - Current value
- `onChange: (value) => void` - Change handler
- `error: string` - Error message
- `helpText: string` - Help text
- `required: boolean` - Whether field is required
- `options: Array<{value, label}>` - Options for select inputs

### ScoreCard

Displays a score with visual progress bar.

**Props:**
- `title: string` - Card title
- `score: number` - Score (0-100)
- `icon: string` - Emoji icon
- `color: string` - Theme color

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run Integration Tests Only

```bash
npm run test:integration
```

### Coverage Report

```bash
npm test -- --coverage
```

Coverage thresholds are set to 80% for:
- Branches
- Functions
- Lines
- Statements

### Test Structure

- **Unit Tests**: Test individual components and functions
- **Integration Tests**: Test API endpoints and data flow
- **Accessibility Tests**: Verify ARIA attributes and keyboard navigation

## 🔒 Security

### Implemented Security Measures

1. **Helmet**: Security headers (XSS protection, HSTS, etc.)
2. **CORS**: Configured cross-origin resource sharing
3. **Rate Limiting**: Prevents DDoS attacks (100 requests per 15 minutes)
4. **Input Validation**: Zod schema validation on all inputs
5. **Error Handling**: No sensitive information in error responses
6. **Data Sanitization**: XSS protection on all user inputs
7. **Request Size Limiting**: 10MB limit on request bodies

### Environment Variables

Create a `.env` file:

```env
PORT=5000
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
```

## 🚀 Deployment

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t lifestyle-assessment .
docker run -p 5000:5000 lifestyle-assessment
```

### Cloud Deployment

#### Heroku

```bash
heroku create your-app-name
git push heroku main
```

#### Vercel

```bash
vercel --prod
```

#### AWS / Azure / GCP

Follow standard Node.js deployment procedures for your chosen platform.

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS origin
- [ ] Set up SSL/TLS certificates
- [ ] Configure database (if needed)
- [ ] Set up logging and monitoring
- [ ] Configure CDN for static assets
- [ ] Set up backup strategy
- [ ] Configure auto-scaling
- [ ] Set up health checks

## 🎨 Customization

### Theming

Edit CSS variables in `src/client/styles/index.css`:

```css
:root {
  --primary-color: #6366f1;
  --success-color: #10b981;
  --error-color: #ef4444;
  /* ... more variables */
}
```

### Scoring Algorithm

Modify scoring logic in `src/server/models/lifestyleAssessment.js`:

```javascript
export const calculateLifestyleScore = (assessment) => {
  // Customize scoring logic here
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use ESLint for linting
- Use Prettier for formatting
- Follow React best practices
- Write tests for new features

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- React team for the amazing framework
- Express.js for the robust backend framework
- Recharts for beautiful data visualization
- All contributors and users of this project

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

## 🗺️ Roadmap

- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication and authorization
- [ ] Export data to CSV/PDF
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and insights
- [ ] Social sharing features
- [ ] Gamification elements
- [ ] Integration with fitness trackers
- [ ] Multi-language support
- [ ] Dark mode

---

Made with ❤️ for better health and wellness
