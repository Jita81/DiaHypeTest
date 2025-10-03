# Verification Checklist

Use this checklist to verify that the DiaHypeTest application is properly set up and working.

## ✅ Pre-Installation Verification

- [ ] Node.js version >= 18.0.0
- [ ] npm version >= 9.0.0
- [ ] Git installed (optional)

```bash
node --version
npm --version
```

## ✅ File Structure Verification

### Backend Files
- [ ] `/workspace/backend/package.json` exists
- [ ] `/workspace/backend/tsconfig.json` exists
- [ ] `/workspace/backend/.env` exists
- [ ] `/workspace/backend/src/index.ts` exists
- [ ] `/workspace/backend/src/__tests__/` directory exists

### Frontend Files
- [ ] `/workspace/frontend/package.json` exists
- [ ] `/workspace/frontend/tsconfig.json` exists
- [ ] `/workspace/frontend/.env` exists
- [ ] `/workspace/frontend/src/App.tsx` exists
- [ ] `/workspace/frontend/src/__tests__/` directory exists

### Documentation Files
- [ ] `/workspace/README.md` exists
- [ ] `/workspace/QUICK_START.md` exists
- [ ] `/workspace/CONTRIBUTING.md` exists
- [ ] `/workspace/PROJECT_SUMMARY.md` exists

## ✅ Installation Verification

### Backend Installation
```bash
cd /workspace/backend
npm install
```

Expected output:
- [ ] No errors during installation
- [ ] `node_modules/` directory created
- [ ] All dependencies installed

### Frontend Installation
```bash
cd /workspace/frontend
npm install
```

Expected output:
- [ ] No errors during installation
- [ ] `node_modules/` directory created
- [ ] All dependencies installed

## ✅ Build Verification

### Backend Build
```bash
cd /workspace/backend
npm run build
```

Expected output:
- [ ] TypeScript compilation successful
- [ ] `dist/` directory created
- [ ] No compilation errors

### Frontend Build
```bash
cd /workspace/frontend
npm run build
```

Expected output:
- [ ] Vite build successful
- [ ] `dist/` directory created
- [ ] No build errors

## ✅ Test Verification

### Backend Tests
```bash
cd /workspace/backend
npm test
```

Expected output:
- [ ] All tests pass
- [ ] Coverage >= 80%
- [ ] No test failures

### Frontend Tests
```bash
cd /workspace/frontend
npm test
```

Expected output:
- [ ] All tests pass
- [ ] No test failures

## ✅ Runtime Verification

### Backend Server
```bash
cd /workspace/backend
npm run dev
```

Expected output:
- [ ] Server starts on port 3001
- [ ] No startup errors
- [ ] Database initialized
- [ ] Logs directory created

Verify:
- [ ] `http://localhost:3001/health` returns `{"status":"healthy",...}`
- [ ] `http://localhost:3001/api/questionnaire` returns questionnaire data

### Frontend Server
```bash
cd /workspace/frontend
npm run dev
```

Expected output:
- [ ] Vite dev server starts on port 3000
- [ ] No startup errors
- [ ] Local URL displayed

Verify:
- [ ] `http://localhost:3000` loads the application
- [ ] Questionnaire UI is visible
- [ ] No console errors in browser

## ✅ Functional Verification

### User Flow Test

1. **Load Application**
   - [ ] Navigate to `http://localhost:3000`
   - [ ] Page loads without errors
   - [ ] Title "Diet & Lifestyle Risk Assessment" visible

2. **View Questionnaire**
   - [ ] All 20 questions are displayed
   - [ ] Questions grouped into 4 categories
   - [ ] Progress bar shows 0%

3. **Answer Questions**
   - [ ] Can select radio button options
   - [ ] Progress bar updates as answers are selected
   - [ ] Required indicators (*) visible

4. **Submit Assessment**
   - [ ] Submit button enabled when all required questions answered
   - [ ] Click "Submit Assessment" button
   - [ ] Loading state displayed

5. **View Results**
   - [ ] Results page loads
   - [ ] Overall risk level displayed
   - [ ] Risk score (0-100) shown
   - [ ] Category breakdown visible
   - [ ] Recommendations displayed
   - [ ] Action buttons visible

