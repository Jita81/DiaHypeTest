# API Documentation

Complete API reference for the Diet Assessment Questionnaire System.

## Base URL

```
Development: http://localhost:3001/api/v1
Production: https://your-domain.com/api/v1
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* Response data */ },
  "timestamp": "2025-10-03T12:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": [ /* Optional validation errors */ ],
  "timestamp": "2025-10-03T12:00:00.000Z"
}
```

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Assessment Submission**: 10 requests per hour

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "createdAt": "2025-10-03T12:00:00.000Z",
      "updatedAt": "2025-10-03T12:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "7d"
  }
}
```

**Errors:**
- `400`: Validation error (invalid email, short password, etc.)
- `409`: Email already exists

---

#### POST /auth/login
Authenticate and receive access token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "createdAt": "2025-10-03T12:00:00.000Z",
      "updatedAt": "2025-10-03T12:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "7d"
  }
}
```

**Errors:**
- `401`: Invalid credentials

---

#### GET /auth/profile
Get current user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2025-10-03T12:00:00.000Z",
    "updatedAt": "2025-10-03T12:00:00.000Z"
  }
}
```

**Errors:**
- `401`: Not authenticated

---

### Questionnaire

#### GET /questionnaire/questions
Get all questionnaire questions.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "id": "protein_red_meat_frequency",
        "category": "proteins",
        "type": "frequency",
        "text": "How often do you consume red meat?",
        "description": "Include all forms: fresh, processed, and in prepared meals",
        "required": true,
        "weight": 3.0,
        "options": ["never", "rarely", "1-2_per_week", "..."]
      }
    ],
    "totalSteps": 8
  }
}
```

---

#### POST /questionnaire/start
Start a new questionnaire or continue existing one.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `201 Created` or `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "currentStep": 0,
    "totalSteps": 8,
    "progress": 0,
    "status": "in_progress",
    "responses": {},
    "isComplete": false,
    "startedAt": "2025-10-03T12:00:00.000Z",
    "lastSaved": "2025-10-03T12:00:00.000Z"
  }
}
```

---

#### PUT /questionnaire/:id/progress
Save questionnaire progress.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "responses": {
    "protein_red_meat_frequency": {
      "questionId": "protein_red_meat_frequency",
      "value": "rarely",
      "answeredAt": "2025-10-03T12:00:00.000Z"
    },
    "protein_red_meat_portion": {
      "questionId": "protein_red_meat_portion",
      "value": "small",
      "answeredAt": "2025-10-03T12:05:00.000Z"
    }
  },
  "currentStep": 1,
  "progress": 12.5
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "saved": true,
    "timestamp": "2025-10-03T12:05:30.000Z",
    "nextStep": 2
  }
}
```

**Errors:**
- `400`: Invalid questionnaire ID or data
- `404`: Questionnaire not found

---

#### POST /questionnaire/:id/complete
Mark questionnaire as completed.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "status": "completed",
    "isComplete": true,
    "progress": 100,
    "completedAt": "2025-10-03T12:30:00.000Z"
  }
}
```

**Errors:**
- `400`: Missing required questions
- `404`: Questionnaire not found

---

#### GET /questionnaire/history
Get user's questionnaire history.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "items": [ /* Array of questionnaires */ ],
    "total": 15,
    "page": 1,
    "pageSize": 10,
    "totalPages": 2
  }
}
```

---

### Assessment

#### POST /assessment/submit/:questionnaireId
Submit questionnaire for assessment calculation.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "questionnaireId": "507f1f77bcf86cd799439012",
    "overallScore": 45.5,
    "maxScore": 100,
    "riskLevel": "medium",
    "categoryScores": [
      {
        "category": "proteins",
        "score": 25.0,
        "maxScore": 50,
        "percentage": 50.0,
        "riskLevel": "medium"
      }
    ],
    "riskFactors": [
      {
        "category": "proteins",
        "level": "high",
        "score": 35.0,
        "maxScore": 50,
        "details": "High consumption of red and processed meats",
        "concerns": ["High processed meat consumption"]
      }
    ],
    "recommendations": [
      {
        "id": "rec_proteins_0",
        "category": "proteins",
        "priority": "high",
        "title": "Optimize Protein Sources",
        "description": "Choose lean, varied protein sources for better health",
        "actionItems": [
          "Limit red meat to 1-2 times per week",
          "Avoid or eliminate processed meats",
          "Include fish 2-3 times per week"
        ],
        "resources": ["American Heart Association protein guidelines"]
      }
    ],
    "completedAt": "2025-10-03T12:30:00.000Z",
    "version": "1.0.0"
  }
}
```

**Errors:**
- `400`: Questionnaire not completed or already submitted
- `404`: Questionnaire not found

---

#### GET /assessment/:id
Get specific assessment results.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": { /* Full assessment result */ }
}
```

**Errors:**
- `404`: Assessment not found

---

#### GET /assessment/summary
Get user's assessment summary.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalAssessments": 5,
    "averageScore": 62.5,
    "lastAssessment": {
      "date": "2025-10-03T12:30:00.000Z",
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

---

#### GET /assessment/history
Get user's assessment history.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "items": [ /* Array of assessments */ ],
    "total": 5,
    "page": 1,
    "pageSize": 10,
    "totalPages": 1
  }
}
```

---

#### GET /assessment/compare
Compare two assessments.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `assessment1Id`: First assessment ID
- `assessment2Id`: Second assessment ID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "assessment1": { /* Full assessment 1 */ },
    "assessment2": { /* Full assessment 2 */ },
    "comparison": {
      "overall": {
        "score": 5.0,
        "percentage": 10.0,
        "riskLevelChange": {
          "from": "high",
          "to": "medium"
        }
      },
      "categories": [ /* Category comparisons */ ]
    }
  }
}
```

**Errors:**
- `400`: Missing or invalid assessment IDs
- `404`: One or both assessments not found

---

## Error Codes

| Code | Description |
|------|-------------|
| 400  | Bad Request - Invalid input data |
| 401  | Unauthorized - Authentication required or failed |
| 403  | Forbidden - Insufficient permissions |
| 404  | Not Found - Resource doesn't exist |
| 409  | Conflict - Resource already exists |
| 429  | Too Many Requests - Rate limit exceeded |
| 500  | Internal Server Error - Server malfunction |

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Get Profile
```bash
curl -X GET http://localhost:3001/api/v1/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Testing with Postman

1. Import the API endpoints as a Postman collection
2. Set up an environment variable for `baseUrl` and `token`
3. Use Pre-request Scripts for automatic token management
4. Test all endpoints systematically

---

**Version:** 1.0.0  
**Last Updated:** October 3, 2025
