import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import * as gmailAuth from './lib/gmail-auth.mjs';
import * as gmailClient from './lib/gmail-client.mjs';

const execAsync = promisify(exec);
const app = express();
const PORT = process.env.PORT || 8000;

// Load environment variables from .env file
dotenv.config();

// Initialize Gmail authentication
try {
  gmailAuth.initializeAuth();
} catch (error) {
  console.warn('Gmail not configured yet. Run setup first.');
}

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// System status endpoint
app.get('/api/status', async (req, res) => {
  try {
    const { stdout } = await execAsync('npm run doctor 2>&1');
    res.json({
      status: 'ready',
      message: 'System is operational',
      details: stdout
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Scan portals endpoint
app.post('/api/scan', async (req, res) => {
  try {
    res.json({
      status: 'scanning',
      message: 'Portal scan initiated',
      command: 'node scan.mjs'
    });
    // Run scan in background
    exec('node scan.mjs', (error, stdout) => {
      console.log('Scan completed:', stdout);
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Evaluate job offer endpoint
app.post('/api/evaluate', async (req, res) => {
  const { jobUrl, jobTitle, company } = req.body;
  try {
    res.json({
      status: 'evaluating',
      message: 'Job evaluation started',
      data: {
        url: jobUrl,
        company: company || 'Unknown',
        role: jobTitle || 'Unknown Position'
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Generate PDF endpoint
app.post('/api/generate-pdf', async (req, res) => {
  try {
    res.json({
      status: 'generating',
      message: 'PDF generation started',
      command: 'npm run pdf'
    });
    exec('npm run pdf', (error, stdout) => {
      console.log('PDF generated:', stdout);
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get tracker/applications endpoint
app.get('/api/tracker', async (req, res) => {
  try {
    const trackerPath = path.join(process.cwd(), 'data', 'applications.md');
    if (fs.existsSync(trackerPath)) {
      const content = fs.readFileSync(trackerPath, 'utf8');
      res.json({
        status: 'success',
        applications: content
      });
    } else {
      res.json({
        status: 'success',
        applications: 'No applications tracked yet. Start by evaluating a job offer!'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get profile endpoint
app.get('/api/profile', async (req, res) => {
  try {
    const profilePath = path.join(process.cwd(), 'config', 'profile.yml');
    if (fs.existsSync(profilePath)) {
      const content = fs.readFileSync(profilePath, 'utf8');
      res.json({
        status: 'success',
        profile: content
      });
    } else {
      res.json({
        status: 'error',
        message: 'Profile not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get CV endpoint
app.get('/api/cv', async (req, res) => {
  try {
    const cvPath = path.join(process.cwd(), 'cv.md');
    if (fs.existsSync(cvPath)) {
      const content = fs.readFileSync(cvPath, 'utf8');
      res.json({
        status: 'success',
        cv: content
      });
    } else {
      res.json({
        status: 'error',
        message: 'CV not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== GMAIL OAUTH ENDPOINTS ====================

// Gmail login endpoint - get OAuth URL
app.get('/api/auth/login', (req, res) => {
  try {
    const authUrl = gmailAuth.getAuthUrl();
    res.json({
      status: 'success',
      message: 'Redirect to Google OAuth',
      authUrl: authUrl
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Gmail OAuth callback handler
app.get('/api/auth/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.status(400).json({
      status: 'error',
      message: 'No authorization code provided'
    });
  }

  try {
    const result = await gmailAuth.handleCallback(code);
    if (result.success) {
      res.send(`
        <html>
          <head>
            <title>Gmail Connected!</title>
            <style>
              body { font-family: Arial; text-align: center; padding: 50px; }
              .success { color: #4CAF50; font-size: 24px; }
              .message { font-size: 16px; margin-top: 20px; }
              button { padding: 10px 20px; font-size: 16px; cursor: pointer; }
            </style>
          </head>
          <body>
            <div class="success">✓ Gmail Connected Successfully!</div>
            <div class="message">You can now send emails from the app.</div>
            <br />
            <button onclick="window.location='http://localhost:${PORT}'">Return to App</button>
          </body>
        </html>
      `);
    } else {
      res.status(400).json({
        status: 'error',
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Check Gmail authentication status
app.get('/api/auth/status', async (req, res) => {
  try {
    const authenticated = gmailAuth.isAuthenticated();
    const email = authenticated ? await gmailAuth.getAuthenticatedEmail() : null;

    res.json({
      status: 'success',
      authenticated: authenticated,
      email: email,
      tokenStatus: gmailAuth.getTokenStatus()
    });
  } catch (error) {
    res.json({
      status: 'success',
      authenticated: false,
      error: error.message
    });
  }
});

// Logout endpoint
app.get('/api/auth/logout', (req, res) => {
  try {
    const result = gmailAuth.logout();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// ==================== EMAIL SENDING ENDPOINTS ====================

// Send follow-up email
app.post('/api/email/send', async (req, res) => {
  const { to, subject, body, company, role, applicationId } = req.body;

  if (!to || !subject || !body) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: to, subject, body'
    });
  }

  if (!gmailAuth.isAuthenticated()) {
    return res.status(401).json({
      status: 'error',
      message: 'Not authenticated with Gmail. Please login first.'
    });
  }

  try {
    const htmlBody = gmailClient.formatEmailBody(body);
    const result = await gmailClient.sendEmail(to, subject, htmlBody, {
      company,
      role,
      applicationId
    });

    res.json(result);
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get sent emails
app.get('/api/email/sent', async (req, res) => {
  try {
    if (!gmailAuth.isAuthenticated()) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authenticated with Gmail'
      });
    }

    const maxResults = req.query.maxResults || 10;
    const emails = await gmailClient.getSentEmails(maxResults);

    res.json({
      status: 'success',
      count: emails.length,
      emails: emails
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get email status
app.get('/api/email/status/:messageId', async (req, res) => {
  try {
    if (!gmailAuth.isAuthenticated()) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authenticated with Gmail'
      });
    }

    const result = await gmailClient.getEmailStatus(req.params.messageId);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Santiago-Career-Ops Server Running`);
  console.log(`📱 Open: http://localhost:${PORT}`);
  console.log(`🔌 API: http://localhost:${PORT}/api/status`);
  console.log(`📧 Gmail: ${gmailAuth.isAuthenticated() ? '✓ Connected' : '✗ Not connected - Click "Gmail Login" in app'}\n`);
});
