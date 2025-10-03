# Deployment Guide

Comprehensive guide for deploying the Diet Assessment Questionnaire System to production.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [Building for Production](#building-for-production)
4. [Database Setup](#database-setup)
5. [Deployment Options](#deployment-options)
6. [Post-Deployment](#post-deployment)
7. [Monitoring & Maintenance](#monitoring--maintenance)

## Pre-Deployment Checklist

- [ ] All tests passing (`npm test`)
- [ ] Code linted and formatted (`npm run lint`)
- [ ] Environment variables configured
- [ ] Database backup strategy in place
- [ ] SSL certificates obtained
- [ ] Domain name configured
- [ ] CDN setup (optional but recommended)
- [ ] Monitoring tools configured
- [ ] Security audit completed

## Environment Configuration

### Production Environment Variables

Create a `.env.production` file:

```env
# Server
NODE_ENV=production
PORT=3001
CLIENT_URL=https://yourdomain.com

# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/diet-assessment
MONGODB_TEST_URI=mongodb://localhost:27017/diet-assessment-test

# JWT
JWT_SECRET=your-very-secure-random-secret-key-change-this
JWT_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Redis (Optional for caching)
REDIS_URL=redis://your-redis-url:6379

# API
API_VERSION=v1
```

### Generate Secure JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Building for Production

### 1. Install Dependencies

```bash
npm ci --only=production
```

### 2. Build Application

```bash
npm run build
```

This creates:
- `dist/backend/` - Compiled backend code
- `dist/frontend/` - Optimized frontend build

### 3. Verify Build

```bash
# Check backend build
ls -la dist/backend

# Check frontend build
ls -la dist/frontend
```

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a new cluster (M0 Free tier available)
   - Select region closest to your application

2. **Configure Network Access**
   - Add your server's IP address
   - Or use `0.0.0.0/0` (less secure, add IP filtering)

3. **Create Database User**
   - Create user with read/write permissions
   - Use strong password

4. **Get Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/diet-assessment
   ```

### Self-Hosted MongoDB

1. **Install MongoDB**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# Start service
sudo systemctl start mongod
sudo systemctl enable mongod
```

2. **Configure Security**
```bash
# Edit MongoDB config
sudo nano /etc/mongod.conf

# Enable authentication
security:
  authorization: enabled
```

3. **Create Admin User**
```bash
mongo
use admin
db.createUser({
  user: "admin",
  pwd: "securePassword",
  roles: ["root"]
})
```

## Deployment Options

### Option 1: Traditional VPS (AWS EC2, DigitalOcean, etc.)

#### Initial Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt-get install nginx -y
```

#### Deploy Application

```bash
# Clone repository
git clone <your-repo-url> /var/www/diet-assessment
cd /var/www/diet-assessment

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Start with PM2
pm2 start dist/backend/server.js --name "diet-assessment-api"
pm2 save
pm2 startup
```

#### Configure Nginx

```nginx
# /etc/nginx/sites-available/diet-assessment
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend
    location / {
        root /var/www/diet-assessment/dist/frontend;
        try_files $uri $uri/ /index.html;
    }

    # API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/diet-assessment /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured automatically
```

---

### Option 2: Docker Deployment

#### Create Dockerfile

```dockerfile
# Backend Dockerfile
FROM node:18-alpine AS backend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY tsconfig.backend.json ./
COPY src/backend ./src/backend
COPY src/shared ./src/shared
RUN npm run build:backend

FROM node:18-alpine
WORKDIR /app
COPY --from=backend-build /app/dist/backend ./dist/backend
COPY --from=backend-build /app/node_modules ./node_modules
COPY package.json ./
EXPOSE 3001
CMD ["node", "dist/backend/server.js"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: securePassword
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: .
    restart: always
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://admin:securePassword@mongodb:27017/diet-assessment?authSource=admin
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongodb

  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./dist/frontend:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend

volumes:
  mongodb_data:
```

#### Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

### Option 3: Platform as a Service

#### Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
heroku login
```

2. **Create Application**
```bash
heroku create your-app-name
```

3. **Add MongoDB**
```bash
heroku addons:create mongolab:sandbox
```

4. **Configure Environment**
```bash
heroku config:set JWT_SECRET=your-secret-key
heroku config:set NODE_ENV=production
```

5. **Deploy**
```bash
git push heroku main
```

#### AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize**
```bash
eb init -p node.js-18 diet-assessment
```

3. **Create Environment**
```bash
eb create production
```

4. **Deploy**
```bash
eb deploy
```

#### Google Cloud Run

1. **Build Container**
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/diet-assessment
```

2. **Deploy**
```bash
gcloud run deploy --image gcr.io/PROJECT_ID/diet-assessment --platform managed
```

---

### Option 4: Serverless (AWS Lambda + S3)

This approach requires additional configuration for serverless Express.

```bash
# Install Serverless Framework
npm install -g serverless

# Deploy
serverless deploy
```

## Post-Deployment

### Verify Deployment

1. **Health Check**
```bash
curl https://yourdomain.com/health
```

2. **API Check**
```bash
curl https://yourdomain.com/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"test"}'
```

3. **Frontend Check**
- Open https://yourdomain.com
- Test user registration
- Complete a questionnaire
- View results

### Security Hardening

1. **Enable Firewall**
```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

2. **Regular Updates**
```bash
# Create update script
cat > update.sh << 'EOF'
#!/bin/bash
git pull
npm ci --only=production
npm run build
pm2 restart all
EOF

chmod +x update.sh
```

3. **Backup Strategy**
```bash
# MongoDB backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="/backups/dump_$DATE"
EOF

# Schedule with cron
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

## Monitoring & Maintenance

### Application Monitoring

1. **PM2 Monitoring**
```bash
pm2 monit
pm2 logs
```

2. **Setup Error Tracking** (e.g., Sentry)
```bash
npm install @sentry/node
```

3. **Uptime Monitoring**
- Use services like UptimeRobot, Pingdom
- Monitor: https://yourdomain.com/health

### Performance Monitoring

1. **Application Performance**
```bash
# Install PM2 monitoring
pm2 install pm2-server-monit
```

2. **Database Performance**
- Enable MongoDB slow query logging
- Monitor connection pool usage
- Set up index usage analytics

### Log Management

```bash
# Rotate logs
sudo nano /etc/logrotate.d/diet-assessment

/var/log/diet-assessment/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

### Scaling

#### Horizontal Scaling

```bash
# Add more PM2 instances
pm2 scale diet-assessment-api +2
```

#### Load Balancing with Nginx

```nginx
upstream backend {
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
}
```

### Rollback Strategy

```bash
# Tag releases
git tag -a v1.0.0 -m "Release 1.0.0"
git push origin v1.0.0

# Rollback if needed
git checkout v1.0.0
npm ci --only=production
npm run build
pm2 restart all
```

## Troubleshooting

### Common Issues

1. **502 Bad Gateway**
   - Check if backend is running: `pm2 status`
   - Check logs: `pm2 logs`
   - Verify port configuration

2. **Database Connection Issues**
   - Verify MongoDB URI
   - Check network access rules
   - Test connection: `mongosh "your-connection-string"`

3. **Memory Issues**
   - Increase server resources
   - Optimize queries
   - Implement caching

4. **High CPU Usage**
   - Profile application
   - Optimize expensive operations
   - Add rate limiting

## Support & Updates

- Monitor GitHub for security updates
- Subscribe to dependency vulnerability alerts
- Keep Node.js and MongoDB updated
- Regular security audits

---

**Last Updated:** October 3, 2025  
**Version:** 1.0.0
