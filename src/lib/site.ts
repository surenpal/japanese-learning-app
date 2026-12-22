/**
 * The site's own address, used in search listings, link previews and the sitemap.
 *
 * On Vercel this follows the project's main domain by itself: add the new domain there and deploy
 * again. Set NEXT_PUBLIC_SITE_URL only to use a different address.
 */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (productionHost ? `https://${productionHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
