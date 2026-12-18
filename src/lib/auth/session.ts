import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "repopilot_session";
const OAUTH_STATE_COOKIE_NAME = "repopilot_oauth_state";
const SESSION_SECRET = process.env.SESSION_SECRET || "repopilot_secure_default_secret_key_change_me_in_prod";

export interface SessionUser {
  id: string;
  name: string | null;
  email: string | null;
  githubUsername: string | null;
  githubId: string | null;
  image: string | null;
  plan: string;
  accessToken?: string; // only used internally on server
}

function sign(payload: string): string {
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(payload);
  const digest = hmac.digest("hex");
  return `${Buffer.from(payload).toString("base64")}.${digest}`;
}

function verify(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b64Payload, signature] = parts;
  const payload = Buffer.from(b64Payload, "base64").toString("utf-8");
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(payload);
  const expectedSignature = hmac.digest("hex");
  if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return payload;
  }
  return null;
}

export async function createSession(user: SessionUser) {
  const cookieStore = cookies();
  const payload = JSON.stringify(user);
  const signedToken = sign(payload);

  cookieStore.set(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verify(token);
    if (!payload) return null;

    return JSON.parse(payload) as SessionUser;
  } catch (err) {
    console.error("Error reading session:", err);
    return null;
  }
}

export async function destroySession() {
  const cookieStore = cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function setOAuthState(state: string) {
  const cookieStore = cookies();
  cookieStore.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10, // 10 minutes
  });
}

export async function getOAuthState(): Promise<string | null> {
  const cookieStore = cookies();
  return cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value || null;
}

export async function clearOAuthState() {
  const cookieStore = cookies();
  cookieStore.delete(OAUTH_STATE_COOKIE_NAME);
}
