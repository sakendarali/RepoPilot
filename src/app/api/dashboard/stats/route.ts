import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();

  try {
    // Fetch repositories (either user's saved repos or all cached repos in system)
    const userFilter = session?.id ? { userId: session.id } : {};

    let repositories = await prisma.repository.findMany({
      where: userFilter,
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: {
        contributors: {
          take: 5,
          orderBy: { contributions: "desc" },
        },
      },
    });

    // If user has no saved repos yet, fetch top cached repos so dashboard shows active data
    if (repositories.length === 0) {
      repositories = await prisma.repository.findMany({
        orderBy: { starsCount: "desc" },
        take: 10,
        include: {
          contributors: {
            take: 5,
            orderBy: { contributions: "desc" },
          },
        },
      });
    }

    const totalRepos = repositories.length;
    const totalStars = repositories.reduce((sum, r) => sum + r.starsCount, 0);
    const totalForks = repositories.reduce((sum, r) => sum + r.forksCount, 0);
    const totalOpenIssues = repositories.reduce((sum, r) => sum + r.openIssuesCount, 0);

    // Count unique contributors
    const totalContributorsCount = await prisma.contributor.count({
      where: repositories.length > 0 ? {
        repositoryId: { in: repositories.map((r) => r.id) },
      } : undefined,
    });

    // Average health score
    const reposWithHealth = repositories.filter((r) => r.healthScore !== null);
    const avgHealthScore =
      reposWithHealth.length > 0
        ? Math.round(
            reposWithHealth.reduce((sum, r) => sum + (r.healthScore || 0), 0) /
              reposWithHealth.length
          )
        : 88;

    // Recent activity list
    const recentActivity = repositories.slice(0, 6).map((repo) => ({
      id: repo.id,
      repoName: repo.fullName,
      owner: repo.owner,
      name: repo.name,
      stars: repo.starsCount,
      forks: repo.forksCount,
      language: repo.primaryLanguage || "General",
      healthScore: repo.healthScore ?? 85,
      lastSyncedAt: repo.lastSyncedAt,
    }));

    // Distribution of languages
    const languageDistribution: Record<string, number> = {};
    repositories.forEach((r) => {
      if (r.primaryLanguage) {
        languageDistribution[r.primaryLanguage] =
          (languageDistribution[r.primaryLanguage] || 0) + 1;
      }
    });

    const languageChartData = Object.entries(languageDistribution).map(([name, count]) => ({
      name,
      count,
    }));

    return NextResponse.json({
      summary: {
        totalRepositories: totalRepos,
        totalStars,
        totalForks,
        openIssues: totalOpenIssues,
        totalContributors: totalContributorsCount,
        averageHealthScore: avgHealthScore,
      },
      repositories: recentActivity,
      languageDistribution: languageChartData,
    });
  } catch (error: any) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({
      summary: {
        totalRepositories: 0,
        totalStars: 0,
        totalForks: 0,
        openIssues: 0,
        totalContributors: 0,
        averageHealthScore: 0,
      },
      repositories: [],
      languageDistribution: [],
    });
  }
}
