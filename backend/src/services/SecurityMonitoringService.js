// Security Monitoring Service for Arcadia DEX
// Author: SECURITY_AUDITOR
// Version: 1.0.0

const Redis = require('redis');
const nodemailer = require('nodemailer');
const Webhook = require('webhook-discord');

class SecurityMonitoringService {
  constructor() {
    this.redis = Redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD
    });
    
    this.emailTransporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    
    this.discordWebhook = new Webhook.Webhook(process.env.DISCORD_WEBHOOK_URL);
    
    this.alertThresholds = {
      FAILED_LOGINS: 5, // 5 failed logins per hour
      SUSPICIOUS_REQUESTS: 10, // 10 suspicious requests per hour
      RATE_LIMIT_VIOLATIONS: 20, // 20 rate limit violations per hour
      ERROR_RATE: 0.1, // 10% error rate
      RESPONSE_TIME: 5000, // 5 seconds response time
      UNUSUAL_ACTIVITY: 100 // 100 requests from same IP per hour
    };
    
    this.startMonitoring();
  }

  // Start security monitoring
  startMonitoring() {
    console.log('🔒 Starting security monitoring service...');
    
    // Monitor failed logins
    setInterval(() => this.monitorFailedLogins(), 60000); // Every minute
    
    // Monitor suspicious activity
    setInterval(() => this.monitorSuspiciousActivity(), 60000); // Every minute
    
    // Monitor rate limit violations
    setInterval(() => this.monitorRateLimitViolations(), 60000); // Every minute
    
    // Monitor error rates
    setInterval(() => this.monitorErrorRates(), 300000); // Every 5 minutes
    
    // Monitor response times
    setInterval(() => this.monitorResponseTimes(), 300000); // Every 5 minutes
    
    // Monitor unusual activity
    setInterval(() => this.monitorUnusualActivity(), 60000); // Every minute
    
    // Clean up old logs
    setInterval(() => this.cleanupOldLogs(), 3600000); // Every hour
  }

  // Monitor failed login attempts
  async monitorFailedLogins() {
    try {
      const failedLogins = await this.redis.lrange('failed_logins', 0, -1);
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      
      const recentFailedLogins = failedLogins.filter(login => {
        const loginData = JSON.parse(login);
        return loginData.timestamp > oneHourAgo;
      });
      
      if (recentFailedLogins.length >= this.alertThresholds.FAILED_LOGINS) {
        await this.sendAlert('HIGH', 'Failed Login Attempts', {
          count: recentFailedLogins.length,
          threshold: this.alertThresholds.FAILED_LOGINS,
          period: '1 hour',
          details: recentFailedLogins.slice(0, 5) // First 5 for details
        });
      }
    } catch (error) {
      console.error('Error monitoring failed logins:', error);
    }
  }

  // Monitor suspicious activity
  async monitorSuspiciousActivity() {
    try {
      const suspiciousActivity = await this.redis.lrange('suspicious_activity', 0, -1);
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      
      const recentSuspiciousActivity = suspiciousActivity.filter(activity => {
        const activityData = JSON.parse(activity);
        return activityData.timestamp > oneHourAgo;
      });
      
      if (recentSuspiciousActivity.length >= this.alertThresholds.SUSPICIOUS_REQUESTS) {
        await this.sendAlert('HIGH', 'Suspicious Activity Detected', {
          count: recentSuspiciousActivity.length,
          threshold: this.alertThresholds.SUSPICIOUS_REQUESTS,
          period: '1 hour',
          details: recentSuspiciousActivity.slice(0, 5)
        });
      }
    } catch (error) {
      console.error('Error monitoring suspicious activity:', error);
    }
  }

  // Monitor rate limit violations
  async monitorRateLimitViolations() {
    try {
      const rateLimitViolations = await this.redis.lrange('rate_limit_violations', 0, -1);
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      
      const recentViolations = rateLimitViolations.filter(violation => {
        const violationData = JSON.parse(violation);
        return violationData.timestamp > oneHourAgo;
      });
      
      if (recentViolations.length >= this.alertThresholds.RATE_LIMIT_VIOLATIONS) {
        await this.sendAlert('MEDIUM', 'Rate Limit Violations', {
          count: recentViolations.length,
          threshold: this.alertThresholds.RATE_LIMIT_VIOLATIONS,
          period: '1 hour',
          details: recentViolations.slice(0, 5)
        });
      }
    } catch (error) {
      console.error('Error monitoring rate limit violations:', error);
    }
  }

  // Monitor error rates
  async monitorErrorRates() {
    try {
      const securityLogs = await this.redis.lrange('security_logs', 0, -1);
      const now = Date.now();
      const fiveMinutesAgo = now - 300000;
      
      const recentLogs = securityLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.timestamp > fiveMinutesAgo;
      });
      
      const errorLogs = recentLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.statusCode >= 400;
      });
      
      const errorRate = errorLogs.length / recentLogs.length;
      
      if (errorRate >= this.alertThresholds.ERROR_RATE) {
        await this.sendAlert('HIGH', 'High Error Rate', {
          errorRate: (errorRate * 100).toFixed(2) + '%',
          threshold: (this.alertThresholds.ERROR_RATE * 100) + '%',
          period: '5 minutes',
          totalRequests: recentLogs.length,
          errorRequests: errorLogs.length
        });
      }
    } catch (error) {
      console.error('Error monitoring error rates:', error);
    }
  }

  // Monitor response times
  async monitorResponseTimes() {
    try {
      const securityLogs = await this.redis.lrange('security_logs', 0, -1);
      const now = Date.now();
      const fiveMinutesAgo = now - 300000;
      
      const recentLogs = securityLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.timestamp > fiveMinutesAgo;
      });
      
      const slowLogs = recentLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.duration > this.alertThresholds.RESPONSE_TIME;
      });
      
      if (slowLogs.length > 0) {
        const avgResponseTime = recentLogs.reduce((sum, log) => {
          const logData = JSON.parse(log);
          return sum + logData.duration;
        }, 0) / recentLogs.length;
        
        await this.sendAlert('MEDIUM', 'Slow Response Times', {
          averageResponseTime: avgResponseTime.toFixed(2) + 'ms',
          threshold: this.alertThresholds.RESPONSE_TIME + 'ms',
          period: '5 minutes',
          slowRequests: slowLogs.length,
          totalRequests: recentLogs.length
        });
      }
    } catch (error) {
      console.error('Error monitoring response times:', error);
    }
  }

  // Monitor unusual activity
  async monitorUnusualActivity() {
    try {
      const securityLogs = await this.redis.lrange('security_logs', 0, -1);
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      
      const recentLogs = securityLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.timestamp > oneHourAgo;
      });
      
      // Group by IP address
      const ipCounts = {};
      recentLogs.forEach(log => {
        const logData = JSON.parse(log);
        const ip = logData.ip;
        ipCounts[ip] = (ipCounts[ip] || 0) + 1;
      });
      
      // Check for unusual activity
      for (const [ip, count] of Object.entries(ipCounts)) {
        if (count >= this.alertThresholds.UNUSUAL_ACTIVITY) {
          await this.sendAlert('MEDIUM', 'Unusual Activity from IP', {
            ip,
            requestCount: count,
            threshold: this.alertThresholds.UNUSUAL_ACTIVITY,
            period: '1 hour'
          });
        }
      }
    } catch (error) {
      console.error('Error monitoring unusual activity:', error);
    }
  }

  // Send security alert
  async sendAlert(severity, title, data) {
    const alert = {
      timestamp: new Date().toISOString(),
      severity,
      title,
      data,
      service: 'Arcadia DEX Security'
    };
    
    console.log(`🚨 Security Alert [${severity}]: ${title}`, data);
    
    // Store alert in Redis
    await this.redis.lpush('security_alerts', JSON.stringify(alert));
    
    // Send email alert for high severity
    if (severity === 'HIGH') {
      await this.sendEmailAlert(alert);
    }
    
    // Send Discord alert
    await this.sendDiscordAlert(alert);
    
    // Send webhook alert
    await this.sendWebhookAlert(alert);
  }

  // Send email alert
  async sendEmailAlert(alert) {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || 'security@arcadia.su',
        to: process.env.SECURITY_EMAIL || 'security@arcadia.su',
        subject: `[${alert.severity}] ${alert.title} - Arcadia DEX`,
        html: `
          <h2>Security Alert</h2>
          <p><strong>Severity:</strong> ${alert.severity}</p>
          <p><strong>Title:</strong> ${alert.title}</p>
          <p><strong>Timestamp:</strong> ${alert.timestamp}</p>
          <p><strong>Service:</strong> ${alert.service}</p>
          <h3>Details:</h3>
          <pre>${JSON.stringify(alert.data, null, 2)}</pre>
        `
      };
      
      await this.emailTransporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending email alert:', error);
    }
  }

  // Send Discord alert
  async sendDiscordAlert(alert) {
    try {
      const color = alert.severity === 'HIGH' ? 0xff0000 : alert.severity === 'MEDIUM' ? 0xffaa00 : 0x00ff00;
      
      const embed = {
        title: `🚨 ${alert.title}`,
        color: color,
        fields: [
          { name: 'Severity', value: alert.severity, inline: true },
          { name: 'Service', value: alert.service, inline: true },
          { name: 'Timestamp', value: alert.timestamp, inline: true },
          { name: 'Details', value: '```json\n' + JSON.stringify(alert.data, null, 2) + '\n```', inline: false }
        ],
        footer: { text: 'Arcadia DEX Security Monitoring' },
        timestamp: new Date().toISOString()
      };
      
      await this.discordWebhook.send('', [embed]);
    } catch (error) {
      console.error('Error sending Discord alert:', error);
    }
  }

  // Send webhook alert
  async sendWebhookAlert(alert) {
    try {
      const webhookUrl = process.env.SECURITY_WEBHOOK_URL;
      if (!webhookUrl) return;
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert)
      });
      
      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Error sending webhook alert:', error);
    }
  }

  // Clean up old logs
  async cleanupOldLogs() {
    try {
      const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      // Clean up security logs older than 1 week
      await this.redis.ltrim('security_logs', 0, 10000); // Keep last 10k logs
      await this.redis.ltrim('security_alerts', 0, 1000); // Keep last 1k alerts
      await this.redis.ltrim('failed_logins', 0, 1000); // Keep last 1k failed logins
      await this.redis.ltrim('suspicious_activity', 0, 1000); // Keep last 1k suspicious activities
      await this.redis.ltrim('rate_limit_violations', 0, 1000); // Keep last 1k violations
      
      console.log('🧹 Cleaned up old security logs');
    } catch (error) {
      console.error('Error cleaning up old logs:', error);
    }
  }

  // Get security dashboard data
  async getSecurityDashboard() {
    try {
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      const oneDayAgo = now - (24 * 60 * 60 * 1000);
      
      // Get recent security logs
      const securityLogs = await this.redis.lrange('security_logs', 0, -1);
      const recentLogs = securityLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.timestamp > oneHourAgo;
      });
      
      // Get recent alerts
      const securityAlerts = await this.redis.lrange('security_alerts', 0, -1);
      const recentAlerts = securityAlerts.filter(alert => {
        const alertData = JSON.parse(alert);
        return alertData.timestamp > oneDayAgo;
      });
      
      // Calculate metrics
      const totalRequests = recentLogs.length;
      const errorRequests = recentLogs.filter(log => {
        const logData = JSON.parse(log);
        return logData.statusCode >= 400;
      }).length;
      
      const errorRate = totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0;
      
      const avgResponseTime = recentLogs.length > 0 ? 
        recentLogs.reduce((sum, log) => {
          const logData = JSON.parse(log);
          return sum + logData.duration;
        }, 0) / recentLogs.length : 0;
      
      const alertsBySeverity = recentAlerts.reduce((acc, alert) => {
        const alertData = JSON.parse(alert);
        acc[alertData.severity] = (acc[alertData.severity] || 0) + 1;
        return acc;
      }, {});
      
      return {
        totalRequests,
        errorRequests,
        errorRate: errorRate.toFixed(2),
        avgResponseTime: avgResponseTime.toFixed(2),
        alertsBySeverity,
        recentAlerts: recentAlerts.slice(0, 10).map(alert => JSON.parse(alert)),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting security dashboard:', error);
      return null;
    }
  }

  // Block IP address
  async blockIP(ip, reason, duration = 3600) {
    try {
      await this.redis.setex(`blocked_ip:${ip}`, duration, JSON.stringify({
        reason,
        blockedAt: new Date().toISOString(),
        duration
      }));
      
      console.log(`🚫 Blocked IP ${ip} for ${duration} seconds. Reason: ${reason}`);
    } catch (error) {
      console.error('Error blocking IP:', error);
    }
  }

  // Unblock IP address
  async unblockIP(ip) {
    try {
      await this.redis.del(`blocked_ip:${ip}`);
      console.log(`✅ Unblocked IP ${ip}`);
    } catch (error) {
      console.error('Error unblocking IP:', error);
    }
  }

  // Check if IP is blocked
  async isIPBlocked(ip) {
    try {
      const blocked = await this.redis.get(`blocked_ip:${ip}`);
      return blocked !== null;
    } catch (error) {
      console.error('Error checking if IP is blocked:', error);
      return false;
    }
  }
}

module.exports = SecurityMonitoringService;
