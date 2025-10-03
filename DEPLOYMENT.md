# Deployment Guide

This guide covers deployment options for the DiaHypeTest application.

## 📋 Pre-Deployment Checklist

### Backend
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations ready (if using database)
- [ ] CORS origins updated for production
- [ ] Secret key generated and secured
- [ ] Rate limiting implemented
- [ ] Logging configured
- [ ] Health check endpoint working

### Frontend
- [ ] All tests passing
- [ ] Production build successful
- [ ] API URL configured for production
- [ ] Environment variables set
- [ ] Assets optimized
- [ ] Browser compatibility tested
- [ ] Accessibility tested
- [ ] Performance optimized

## 🚀 Deployment Options

### Option 1: Docker Deployment

#### Backend Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY backend/app ./app

# Expose port
EXPOSE 8000

# Run application
CMD ["gunicorn", "app.main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000"]
```

#### Frontend Dockerfile

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

# Install dependencies
COPY frontend/package*.json ./
RUN npm ci

# Build application
COPY frontend/ .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - SECRET_KEY=${SECRET_KEY}
      - CORS_ORIGINS=${CORS_ORIGINS}
    depends_on:
      - db

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run with:
```bash
docker-compose up -d
```

### Option 2: Platform as a Service (PaaS)

#### Backend on Heroku

1. **Create Heroku app:**
   ```bash
   heroku create diahypetest-api
   ```

2. **Add Procfile:**
   ```
   web: gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

3. **Set environment variables:**
   ```bash
   heroku config:set SECRET_KEY=your-secret-key
   heroku config:set CORS_ORIGINS=https://diahypetest.com
   ```

4. **Deploy:**
   ```bash
   git subtree push --prefix backend heroku main
   ```

#### Frontend on Vercel

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   cd frontend
   vercel --prod
   ```

3. **Configure environment:**
   - Add `VITE_API_URL` in Vercel dashboard
   - Set production API URL

#### Frontend on Netlify

1. **Create netlify.toml:**
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Deploy:**
   ```bash
   cd frontend
   netlify deploy --prod
   ```

### Option 3: Cloud Platforms

#### AWS Deployment

**Backend on Elastic Beanstalk:**

1. Install EB CLI:
   ```bash
   pip install awsebcli
   ```

2. Initialize:
   ```bash
   cd backend
   eb init -p python-3.11 diahypetest-api
   ```

3. Create environment:
   ```bash
   eb create production
   ```

4. Deploy:
   ```bash
   eb deploy
   ```

**Frontend on S3 + CloudFront:**

1. Build application:
   ```bash
   cd frontend
   npm run build
   ```

2. Create S3 bucket:
   ```bash
   aws s3 mb s3://diahypetest-frontend
   ```

3. Upload files:
   ```bash
   aws s3 sync dist/ s3://diahypetest-frontend --acl public-read
   ```

4. Create CloudFront distribution pointing to S3

#### Google Cloud Platform

**Backend on Cloud Run:**

1. Build container:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT_ID/diahypetest-api
   ```

2. Deploy:
   ```bash
   gcloud run deploy diahypetest-api \
     --image gcr.io/PROJECT_ID/diahypetest-api \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

**Frontend on Firebase Hosting:**

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Initialize:
   ```bash
   cd frontend
   firebase init hosting
   ```

3. Deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

## 🔒 Security Considerations

### HTTPS/TLS
- **Required**: Always use HTTPS in production
- Use Let's Encrypt for free certificates
- Configure automatic renewal

### Environment Variables
```bash
# Backend (.env)
SECRET_KEY=<strong-random-key>
DATABASE_URL=<production-database-url>
CORS_ORIGINS=https://yourdomain.com
ENVIRONMENT=production

# Frontend (.env.production)
VITE_API_URL=https://api.yourdomain.com/api/v1
```

### CORS Configuration
```python
# app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],  # Specific domain
    allow_credentials=True,
    allow_methods=["GET", "POST"],  # Limit methods
    allow_headers=["*"],
)
```

### Rate Limiting
```python
# Install slowapi
pip install slowapi

# Add to main.py
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/api/v1/activity/assess")
@limiter.limit("10/minute")
async def assess_activity(...):
    ...
```

## 📊 Monitoring

### Application Monitoring

**Backend:**
```python
# Add health check with detailed status
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "version": "1.0.0"
    }
```

**Frontend:**
```typescript
// Error tracking
window.onerror = (message, source, lineno, colno, error) => {
  // Send to monitoring service
  console.error('Error:', { message, source, lineno, colno, error });
};
```

### Recommended Services
- **Application Monitoring**: New Relic, Datadog, Sentry
- **Uptime Monitoring**: UptimeRobot, Pingdom
- **Log Management**: Loggly, Papertrail, CloudWatch

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      
      - name: Run backend tests
        run: |
          cd backend
          pip install -r requirements.txt
          pytest
      
      - name: Set up Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Run frontend tests
        run: |
          cd frontend
          npm ci
          npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "diahypetest-api"
          heroku_email: "your@email.com"

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID}}
          vercel-project-id: ${{ secrets.PROJECT_ID}}
          vercel-args: '--prod'
```

## 📈 Scaling Considerations

### Backend Scaling
- Use load balancer (nginx, AWS ALB)
- Horizontal scaling with multiple workers
- Database connection pooling
- Caching layer (Redis)
- CDN for static assets

### Frontend Scaling
- CDN distribution (CloudFlare, AWS CloudFront)
- Gzip/Brotli compression
- Image optimization
- Code splitting
- Lazy loading

## 🔧 Maintenance

### Database Backups
```bash
# PostgreSQL backup
pg_dump -h hostname -U username -d database > backup.sql

# Automated daily backups
0 2 * * * pg_dump -h hostname -U username -d database > /backups/db_$(date +\%Y\%m\%d).sql
```

### Log Rotation
```bash
# logrotate config
/var/log/diahypetest/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
}
```

### Update Dependencies
```bash
# Backend
pip list --outdated
pip install --upgrade package-name

# Frontend
npm outdated
npm update
```

## 📝 Post-Deployment

### Verification Checklist
- [ ] Application loads correctly
- [ ] API endpoints responding
- [ ] HTTPS working
- [ ] Forms submitting successfully
- [ ] Error handling working
- [ ] Monitoring active
- [ ] Logs being collected
- [ ] Backups configured
- [ ] Performance acceptable
- [ ] Accessibility maintained

### Performance Testing
```bash
# Load testing with Apache Bench
ab -n 1000 -c 10 https://api.yourdomain.com/api/health

# Frontend performance
lighthouse https://yourdomain.com --output html --output-path ./report.html
```

## 🆘 Troubleshooting

### Common Issues

**CORS errors:**
- Check CORS_ORIGINS environment variable
- Verify API URL in frontend

**Database connection:**
- Verify DATABASE_URL format
- Check firewall rules
- Confirm database credentials

**Build failures:**
- Check Node/Python versions
- Clear npm/pip cache
- Verify all dependencies installed

## 📧 Support

For deployment assistance:
- Open an issue on GitHub
- Check deployment logs
- Review platform documentation

---

**Remember**: Always test deployments in a staging environment before production!
