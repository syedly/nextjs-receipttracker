import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret");
const COOKIE_NAME = "auth-token"; // change this to match your actual cookie name

export function getTokenFromRequest(req: NextRequest): string | null {
  // Check cookie first
  const cookie = req.cookies.get(COOKIE_NAME)?.value;
  if (cookie) return cookie;

  // Check Authorization header as fallback
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);

  return null;
}

export async function verifyToken(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as { userId: string };
  } catch {
    return null;
  }
}