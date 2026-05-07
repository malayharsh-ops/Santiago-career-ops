# Gmail Integration Setup Guide

Santiago-career-ops now integrates with Gmail to automatically send follow-up emails to hiring managers and recruiters.

## Overview

- **Send follow-ups automatically** via Gmail
- **Track email status** in your application tracker
- **Secure OAuth2 authentication** - your credentials are encrypted
- **Human-in-the-loop** - review emails before sending

## Step 1: Get Google OAuth Credentials

### 1.1 Go to Google Cloud Console
1. Open: https://console.cloud.google.com
2. Sign in with your Google account
3. Create a new project (or select existing one)
   - Click "Select a Project" → "New Project"
   - Name: "Santiago Career-Ops"
   - Click "Create"

### 1.2 Enable Gmail API
1. In the left sidebar, go to **APIs & Services** → **Library**
2. Search for **"Gmail API"**
3. Click on it and press **"Enable"**
4. Wait for it to enable (takes ~30 seconds)

### 1.3 Create OAuth Credentials
1. Go to **APIs & Services** → **Credentials** (left sidebar)
2. Click **"+ Create Credentials"** → **"OAuth client ID"**
3. If prompted, click **"Create Consent Screen"** first:
   - Choose **"External"** user type
   - Fill in basic info (app name, email)
   - No need to add scopes, just save
   - Back to "Create Credentials"
4. In "Create OAuth client ID":
   - Application type: **"Web application"**
   - Name: "Santiago Career-Ops"
   - Authorized redirect URIs: Add `http://localhost:8000/api/auth/callback`
   - Click **"Create"**

### 1.4 Get Your Credentials
1. You'll see a popup with "Client ID" and "Client secret"
2. **Copy both** - you'll need them in the next step
3. Download the JSON file (click the download icon)

## Step 2: Configure Local Environment

### 2.1 Create .env File
1. In the Santiago-career-ops directory, create a file named `.env` (note: starts with a dot)
2. Copy this template and fill in your credentials:

```bash
# Gmail OAuth2 Configuration
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
REDIRECT_URI=http://localhost:8000/api/auth/callback
GMAIL_SENDER_EMAIL=your-email@gmail.com
NODE_ENV=development
PORT=8000
```

3. Replace:
   - `your-client-id-here.apps.googleusercontent.com` with your actual Client ID
   - `your-client-secret-here` with your actual Client secret  
   - `your-email@gmail.com` with your Gmail email address

### 2.2 Verify .env is Gitignored
```bash
cat .gitignore | grep ".env"
```
You should see `.env` listed. This prevents your credentials from being committed.

## Step 3: Start the Server and Connect

### 3.1 Make sure dependencies are installed
```bash
npm install
```

### 3.2 Start the server
```bash
node server.mjs
```

You should see:
```
🚀 Santiago-Career-Ops Server Running
📱 Open: http://localhost:8000
🔌 API: http://localhost:8000/api/status
📧 Gmail: ✗ Not connected - Click "Gmail Login" in app
```

### 3.3 Open the web app
- Go to: **http://localhost:8000**
- You should see the Gmail status indicator (red/disconnected)

## Step 4: Authenticate with Gmail

### 4.1 Click "Connect Gmail" Button
1. On the web app, you'll see a red Gmail status indicator
2. Click the **"Connect Gmail"** button (red button in the top card)
3. You'll be redirected to Google login

### 4.2 Sign In
1. Sign in with the Gmail account you want to use for sending emails
2. You may see "Santiago Career-Ops wants access to your Gmail"
3. Click **"Allow"**

### 4.3 Success!
You'll see:
- ✓ Green status indicator (top right)
- ✓ "Gmail Connected" message
- ✓ Email sending form is now active

## Step 5: Send Your First Follow-up Email

### 5.1 Fill out the form
1. Recipient Email: Enter the hiring manager's email
2. Company Name: (optional) Company name
3. Role Title: (optional) Job title
4. Email Subject: e.g., "Following up on Senior Engineer application"
5. Email Body: Your follow-up message

### 5.2 Click "Send Email"
- Email is sent via Gmail immediately
- You'll see a confirmation: "✓ Email sent to [recipient]"
- The email appears in your Gmail sent folder within seconds

### 5.3 Check Your Gmail
- Open Gmail
- Go to **Sent** folder
- Your email will be there with the same subject

## Troubleshooting

### Error: "Google_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env"
- ✓ Make sure `.env` file exists in the project root
- ✓ Make sure you filled in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- ✓ Restart the server after creating/editing `.env`

### Error: "OAuth2 callback failed"
This usually means:
1. **Redirect URI mismatch**:
   - In Google Cloud Console → Credentials → your OAuth app
   - Make sure "Authorized redirect URIs" includes `http://localhost:8000/api/auth/callback`
   - Restart the server if you changed it

2. **Invalid credentials**:
   - Copy-paste your Client ID and Secret directly from Google Cloud Console
   - Make sure there are no extra spaces or quotes

### Error: "Not authenticated with Gmail"
- Make sure you clicked "Connect Gmail" and approved access
- Try logging out (click "Disconnect Gmail") and logging in again

### Gmail shows "less secure" warning
- This is normal for development
- Google shows this because you created custom OAuth credentials
- In production, use Google's official verification process (not needed for personal use)

## Security Notes

### Never commit your .env file
```bash
# Good ✓
git add src/ public/ server.mjs
git commit -m "Add feature"

# Bad ✗
git add .env
```

### Protect your Client Secret
- Never share your Google credentials
- Don't commit `.env` to GitHub
- The `.gitignore` file protects you, but double-check

### Token Security
- Refresh tokens are stored in `.auth/token.json` (gitignored)
- Access tokens expire automatically and refresh
- Logging out deletes your tokens

## Advanced: Multiple Gmail Accounts

If you want to use multiple Gmail accounts:

1. Create multiple `.env` files:
   - `.env` (default)
   - `.env.personal`
   - `.env.work`

2. Load specific one:
   ```bash
   source .env.personal && node server.mjs
   ```

## Getting Help

- Check server logs for detailed error messages
- Open DevTools (F12) in your browser for client-side errors
- Join Discord: https://discord.gg/8pRpHETxa4
- See `lib/gmail-auth.mjs` and `lib/gmail-client.mjs` for implementation details

## Next Steps

1. ✅ Set up OAuth credentials
2. ✅ Create `.env` file
3. ✅ Connect Gmail in the app
4. ✅ Send your first follow-up
5. 📝 Use `/career-ops followup` to get follow-up suggestions
6. 📧 Send follow-ups directly from the web app
