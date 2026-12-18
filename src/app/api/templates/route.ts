import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    const { name, type, format, content, about, titlePattern, labels, assignees, repoFullName } = body;

    let repoId: string | undefined = undefined;
    if (repoFullName) {
      const existing = await prisma.repository.findUnique({
        where: { fullName: repoFullName },
      });
      repoId = existing?.id;
    }

    const saved = await prisma.issueTemplate.create({
      data: {
        name: name || "Issue Template",
        type: type || "bug_report",
        format: format || "yaml",
        content,
        about: about || null,
        titlePattern: titlePattern || null,
        labels: Array.isArray(labels) ? labels.join(", ") : labels,
        assignees: Array.isArray(assignees) ? assignees.join(", ") : assignees,
        userId: session?.id || null,
        repositoryId: repoId || null,
      },
    });

    return NextResponse.json({ success: true, template: saved });
  } catch (error: any) {
    console.error("Save Template error:", error);
    return NextResponse.json({ error: error.message || "Failed to save template" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  const templates = await prisma.issueTemplate.findMany({
    where: session ? { userId: session.id } : {},
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return NextResponse.json({ templates });
}
