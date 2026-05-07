import { google } from 'googleapis';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getOAuth2Client, getAccessToken, getAuthenticatedEmail } from './gmail-auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SENT_EMAILS_LOG = path.join(__dirname, '../data/sent-emails.md');

/**
 * Create Gmail transport for sending emails
 */
async function createGmailTransport() {
  const token = await getAccessToken();
  const email = await getAuthenticatedEmail();

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      type: 'OAuth2',
      user: email,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: getOAuth2Client().credentials.refresh_token,
      accessToken: token,
    },
  });

  return transporter;
}

/**
 * Send follow-up email to job contact
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} body - Email body (plain text or HTML)
 * @param {object} metadata - Email metadata {company, role, applicationId}
 * @returns {Promise} Send result
 */
export async function sendEmail(to, subject, body, metadata = {}) {
  try {
    const transporter = await createGmailTransport();
    const senderEmail = await getAuthenticatedEmail();

    const mailOptions = {
      from: senderEmail,
      to: to,
      subject: subject,
      html: body,
      headers: {
        'X-Santiago-AppID': metadata.applicationId || 'unknown',
        'X-Santiago-Company': metadata.company || 'unknown',
        'X-Santiago-Role': metadata.role || 'unknown',
      },
    };

    const result = await transporter.sendMail(mailOptions);

    // Log sent email
    await logSentEmail({
      to,
      subject,
      company: metadata.company,
      role: metadata.role,
      applicationId: metadata.applicationId,
      timestamp: new Date().toISOString(),
      messageId: result.messageId,
      status: 'sent',
    });

    return {
      success: true,
      messageId: result.messageId,
      message: `Email sent to ${to}`,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Get list of sent emails from Gmail
 */
export async function getSentEmails(maxResults = 10) {
  try {
    const gmail = google.gmail({ version: 'v1', auth: getOAuth2Client() });

    const response = await gmail.users.messages.list({
      userId: 'me',
      q: 'label:SENT',
      maxResults: maxResults,
    });

    const messages = response.data.messages || [];
    const emailsList = [];

    for (const message of messages) {
      const msg = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'metadata',
        metadataHeaders: ['Subject', 'From', 'To', 'Date'],
      });

      const headers = msg.data.payload.headers || [];
      const headerMap = {};
      headers.forEach((h) => {
        headerMap[h.name] = h.value;
      });

      emailsList.push({
        id: message.id,
        subject: headerMap['Subject'] || '(no subject)',
        to: headerMap['To'] || 'unknown',
        from: headerMap['From'] || 'unknown',
        date: headerMap['Date'] || 'unknown',
      });
    }

    return emailsList;
  } catch (error) {
    console.error('Error getting sent emails:', error);
    return [];
  }
}

/**
 * Log sent email to local file for record keeping
 */
async function logSentEmail(emailData) {
  try {
    ensureSentEmailsFile();

    let content = '';
    if (fs.existsSync(SENT_EMAILS_LOG)) {
      content = fs.readFileSync(SENT_EMAILS_LOG, 'utf8');
    }

    if (!content.includes('# Sent Emails Log')) {
      content = '# Sent Emails Log\n\n';
    }

    const logEntry = `
## ${emailData.timestamp}

- **To:** ${emailData.to}
- **Company:** ${emailData.company || 'N/A'}
- **Role:** ${emailData.role || 'N/A'}
- **Subject:** ${emailData.subject}
- **Status:** ${emailData.status}
- **Message ID:** ${emailData.messageId}
- **Application ID:** ${emailData.applicationId || 'N/A'}

---
`;

    fs.writeFileSync(SENT_EMAILS_LOG, content + logEntry);
  } catch (error) {
    console.error('Error logging sent email:', error);
  }
}

/**
 * Get email status
 */
export async function getEmailStatus(messageId) {
  try {
    const gmail = google.gmail({ version: 'v1', auth: getOAuth2Client() });

    const message = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'metadata',
      metadataHeaders: ['Subject', 'From', 'To', 'Date'],
    });

    const headers = message.data.payload.headers || [];
    const headerMap = {};
    headers.forEach((h) => {
      headerMap[h.name] = h.value;
    });

    return {
      success: true,
      id: messageId,
      subject: headerMap['Subject'],
      to: headerMap['To'],
      from: headerMap['From'],
      date: headerMap['Date'],
      status: 'delivered',
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Helper: ensure sent emails file exists
 */
function ensureSentEmailsFile() {
  const dir = path.dirname(SENT_EMAILS_LOG);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(SENT_EMAILS_LOG)) {
    fs.writeFileSync(SENT_EMAILS_LOG, '# Sent Emails Log\n\n');
  }
}

/**
 * Format email body with HTML
 */
export function formatEmailBody(plainText) {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .email-body { max-width: 600px; margin: 0 auto; padding: 20px; }
    p { margin: 0 0 15px 0; }
    a { color: #667eea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="email-body">
    ${plainText.replace(/\n/g, '</p><p>')}
  </div>
</body>
</html>
  `.trim();
}
