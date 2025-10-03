# Quick Start Guide

Get up and running with the Lifestyle Assessment Component in 5 minutes!

## Prerequisites

Ensure you have installed:
- Node.js 16 or higher
- npm 8 or higher

Check your versions:
```bash
node --version
npm --version
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

This will install all required dependencies (~50+ packages).

### 2. Set Up Environment

```bash
cp .env.example .env
```

The default settings work for local development. No changes needed!

### 3. Start Development Server

```bash
npm run dev
```

This starts both:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## First Assessment

1. Open http://localhost:3000 in your browser
2. Click "New Assessment"
3. Fill out the Diet form (all fields required)
4. Click "Next: Activity"
5. Fill out the Activity form
6. Click "Next: Sleep"
7. Fill out the Sleep form
8. Click "Complete Assessment"
9. View your results, scores, and recommendations!

## What's Next?

### View Your History
- Click "History" in the navigation
- See all your past assessments
- Delete assessments you don't need

### Track Your Trends
- Click "Trends" in the navigation
- View your progress over time
- Change the time period (7, 14, 30, or 90 days)

### Create Another Assessment
- Click "New Assessment"
- Track daily progress

## Available Scripts

```bash
# Development (runs frontend + backend)
npm run dev

# Run only frontend
npm run dev:client

# Run only backend
npm run dev:server

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Format code
npm run format
```

## Project Structure

```
/workspace
├── src/
│   ├── client/        # React frontend
│   ├── server/        # Express backend
│   └── tests/         # All tests
├── docs/              # Documentation
├── index.html         # HTML entry
└── package.json       # Dependencies
```

## API Endpoints

The backend API runs on http://localhost:5000:

- `POST /api/lifestyle/assessment` - Create assessment
- `GET /api/lifestyle/assessments` - List assessments
- `GET /api/lifestyle/trends` - Get trends
- `GET /health` - Health check

Try it:
```bash
curl http://localhost:5000/health
```

## Sample Data

Create an assessment via API:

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
      "intensity": "moderate",
      "steps": 8000
    },
    "sleep": {
      "duration": 8,
      "quality": "good"
    }
  }'
```

## Testing

Run all tests:
```bash
npm test
```

Run specific test file:
```bash
npm test -- LifestyleAssessment.test
```

Check coverage:
```bash
npm test -- --coverage
```

## Troubleshooting

### Port Already in Use

**Error**: `Port 3000/5000 is already in use`

**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill

# Kill process on port 5000
lsof -ti:5000 | xargs kill
```

### Dependencies Not Installing

**Error**: `npm install` fails

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Tests Failing

**Error**: Tests fail on first run

**Solution**:
```bash
# Clear Jest cache
npm test -- --clearCache

# Run tests again
npm test
```

### Module Not Found

**Error**: `Cannot find module 'xyz'`

**Solution**:
```bash
# Reinstall dependencies
npm install

# If still failing, install specific module
npm install xyz
```

## Common Questions

### Q: Do I need a database?
A: No! The app uses in-memory storage for development. For production, you can add PostgreSQL, MongoDB, or any database.

### Q: Can I use it without the API?
A: The frontend requires the backend API to function. Both must be running.

### Q: How do I deploy it?
A: See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment guides for Docker, Heroku, Vercel, AWS, and more.

### Q: Is it secure?
A: Yes! It includes rate limiting, input validation, security headers, and more. See [SECURITY.md](docs/SECURITY.md) for details.

### Q: Can I customize it?
A: Absolutely! The code is well-organized and easy to modify. Start by editing CSS variables or component files.

## Next Steps

1. **Read the Full Documentation**: See [README.md](README.md)
2. **Explore the API**: See [docs/API.md](docs/API.md)
3. **Deploy to Production**: See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
4. **Contribute**: See [CONTRIBUTING.md](CONTRIBUTING.md)

## Need Help?

- 📖 Read the [README.md](README.md)
- 🐛 Report bugs in Issues
- 💡 Suggest features in Issues
- 💬 Ask questions in Discussions

## Key Features

✅ **Diet Tracking** - Water, fruits, vegetables, proteins, and more
✅ **Activity Tracking** - Steps, exercise duration, intensity
✅ **Sleep Tracking** - Duration, quality, interruptions
✅ **Smart Scoring** - Evidence-based health scores (0-100)
✅ **Recommendations** - Personalized tips for improvement
✅ **Trend Charts** - Visualize progress over time
✅ **History** - View all past assessments
✅ **Responsive** - Works on mobile, tablet, desktop
✅ **Accessible** - WCAG 2.1 AA compliant
✅ **Secure** - Rate limiting, validation, security headers
✅ **Tested** - >80% code coverage

## Tips for Success

1. **Track Daily** - Best results with consistent daily assessments
2. **Be Honest** - Accurate data = better recommendations
3. **Review Trends** - Check weekly progress
4. **Follow Recommendations** - Implement suggested improvements
5. **Set Goals** - Aim for higher scores each week

## Support

- Email: support@your-domain.com
- GitHub Issues: [link]
- Documentation: [docs/](docs/)

---

Happy tracking! 🎉 Here's to better health! 💪
