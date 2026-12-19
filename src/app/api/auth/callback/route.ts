import { NextResponse } from "next/server";
import { getOAuthState, clearOAuthState, createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (forwardedHost ? `${forwardedProto}://${forwardedHost}` : url.origin)
  ).replace(/\/+$/, "");

  const savedState = await getOAuthState();
  await clearOAuthState();

  if (!state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/?auth_error=csrf_validation_failed", baseUrl));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/?auth_error=no_code_provided", baseUrl));
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  try {
    // 1. Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      console.error("GitHub OAuth token exchange error:", tokenData);
      return NextResponse.redirect(
        new URL(`/?auth_error=${encodeURIComponent(tokenData.error_description || "token_exchange_failed")}`, baseUrl)
      );
    }

    const accessToken = tokenData.access_token;

    // 2. Fetch authenticated user profile
    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "RepoPilot-App",
      },
    });

    if (!userRes.ok) {
      throw new Error(`Failed to fetch GitHub user: ${userRes.statusText}`);
    }

    const ghUser = await userRes.json();

    // 3. Fetch user email if not public
    let email = ghUser.email;
    if (!email) {
      try {
        const emailsRes = await fetch("https://api.github.com/user/emails", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "RepoPilot-App",
          },
        });
        if (emailsRes.ok) {
          const emails = await emailsRes.json();
          const primaryEmail = emails.find((e: any) => e.primary && e.verified) || emails[0];
          if (primaryEmail) email = primaryEmail.email;
        }
      } catch (e) {
        console.warn("Could not fetch user emails:", e);
      }
    }

    // 4. Upsert User in database
    const user = await prisma.user.upsert({
      where: { githubId: String(ghUser.id) },
      update: {
        name: ghUser.name || ghUser.login,
        email: email || undefined,
        image: ghUser.avatar_url,
        githubUsername: ghUser.login,
      },
      create: {
        name: ghUser.name || ghUser.login,
        email: email || `${ghUser.login}@users.noreply.github.com`,
        image: ghUser.avatar_url,
        githubUsername: ghUser.login,
        githubId: String(ghUser.id),
        plan: "FREE",
      },
    });

    // 5. Upsert Account record with tokens
    await prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: "github",
          providerAccountId: String(ghUser.id),
        },
      },
      update: {
        access_token: accessToken,
        token_type: tokenData.token_type,
        scope: tokenData.scope,
      },
      create: {
        userId: user.id,
        provider: "github",
        providerAccountId: String(ghUser.id),
        access_token: accessToken,
        token_type: tokenData.token_type,
        scope: tokenData.scope,
      },
    });

    // 6. Ensure UserSettings exist
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        theme: "dark",
        defaultExportFormat: "pdf",
      },
    });

    // 7. Create secure session cookie
    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      githubId: user.githubId,
      image: user.image,
      plan: user.plan,
      accessToken,
    });

    return NextResponse.redirect(new URL("/dashboard", baseUrl));
  } catch (error: any) {
    console.error("OAuth Callback error:", error);
    return NextResponse.redirect(new URL("/?auth_error=authentication_failed", baseUrl));
  }
}
