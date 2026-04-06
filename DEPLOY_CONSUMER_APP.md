# Consumer App - Deployment Guide

## System Status: ✅ READY FOR DEPLOYMENT

---

## Pre-Deployment Checklist

### Infrastructure
- [x] Docker services running
- [x] PostgreSQL database initialized
- [x] PostgREST API configured
- [x] Test data inserted
- [x] Authentication function created
- [x] RLS policies configured

### Application
- [x] React app built and tested
- [x] All components working
- [x] API integration complete
- [x] Error handling implemented
- [x] Mobile responsive design
- [x] Performance optimized

### Testing
- [x] Login functionality
- [x] Dashboard display
- [x] Data calculations
- [x] CSV export
- [x] Mobile responsiveness
- [x] Error handling

### Documentation
- [x] Setup guide
- [x] API reference
- [x] Troubleshooting guide
- [x] Testing guide
- [x] Architecture documentation

---

## Quick Start for Deployment

### 1. Verify Prerequisites
```bash
# Check Docker
docker ps

# Check database
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM raw_readings;"

# Check API
curl http://localhost:3001/devices
```

### 2. Start the Application
```bash
cd consumer-app
npm install
npm run dev
```

### 3. Access the App
- **URL:** http://localhost:5173
- **Meter Number:** METER-001
- **Password:** password123

---

## Production Deployment Steps

### Step 1: Build the Application
```bash
cd consumer-app
npm run build
```

This creates a `dist/` folder with optimized production build.

### Step 2: Deploy to Server

#### Option A: Docker Container
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY consumer-app .
RUN npm install
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

Build and run:
```bash
docker build -t smart-grid-consumer:1.0.0 .
docker run -p 5173:5173 smart-grid-consumer:1.0.0
```

#### Option B: Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    root /var/www/smart-grid-consumer/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Option C: Vercel/Netlify
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd consumer-app
vercel
```

### Step 3: Configure Environment

Create `.env.production`:
```
VITE_API_URL=https://api.yourdomain.com
```

### Step 4: Set Up HTTPS

```bash
# Using Let's Encrypt with Certbot
sudo certbot certonly --standalone -d yourdomain.com

# Configure Nginx with SSL
server {
    listen 443 ssl;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # ... rest of config
}
```

### Step 5: Configure Database

```bash
# Backup production database
pg_dump -h prod-db.example.com -U postgres postgres > backup.sql

# Restore schema
psql -h prod-db.example.com -U postgres postgres < sql/complete_schema.sql

# Run migrations
psql -h prod-db.example.com -U postgres postgres < sql/energy_monitoring_extensions.sql
```

### Step 6: Set Up Monitoring

```bash
# Install monitoring tools
npm install pm2 -g

# Start with PM2
pm2 start "npm run preview" --name "smart-grid-consumer"
pm2 save
pm2 startup

# Monitor logs
pm2 logs smart-grid-consumer
```

### Step 7: Configure Backups

```bash
# Daily database backup
0 2 * * * pg_dump -h localhost -U postgres postgres | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz

# Weekly app backup
0 3 * * 0 tar -czf /backups/app_$(date +\%Y\%m\%d).tar.gz /var/www/smart-grid-consumer
```

---

## Environment Configuration

### Development
```
VITE_API_URL=http://localhost:3001
NODE_ENV=development
```

### Staging
```
VITE_API_URL=https://staging-api.yourdomain.com
NODE_ENV=production
```

### Production
```
VITE_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

---

## Performance Optimization

### 1. Enable Caching
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 2. Enable Gzip Compression
```nginx
gzip on;
gzip_types text/plain text/css text/javascript application/json;
gzip_min_length 1000;
```

### 3. Enable HTTP/2
```nginx
listen 443 ssl http2;
```

### 4. Optimize Images
```bash
# Install imagemin
npm install imagemin imagemin-mozjpeg imagemin-pngquant --save-dev

# Optimize
npx imagemin src/images --out-dir=dist/images
```

