import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth-edge"; // ← changed import

const PROTECTED_PAGES = ["/dashboard", "/receipts", "/analytics", "/upload", "/settings"];
const PROTECTED_API   = ["/api/receipts", "/api/upload", "/api/analytics"];
const AUTH_PAGES      = ["/login", "/register"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isProtectedPage = PROTECTED_PAGES.some((p) => pathname.startsWith(p));
  const isProtectedApi  = PROTECTED_API.some((p) => pathname.startsWith(p));
  const isAuthPage      = AUTH_PAGES.some((p) => pathname.startsWith(p));

  const token    = getTokenFromRequest(req);
  const payload  = token ? await verifyToken(token) : null;
  const isAuthed = !!payload;

  if (isAuthPage && isAuthed) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isProtectedPage && !isAuthed) {
    const url = new URL("/login", req.url);
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  if (isProtectedApi && !isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};