# API Documentation

## Overview

The Lifestyle Assessment API provides endpoints for creating, retrieving, and managing lifestyle assessments that track diet, activity, and sleep data.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Currently, the API does not require authentication. For production use, implement JWT or OAuth2 authentication.

## Error Handling

All errors follow this format:

```json
{
  "error": "Error message",
  "status": 400
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: 
  - `X-RateLimit-Limit`: Maximum requests
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets

## Endpoints

### Create Assessment

Create a new lifestyle assessment with diet, activity, and sleep data.

**Endpoint**: `POST /lifestyle/assessment`

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "date": "2025-10-03T12:00:00.000Z",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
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
    "notes": "Had a balanced diet today"
  },
  "activity": {
    "steps": 10000,
    "exerciseDuration": 30,
    "exerciseType": "cardio",
    "intensity": "moderate",
    "sedentaryTime": 360,
    "activeMinutes": 90,
    "notes": "Morning run"
  },
  "sleep": {
    "duration": 8,
    "quality": "good",
    "bedtime": "22:30",
    "wakeTime": "06:30",
    "interruptions": 1,
    "napDuration": 0,
    "notes": "Slept well"
  }
}
```

**Success Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "assessment_1696348800000_abc123def",
    "date": "2025-10-03T12:00:00.000Z",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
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
      "activity": ["Try to reach 10,000 steps per day for optimal health"],
      "sleep": []
    },
    "createdAt": "2025-10-03T12:00:00.000Z"
  }
}
```

**Error Response** (400):
```json
{
  "error": "Validation failed",
  "errors": [
    {
      "field": "diet.waterIntake",
      "message": "Number must be less than or equal to 20"
    }
  ]
}
```

---

### Get Assessment by ID

Retrieve a specific assessment by its ID.

**Endpoint**: `GET /lifestyle/assessment/:id`

**URL Parameters**:
- `id` (required): Assessment ID

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "assessment_1696348800000_abc123def",
    "date": "2025-10-03T12:00:00.000Z",
    "diet": { ... },
    "activity": { ... },
    "sleep": { ... },
    "scores": { ... },
    "recommendations": { ... },
    "createdAt": "2025-10-03T12:00:00.000Z"
  }
}
```

**Error Response** (404):
```json
{
  "success": false,
  "error": "Assessment not found"
}
```

---

### Get All Assessments

Retrieve all assessments with optional filtering.

**Endpoint**: `GET /lifestyle/assessments`

**Query Parameters**:
- `userId` (optional): Filter by user ID
- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)
- `limit` (optional): Maximum results (default: 100)

