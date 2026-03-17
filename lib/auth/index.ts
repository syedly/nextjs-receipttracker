/**
 * lib/auth/index.ts
 * Custom JWT auth — bcryptjs passwords, jose JWT, HTTP-only cookie.
 * 
 * IMPORTANT: User model is imported lazily (inside functions) to avoid
 * the "Cannot read properties of undefined (reading 'User')" error
 * that occurs when Mongoose models are accessed before initialization.
 */

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/connect";

const SECRET      = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-me-at-least-32-chars-long!!!"
);
const COOKIE_NAME = "rt_token";
const MAX_AGE     = 60 * 60 * 24 * 7; // 7 days

export interface JWTPayload {
  userId: string;
  email:  string;
  name:   string;
}

// ── Sign JWT ──────────────────────────────────────────────────
export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(SECRET);
}

// ── Verify JWT ────────────────────────────────────────────────
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

// ── Set auth cookie ───────────────────────────────────────────
export function setAuthCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge:   MAX_AGE,
    path:     "/",
  });
}

// ── Clear auth cookie ─────────────────────────────────────────
export function clearAuthCookie() {
  cookies().set(COOKIE_NAME, "", {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge:   0,
    path:     "/",
  });
}

// ── Get token from cookies (server components / API routes) ───
export function getTokenFromCookies(): string | null {
  try {
    return cookies().get(COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}

// ── Get token from request (middleware) ───────────────────────
export function getTokenFromRequest(req: NextRequest): string | null {
  return req.cookies.get(COOKIE_NAME)?.value ?? null;
}

// ── Get current user — throws if unauthenticated ──────────────
export async function getCurrentUser() {
  const token = getTokenFromCookies();
  if (!token) throw new Error("Unauthenticated");

  const payload = await verifyToken(token);
  if (!payload) throw new Error("Invalid token");

  // Connect first, THEN import the model — avoids mongoose.models being undefined
  await connectDB();
  const { User } = await import("@/lib/models/User");

  const user = await User.findById(payload.userId).lean();
  if (!user) throw new Error("User not found");

  return user;
}

// ── Get current user or null (non-throwing) ───────────────────
export async function getCurrentUserOrNull() {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}
