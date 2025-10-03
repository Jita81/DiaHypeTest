# Quick Start Guide

Get DiaHypeTest up and running in 5 minutes!

## Prerequisites Check

```bash
# Verify Node.js version (should be >= 18.0.0)
node --version

# Verify npm version (should be >= 9.0.0)
npm --version
```

## Installation & Setup

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Running the Application

### Option 1: Using Two Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend will start at `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend will start at `http://localhost:3000`

### Option 2: Using Background Process

```bash
# Start backend in background
cd backend
npm run dev &

# Start frontend
cd ../frontend
npm run dev
```

## Verify Installation

1. Open browser to `http://localhost:3000`
2. You should see the Diet Assessment Questionnaire
3. Backend health check: `http://localhost:3001/health`

## Run Tests

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Common Issues

### Port Already in Use

If port 3001 or 3000 is already in use:

```bash
# Backend: Edit backend/.env
PORT=3002

# Frontend: The dev server will auto-increment if 3000 is busy
```

### Database Errors

```bash
# Delete and recreate the database
rm -rf backend/data/*.db

# Restart the backend server
cd backend
npm run dev
```

### Module Not Found

```bash
# Clean install all dependencies
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [API Documentation](README.md#api-documentation) for endpoint details
- Review [Security](README.md#security) section for production deployment

## Support

Having issues? Check:
1. All prerequisites are installed
2. You're in the correct directory
3. Environment files (.env) are present
4. Ports 3000 and 3001 are available

Still stuck? Open an issue with:
- Error message
- Node version
- Operating system
- Steps to reproduce
