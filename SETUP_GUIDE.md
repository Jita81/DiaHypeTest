# Sleep Assessment - Complete Setup Guide

This guide will walk you through setting up the Sleep Assessment application from scratch.

## Prerequisites Check

Before you begin, ensure you have:
- [ ] Python 3.8 or higher installed
- [ ] Node.js 16 or higher installed
- [ ] pip (Python package manager)
- [ ] npm or yarn (Node package manager)
- [ ] A terminal/command prompt
- [ ] A code editor (VS Code recommended)

## Step-by-Step Installation

### Part 1: Backend Setup (5 minutes)

#### 1.1 Navigate to Backend Directory
```bash
cd backend
```

#### 1.2 Create Virtual Environment
**On macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**On Windows (Command Prompt):**
```bash
python -m venv venv
venv\Scripts\activate
```

**On Windows (PowerShell):**
```bash
python -m venv venv
venv\Scripts\Activate.ps1
```

You should see `(venv)` appear in your terminal prompt.

#### 1.3 Install Python Dependencies
```bash
pip install -r requirements.txt
```

This will install:
- FastAPI (web framework)
- SQLAlchemy (database ORM)
- pytest (testing)
- And other required packages

#### 1.4 Verify Backend Installation
```bash
python -c "import fastapi; print('FastAPI installed successfully!')"
```

#### 1.5 Start Backend Server
```bash
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

✅ **Backend is running!** Open http://localhost:8000/docs in your browser to see the API documentation.

Keep this terminal window open and running.

### Part 2: Frontend Setup (5 minutes)

#### 2.1 Open New Terminal Window
Keep the backend running and open a **new terminal window**.

#### 2.2 Navigate to Frontend Directory
```bash
cd frontend
```

#### 2.3 Install Node Dependencies
```bash
npm install
```

This will install:
- React and React DOM
- TypeScript
- Vite (build tool)
- Recharts (charts library)
- And other required packages

This may take a few minutes.

#### 2.4 Create Environment File (Optional)
```bash
# Copy example env file
cp ../.env.example .env.local
```

Default API URL is `http://localhost:8000`, so this step is optional.

#### 2.5 Start Frontend Server
```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

✅ **Frontend is running!** Open http://localhost:3000 in your browser.

### Part 3: First Time Usage (2 minutes)

#### 3.1 Create Your Account
1. Open http://localhost:3000 in your browser
2. Click "Sign up" link
3. Fill in the registration form:
   - Email: your@email.com
   - Username: your choice
   - Password: at least 8 characters
4. Click "Create Account"

You'll be automatically logged in and redirected to the dashboard.

#### 3.2 Log Your First Sleep Session
1. Click "Log Sleep" button
2. Fill in the form:
   - Bed Time: When you went to bed
   - Wake Time: When you woke up
   - Sleep Quality: Rate 1-10
   - Mood Rating: Rate 1-10 (optional)
   - Energy Level: Rate 1-10 (optional)
   - Notes: Any additional comments (optional)
3. Click "Create Session"

#### 3.3 Explore Features
- **Dashboard**: Overview of your sleep data
- **Sleep Log**: View and manage all sleep sessions
- **Analysis**: View charts and trends (needs 2+ sessions)
- **Insights**: Get health recommendations (needs 3+ sessions)

## Troubleshooting

### Backend Issues

**Problem: `python: command not found`**
- Solution: Try `python3` instead of `python`

**Problem: `pip: command not found`**
- Solution: Try `pip3` instead of `pip`, or reinstall Python

**Problem: Port 8000 already in use**
- Solution: Kill the process using port 8000
  ```bash
  # On macOS/Linux
  lsof -ti:8000 | xargs kill -9
  
  # On Windows
  netstat -ano | findstr :8000
  taskkill /PID <PID> /F
  ```

**Problem: Database errors**
- Solution: Delete `sleep_assessment.db` and restart the backend

### Frontend Issues

**Problem: `npm: command not found`**
- Solution: Install Node.js from https://nodejs.org/

**Problem: Port 3000 already in use**
- Solution: Vite will automatically use the next available port (5173)

**Problem: Cannot connect to backend**
- Solution: Ensure backend is running on port 8000

**Problem: Module not found errors**
- Solution: Delete `node_modules` and `package-lock.json`, then run `npm install` again

### General Issues

**Problem: CORS errors in browser console**
- Solution: Ensure both frontend and backend are running
- Check CORS settings in `backend/main.py`

**Problem: Authentication errors**
- Solution: Logout and login again, or clear browser local storage

## Running Tests

### Backend Tests
```bash
cd backend
pytest -v
```

Expected output: All tests should pass ✅

### Frontend Tests
```bash
cd frontend
npm test
```

## Stopping the Application

1. In the backend terminal: Press `Ctrl+C`
2. In the frontend terminal: Press `Ctrl+C`
3. Deactivate Python virtual environment: `deactivate`

## Next Steps

1. **Add More Data**: Log several sleep sessions to see trends
2. **Explore Analysis**: View charts showing your sleep patterns
3. **Get Insights**: Receive personalized health recommendations
4. **Customize**: Modify the code to fit your needs

## System Requirements

- **RAM**: Minimum 2GB, 4GB recommended
- **Disk Space**: ~500MB for dependencies
- **Internet**: Required for initial setup (downloading packages)

## Development Tools (Optional)

Recommended VS Code extensions:
- Python (Microsoft)
- Pylance (Microsoft)
- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)

## Additional Resources

- **API Documentation**: http://localhost:8000/docs
- **React Documentation**: https://react.dev/
- **FastAPI Documentation**: https://fastapi.tiangolo.com/
- **TypeScript Documentation**: https://www.typescriptlang.org/docs/

## Support

If you encounter issues:
1. Check the console/terminal for error messages
2. Review the troubleshooting section above
3. Check the API documentation at http://localhost:8000/docs
4. Review the main README.md for detailed information

## Quick Reference

### Backend
```bash
cd backend
source venv/bin/activate  # Activate venv
python main.py             # Start server
pytest -v                  # Run tests
deactivate                 # Exit venv
```

### Frontend
```bash
cd frontend
npm run dev    # Start dev server
npm run build  # Build for production
npm test       # Run tests
```

---

**You're all set! Happy sleep tracking! 😴**
