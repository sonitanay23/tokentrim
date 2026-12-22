/** Per-IP rate limit on the lead form. */
export const LEAD_RATE_LIMIT = { requests: 5, windowMs: 10 * 60 * 1000 };

/** Emails we send per day, per server instance. Below Resend's free-tier limit of 100 a day. */
export const DAILY_EMAIL_CAP = 80;

/** Largest request body we read, in characters. */
export const MAX_LEAD_BODY_CHARS = 6000;

/** How long we wait for the database or the email provider. */
export const LEAD_TIMEOUT_MS = 8000;
