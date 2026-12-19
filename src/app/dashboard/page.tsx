"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Star,
  GitFork,
  AlertCircle,
  Users,
  Activity,
  FolderGit2,
  ExternalLink,
  Search,
  Plus,
  ArrowUpRight,
  BarChart2,
  RefreshCw,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber, formatDate } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "sonner";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#06b6d4"];

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [stats, setStats] = React.useState<any>(null);
  const [quickRepo, setQuickRepo] = React.useState("");

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      setStats(data);
    } catch {
      toast.error("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickRepo.trim()) return;
    router.push(`/analytics?repo=${encodeURIComponent(quickRepo.trim())}`);
  };

  const handlePreloadDefaults = async () => {
    setRefreshing(true);
    toast.info("Analyzing starter repository (vercel/next.js)...");
    try {
      await fetch("/api/github/repo?query=vercel/next.js");
      await fetchStats();
      toast.success("Starter data loaded!");
    } catch {
      toast.error("Error loading starter data");
      setRefreshing(false);
    }
  };

  const summary = stats?.summary || {
    totalRepositories: 0,
    totalStars: 0,
    totalForks: 0,
    openIssues: 0,
    totalContributors: 0,
    averageHealthScore: 85,
  };

  const repositories = stats?.repositories || [];
  const languageData = stats?.languageDistribution || [];

  return (
    <AppLayout>
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground">
            Holistic telemetry across your monitored GitHub codebases and health metrics.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            <a
              href="https://github.com/sakendarali/RepoPilot"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <FolderGit2 className="h-3.5 w-3.5" />
              <span>sakendarali/RepoPilot</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <span className="opacity-40">•</span>
            <a
              href="https://repopilotplatform.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>repopilotplatform.vercel.app</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRefreshing(true);
              fetchStats();
            }}
            disabled={refreshing}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Link href="/analytics">
            <Button size="sm" variant="gradient" className="text-xs h-9 gap-1.5">
              <Plus className="h-4 w-4" />
              Analyze New Repo
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Jump Bar */}
      <Card className="bg-card/50 border-border/80">
        <CardContent className="p-3.5 sm:p-4">
          <form onSubmit={handleQuickAnalyze} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={quickRepo}
                onChange={(e) => setQuickRepo(e.target.value)}
                placeholder="Enter repository to inspect (e.g. facebook/react, vercel/next.js)..."
                className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button type="submit" size="sm" className="w-full sm:w-auto text-xs h-9">
                Inspect Repository
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Stat Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Repositories */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Repositories</span>
              <FolderGit2 className="h-4 w-4 text-primary" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight">{summary.totalRepositories}</div>
            )}
            <p className="text-[10px] text-muted-foreground">Monitored in DB</p>
          </CardContent>
        </Card>

        {/* Total Stars */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Total Stars</span>
              <Star className="h-4 w-4 text-amber-400" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-amber-400">
                {formatNumber(summary.totalStars)}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground">Stargazers total</p>
          </CardContent>
        </Card>

        {/* Total Forks */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Total Forks</span>
              <GitFork className="h-4 w-4 text-indigo-400" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-indigo-400">
                {formatNumber(summary.totalForks)}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground">Network forks</p>
          </CardContent>
        </Card>

        {/* Open Issues */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Open Issues</span>
              <AlertCircle className="h-4 w-4 text-rose-400" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-rose-400">
                {formatNumber(summary.openIssues)}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground">Active issues</p>
          </CardContent>
        </Card>

        {/* Contributors */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Contributors</span>
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-emerald-400">
                {formatNumber(summary.totalContributors)}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground">Tracked profiles</p>
          </CardContent>
        </Card>

        {/* Health Score */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Avg Health</span>
              <Activity className="h-4 w-4 text-cyan-400" />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-cyan-400">
                {summary.averageHealthScore}/100
              </div>
            )}
            <p className="text-[10px] text-muted-foreground">Algorithm score</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Repository Stars/Forks Comparison BarChart */}
        <Card className="lg:col-span-2 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Repository Scale Comparison</CardTitle>
                <CardDescription className="text-xs">
                  Stars and forks distribution across monitored codebases
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px]">Real-time</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {loading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : repositories.length > 0 ? (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={repositories} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      angle={-20}
                      textAnchor="end"
                    />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="stars" fill="#3b82f6" name="Stars" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="forks" fill="#8b5cf6" name="Forks" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                <BarChart2 className="h-10 w-10 mb-2 opacity-40" />
                <p className="text-sm font-medium">No repositories recorded yet</p>
                <p className="text-xs text-muted-foreground/80 max-w-sm mt-1">
                  Search and analyze a repository above to populate analytics charts.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Primary Languages Breakdown */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Language Composition</CardTitle>
            <CardDescription className="text-xs">
              Primary programming languages in your portfolio
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {loading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : languageData.length > 0 ? (
              <div className="h-[260px] w-full flex flex-col items-center justify-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={languageData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {languageData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  {languageData.slice(0, 5).map((l: any, i: number) => (
                    <div key={l.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span>{l.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center text-center text-muted-foreground">
                <p className="text-xs">No language data recorded</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monitored Repositories Table */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-semibold">Recent Repository Activity</CardTitle>
            <CardDescription className="text-xs">
              Recently synchronized repositories with calculated health scores
            </CardDescription>
          </div>
          <Link href="/repositories">
            <Button variant="ghost" size="sm" className="text-xs h-8 text-primary">
              View All Repos
              <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : repositories.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground text-xs">
                    <th className="pb-3 font-medium">Repository</th>
                    <th className="pb-3 font-medium">Language</th>
                    <th className="pb-3 font-medium">Stars</th>
                    <th className="pb-3 font-medium">Forks</th>
                    <th className="pb-3 font-medium">Health</th>
                    <th className="pb-3 font-medium">Last Synced</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {repositories.map((repo: any) => (
                    <tr key={repo.id} className="hover:bg-accent/40 transition-colors">
                      <td className="py-3 font-mono font-medium text-xs sm:text-sm">
                        <Link
                          href={`/analytics?repo=${encodeURIComponent(repo.repoName)}`}
                          className="hover:text-primary transition-colors flex items-center gap-1.5"
                        >
                          <FolderGit2 className="h-4 w-4 text-muted-foreground" />
                          <span>{repo.repoName}</span>
                        </Link>
                      </td>
                      <td className="py-3">
                        <Badge variant="secondary" className="text-[11px] font-normal">
                          {repo.language}
                        </Badge>
                      </td>
                      <td className="py-3 font-mono text-xs">★ {formatNumber(repo.stars)}</td>
                      <td className="py-3 font-mono text-xs text-muted-foreground">{formatNumber(repo.forks)}</td>
                      <td className="py-3">
                        <Badge
                          variant={
                            repo.healthScore >= 85
                              ? "success"
                              : repo.healthScore >= 70
                              ? "info"
                              : "warning"
                          }
                          className="text-[11px]"
                        >
                          {repo.healthScore}/100
                        </Badge>
                      </td>
                      <td className="py-3 text-xs text-muted-foreground">
                        {formatDate(repo.lastSyncedAt)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/analytics?repo=${encodeURIComponent(repo.repoName)}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs px-2 text-primary">
                              Analytics
                            </Button>
                          </Link>
                          <Link href={`/readme-generator?repo=${encodeURIComponent(repo.repoName)}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs px-2">
                              README
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center space-y-3">
              <FolderGit2 className="h-10 w-10 mx-auto text-muted-foreground/40" />
              <p className="text-sm font-medium">No repositories analyzed yet</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Type any repository name in the search bar above or click below to analyze standard open source libraries.
              </p>
              <Button size="sm" onClick={handlePreloadDefaults} className="text-xs">
                Load Sample Repository
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
}
