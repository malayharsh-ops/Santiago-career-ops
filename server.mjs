import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);
const app = express();
const PORT = 3000;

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

app.listen(PORT, () => {
  console.log(`\n🚀 Santiago-Career-Ops Server Running`);
  console.log(`📱 Open: http://localhost:${PORT}`);
  console.log(`🔌 API: http://localhost:${PORT}/api/status\n`);
});
