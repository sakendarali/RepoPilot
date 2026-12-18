import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const demoGithubId = "99999999";
    const demoLogin = "octocat-repopilot";

    // Upsert demo user
    const user = await prisma.user.upsert({
      where: { githubId: demoGithubId },
      update: {},
      create: {
        name: "RepoPilot Explorer",
        email: "pilot@repopilot.dev",
        githubUsername: demoLogin,
        githubId: demoGithubId,
        image: "https://avatars.githubusercontent.com/u/583231?v=4",
        plan: "PRO",
      },
    });

    // Ensure settings
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        theme: "dark",
        defaultExportFormat: "pdf",
      },
    });

    // Create session
    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      githubId: user.githubId,
      image: user.image,
      plan: user.plan,
    });

    return NextResponse.json({ success: true, redirect: "/dashboard" });
  } catch (err: any) {
    console.error("Demo login error:", err);
    return NextResponse.json({ error: "Failed to create demo session" }, { status: 500 });
  }
}
