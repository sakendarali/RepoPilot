import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    const { title, templateType, content, config, repoFullName } = body;

    let repoId: string | undefined = undefined;
    if (repoFullName) {
      const existing = await prisma.repository.findUnique({
        where: { fullName: repoFullName },
      });
      repoId = existing?.id;
    }

    const saved = await prisma.generatedReadme.create({
      data: {
        title: title || "README.md",
        templateType: templateType || "modern",
        content,
        config: config ? JSON.stringify(config) : null,
        userId: session?.id || null,
        repositoryId: repoId || null,
      },
    });

    return NextResponse.json({ success: true, readme: saved });
  } catch (error: any) {
    console.error("Save README error:", error);
    return NextResponse.json({ error: error.message || "Failed to save README" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  const readmes = await prisma.generatedReadme.findMany({
    where: session ? { userId: session.id } : {},
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return NextResponse.json({ readmes });
}
