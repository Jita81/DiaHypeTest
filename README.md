# Diet Assessment Questionnaire System

A comprehensive full-stack application for conducting dietary assessments and providing personalized nutritional recommendations.

## 🌟 Features

### Core Functionality
- ✅ **Multi-Step Questionnaire**: Organized dietary assessment across 8 categories
- ✅ **Risk Score Calculation**: Weighted algorithm for comprehensive health risk assessment
- ✅ **Personalized Recommendations**: AI-driven dietary suggestions based on responses
- ✅ **Progress Tracking**: Auto-save functionality with visual progress indicators
- ✅ **Assessment History**: Track progress over time with comparative analytics
- ✅ **Offline Support**: Progressive Web App (PWA) with offline capabilities

### Technical Highlights
- ✅ **Authentication**: Secure JWT-based user authentication
- ✅ **State Management**: Redux with persistence for seamless user experience
- ✅ **Real-time Validation**: Client and server-side validation
- ✅ **Responsive Design**: Mobile-first UI with Tailwind CSS
- ✅ **Type Safety**: Full TypeScript implementation
- ✅ **Testing**: Comprehensive unit and integration tests
- ✅ **Security**: Helmet.js, rate limiting, and secure password hashing

## 🏗️ Architecture

```
diet-assessment-questionnaire/
├── src/
│   ├── backend/
│   │   ├── config/         # Configuration files
│   │   │   ├── database.ts
│   │   │   └── questions.ts
│   │   ├── controllers/    # Request handlers
│   │   │   ├── authController.ts
│   │   │   ├── questionnaireController.ts
│   │   │   └── assessmentController.ts
│   │   ├── middleware/     # Express middleware
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── validation.ts
│   │   │   └── rateLimiter.ts
│   │   ├── models/         # MongoDB schemas
│   │   │   ├── User.ts
│   │   │   ├── Questionnaire.ts
│   │   │   ├── Assessment.ts
│   │   │   └── UserPreferences.ts
│   │   ├── routes/         # API routes
│   │   │   ├── auth.routes.ts
│   │   │   ├── questionnaire.routes.ts
│   │   │   └── assessment.routes.ts
│   │   ├── services/       # Business logic
│   │   │   └── AssessmentService.ts
│   │   ├── utils/          # Utility functions
│   │   │   └── errors.ts
│   │   ├── tests/          # Backend tests
│   │   ├── app.ts          # Express app setup
│   │   └── server.ts       # Server entry point
│   ├── frontend/
│   │   └── src/
│   │       ├── components/ # React components
│   │       │   ├── Auth/
│   │       │   ├── Dashboard/
│   │       │   ├── Questionnaire/
│   │       │   └── Assessment/
│   │       ├── services/   # API & offline services
│   │       │   ├── api.ts
│   │       │   └── offlineStorage.ts
│   │       ├── store/      # Redux store
│   │       │   ├── slices/
│   │       │   └── index.ts
│   │       ├── App.tsx
│   │       ├── main.tsx
│   │       └── index.css
│   └── shared/             # Shared types
│       └── types.ts
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd diet-assessment-questionnaire
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and configure the following:
```env
# Server Configuration
NODE_ENV=development
PORT=3001
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/diet-assessment

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

4. **Start MongoDB**
```bash
# Using MongoDB service
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

5. **Start the development servers**
```bash
# Start both backend and frontend
npm run dev

# Or start separately
npm run dev:backend  # Backend on http://localhost:3001
npm run dev:frontend # Frontend on http://localhost:5173
```

6. **Open your browser**
Navigate to `http://localhost:5173`

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "name": "..." },
    "token": "eyJhbGc...",
    "expiresIn": "7d"
  }
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "name": "..." },
    "token": "eyJhbGc..."
  }
}
```

#### Get Profile
```http
GET /api/v1/auth/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "...",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2025-10-03T...",
    "updatedAt": "2025-10-03T..."
  }
}
```

### Questionnaire Endpoints

#### Start Questionnaire
```http
POST /api/v1/questionnaire/start
Authorization: Bearer <token>

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "...",
    "userId": "...",
    "currentStep": 0,
    "totalSteps": 8,
    "progress": 0,
    "status": "in_progress",
    "responses": {},
    "startedAt": "2025-10-03T..."
  }
}
```

#### Save Progress
```http
PUT /api/v1/questionnaire/:id/progress
Authorization: Bearer <token>
Content-Type: application/json

{
  "responses": {
    "protein_red_meat_frequency": {
      "questionId": "protein_red_meat_frequency",
      "value": "rarely",
      "answeredAt": "2025-10-03T..."
    }
  },
  "currentStep": 1,
  "progress": 25
}

