# Deployment Guide

This guide covers various deployment options for the Lifestyle Assessment Component.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Docker Deployment](#docker-deployment)
- [Cloud Platforms](#cloud-platforms)
- [Production Checklist](#production-checklist)
- [Monitoring](#monitoring)
- [Backup Strategy](#backup-strategy)

## Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- Git for version control
- SSL certificate for HTTPS
- Database (optional, for persistent storage)

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# CORS Configuration
CORS_ORIGIN=https://your-domain.com

# API Configuration
VITE_API_URL=https://api.your-domain.com

# Database (optional)
DATABASE_URL=postgresql://user:password@host:port/database

# Security
SESSION_SECRET=your-secret-key-here
JWT_SECRET=your-jwt-secret-here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Docker Deployment

### Dockerfile

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:16-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy built files
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/index.html ./

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["npm", "start"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
```

### Build and Run

```bash
# Build image
docker build -t lifestyle-assessment .

# Run container
docker run -p 5000:5000 --env-file .env lifestyle-assessment

# Or use docker-compose
docker-compose up -d
```

## Cloud Platforms

### Heroku

1. **Install Heroku CLI**:
   ```bash
   npm install -g heroku
   ```

2. **Login and Create App**:
   ```bash
   heroku login
   heroku create your-app-name
   ```

3. **Set Environment Variables**:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set CORS_ORIGIN=https://your-app-name.herokuapp.com
   ```

4. **Deploy**:
   ```bash
   git push heroku main
   ```

5. **Scale Dynos**:
   ```bash
   heroku ps:scale web=1
   ```

### Vercel

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel --prod
   ```

3. **Configuration** (`vercel.json`):
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "src/server/index.js",
         "use": "@vercel/node"
       },
       {
         "src": "package.json",
         "use": "@vercel/static-build",
         "config": {
           "distDir": "dist/client"
         }
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "src/server/index.js"
       },
       {
         "src": "/(.*)",
         "dest": "dist/client/$1"
       }
     ]
   }
   ```

### AWS (Elastic Beanstalk)

1. **Install EB CLI**:
   ```bash
   pip install awsebcli
   ```

2. **Initialize**:
   ```bash
   eb init -p node.js-16 lifestyle-assessment
   ```

3. **Create Environment**:
   ```bash
   eb create lifestyle-assessment-env
   ```

4. **Deploy**:
   ```bash
   eb deploy
   ```

5. **Configure**:
   ```bash
   eb setenv NODE_ENV=production CORS_ORIGIN=https://your-domain.com
   ```

### Google Cloud Platform (Cloud Run)

1. **Build Container**:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT_ID/lifestyle-assessment
   ```

2. **Deploy**:
   ```bash
   gcloud run deploy lifestyle-assessment \
     --image gcr.io/PROJECT_ID/lifestyle-assessment \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

### Azure (App Service)

1. **Create Resource Group**:
   ```bash
   az group create --name lifestyle-assessment-rg --location eastus
   ```

2. **Create App Service Plan**:
   ```bash
   az appservice plan create \
     --name lifestyle-assessment-plan \
     --resource-group lifestyle-assessment-rg \
     --sku B1 \
     --is-linux
   ```

3. **Create Web App**:
   ```bash
   az webapp create \
     --resource-group lifestyle-assessment-rg \
     --plan lifestyle-assessment-plan \
     --name lifestyle-assessment \
     --runtime "NODE|16-lts"
   ```

4. **Deploy**:
   ```bash
   az webapp deployment source config-zip \
     --resource-group lifestyle-assessment-rg \
     --name lifestyle-assessment \
     --src deploy.zip
   ```

## Nginx Configuration

Create `nginx.conf` for reverse proxy:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server app:5000;
    }

    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Static files caching
        location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
            proxy_pass http://backend;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

## Production Checklist

### Pre-Deployment

- [ ] Run all tests: `npm test`
- [ ] Check for linting errors: `npm run lint`
- [ ] Update dependencies: `npm audit fix`
- [ ] Build production bundle: `npm run build`
- [ ] Test production build locally
- [ ] Review environment variables
- [ ] Update CORS origin
- [ ] Configure SSL certificates
- [ ] Set up database (if using)
- [ ] Create backup strategy
- [ ] Configure monitoring

### Security

- [ ] Set `NODE_ENV=production`
- [ ] Use strong secrets for JWT/sessions
- [ ] Enable HTTPS only
- [ ] Configure CSP headers
- [ ] Enable rate limiting
- [ ] Set up WAF (Web Application Firewall)
- [ ] Configure DDoS protection
- [ ] Review and minimize exposed endpoints
- [ ] Implement request validation
- [ ] Use secure cookie settings

### Performance

- [ ] Enable gzip compression
- [ ] Configure CDN for static assets
- [ ] Set up caching strategy
- [ ] Optimize images
- [ ] Enable HTTP/2
- [ ] Configure database connection pooling
- [ ] Set up Redis for session storage (if needed)
- [ ] Configure load balancer

### Monitoring

- [ ] Set up application monitoring (New Relic, Datadog, etc.)
- [ ] Configure error tracking (Sentry, Rollbar)
- [ ] Set up log aggregation (ELK, CloudWatch)
- [ ] Create health check endpoints
- [ ] Configure alerts for critical errors
- [ ] Set up uptime monitoring
- [ ] Monitor resource usage

## Monitoring

### Application Monitoring

Install monitoring tools:

```bash
npm install newrelic @sentry/node
```

Configure Sentry (`src/server/index.js`):

```javascript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Health Checks

The app includes a health check endpoint:

```bash
curl http://localhost:5000/health
```

### Logging

Use structured logging:

```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

## Backup Strategy

### Database Backups

For PostgreSQL:

```bash
# Daily backup
pg_dump dbname > backup_$(date +%Y%m%d).sql

# Restore
psql dbname < backup_20251003.sql
```

### Automated Backups

Create a cron job:

```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup-script.sh
```

### Cloud Backups

- **AWS**: Use RDS automated backups
- **GCP**: Use Cloud SQL automated backups
- **Azure**: Use SQL Database automated backups

## Scaling

### Horizontal Scaling

Use a load balancer with multiple instances:

```yaml
# docker-compose.yml
services:
  app:
    image: lifestyle-assessment
    deploy:
      replicas: 3
    
  nginx:
    image: nginx:alpine
    depends_on:
      - app
```

### Vertical Scaling

Increase resources:

```bash
# Heroku
heroku ps:resize web=performance-m

# AWS
eb scale 10

# Docker
docker run -m 2g --cpus 2 lifestyle-assessment
```

## Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   lsof -ti:5000 | xargs kill
   ```

2. **Permission denied**:
   ```bash
   sudo chown -R $USER:$USER /path/to/app
   ```

3. **Out of memory**:
   ```bash
   NODE_OPTIONS="--max-old-space-size=4096" npm start
   ```

## Support

For deployment issues:
- Check logs: `docker logs container_id`
- Review documentation
- Open an issue on GitHub
- Contact support team

---

**Note**: Always test deployments in a staging environment before production!