---

## Security Hardening

### 1. Security Headers
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
```

### 2. Rate Limiting
```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
location /api {
    limit_req zone=api burst=20 nodelay;
    proxy_pass http://localhost:3001;
}
```

### 3. WAF Rules
```bash
# Install ModSecurity
sudo apt-get install libmodsecurity3 libmodsecurity-dev

# Configure rules
# ... add OWASP CRS rules
```

### 4. DDoS Protection
- Use Cloudflare or similar CDN
- Enable rate limiting
- Configure firewall rules

---

## Monitoring & Logging

### 1. Application Monitoring
```bash
# Install New Relic
npm install newrelic

# Configure in app
require('newrelic');
```

### 2. Error Tracking
```bash
# Install Sentry
npm install @sentry/react @sentry/tracing

# Initialize in main.tsx
import * as Sentry from "@sentry/react";
Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
});
```

### 3. Logging
```bash
# Install Winston
npm install winston

# Configure logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

### 4. Metrics
```bash
# Install Prometheus client
npm install prom-client

# Expose metrics
app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
});
```

---

## Scaling Strategy

### Horizontal Scaling
```bash
# Load balancer configuration
upstream app_backend {
    server app1.example.com:5173;
    server app2.example.com:5173;
    server app3.example.com:5173;
}

server {
    location / {
        proxy_pass http://app_backend;
    }
}
```

### Database Scaling
```bash
# Read replicas
# Configure PostgreSQL replication
# Point read-only queries to replicas
```

### Caching Layer
```bash
# Install Redis
docker run -d -p 6379:6379 redis:latest

# Configure in app
const redis = require('redis');
const client = redis.createClient();
```

---

## Disaster Recovery

### 1. Backup Strategy
- Daily database backups
- Weekly application backups
- Monthly full system backups
- Off-site backup storage

### 2. Recovery Procedures
```bash
# Restore from backup
psql -h localhost -U postgres postgres < backup.sql

# Verify data integrity
SELECT COUNT(*) FROM raw_readings;
```

### 3. High Availability
- Multi-region deployment
- Database replication
- Load balancing
- Failover automation

---

## Post-Deployment Checklist

- [ ] Application loads without errors
- [ ] Login works with test credentials
- [ ] Dashboard displays data correctly
- [ ] API endpoints respond correctly
- [ ] HTTPS is enabled
- [ ] Security headers are set
- [ ] Monitoring is active
- [ ] Backups are running
- [ ] Logs are being collected
- [ ] Performance is acceptable
- [ ] Mobile app works
- [ ] All features tested
- [ ] Documentation updated
- [ ] Team trained
- [ ] Support process established

---

## Rollback Procedure

If issues occur:

```bash
# Stop current version
pm2 stop smart-grid-consumer

# Restore previous version
git checkout previous-tag
npm install
npm run build

# Start previous version
pm2 start "npm run preview" --name "smart-grid-consumer"

# Verify
curl http://localhost:5173
```

---

## Support & Maintenance

### Daily Tasks
- Monitor application logs
- Check error rates
- Verify backups completed
- Monitor resource usage

### Weekly Tasks
- Review performance metrics
- Check security logs
- Update dependencies
- Test disaster recovery

### Monthly Tasks
- Security audit
- Performance optimization
- Capacity planning
- User feedback review

---

## Contact Information

- **Support Email:** support@yourdomain.com
- **On-Call:** +1-XXX-XXX-XXXX
- **Slack Channel:** #smart-grid-support
- **Documentation:** https://docs.yourdomain.com

---

## Deployment Sign-Off

- [ ] All checks passed
- [ ] Ready for production
- [ ] Approved by: ___________
- [ ] Date: ___________
- [ ] Time: ___________

---

**Status:** ✅ READY FOR DEPLOYMENT
**Last Updated:** March 28, 2026
**Version:** 1.0.0
