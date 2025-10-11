/**
 * PM2 Ecosystem Configuration
 * Production-ready process management configuration
 */

module.exports = {
  apps: [
    {
      // Application Configuration
      name: 'kisaan-marketplace-api',
      script: 'src/server.js',
      
      // Clustering Configuration
      instances: process.env.PM2_INSTANCES || 'max',
      exec_mode: 'cluster',
      
      // Environment Configuration
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
        HOST: '0.0.0.0'
      },
      env_staging: {
        NODE_ENV: 'staging',
        PORT: 5001,
        HOST: '0.0.0.0'
      },
      
      // Logging Configuration
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_file: './logs/pm2-combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Performance Configuration
      max_memory_restart: '1G',
      node_args: '--max-old-space-size=1024',
      
      // Restart Configuration
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      
      // Advanced Configuration
      kill_timeout: 5000,
      listen_timeout: 3000,
      
      // Health Monitoring
      health_check_grace_period: 3000,
      health_check_fatal_exceptions: true
    }
  ],

  // Deployment Configuration
  deploy: {
    production: {
      user: 'kisaan-app',
      host: ['your-production-server.com'],
      ref: 'origin/main',
      repo: 'git@github.com:your-username/kisaan-marketplace-backend.git',
      path: '/home/kisaan-app/kisaan-marketplace-backend',
      'pre-deploy-local': '',
      'post-deploy': 'npm ci --only=production && npm run validate:prod && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
      'ssh_options': 'StrictHostKeyChecking=no'
    },
    staging: {
      user: 'kisaan-app',
      host: ['your-staging-server.com'],
      ref: 'origin/develop',
      repo: 'git@github.com:your-username/kisaan-marketplace-backend.git',
      path: '/home/kisaan-app/kisaan-marketplace-backend-staging',
      'pre-deploy-local': '',
      'post-deploy': 'npm ci && npm test && pm2 reload ecosystem.config.js --env staging',
      'pre-setup': '',
      'ssh_options': 'StrictHostKeyChecking=no'
    }
  }
};