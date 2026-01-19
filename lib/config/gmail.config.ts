import { google } from "googleapis";

// Validate required environment variables
const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const privateKey = process.env.GOOGLE_PRIVATE_KEY;

if (!serviceAccountEmail) {
  throw new Error("GOOGLE_SERVICE_ACCOUNT_EMAIL environment variable is required");
}

if (!privateKey) {
  throw new Error("GOOGLE_PRIVATE_KEY environment variable is required");
}

const jwtClient = new google.auth.JWT({
  email: serviceAccountEmail,
  key: privateKey.replace(/\\n/g, "\n"),
  scopes: ["https://mail.google.com", "https://www.googleapis.com/auth/gmail.modify"],
  subject: process.env.SUPPORT_EMAIL ?? "zx-support@stiegleredtech.org",
});

// Add debugging for environment variables
console.log('Gmail config - Environment check:', {
  serviceAccountEmail: serviceAccountEmail ? 'present' : 'missing',
  privateKeyLength: privateKey?.length || 0,
  supportEmail: process.env.SUPPORT_EMAIL || 'using default',
});

// Only attempt authorization at runtime, not during build
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  jwtClient.authorize((err) => {
    if (err) {
      console.error('JWT authorization failed:', err);
    } else {
      console.log('JWT authorization successful');
    }
  });
}

export const gmail = google.gmail({
  version: "v1",
  auth: jwtClient,
});
