/**
 * The site's own address, used in search listings, link previews, the sitemap and emails.
 * Links in emails must use this and never the address of the request, which a visitor can fake to
 * send someone else's password reset link to their own site.
 *
 * On Vercel this follows the project's main domain by itself: add the new domain there and deploy
 * again. Set NEXT_PUBLIC_SITE_URL only to use a different address.
 */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (productionHost ? `https://${productionHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

/** Where learners can write to. It is the address the app sends its emails from. */
export const CONTACT_EMAIL = process.env.EMAIL_ADDRESS?.trim() || null;
