import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    const { repoFullName, format, title, summary } = body;

    let repo = await prisma.repository.findUnique({
      where: { fullName: repoFullName },
    });

    if (!repo) {
      repo = await prisma.repository.create({
        data: {
          githubRepoId: Math.floor(Math.random() * 1000000),
          owner: repoFullName.split("/")[0],
          name: repoFullName.split("/")[1],
          fullName: repoFullName,
          url: `https://github.com/${repoFullName}`,
          userId: session?.id || null,
        },
      });
    }

    const report = await prisma.analyticsReport.create({
      data: {
        userId: session?.id || null,
        repositoryId: repo.id,
        title: title || `${repoFullName} Audit Report`,
        format: format || "pdf",
        status: "completed",
        summary: summary ? JSON.stringify(summary) : null,
      },
    });

    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    console.error("Export record error:", error);
    return NextResponse.json({ error: error.message || "Failed to record report" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  const reports = await prisma.analyticsReport.findMany({
    where: session ? { userId: session.id } : {},
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      repository: {
        select: { fullName: true },
      },
    },
  });

  return NextResponse.json({ reports });
}
