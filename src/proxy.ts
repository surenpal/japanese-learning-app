import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const publicRoutes = ["/", "/login", "/register", "/credits", "/forgot-password", "/reset-password", "/privacy", "/terms"];

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isPublic = publicRoutes.includes(nextUrl.pathname);

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  if (session && (nextUrl.pathname === "/login" || nextUrl.pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Pages only: not the API, Next's own files, or anything with a file extension (icons, kanji data, robots.txt).
  matcher: ["/((?!api|_next/|opengraph-image|.*\\.[a-z0-9]+$).*)"],
};
