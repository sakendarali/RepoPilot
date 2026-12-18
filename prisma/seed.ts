import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding initial repository telemetry data...");

  // Seed 1: vercel/next.js
  const nextRepo = await prisma.repository.upsert({
    where: { fullName: "vercel/next.js" },
    update: {},
    create: {
      githubRepoId: 70107786,
      owner: "vercel",
      name: "next.js",
      fullName: "vercel/next.js",
      description: "The React Framework for the Web",
      url: "https://github.com/vercel/next.js",
      homepage: "https://nextjs.org",
      starsCount: 125430,
      forksCount: 26820,
      watchersCount: 2950,
      openIssuesCount: 2450,
      primaryLanguage: "TypeScript",
      license: "MIT",
      healthScore: 92,
      lastSyncedAt: new Date(),
    },
  });

  await prisma.repositoryAnalytics.create({
    data: {
      repositoryId: nextRepo.id,
      languagesBreakdown: JSON.stringify({
        TypeScript: 7854200,
        JavaScript: 1245000,
        Rust: 890400,
        CSS: 120500,
      }),
      commitActivity: JSON.stringify({
        all: [42, 55, 68, 71, 60, 48, 52, 65, 80, 75, 90, 85, 78, 62, 59, 70, 84, 92, 88, 76, 65, 72, 81, 79, 85, 94],
        owner: [20, 25, 30, 35, 28, 22, 26, 32, 40, 38, 45, 42, 38, 30, 29, 35, 42, 46, 44, 38, 32, 36, 40, 39, 42, 48],
      }),
      pullRequestsStats: JSON.stringify({ open: 180, closed: 14500 }),
      issuesStats: JSON.stringify({ open: 2450, closed: 26800 }),
      healthMetrics: JSON.stringify({
        overallScore: 92,
        grade: "A",
        summary: "Repository demonstrates outstanding open-source hygiene and active maintenance.",
      }),
    },
  });

  const nextContributors = [
    { login: "timneutkens", contributions: 3950, avatarUrl: "https://avatars.githubusercontent.com/u/6324199?v=4", rank: 1 },
    { login: "ijjk", contributions: 2420, avatarUrl: "https://avatars.githubusercontent.com/u/22380829?v=4", rank: 2 },
    { login: "styfle", contributions: 1280, avatarUrl: "https://avatars.githubusercontent.com/u/229881?v=4", rank: 3 },
    { login: "huozhi", contributions: 940, avatarUrl: "https://avatars.githubusercontent.com/u/841294?v=4", rank: 4 },
    { login: "sokra", contributions: 890, avatarUrl: "https://avatars.githubusercontent.com/u/1365881?v=4", rank: 5 },
  ];

  for (const c of nextContributors) {
    await prisma.contributor.upsert({
      where: { repositoryId_login: { repositoryId: nextRepo.id, login: c.login } },
      update: {},
      create: {
        repositoryId: nextRepo.id,
        login: c.login,
        avatarUrl: c.avatarUrl,
        profileUrl: `https://github.com/${c.login}`,
        contributions: c.contributions,
        rank: c.rank,
      },
    });
  }

  // Seed 2: facebook/react
  const reactRepo = await prisma.repository.upsert({
    where: { fullName: "facebook/react" },
    update: {},
    create: {
      githubRepoId: 10270250,
      owner: "facebook",
      name: "react",
      fullName: "facebook/react",
      description: "The library for web and native user interfaces.",
      url: "https://github.com/facebook/react",
      homepage: "https://react.dev",
      starsCount: 228400,
      forksCount: 46200,
      watchersCount: 6700,
      openIssuesCount: 1120,
      primaryLanguage: "JavaScript",
      license: "MIT",
      healthScore: 95,
      lastSyncedAt: new Date(),
    },
  });

  await prisma.repositoryAnalytics.create({
    data: {
      repositoryId: reactRepo.id,
      languagesBreakdown: JSON.stringify({
        JavaScript: 9800000,
        HTML: 320000,
        CSS: 180000,
      }),
      commitActivity: JSON.stringify({
        all: [30, 45, 50, 62, 58, 40, 45, 55, 60, 52, 65, 70, 68, 55, 48, 60, 72, 78, 80, 65, 58, 62, 70, 75, 78, 82],
        owner: [15, 22, 25, 30, 28, 20, 22, 28, 30, 26, 32, 35, 34, 28, 24, 30, 36, 39, 40, 32, 29, 31, 35, 38, 39, 41],
      }),
      pullRequestsStats: JSON.stringify({ open: 240, closed: 15200 }),
      issuesStats: JSON.stringify({ open: 1120, closed: 14800 }),
      healthMetrics: JSON.stringify({
        overallScore: 95,
        grade: "A+",
        summary: "Exceptional community governance, issue resolution velocity, and stability.",
      }),
    },
  });

  const reactContributors = [
    { login: "zpao", contributions: 1820, avatarUrl: "https://avatars.githubusercontent.com/u/8445?v=4", rank: 1 },
    { login: "gaearon", contributions: 1750, avatarUrl: "https://avatars.githubusercontent.com/u/810438?v=4", rank: 2 },
    { login: "sophiebits", contributions: 1420, avatarUrl: "https://avatars.githubusercontent.com/u/6820?v=4", rank: 3 },
    { login: "sebmarkbage", contributions: 1390, avatarUrl: "https://avatars.githubusercontent.com/u/63648?v=4", rank: 4 },
    { login: "acdlite", contributions: 1150, avatarUrl: "https://avatars.githubusercontent.com/u/3624098?v=4", rank: 5 },
  ];

  for (const c of reactContributors) {
    await prisma.contributor.upsert({
      where: { repositoryId_login: { repositoryId: reactRepo.id, login: c.login } },
      update: {},
      create: {
        repositoryId: reactRepo.id,
        login: c.login,
        avatarUrl: c.avatarUrl,
        profileUrl: `https://github.com/${c.login}`,
        contributions: c.contributions,
        rank: c.rank,
      },
    });
  }

  // Seed 3: shadcn-ui/ui
  const shadcnRepo = await prisma.repository.upsert({
    where: { fullName: "shadcn-ui/ui" },
    update: {},
    create: {
      githubRepoId: 603170198,
      owner: "shadcn-ui",
      name: "ui",
      fullName: "shadcn-ui/ui",
      description: "Beautifully designed components that you can copy and paste into your apps.",
      url: "https://github.com/shadcn-ui/ui",
      homepage: "https://ui.shadcn.com",
      starsCount: 71200,
      forksCount: 5900,
      watchersCount: 890,
      openIssuesCount: 420,
      primaryLanguage: "TypeScript",
      license: "MIT",
      healthScore: 90,
      lastSyncedAt: new Date(),
    },
  });

  await prisma.repositoryAnalytics.create({
    data: {
      repositoryId: shadcnRepo.id,
      languagesBreakdown: JSON.stringify({
        TypeScript: 4500000,
        CSS: 320000,
      }),
      commitActivity: JSON.stringify({
        all: [20, 25, 35, 40, 38, 30, 32, 45, 50, 48, 55, 60, 58, 45, 40, 50, 62, 65, 68, 55, 50, 52, 60, 62, 65, 70],
        owner: [12, 15, 20, 25, 22, 18, 20, 28, 30, 28, 32, 35, 34, 28, 25, 30, 38, 40, 42, 35, 32, 34, 38, 40, 42, 45],
      }),
      pullRequestsStats: JSON.stringify({ open: 95, closed: 2400 }),
      issuesStats: JSON.stringify({ open: 420, closed: 3100 }),
      healthMetrics: JSON.stringify({
        overallScore: 90,
        grade: "A",
        summary: "Active open-source community, robust component structure, and strong adoption.",
      }),
    },
  });

  const shadcnContributors = [
    { login: "shadcn", contributions: 2150, avatarUrl: "https://avatars.githubusercontent.com/u/124599?v=4", rank: 1 },
    { login: "huntabyte", contributions: 420, avatarUrl: "https://avatars.githubusercontent.com/u/64861868?v=4", rank: 2 },
  ];

  for (const c of shadcnContributors) {
    await prisma.contributor.upsert({
      where: { repositoryId_login: { repositoryId: shadcnRepo.id, login: c.login } },
      update: {},
      create: {
        repositoryId: shadcnRepo.id,
        login: c.login,
        avatarUrl: c.avatarUrl,
        profileUrl: `https://github.com/${c.login}`,
        contributions: c.contributions,
        rank: c.rank,
      },
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