**Example Request**:
```
GET /lifestyle/assessments?userId=550e8400-e29b-41d4-a716-446655440000&limit=10
```

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "assessment_1696348800000_abc123def",
      "date": "2025-10-03T12:00:00.000Z",
      "scores": { ... },
      ...
    },
    ...
  ],
  "count": 10
}
```

---

### Get Trends

Retrieve aggregated trend data over a time period.

**Endpoint**: `GET /lifestyle/trends`

**Query Parameters**:
- `userId` (optional): Filter by user ID
- `days` (optional): Number of days to include (default: 30)

**Example Request**:
```
GET /lifestyle/trends?userId=550e8400-e29b-41d4-a716-446655440000&days=30
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "dates": [
      "2025-10-01T00:00:00.000Z",
      "2025-10-02T00:00:00.000Z",
      "2025-10-03T00:00:00.000Z"
    ],
    "overallScores": [82, 85, 88],
    "dietScores": [85, 88, 90],
    "activityScores": [78, 80, 85],
    "sleepScores": [83, 87, 89],
    "averages": {
      "overall": 85,
      "diet": 87.67,
      "activity": 81,
      "sleep": 86.33
    }
  }
}
```

---

### Delete Assessment

Delete a specific assessment.

**Endpoint**: `DELETE /lifestyle/assessment/:id`

**URL Parameters**:
- `id` (required): Assessment ID

**Success Response** (200):
```json
{
  "success": true,
  "message": "Assessment deleted successfully"
}
```

**Error Response** (404):
```json
{
  "success": false,
  "error": "Assessment not found"
}
```

---

### Health Check

Check if the API is running.

**Endpoint**: `GET /health`

**Success Response** (200):
```json
{
  "status": "healthy",
  "timestamp": "2025-10-03T12:00:00.000Z"
}
```

## Data Models

### Assessment Object

```typescript
{
  id: string;
  date: string (ISO 8601);
  userId?: string (UUID);
  diet: DietData;
  activity: ActivityData;
  sleep: SleepData;
  scores: ScoresData;
  recommendations: RecommendationsData;
  createdAt: string (ISO 8601);
}
```

### Diet Data

```typescript
{
  waterIntake: number; // 0-20 liters
  fruits: number; // 0-20 servings
  vegetables: number; // 0-20 servings
  proteins: number; // 0-20 servings
  grains: number; // 0-20 servings
  dairy: number; // 0-20 servings
  sugaryDrinks: number; // 0-20 servings
  fastFood: number; // 0-20 servings
  meals?: number; // 0-10
  calories?: number; // 0-10000
  notes?: string; // max 500 chars
}
```

### Activity Data

```typescript
{
  steps?: number; // 0-100000
  exerciseDuration: number; // 0-1440 minutes
  exerciseType?: 'cardio' | 'strength' | 'flexibility' | 'sports' | 'mixed' | 'none';
  intensity?: 'low' | 'moderate' | 'high';
  sedentaryTime?: number; // 0-1440 minutes
  activeMinutes?: number; // 0-1440 minutes
  notes?: string; // max 500 chars
}
```

### Sleep Data

```typescript
{
  duration: number; // 0-24 hours
  quality: 'poor' | 'fair' | 'good' | 'excellent';
  bedtime?: string; // HH:MM format
  wakeTime?: string; // HH:MM format
  interruptions?: number; // 0-20
  napDuration?: number; // 0-240 minutes
  notes?: string; // max 500 chars
}
```

### Scores Data

```typescript
{
  overall: number; // 0-100
  diet: number; // 0-100
  activity: number; // 0-100
  sleep: number; // 0-100
}
```

### Recommendations Data

```typescript
{
  diet: string[];
  activity: string[];
  sleep: string[];
}
```

## Scoring Algorithm

### Overall Score

Weighted average:
- Diet: 35%
- Activity: 35%
- Sleep: 30%

### Diet Score (0-100)

- Water intake: 15 points (2L+ recommended)
- Fruits: 15 points (3+ servings recommended)
- Vegetables: 15 points (4+ servings recommended)
- Proteins: 10 points (2+ servings recommended)
- Sugary drinks: -5 points each (max -15)
- Fast food: -5 points each (max -10)
- Base: 40 points

### Activity Score (0-100)

- Steps: 30 points (10,000+ recommended)
- Exercise duration: 30 points (30+ minutes recommended)
- Intensity: 0-20 points (high=20, moderate=10, low=0)
- Sedentary time: -20 points (8+ hours sedentary)
- Base: 20 points

### Sleep Score (0-100)

- Duration: 40 points (optimal: 7-9 hours)
- Quality: 0-40 points (excellent=40, good=30, fair=15, poor=0)
- Interruptions: -5 points each (max -20)
- Base: 20 points

## Best Practices

1. **Batch Requests**: Use bulk operations when possible
2. **Caching**: Cache frequently accessed data
3. **Error Handling**: Always handle errors gracefully
4. **Validation**: Validate data on client side before sending
5. **Retry Logic**: Implement exponential backoff for failed requests
6. **Rate Limiting**: Respect rate limits and implement backoff

## Code Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

async function createAssessment() {
  try {
    const response = await axios.post('http://localhost:5000/api/lifestyle/assessment', {
      date: new Date().toISOString(),
      diet: {
        waterIntake: 2.5,
        fruits: 3,
        vegetables: 4,
        proteins: 2,
        grains: 3,
        dairy: 2,
        sugaryDrinks: 0,
        fastFood: 0
      },
      activity: {
        exerciseDuration: 30,
        intensity: 'moderate'
      },
      sleep: {
        duration: 8,
        quality: 'good'
      }
    });
    
    console.log('Assessment created:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}
```

### Python

```python
import requests
from datetime import datetime

def create_assessment():
    url = 'http://localhost:5000/api/lifestyle/assessment'
    data = {
        'date': datetime.now().isoformat(),
        'diet': {
            'waterIntake': 2.5,
            'fruits': 3,
            'vegetables': 4,
            'proteins': 2,
            'grains': 3,
            'dairy': 2,
            'sugaryDrinks': 0,
            'fastFood': 0
        },
        'activity': {
            'exerciseDuration': 30,
            'intensity': 'moderate'
        },
        'sleep': {
            'duration': 8,
            'quality': 'good'
        }
    }
    
    response = requests.post(url, json=data)
    print(response.json())
```

### cURL

```bash
curl -X POST http://localhost:5000/api/lifestyle/assessment \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-10-03T12:00:00.000Z",
    "diet": {
      "waterIntake": 2.5,
      "fruits": 3,
      "vegetables": 4,
      "proteins": 2,
      "grains": 3,
      "dairy": 2,
      "sugaryDrinks": 0,
      "fastFood": 0
    },
    "activity": {
      "exerciseDuration": 30,
      "intensity": "moderate"
    },
    "sleep": {
      "duration": 8,
      "quality": "good"
    }
  }'
```
