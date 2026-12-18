// CSV Telemetry Export Generator for RepoPilot

export function generateRepositoryCsv(data: {
  repository: {
    fullName: string;
    owner: string;
    name: string;
    stars: number;
    forks: number;
    watchers: number;
    language: string | null;
    license: string | null;
    defaultBranch: string;
    createdAt: string;
    updatedAt: string;
    pushedAt: string;
  };
  health: {
    overallScore: number;
    grade: string;
  };
  issues: { open: number; closed: number; total: number };
  pullRequests: { open: number; closed: number; total: number };
  contributors: { login: string; contributions: number; rank: number }[];
  languages: Record<string, number>;
}): string {
  const escapeCsv = (val: any) => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows: string[][] = [
    ["# REPOPILOT REPOSITORY ANALYTICS REPORT"],
    ["Export Date", new Date().toISOString()],
    [],
    ["METRIC", "VALUE"],
    ["Repository Full Name", data.repository.fullName],
    ["Owner", data.repository.owner],
    ["Repository Name", data.repository.name],
    ["Stars Count", String(data.repository.stars)],
    ["Forks Count", String(data.repository.forks)],
    ["Watchers Count", String(data.repository.watchers)],
    ["Primary Language", data.repository.language || "N/A"],
    ["License", data.repository.license || "None"],
    ["Default Branch", data.repository.defaultBranch],
    ["Health Score", `${data.health.overallScore}/100`],
    ["Health Grade", data.health.grade],
    ["Open Issues", String(data.issues.open)],
    ["Closed Issues", String(data.issues.closed)],
    ["Total Issues", String(data.issues.total)],
    ["Open Pull Requests", String(data.pullRequests.open)],
    ["Closed Pull Requests", String(data.pullRequests.closed)],
    ["Created At", data.repository.createdAt],
    ["Last Push Date", data.repository.pushedAt],
    [],
    ["# LANGUAGE BREAKDOWN"],
    ["Language", "Bytes"],
    ...Object.entries(data.languages).map(([lang, bytes]) => [lang, String(bytes)]),
    [],
    ["# TOP CONTRIBUTORS LEADERBOARD"],
    ["Rank", "Username", "Contributions", "Profile URL"],
    ...data.contributors.map((c) => [
      String(c.rank),
      c.login,
      String(c.contributions),
      `https://github.com/${c.login}`,
    ]),
  ];

  return rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
}
