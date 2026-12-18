import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  // Fetch updated user information from database
  const dbUser = await prisma.user.findUnique({
    where: { id: session.id },
    include: {
      settings: true,
      _count: {
        select: {
          repositories: true,
          generatedReadmes: true,
          issueTemplates: true,
          reports: true,
        },
      },
    },
  });

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.id,
      name: dbUser?.name || session.name,
      email: dbUser?.email || session.email,
      githubUsername: dbUser?.githubUsername || session.githubUsername,
      image: dbUser?.image || session.image,
      plan: dbUser?.plan || session.plan,
      settings: dbUser?.settings,
      stats: dbUser?._count,
    },
  });
}
