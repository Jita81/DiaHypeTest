# Deployment Guide

This guide covers various deployment options for the Sleep Assessment application.

## Table of Contents
- [Docker Deployment](#docker-deployment)
- [Manual Deployment](#manual-deployment)
- [Cloud Platforms](#cloud-platforms)
- [Environment Variables](#environment-variables)
- [Security Checklist](#security-checklist)

---

## Docker Deployment

The easiest way to deploy is using Docker.

### Prerequisites
- Docker installed
- Docker Compose installed

### Quick Start

1. **Clone the repository**
```bash
git clone <repository-url>
cd sleep-assessment
```

2. **Set environment variables**
```bash
cp .env.example .env
# Edit .env and set your SECRET_KEY
```

3. **Build and run with Docker Compose**
```bash
docker-compose up -d
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

5. **View logs**
```bash
docker-compose logs -f
```

6. **Stop the application**
```bash
docker-compose down
```

### Production Docker Setup

For production, modify `docker-compose.yml`:

```yaml
services:
  backend:
    image: your-registry/sleep-backend:latest
    restart: always
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - DATABASE_URL=${DATABASE_URL}
    # Remove volumes for production
    command: uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4

  frontend:
    image: your-registry/sleep-frontend:latest
    restart: always
    # Remove volumes for production
```

Build and push images:
```bash
docker build -t your-registry/sleep-backend:latest ./backend
docker build -t your-registry/sleep-frontend:latest ./frontend
docker push your-registry/sleep-backend:latest
docker push your-registry/sleep-frontend:latest
```

---

## Manual Deployment

### Backend Deployment

#### Using Uvicorn with Gunicorn (Recommended)

1. **Install production dependencies**
```bash
cd backend
pip install gunicorn
```

2. **Create systemd service** (Linux)
```bash
sudo nano /etc/systemd/system/sleep-backend.service
```

```ini
[Unit]
Description=Sleep Assessment Backend
After=network.target

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/var/www/sleep-backend
Environment="PATH=/var/www/sleep-backend/venv/bin"
Environment="SECRET_KEY=your-secret-key"
ExecStart=/var/www/sleep-backend/venv/bin/gunicorn main:app \
    --workers 4 \
    --worker-class uvicorn.workers.UvicornWorker \
    --bind 0.0.0.0:8000

[Install]
WantedBy=multi-user.target
```

3. **Enable and start service**
```bash
sudo systemctl enable sleep-backend
sudo systemctl start sleep-backend
sudo systemctl status sleep-backend
```

#### Using Nginx as Reverse Proxy

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Frontend Deployment

#### Build for Production

```bash
cd frontend
npm run build
```

The `dist/` folder contains the production build.

#### Deploy to Static Hosting

**Option 1: Nginx**
```bash
sudo cp -r dist/* /var/www/html/
```

Nginx config:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Option 2: Apache**
```apache
<VirtualHost *:80>
    ServerName yourdomain.com
    DocumentRoot /var/www/html
    
    <Directory /var/www/html>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
</VirtualHost>
```

---

## Cloud Platforms

### Deploy to Heroku

#### Backend
```bash
cd backend
heroku create sleep-backend
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set SECRET_KEY=your-secret-key
git subtree push --prefix backend heroku main
```

#### Frontend
```bash
cd frontend
heroku create sleep-frontend
heroku buildpacks:add heroku/nodejs
git subtree push --prefix frontend heroku main
```

### Deploy to Railway

1. Connect your GitHub repository
2. Create two services: backend and frontend
3. Set environment variables
4. Deploy automatically on push

### Deploy to Vercel (Frontend)

```bash
cd frontend
vercel --prod
```

### Deploy to DigitalOcean App Platform

1. Create new app from GitHub
2. Add two components:
   - Backend: Python service
   - Frontend: Static site
3. Configure environment variables
4. Deploy

### Deploy to AWS

#### Using Elastic Beanstalk

1. **Backend**
```bash
cd backend
eb init -p python-3.11 sleep-backend
eb create production
eb setenv SECRET_KEY=your-secret-key
eb deploy
```

2. **Frontend (S3 + CloudFront)**
```bash
cd frontend
npm run build
aws s3 sync dist/ s3://your-bucket-name
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

---

## Environment Variables

### Backend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `SECRET_KEY` | JWT secret key | Yes | - |
| `DATABASE_URL` | Database connection string | No | sqlite:///./sleep_assessment.db |
| `CORS_ORIGINS` | Allowed CORS origins | No | ["http://localhost:3000"] |
| `TOKEN_EXPIRE_MINUTES` | JWT expiration time | No | 10080 (7 days) |

### Frontend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_URL` | Backend API URL | No | http://localhost:8000 |

### Setting Environment Variables

**Linux/Mac:**
```bash
export SECRET_KEY="your-secret-key"
export DATABASE_URL="postgresql://user:pass@localhost/dbname"
```

**Windows (PowerShell):**
```powershell
$env:SECRET_KEY="your-secret-key"
$env:DATABASE_URL="postgresql://user:pass@localhost/dbname"
```

**Docker Compose:**
```yaml
environment:
  - SECRET_KEY=${SECRET_KEY}
  - DATABASE_URL=${DATABASE_URL}
```

---

## Security Checklist

Before deploying to production:

### Backend Security

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Use PostgreSQL or MySQL instead of SQLite
- [ ] Enable HTTPS/SSL
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable logging and monitoring
- [ ] Use environment variables for sensitive data
- [ ] Set `debug=False` in production
- [ ] Implement backup strategy for database
- [ ] Set up database connection pooling
- [ ] Use secure password requirements
- [ ] Implement session timeout
- [ ] Add input validation and sanitization
- [ ] Set up error tracking (Sentry, etc.)

### Frontend Security

- [ ] Build with production mode
- [ ] Enable HTTPS
- [ ] Set proper security headers
- [ ] Minimize bundle size
- [ ] Enable gzip compression
- [ ] Use CDN for static assets
- [ ] Implement CSP headers
- [ ] Remove console.log statements
- [ ] Validate all user inputs
- [ ] Sanitize displayed data

### Infrastructure Security

- [ ] Use firewall to restrict access
- [ ] Keep dependencies updated
- [ ] Set up automated backups
- [ ] Monitor server resources
- [ ] Set up SSL certificates
- [ ] Use secure protocols (SSH, HTTPS)
- [ ] Implement DDoS protection
- [ ] Set up logging and alerting
- [ ] Regular security audits

### Generate Secure Secret Key

```python
import secrets
print(secrets.token_urlsafe(32))
```

Or use OpenSSL:
```bash
openssl rand -base64 32
```

---

## Database Migration

### From SQLite to PostgreSQL

1. **Install PostgreSQL driver**
```bash
pip install psycopg2-binary
```

2. **Update DATABASE_URL**
```python
DATABASE_URL = "postgresql://username:password@localhost:5432/sleep_db"
```

3. **Export data from SQLite** (optional)
```bash
sqlite3 sleep_assessment.db .dump > backup.sql
```

4. **Create new database**
```sql
CREATE DATABASE sleep_db;
```

5. **Run migrations** (tables will be created automatically)

---

## Monitoring and Maintenance

### Health Checks

Backend health endpoint: `GET /`

### Logging

Configure logging in production:
```python
import logging
logging.basicConfig(level=logging.INFO)
```

### Backup Strategy

**Database Backup:**
```bash
# SQLite
cp sleep_assessment.db backup-$(date +%Y%m%d).db

# PostgreSQL
pg_dump sleep_db > backup-$(date +%Y%m%d).sql
```

**Automated Backups (cron):**
```bash
0 2 * * * /path/to/backup-script.sh
```

### Performance Optimization

- Use database indexes
- Enable caching (Redis)
- Implement pagination
- Optimize SQL queries
- Use CDN for static files
- Enable gzip compression
- Minify CSS/JS

---

## Troubleshooting

### Common Issues

**Database connection errors:**
- Check DATABASE_URL format
- Verify database server is running
- Check firewall rules

**CORS errors:**
- Update CORS_ORIGINS in backend
- Verify frontend URL is correct

**Static files not loading:**
- Check build process completed
- Verify file permissions
- Check nginx/apache configuration

**API authentication errors:**
- Verify SECRET_KEY is same across restarts
- Check token expiration
- Clear browser local storage

---

## Support and Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)

---

**Production deployment checklist complete! 🚀**
