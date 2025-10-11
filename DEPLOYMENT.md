# KisaanSahayak Marketplace Backend - Deployment Guide

This guide provides comprehensive instructions for deploying the KisaanSahayak Marketplace Backend to production environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Configuration](#configuration)
4. [Deployment Process](#deployment-process)
5. [Production Startup](#production-startup)
6. [Monitoring and Maintenance](#monitoring-and-maintenance)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

- **Node.js**: Version 16.0.0 or higher
- **MongoDB**: Version 4.4 or higher
- **Operating System**: Linux (Ubuntu 20.04+ recommended), macOS, or Windows Server
- **Memory**: Minimum 2GB RAM (4GB+ recommended)
- **Storage**: Minimum 10GB free space
- **Network**: Stable internet connection

### Required Software

```bash
# Install Node.js (using NodeSource repository on Ubuntu)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB (Ubuntu)
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx (Reverse Proxy)
sudo apt-get install -y nginx
```

## Environment Setup

### 1. Create Application User

```bash
# Create dedicated user for the application
sudo useradd -m -s /bin/bash kisaan-app
sudo usermod -aG sudo kisaan-app

# Switch to application user
sudo su - kisaan-app
```

### 2. Clone and Setup Application

```bash
# Clone the repository
git clone <repository-url> kisaan-marketplace-backend
cd kisaan-marketplace-backend

# Install dependencies
npm ci --only=production

# Create necessary directories
mkdir -p logs uploads/images backups
```

### 3. Environment Variables

Create production environment file:

```bash
# Copy example environment file
cp .env.example .env.production

# Edit production environment file
nano .env.production
```

**Required Environment Variables:**

```bash
# Application
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# Database
MONGODB_URI=mongodb://username:password@host:port/database
DB_NAME=kisaan-marketplace

# Security
CORS_ORIGIN=https://yourdomain.com
ENABLE_HELMET=true
ENABLE_COMPRESSION=true

# File Upload
UPLOAD_PATH=/var/www/kisaan-marketplace/uploads/images
MAX_FILE_SIZE=5242880

# Logging
LOG_LEVEL=warn
LOG_FILE=true
LOG_FILE_PATH=/var/log/kisaan-marketplace/app.log

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

## Configuration

### 1. Database Setup

```bash
# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod

# Create database user
mongo
> use kisaan-marketplace
> db.createUser({
    user: "kisaan-user",
    pwd: "secure-password",
    roles: [{ role: "readWrite", db: "kisaan-marketplace" }]
  })
> exit
```

### 2. Nginx Configuration

Create Nginx configuration file:

```bash
sudo nano /etc/nginx/sites-available/kisaan-marketplace
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL Configuration
    ssl_certificate /path/to/ssl/certificate.crt;
    ssl_certificate_key /path/to/ssl/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    
    # Static Files
    location /api/images/ {
        alias /var/www/kisaan-marketplace/uploads/images/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API Proxy
    location / {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/kisaan-marketplace /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3. Firewall Configuration

```bash
# Configure UFW firewall
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw allow 27017  # MongoDB (restrict to specific IPs in production)
sudo ufw enable
```

## Deployment Process

### 1. Automated Deployment

Use the provided deployment script:

```bash
# Run deployment script
node scripts/deploy.js

# Or with options
node scripts/deploy.js --continue-on-error --skip-tests
```

### 2. Manual Deployment Steps

If you prefer manual deployment:

```bash
# 1. Validate environment
node -e "console.log('Node.js version:', process.version)"
npm --version

# 2. Install dependencies
npm ci --only=production

# 3. Run tests (optional)
npm test

# 4. Validate configuration
node -e "
const { productionValidator } = require('./src/config/production');
const result = productionValidator.validateProductionConfig();
console.log('Configuration valid:', result.isValid);
if (!result.isValid) {
  console.error('Errors:', result.errors);
  process.exit(1);
}
"

# 5. Create necessary directories
mkdir -p logs uploads/images backups

# 6. Set proper permissions
chmod 755 uploads/images
chmod 755 logs

# 7. Initialize database (if needed)
npm run seed
```

## Production Startup

### 1. Using PM2 (Recommended)

Create PM2 ecosystem file:

```bash
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'kisaan-marketplace-api',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
```

Start with PM2:

```bash
# Start application
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u kisaan-app --hp /home/kisaan-app
```

### 2. Using Custom Production Script

```bash
# Start with cluster mode
CLUSTER_MODE=true node scripts/start-production.js

# Or single process mode
node scripts/start-production.js
```

### 3. Using Systemd Service

Create systemd service file:

```bash
sudo nano /etc/systemd/system/kisaan-marketplace.service
```

```ini
[Unit]
Description=KisaanSahayak Marketplace API
After=network.target mongod.service

[Service]
Type=simple
User=kisaan-app
WorkingDirectory=/home/kisaan-app/kisaan-marketplace-backend
Environment=NODE_ENV=production
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=kisaan-marketplace

[Install]
WantedBy=multi-user.target
```

Enable and start service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable kisaan-marketplace
sudo systemctl start kisaan-marketplace
```

## Monitoring and Maintenance

### 1. Health Monitoring

Set up health check monitoring:

```bash
# Create health check script
nano scripts/health-check.sh
```

```bash
#!/bin/bash
HEALTH_URL="http://localhost:5000/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "$(date): Health check passed"
    exit 0
else
    echo "$(date): Health check failed with status $RESPONSE"
    exit 1
fi
```

Add to crontab:

```bash
crontab -e
# Add line:
*/5 * * * * /home/kisaan-app/kisaan-marketplace-backend/scripts/health-check.sh >> /var/log/kisaan-marketplace/health-check.log 2>&1
```

### 2. Log Rotation

Configure log rotation:

```bash
sudo nano /etc/logrotate.d/kisaan-marketplace
```

```
/var/log/kisaan-marketplace/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 kisaan-app kisaan-app
    postrotate
        pm2 reload kisaan-marketplace-api
    endscript
}
```

### 3. Database Backup

Create backup script:

```bash
nano scripts/backup-database.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/kisaan-app/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/kisaan-marketplace-$DATE.gz"

# Create backup
mongodump --db kisaan-marketplace --gzip --archive=$BACKUP_FILE

# Keep only last 7 days of backups
find $BACKUP_DIR -name "kisaan-marketplace-*.gz" -mtime +7 -delete

echo "$(date): Database backup completed: $BACKUP_FILE"
```

Add to crontab:

```bash
# Daily backup at 2 AM
0 2 * * * /home/kisaan-app/kisaan-marketplace-backend/scripts/backup-database.sh >> /var/log/kisaan-marketplace/backup.log 2>&1
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port
   sudo lsof -i :5000
   # Kill process
   sudo kill -9 <PID>
   ```

2. **Permission Denied for Uploads**
   ```bash
   # Fix permissions
   sudo chown -R kisaan-app:kisaan-app uploads/
   chmod -R 755 uploads/
   ```

3. **Database Connection Failed**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongod
   # Check connection
   mongo --eval "db.adminCommand('ismaster')"
   ```

4. **High Memory Usage**
   ```bash
   # Monitor memory usage
   pm2 monit
   # Restart application
   pm2 restart kisaan-marketplace-api
   ```

### Log Analysis

```bash
# View application logs
tail -f logs/app.log

# View PM2 logs
pm2 logs kisaan-marketplace-api

# View system logs
sudo journalctl -u kisaan-marketplace -f

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Performance Monitoring

```bash
# Monitor API performance
curl -s http://localhost:5000/health/metrics | jq

# Monitor system resources
htop
iotop
```

## Security Checklist

- [ ] SSL/TLS certificate installed and configured
- [ ] Firewall configured to allow only necessary ports
- [ ] Database authentication enabled
- [ ] Environment variables secured
- [ ] File upload directory permissions set correctly
- [ ] Rate limiting configured
- [ ] Security headers configured in Nginx
- [ ] Regular security updates applied
- [ ] Monitoring and alerting set up
- [ ] Backup and recovery procedures tested

## Support

For deployment issues or questions:

1. Check the application logs
2. Review this deployment guide
3. Check the troubleshooting section
4. Contact the development team

---

**Last Updated:** $(date)
**Version:** 1.0.0