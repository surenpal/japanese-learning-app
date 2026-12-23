import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Pages that only lead to the sign-in page, so there is nothing in them to list. */
const PRIVATE = [
  "/api/", "/login?", "/dashboard", "/welcome", "/flashcards", "/review", "/quizzes", "/coach", "/play", "/story",
  "/listening", "/talk", "/progress", "/search", "/jft", "/skill-test",
];

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: PRIVATE }, sitemap: absoluteUrl("/sitemap.xml") };
}
