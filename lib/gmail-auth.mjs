import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_PATH = path.join(__dirname, '../.auth/token.json');

let oauth2Client = null;

/**
 * Initialize OAuth2 client with credentials from environment
 */
export function initializeAuth() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.REDIRECT_URI || 'http://localhost:8000/api/auth/callback';

  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env');
  }

  oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  // Load saved token if it exists
  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
    oauth2Client.setCredentials(token);
  }

  return oauth2Client;
}

/**
 * Get the OAuth2 client (must call initializeAuth first)
 */
export function getOAuth2Client() {
  if (!oauth2Client) {
    initializeAuth();
  }
  return oauth2Client;
}

/**
 * Generate OAuth2 authorization URL for user to visit
 */
export function getAuthUrl() {
  const client = getOAuth2Client();

  const scopes = [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.modify',
    'https://www.googleapis.com/auth/userinfo.email',
  ];

  const authUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent', // Force consent screen to get refresh token
  });

  return authUrl;
}

/**
 * Handle OAuth2 callback and store token
 */
export async function handleCallback(code) {
  const client = getOAuth2Client();

  try {
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    // Save token to disk for later use
    ensureTokenDir();
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));

    return { success: true, message: 'Successfully authenticated with Gmail' };
  } catch (error) {
    console.error('Error getting tokens:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get current access token (refresh if needed)
 */
export async function getAccessToken() {
  const client = getOAuth2Client();

  try {
    const { credentials } = await client.refreshAccessToken();
    client.setCredentials(credentials);
    return credentials.access_token;
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated() {
  const client = getOAuth2Client();
  const credentials = client.credentials;
  return credentials && credentials.access_token;
}

/**
 * Get authenticated user email
 */
export async function getAuthenticatedEmail() {
  if (!isAuthenticated()) {
    return null;
  }

  try {
    const people = google.people({ version: 'v1', auth: getOAuth2Client() });
    const response = await people.people.get({
      resourceName: 'people/me',
      personFields: 'emailAddresses',
    });

    const emailAddresses = response.data.emailAddresses || [];
    if (emailAddresses.length > 0) {
      return emailAddresses[0].value;
    }
  } catch (error) {
    console.error('Error getting authenticated email:', error);
  }

  return null;
}

/**
 * Logout and remove stored token
 */
export function logout() {
  const client = getOAuth2Client();
  client.setCredentials({});

  if (fs.existsSync(TOKEN_PATH)) {
    fs.unlinkSync(TOKEN_PATH);
  }

  return { success: true, message: 'Successfully logged out' };
}

/**
 * Helper: ensure token directory exists
 */
function ensureTokenDir() {
  const dir = path.dirname(TOKEN_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Get token status for debugging
 */
export function getTokenStatus() {
  return {
    authenticated: isAuthenticated(),
    tokenPath: TOKEN_PATH,
    tokenExists: fs.existsSync(TOKEN_PATH),
    tokenAge: fs.existsSync(TOKEN_PATH)
      ? new Date(fs.statSync(TOKEN_PATH).mtimeMs).toISOString()
      : null,
  };
}
