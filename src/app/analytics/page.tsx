"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Star,
  GitFork,
  Eye,
  AlertCircle,
  GitPullRequest,
  Calendar,
  ExternalLink,
  ShieldCheck,
  FileCode2,
  CheckSquare,
  FileDown,
  Activity,
  Users2,
  RefreshCw,
  Sparkles,
  Info,
  Clock,
  Layers,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { formatNumber, formatDate } from "@/lib/utils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "sonner";

const PRESETS = [
  "vercel/next.js",
  "facebook/react",
  "shadcn-ui/ui",
  "tailwindlabs/tailwindcss",
  "torvalds/linux",
];

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f7df1e",
  Python: "#3776ab",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Ruby: "#701516",
  PHP: "#4f5d95",
  CSS: "#563d7c",
  HTML: "#e34c26",
};

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const repoQuery = searchParams.get("repo") || "";
  const [searchInput, setSearchInput] = React.useState(repoQuery || "vercel/next.js");
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  const fetchRepoAnalytics = async (query: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/github/repo?query=${encodeURIComponent(query.trim())}`);
      const json = await res.json();

      if (!res.ok || json.error) {
        setError(json.error || "Failed to fetch repository details");
        setData(null);
      } else {
        setData(json);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected network error occurred");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (repoQuery) {
      setSearchInput(repoQuery);
      fetchRepoAnalytics(repoQuery);
    } else {
      fetchRepoAnalytics("vercel/next.js");
    }
  }, [repoQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push(`/analytics?repo=${encodeURIComponent(searchInput.trim())}`);
  };

  // Language calculations
  const totalLanguageBytes = data?.languages
    ? Object.values(data.languages as Record<string, number>).reduce((a, b) => a + b, 0)
    : 0;

  const languagePercentages = data?.languages
    ? Object.entries(data.languages as Record<string, number>).map(([name, bytes]) => ({
        name,
        bytes,
        percentage: ((bytes / (totalLanguageBytes || 1)) * 100).toFixed(1),
        color: LANG_COLORS[name] || "#6366f1",
      }))
    : [];

  return (
    <AppLayout>
      {/* Header & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Repository Analytics</h1>
            <p className="text-sm text-muted-foreground">
              Deep telemetry into code velocity, issue triage, contributors, and health metrics.
            </p>
          </div>
        </div>

        {/* Input Bar */}
        <Card className="border-border bg-card/60">
          <CardContent className="p-3.5 sm:p-4">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter GitHub URL or owner/repository (e.g. facebook/react, vercel/next.js)..."
                  className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full sm:w-auto text-xs h-9">
                {loading ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : null}
                Run Analytics
              </Button>
            </form>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3 text-xs text-muted-foreground">
              <span className="font-medium mr-1 text-foreground/80">Presets:</span>
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setSearchInput(p);
                    router.push(`/analytics?repo=${encodeURIComponent(p)}`);
                  }}
                  className="px-2 py-0.5 rounded bg-secondary/80 hover:bg-secondary text-foreground/80 hover:text-foreground text-[11px] font-mono border border-border transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Banner */}
      {error && (
        <Card className="border-rose-500/40 bg-rose-500/10">
          <CardContent className="p-4 flex items-start gap-3 text-rose-500 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Unable to analyze repository</p>
              <p className="text-xs text-rose-400/90">{error}</p>
              <p className="text-[11px] text-muted-foreground pt-1">
                Tip: Check if the repository is spelled correctly, is public, or add a GitHub Personal Access Token in Settings if rate-limited.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading Skeletons */}
      {loading && !data && (
        <div className="space-y-6">
          <Skeleton className="h-44 w-full rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      )}

      {/* Loaded Repository Data */}
      {data && !loading && (
        <div className="space-y-6">
          {/* Hero Repository Banner */}
          <Card className="border-border bg-gradient-to-br from-card via-card to-secondary/30 relative overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <img
                    src={data.repository.avatar}
                    alt={data.repository.owner}
                    className="h-16 w-16 rounded-2xl border border-border bg-background shadow-md"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                        {data.repository.fullName}
                      </h2>
                      {data.repository.isFork && <Badge variant="secondary">Fork</Badge>}
                      {data.repository.isArchived && <Badge variant="destructive">Archived</Badge>}
                      <Badge variant="outline" className="text-xs">
                        {data.repository.license}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        branch: {data.repository.defaultBranch}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                      {data.repository.description || "No description provided for this repository."}
                    </p>

                    {data.repository.topics?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {data.repository.topics.slice(0, 8).map((topic: string) => (
                          <span
                            key={topic}
                            className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20"
                          >
                            #{topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Action Hub */}
                <div className="flex flex-wrap md:flex-col items-stretch gap-2 shrink-0">
                  <a href={data.repository.url} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm" className="w-full text-xs h-8 gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5" />
                      View on GitHub
                    </Button>
                  </a>
                  <Link href={`/readme-generator?repo=${encodeURIComponent(data.repository.fullName)}`}>
                    <Button size="sm" variant="outline" className="w-full text-xs h-8 gap-1.5 border-purple-500/30 text-purple-400 hover:bg-purple-500/10">
                      <FileCode2 className="h-3.5 w-3.5" />
                      Build README
                    </Button>
                  </Link>
                  <Link href={`/issue-templates?repo=${encodeURIComponent(data.repository.fullName)}`}>
                    <Button size="sm" variant="outline" className="w-full text-xs h-8 gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                      <CheckSquare className="h-3.5 w-3.5" />
                      Issue Templates
                    </Button>
                  </Link>
                  <Link href={`/export?repo=${encodeURIComponent(data.repository.fullName)}`}>
                    <Button size="sm" variant="gradient" className="w-full text-xs h-8 gap-1.5">
                      <FileDown className="h-3.5 w-3.5" />
                      Export Report
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Stars</span>
                  <Star className="h-4 w-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-amber-400">
                  {formatNumber(data.repository.stars)}
                </div>
                <p className="text-[10px] text-muted-foreground">Stargazers</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Forks</span>
                  <GitFork className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-indigo-400">
                  {formatNumber(data.repository.forks)}
                </div>
                <p className="text-[10px] text-muted-foreground">Network forks</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Watchers</span>
                  <Eye className="h-4 w-4 text-sky-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-sky-400">
                  {formatNumber(data.repository.watchers)}
                </div>
                <p className="text-[10px] text-muted-foreground">Subscribers</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Open Issues</span>
                  <AlertCircle className="h-4 w-4 text-rose-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-rose-400">
                  {formatNumber(data.issues.open)}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {data.issues.closed} closed ({data.issues.total} total)
                </p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Pull Requests</span>
                  <GitPullRequest className="h-4 w-4 text-purple-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-purple-400">
                  {formatNumber(data.pullRequests.open)}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {data.pullRequests.closed} merged/closed
                </p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs">Health Score</span>
                  <Activity className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-400">
                  {data.health.overallScore}/100
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Grade: {data.health.grade} (Estimated)
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Commit Activity Cadence Chart */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">Commit Activity Cadence</CardTitle>
                  <CardDescription className="text-xs">
                    Weekly commits over the last 26 weeks (GitHub participation telemetry)
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  Updated {formatDate(data.repository.pushedAt)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.weeklyCommits}
                    margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="commitsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" stroke="#888888" fontSize={11} tickLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="commits"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#commitsGrad)"
                      name="Weekly Commits"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Languages & Issue / PR Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Programming Languages */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Programming Languages</CardTitle>
                <CardDescription className="text-xs">
                  Exact codebase byte composition by language
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {languagePercentages.length > 0 ? (
                  <>
                    {/* Visual Segmented Bar */}
                    <div className="h-3 w-full rounded-full overflow-hidden flex bg-secondary">
                      {languagePercentages.map((lang) => (
                        <div
                          key={lang.name}
                          style={{
                            width: `${lang.percentage}%`,
                            backgroundColor: lang.color,
                          }}
                          title={`${lang.name}: ${lang.percentage}%`}
                        />
                      ))}
                    </div>

                    {/* Breakdown list */}
                    <div className="space-y-2.5 pt-1">
                      {languagePercentages.slice(0, 6).map((lang) => (
                        <div key={lang.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: lang.color }}
                            />
                            <span className="font-medium text-foreground">{lang.name}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-muted-foreground">
                            <span>{lang.percentage}%</span>
                            <span className="text-[10px]">({formatNumber(lang.bytes)} B)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">No language data available.</p>
                )}
              </CardContent>
            </Card>

            {/* Issue & PR Throughput */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Triage & Velocity Distribution</CardTitle>
                <CardDescription className="text-xs">
                  Ratio of open versus resolved issues and pull requests
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-lg border border-border bg-card/60 space-y-1">
                    <span className="text-[11px] text-muted-foreground">Issues Resolution</span>
                    <div className="text-lg font-bold font-mono">
                      {data.issues.total > 0
                        ? `${Math.round((data.issues.closed / data.issues.total) * 100)}%`
                        : "N/A"}
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {data.issues.closed} of {data.issues.total} closed
                    </span>
                  </div>

                  <div className="p-3 rounded-lg border border-border bg-card/60 space-y-1">
                    <span className="text-[11px] text-muted-foreground">PR Process Rate</span>
                    <div className="text-lg font-bold font-mono">
                      {data.pullRequests.total > 0
                        ? `${Math.round((data.pullRequests.closed / data.pullRequests.total) * 100)}%`
                        : "N/A"}
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {data.pullRequests.closed} of {data.pullRequests.total} closed
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="text-xs flex justify-between">
                    <span>Open Issues vs Open PRs</span>
                    <span className="font-mono text-muted-foreground">
                      {data.issues.open} issues / {data.pullRequests.open} PRs
                    </span>
                  </div>
                  <Progress
                    value={
                      data.issues.open + data.pullRequests.open > 0
                        ? (data.issues.open / (data.issues.open + data.pullRequests.open)) * 100
                        : 50
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Contributors Preview */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-semibold">Top Contributors</CardTitle>
                <CardDescription className="text-xs">
                  Key code authors and commit contributors
                </CardDescription>
              </div>
              <Link href={`/contributors?repo=${encodeURIComponent(data.repository.fullName)}`}>
                <Button variant="ghost" size="sm" className="text-xs h-8 text-primary">
                  View Full Contributor Dashboard
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {data.contributors.slice(0, 10).map((c: any) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl border border-border/80 bg-card hover:bg-accent/40 transition-colors flex items-center gap-3"
                  >
                    <img
                      src={c.avatar}
                      alt={c.login}
                      className="h-9 w-9 rounded-full border border-border"
                    />
                    <div className="min-w-0 flex-1">
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold truncate hover:text-primary block"
                      >
                        @{c.login}
                      </a>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {c.contributions} commits
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </AppLayout>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
