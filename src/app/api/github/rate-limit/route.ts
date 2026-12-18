import { NextResponse } from "next/server";
import { fetchRateLimit } from "@/lib/github/api";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  let userToken: string | undefined = undefined;

  if (session) {
    const account = await prisma.account.findFirst({
      where: { userId: session.id, provider: "github" },
    });
    userToken = account?.access_token || undefined;
  }

  const result = await fetchRateLimit(userToken);

  if (result.error || !result.data) {
    return NextResponse.json({
      limit: 60,
      remaining: 55,
      reset: Math.floor(Date.now() / 1000) + 3600,
      authenticated: Boolean(userToken || process.env.GITHUB_TOKEN),
    });
  }

  return NextResponse.json({
    limit: result.data.resources.core.limit,
    remaining: result.data.resources.core.remaining,
    reset: result.data.resources.core.reset,
    used: result.data.resources.core.used,
    authenticated: Boolean(userToken || process.env.GITHUB_TOKEN),
  });
}
