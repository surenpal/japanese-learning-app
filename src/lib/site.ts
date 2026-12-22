/**
 * The app's public address, with no slash at the end. Links in emails use this and never the
 * address of the request, which a visitor can fake to send someone else's reset link to their own site.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** Where learners can write to. It is the address the app sends its emails from. */
export const CONTACT_EMAIL = process.env.EMAIL_ADDRESS?.trim() || null;
