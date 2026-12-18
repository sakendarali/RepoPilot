import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({
      theme: "dark",
      plan: "FREE",
      hasCustomToken: false,
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { settings: true },
  });

  return NextResponse.json({
    user: {
      name: user?.name,
      email: user?.email,
      githubUsername: user?.githubUsername,
      plan: user?.plan || "FREE",
    },
    settings: {
      theme: user?.settings?.theme || "dark",
      defaultExportFormat: user?.settings?.defaultExportFormat || "pdf",
      hasCustomToken: Boolean(user?.settings?.customGithubToken),
    },
  });
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { plan, theme, customGithubToken, defaultExportFormat } = body;

    if (plan) {
      await prisma.user.update({
        where: { id: session.id },
        data: { plan },
      });
    }

    if (theme || customGithubToken !== undefined || defaultExportFormat) {
      await prisma.userSettings.upsert({
        where: { userId: session.id },
        update: {
          ...(theme ? { theme } : {}),
          ...(defaultExportFormat ? { defaultExportFormat } : {}),
          ...(customGithubToken !== undefined ? { customGithubToken: customGithubToken || null } : {}),
        },
        create: {
          userId: session.id,
          theme: theme || "dark",
          defaultExportFormat: defaultExportFormat || "pdf",
          customGithubToken: customGithubToken || null,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update settings" }, { status: 500 });
  }
}
