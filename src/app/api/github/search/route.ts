import { NextResponse } from "next/server";
import { searchRepositories } from "@/lib/github/api";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q");

  if (!q || q.trim().length === 0) {
    return NextResponse.json({ items: [] });
  }

  const session = await getSession();
  let userToken: string | undefined = undefined;

  if (session) {
    const account = await prisma.account.findFirst({
      where: { userId: session.id, provider: "github" },
    });
    userToken = account?.access_token || undefined;
  }

  const result = await searchRepositories(q.trim(), userToken, 8);

  if (result.error) {
    return NextResponse.json({ error: result.error, items: [] }, { status: result.status });
  }

  const items = (result.data?.items || []).map((repo) => ({
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    owner: repo.owner.login,
    avatar: repo.owner.avatar_url,
    description: repo.description,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    updatedAt: repo.pushed_at || repo.updated_at,
  }));

  return NextResponse.json({ items, totalCount: result.data?.total_count || 0 });
}