6. **Reset Assessment**
   - [ ] Click "Take Assessment Again"
   - [ ] Confirmation dialog appears
   - [ ] Returns to empty questionnaire

## ✅ API Endpoint Verification

Test with curl or browser:

### Health Check
```bash
curl http://localhost:3001/health
```
- [ ] Returns status: healthy

### Get Questionnaire
```bash
curl http://localhost:3001/api/questionnaire
```
- [ ] Returns metadata and questions

### Submit (Manual Test via Frontend)
- [ ] Submitting via UI creates assessment
- [ ] Returns assessment result with ID

### Get Assessment
```bash
# Replace {id} with actual assessment ID
curl http://localhost:3001/api/questionnaire/assessment/{id}
```
- [ ] Returns specific assessment

### Get Statistics
```bash
curl http://localhost:3001/api/questionnaire/statistics
```
- [ ] Returns statistics object

## ✅ Code Quality Verification

### Backend Linting
```bash
cd /workspace/backend
npm run lint
```
- [ ] No linting errors

### Frontend Linting
```bash
cd /workspace/frontend
npm run lint
```
- [ ] No linting errors

## ✅ Security Verification

### Headers Check
```bash
curl -I http://localhost:3001/health
```

Expected headers:
- [ ] `X-Content-Type-Options: nosniff`
- [ ] `X-Frame-Options: SAMEORIGIN`
- [ ] Content-Security-Policy header present

### Rate Limiting
Make 101 requests rapidly:
- [ ] Request #101+ returns 429 Too Many Requests

### Input Validation
Submit invalid data:
- [ ] Invalid JSON returns 400
- [ ] Missing required fields returns 400
- [ ] Invalid field types return 400

## ✅ Accessibility Verification

### Keyboard Navigation
- [ ] Can tab through all questions
- [ ] Can select options with keyboard
- [ ] Focus indicators visible
- [ ] Can submit with keyboard

### Screen Reader
- [ ] All questions have proper labels
- [ ] ARIA attributes present
- [ ] Error messages announced
- [ ] Progress updates announced

### Color Contrast
- [ ] Text readable against backgrounds
- [ ] Meets WCAG AA standards
- [ ] Links distinguishable

## ✅ Browser Compatibility

Test in multiple browsers:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)

## ✅ Responsive Design

Test at different screen sizes:
- [ ] Mobile (320px - 480px)
- [ ] Tablet (481px - 768px)
- [ ] Desktop (769px+)

## ✅ Performance Verification

### Frontend Performance
- [ ] Initial load < 3 seconds
- [ ] No layout shifts
- [ ] Smooth interactions

### Backend Performance
- [ ] API responses < 500ms
- [ ] Database queries optimized
- [ ] No memory leaks

## ✅ Error Handling Verification

### Network Errors
- [ ] Backend offline shows error message
- [ ] Retry functionality works
- [ ] User-friendly error messages

### Validation Errors
- [ ] Missing answers highlighted
- [ ] Clear error messages
- [ ] Scroll to first error

### Server Errors
- [ ] 500 errors handled gracefully
- [ ] No sensitive information exposed
- [ ] User sees helpful message

## 📋 Summary

Total Checks: ~100+

When all items are checked:
- ✅ Application is fully functional
- ✅ All features working as expected
- ✅ Production-ready deployment possible

## 🚨 Common Issues & Solutions

### Issue: Port already in use
**Solution:** Change port in `.env` file or stop conflicting process

### Issue: Database errors
**Solution:** Delete `backend/data/*.db` and restart

### Issue: Module not found
**Solution:** Run `npm install` in affected directory

### Issue: TypeScript errors
**Solution:** Run `npm run build` to see detailed errors

### Issue: Tests failing
**Solution:** Check test output, ensure dependencies installed

## ✅ Final Verification

Once all checks pass:
- [ ] Application is ready for use
- [ ] Can be deployed to production
- [ ] All features functional
- [ ] Code quality high
- [ ] Documentation complete

**Status:** ✅ VERIFIED / ⚠️ NEEDS ATTENTION / ❌ FAILED

---

**Last Updated:** $(date)
**Verified By:** _____________
**Notes:** _________________________________
