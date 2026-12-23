import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "summate_blog_admin";
const TOKEN_MESSAGE = "summate-blog-admin-v1";
const SESSION_SECONDS = 60 * 60 * 12;

function password(): string {
  return process.env.BLOG_ADMIN_PASSWORD ?? "";
}

export function adminIsConfigured(): boolean {
  return password().length > 0;
}

function sessionToken(): string {
  return createHmac("sha256", password()).update(TOKEN_MESSAGE).digest("hex");
}

/** Without a password the studio is open on a developer's machine and locked everywhere else. */
function openForDevelopment(): boolean {
  return !adminIsConfigured() && process.env.NODE_ENV !== "production";
}

export function isBlogAdmin(): boolean {
  if (!adminIsConfigured()) return openForDevelopment();

  const value = cookies().get(COOKIE_NAME)?.value;
  if (!value) return false;

  const expected = sessionToken();
  const supplied = Buffer.from(value);
  const target = Buffer.from(expected);
  return supplied.length === target.length && timingSafeEqual(supplied, target);
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function signIn(passwordAttempt: string): Promise<LoginResult> {
  if (openForDevelopment()) return { ok: true };
  if (!adminIsConfigured()) {
    return { ok: false, error: "The studio is locked. Set BLOG_ADMIN_PASSWORD on the server to open it." };
  }

  if (passwordAttempt !== password()) {
    return { ok: false, error: "That password doesn't match." };
  }

  cookies().set(COOKIE_NAME, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/blogs/admin",
    maxAge: SESSION_SECONDS,
  });

  return { ok: true };
}

export async function signOut(): Promise<void> {
  cookies().delete(COOKIE_NAME);
}
