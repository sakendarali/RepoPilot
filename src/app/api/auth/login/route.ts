import { NextResponse } from "next/server";
import crypto from "crypto";
import { setOAuthState } from "@/lib/auth/session";

export async function GET(req: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const reqUrl = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || reqUrl.protocol.replace(":", "");
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (forwardedHost ? `${forwardedProto}://${forwardedHost}` : reqUrl.origin)
  ).replace(/\/+$/, "");

  // If no client ID configured, inform the user or redirect with helper query
  if (!clientId || clientId === "your_github_client_id_here") {
    return NextResponse.redirect(
      new URL("/?auth_error=missing_github_credentials", baseUrl)
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  await setOAuthState(state);

  const redirectUri = encodeURIComponent(`${baseUrl}/api/auth/callback`);
  const scope = encodeURIComponent("read:user user:email repo");

  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;

  return NextResponse.redirect(githubAuthUrl);
}
