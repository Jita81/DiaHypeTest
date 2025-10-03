# Quick Start Guide

Get the Diet Assessment Questionnaire up and running in 5 minutes!

## Prerequisites

Make sure you have:
- **Node.js** v18 or higher
- **MongoDB** v6 or higher
- **npm** or **yarn**

Check versions:
```bash
node --version  # Should be v18+
npm --version
mongod --version
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

This installs all required packages for both backend and frontend.

### 2. Set Up Environment

The `.env` file is already configured with development defaults. You can use it as-is or customize:

```bash
# View current configuration
cat .env

# Optional: Customize settings
nano .env
```

### 3. Start MongoDB

#### Option A: Local MongoDB
```bash
# Start MongoDB service
sudo systemctl start mongod

# Or if using MongoDB Community Edition
mongod --dbpath ~/data/db
```

#### Option B: Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

#### Option C: MongoDB Atlas (Cloud)
1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### 4. Start the Application

```bash
npm run dev
```

This starts both backend and frontend:
- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:5173

## First Steps

### 1. Open the Application

Navigate to http://localhost:5173

### 2. Create an Account

- Click "Sign up"
- Enter your details:
  - Name: Your Name
  - Email: your@email.com
  - Password: At least 8 characters
- Click "Create Account"

### 3. Start Assessment

- Click "Start Assessment" button
- Answer questions across 8 categories
- Your progress auto-saves

### 4. View Results

After completing all questions:
- Click "Complete & Get Results"
- View your risk assessment
- Review personalized recommendations

## Testing the API

### Using cURL

```bash
# Register a user
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Using Postman

1. Import the API collection (if available)
2. Or manually create requests:
   - Base URL: `http://localhost:3001/api/v1`
   - Add endpoints from [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### Health Check

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-03T...",
  "uptime": 123.456,
  "environment": "development"
}
```

## Common Issues & Solutions

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=3002
```

### MongoDB Connection Error

```bash
# Check if MongoDB is running
sudo systemctl status mongod

# View MongoDB logs
sudo journalctl -u mongod

# Restart MongoDB
sudo systemctl restart mongod
```

### Module Not Found

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Frontend Build Error

```bash
# Clear Vite cache
rm -rf src/frontend/node_modules/.vite

# Restart dev server
npm run dev:frontend
```

## Development Workflow

### Run Backend Only

```bash
npm run dev:backend
```

### Run Frontend Only

```bash
npm run dev:frontend
```

### Run Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm test -- --coverage
```

### Lint Code

```bash
npm run lint

# Auto-fix issues
npm run lint:fix
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
diet-assessment-questionnaire/
├── src/
│   ├── backend/     # Express API
│   ├── frontend/    # React app
│   └── shared/      # Shared types
├── .env             # Environment config
├── package.json     # Dependencies
└── README.md        # Full documentation
```

## Key Features to Try

1. **Multi-step Form**: Navigate through 8 categories
2. **Auto-save**: Responses save automatically
3. **Offline Mode**: Turn off network and continue
4. **Progress Tracking**: Visual indicators show completion
5. **Risk Assessment**: Calculated scores with color coding
6. **Recommendations**: Personalized action items

## Next Steps

- Read [README.md](./README.md) for detailed documentation
- Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API reference
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
- See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

## Getting Help

- Check documentation files
- Review code comments
- Open an issue on GitHub
- Contact maintainers

## Quick Commands Reference

```bash
# Development
npm run dev              # Start full stack
npm run dev:backend      # Backend only
npm run dev:frontend     # Frontend only

# Testing
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:integration # Integration tests

# Production
npm run build            # Build for production
npm start                # Start production server

# Code Quality
npm run lint             # Check code
npm run lint:fix         # Fix issues
```

---

**Ready to start building?** 🚀

Run `npm run dev` and visit http://localhost:5173
