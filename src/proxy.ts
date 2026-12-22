import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { isPublicStudyPage } from "@/lib/public-access";

const publicRoutes = ["/", "/login", "/register", "/credits", "/forgot-password", "/reset-password", "/privacy", "/terms"];

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isPublic = publicRoutes.includes(nextUrl.pathname) || isPublicStudyPage(nextUrl.pathname);

  if (!session && !isPublic) {
    const login = new URL("/login", nextUrl);
    login.searchParams.set("next", nextUrl.pathname + nextUrl.search);
    return NextResponse.redirect(login);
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
