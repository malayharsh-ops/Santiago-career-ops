# 🚀 Santiago Career-Ops with Gmail - Quick Start

Your **complete job search automation + Gmail email app** is ready!

## What You Now Have

✅ **Job Evaluation** - AI scoring system (A-F evaluation)  
✅ **CV Generation** - ATS-optimized PDFs  
✅ **Portal Scanning** - 45+ company job sites  
✅ **Application Tracking** - Pipeline management  
✅ **Gmail Integration** - Send follow-ups directly  
✅ **Beautiful Web UI** - Modern interface at http://localhost:8000  

## Option 1: Quick Demo (No Gmail Setup)

Want to try it without Gmail credentials first?

```bash
cd /home/user/Santiago-career-ops
node server.mjs &
# Open: http://localhost:8000
```

You can:
- ✓ Scan job portals
- ✓ Generate CV PDFs
- ✓ Track applications
- (Gmail features will show "not connected")

## Option 2: Full Setup with Gmail (Recommended)

### Step 1: Get Google OAuth Credentials (5 minutes)

**Follow this guide:** `docs/GMAIL_SETUP.md`

Quick summary:
1. Go to: https://console.cloud.google.com
2. Create a project, enable Gmail API
3. Create OAuth 2.0 credentials (type: Web application)
4. Set redirect URI to: `http://localhost:8000/api/auth/callback`
5. Copy your Client ID and Client Secret

### Step 2: Create .env File

In the Santiago-career-ops directory, create a file called `.env` with:

```
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
REDIRECT_URI=http://localhost:8000/api/auth/callback
GMAIL_SENDER_EMAIL=your-email@gmail.com
NODE_ENV=development
PORT=8000
```

Replace with your actual credentials from Google Cloud Console.

### Step 3: Start the Server

```bash
cd /home/user/Santiago-career-ops
node server.mjs
```

You should see:
```
🚀 Santiago-Career-Ops Server Running
📱 Open: http://localhost:8000
🔌 API: http://localhost:8000/api/status
📧 Gmail: ✓ Connected
```

### Step 4: Open the App

Go to: **http://localhost:8000**

You should see:
- ✓ Green Gmail status indicator (top right)
- ✓ "Gmail Connected" message
- ✓ All features unlocked

### Step 5: Send Your First Follow-up Email

1. Click the "📧 Send Follow-up Email" card
2. Fill in:
   - **Recipient Email:** hiring@company.com
   - **Company Name:** Google
   - **Role Title:** Senior Engineer
   - **Email Subject:** Following up on application
   - **Email Body:** Your message here
3. Click "Send Email"
4. Check your Gmail sent folder - it's there!

## Commands

### Start Server
```bash
cd /home/user/Santiago-career-ops
node server.mjs
```

### Access Web App
- Open browser: **http://localhost:8000**
- Or IPv4: **http://127.0.0.1:8000**

### Scan Job Portals (CLI)
```bash
node scan.mjs
```

### Generate CV (CLI)
```bash
npm run pdf
```

### Check System Health
```bash
npm run doctor
```

### Use Claude Code Integration
```bash
claude
# Then use: /career-ops, /career-ops scan, /career-ops pdf, etc.
```

## API Endpoints

Once running, these endpoints are available:

### Status
- `GET /api/status` - System health check
- `GET /health` - Simple health check

### Job Search
- `POST /api/scan` - Start portal scan
- `POST /api/evaluate` - Evaluate job offer
- `GET /api/tracker` - View applications

### Gmail OAuth
- `GET /api/auth/login` - Start Gmail login flow
- `GET /api/auth/callback` - OAuth redirect (automatic)
- `GET /api/auth/status` - Check Gmail connection status
- `GET /api/auth/logout` - Disconnect Gmail

### Email Sending
- `POST /api/email/send` - Send follow-up email
- `GET /api/email/sent` - List sent emails
- `GET /api/email/status/{messageId}` - Check email status

### User Data
- `GET /api/cv` - View CV
- `GET /api/profile` - View profile
- `GET /api/tracker` - View application tracker

## Files Created

### New Files
- `lib/gmail-auth.mjs` - OAuth2 authentication
- `lib/gmail-client.mjs` - Gmail API wrapper
- `server.mjs` - Express.js server with Gmail routes
- `config/gmail-config.yml` - Gmail settings
- `.env.example` - Environment template
- `docs/GMAIL_SETUP.md` - Detailed setup guide
- `public/index.html` - New Gmail-integrated UI

### Updated Files
- `package.json` - Added googleapis, nodemailer, dotenv
- `.gitignore` - Added .env, credentials, tokens

## Troubleshooting

### Error: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env"
- ✓ Create `.env` file in project root (not in subdirectories)
- ✓ Add your Google OAuth credentials
- ✓ Restart the server

### Connection Refused on localhost:8000
- Make sure server is running: `node server.mjs`
- Try: http://127.0.0.1:8000
- Check if another app uses port 8000: `lsof -i :8000`

### Gmail Login Fails
- Check your .env file has correct credentials
- Make sure redirect URI in Google Cloud Console is: `http://localhost:8000/api/auth/callback`
- Try logging out and back in

### SSL Certificate Error
- This is expected in development
- Google shows "less secure app" warning - this is normal
- In production, use Google's verification process

## Next Steps

1. ✅ Install dependencies (already done: `npm install`)
2. ✅ Build Gmail modules (already done)
3. 📝 Set up Google OAuth credentials
4. 📝 Create .env file
5. ✅ Start server
6. 📝 Connect Gmail in web app
7. ✅ Send follow-up emails

## Security

⚠️ **Important:**
- `.env` is in `.gitignore` - your credentials are protected
- Never commit `.env` to GitHub
- Never share your Client Secret
- Tokens are encrypted and stored locally

## Support

- Full setup guide: `docs/GMAIL_SETUP.md`
- Code documentation: Read comments in `lib/gmail-auth.mjs` and `lib/gmail-client.mjs`
- GitHub: https://github.com/malayharsh-ops/Santiago-career-ops
- Discord: https://discord.gg/8pRpHETxa4

## Features Unlocked

With Gmail connected, you can now:

✓ **Send follow-ups instantly** to hiring managers  
✓ **Track email status** in your applications  
✓ **Save follow-up history** in data/sent-emails.md  
✓ **Automate reminders** (with Claude Code integration)  
✓ **Generate tailored emails** based on job analysis  

---

**Your app is ready to use!** 🎉

Start with the quick demo, then set up Gmail credentials for full functionality.

```bash
node server.mjs
# Open http://localhost:8000
```