Response: 200 OK
{
  "success": true,
  "data": {
    "saved": true,
    "timestamp": "2025-10-03T...",
    "nextStep": 2
  }
}
```

#### Complete Questionnaire
```http
POST /api/v1/questionnaire/:id/complete
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "...",
    "status": "completed",
    "isComplete": true,
    "completedAt": "2025-10-03T..."
  }
}
```

### Assessment Endpoints

#### Submit Assessment
```http
POST /api/v1/assessment/submit/:questionnaireId
Authorization: Bearer <token>

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "...",
    "overallScore": 45,
    "maxScore": 100,
    "riskLevel": "medium",
    "categoryScores": [...],
    "riskFactors": [...],
    "recommendations": [...]
  }
}
```

#### Get Assessment
```http
GET /api/v1/assessment/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": { /* Assessment result */ }
}
```

#### Get Assessment Summary
```http
GET /api/v1/assessment/summary
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "totalAssessments": 5,
    "averageScore": 62.5,
    "lastAssessment": {
      "date": "2025-10-03T...",
      "score": 55.0,
      "riskLevel": "medium"
    },
    "improvement": {
      "scoreDelta": -5.0,
      "direction": "improved"
    }
  }
}
```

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

### Generate Coverage Report
```bash
npm test -- --coverage
```

### Test Structure
- **Unit Tests**: Service logic, models, and utilities
- **Integration Tests**: API endpoints with database
- **Coverage Target**: 70% minimum across all metrics

## 🏭 Production Deployment

### Build for Production
```bash
npm run build
```

This creates optimized builds in:
- `dist/backend/` - Backend build
- `dist/frontend/` - Frontend build

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb://your-production-mongo-uri
JWT_SECRET=your-very-secure-secret-key
ALLOWED_ORIGINS=https://yourdomain.com
```

### Start Production Server
```bash
npm start
```

### Deployment Recommendations

#### Docker Deployment
```dockerfile
# Dockerfile example
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

#### Cloud Platforms
- **Heroku**: Use included `Procfile`
- **AWS**: Deploy to EC2 or use Elastic Beanstalk
- **Azure**: App Service with Node.js runtime
- **Google Cloud**: App Engine or Cloud Run

#### Database
- **MongoDB Atlas**: Managed MongoDB in the cloud
- **Self-hosted**: Ensure proper backups and replication

#### Frontend
- **Vercel**: Optimal for React/Vite applications
- **Netlify**: Easy deployment with CI/CD
- **AWS S3 + CloudFront**: CDN-backed hosting

## 🔒 Security Features

### Implemented
- ✅ JWT authentication with secure token generation
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Helmet.js for security headers
- ✅ Rate limiting on API endpoints
- ✅ CORS configuration
- ✅ Input validation and sanitization
- ✅ MongoDB injection prevention
- ✅ Secure session management

### Best Practices
- Change default JWT_SECRET in production
- Use HTTPS in production
- Implement additional rate limiting for sensitive endpoints
- Regular security audits with `npm audit`
- Keep dependencies updated

## 📊 Assessment Algorithm

The risk score calculation uses a weighted system:

### Question Weights
- **High Impact (3.0-3.5)**: Processed meats, sugary drinks, fried foods
- **Medium Impact (2.0-2.5)**: Red meat frequency, whole grains, vegetables
- **Low Impact (1.5-2.0)**: Dairy, eating patterns, specific habits

### Scoring Logic
1. **Frequency Questions**: Higher frequency of unhealthy foods = higher risk
2. **Portion Questions**: Larger portions = higher risk multiplier
3. **Numeric Questions**: Distance from recommended values = risk increase
4. **Boolean Questions**: Context-dependent scoring
5. **Multiple Choice**: Variety and selection quality assessment

### Risk Levels
- **Low**: < 30% risk score
- **Medium**: 30-50% risk score
- **High**: 50-70% risk score
- **Very High**: > 70% risk score

## 🎨 UI/UX Features

### Design Principles
- **Mobile-First**: Responsive design for all screen sizes
- **Accessibility**: WCAG 2.1 compliant with keyboard navigation
- **Progressive Enhancement**: Works offline with service workers
- **Visual Feedback**: Loading states, success/error messages
- **Intuitive Navigation**: Clear progress indicators

### Components
- **Multi-step Form**: Category-based organization
- **Progress Tracking**: Visual indicators with icons
- **Auto-save**: Automatic progress persistence
- **Results Visualization**: Color-coded risk levels
- **Recommendation Cards**: Prioritized action items

## 🔄 Offline Support

### PWA Features
- **Service Worker**: Caches assets and API responses
- **IndexedDB**: Stores responses locally via localforage
- **Sync Queue**: Queues changes for sync when online
- **Network Detection**: Automatic online/offline handling

### How It Works
1. User responses saved to IndexedDB immediately
2. Changes queued for server sync
3. When online, sync queue processes automatically
4. Visual indicators show sync status

## 🐛 Troubleshooting

### Common Issues

#### MongoDB Connection Error
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

#### Port Already in Use
```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>
```

#### Dependencies Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Frontend Build Errors
```bash
# Clear Vite cache
rm -rf src/frontend/node_modules/.vite
npm run dev:frontend
```

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

For issues, questions, or contributions, please open an issue on GitHub.

## 🙏 Acknowledgments

- Nutritional guidelines based on USDA Dietary Guidelines
- Icons and design inspiration from modern health apps
- Built with modern web technologies and best practices

---

**Built with ❤️ for better health outcomes**
