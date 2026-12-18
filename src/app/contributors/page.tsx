"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Users2,
  Search,
  Trophy,
  ExternalLink,
  GitCommit,
  GitPullRequest,
  AlertCircle,
  RefreshCw,
  Sparkles,
  BarChart2,
  Medal,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { toast } from "sonner";

function ContributorsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const repoQuery = searchParams.get("repo") || "vercel/next.js";
  const [searchInput, setSearchInput] = React.useState(repoQuery);
  const [filterUser, setFilterUser] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [repoData, setRepoData] = React.useState<any>(null);

  const fetchContributors = async (repo: string) => {
    if (!repo.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/github/repo?query=${encodeURIComponent(repo.trim())}`);
      const data = await res.json();
      if (res.ok && data.contributors) {
        setRepoData(data);
      } else {
        toast.error(data.error || "Failed to load contributors");
      }
    } catch {
      toast.error("Network error loading contributors");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (repoQuery) {
      setSearchInput(repoQuery);
      fetchContributors(repoQuery);
    }
  }, [repoQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push(`/contributors?repo=${encodeURIComponent(searchInput.trim())}`);
  };

  const contributors: any[] = repoData?.contributors || [];
  const totalContributions = contributors.reduce((sum, c) => sum + (c.contributions || 0), 0);

  const filteredContributors = contributors.filter((c) =>
    c.login.toLowerCase().includes(filterUser.toLowerCase())
  );

  const chartData = contributors.slice(0, 10).map((c) => ({
    name: c.login,
    commits: c.contributions,
  }));

  const top1Share =
    totalContributions > 0 && contributors[0]
      ? Math.round((contributors[0].contributions / totalContributions) * 100)
      : 0;

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Contributor Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Rankings, commit volume, bus-factor distribution, and contributor profiles.
          </p>
        </div>

        {repoData?.repository && (
          <Link href={`/analytics?repo=${encodeURIComponent(repoData.repository.fullName)}`}>
            <Button variant="outline" size="sm" className="text-xs h-9">
              Inspect Repository Analytics
            </Button>
          </Link>
        )}
      </div>

      {/* Repo Search Bar */}
      <Card className="border-border bg-card/60">
        <CardContent className="p-3.5 sm:p-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter repository to inspect contributors (e.g. facebook/react, vercel/next.js)..."
                className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto text-xs h-9">
              {loading ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : null}
              Load Contributors
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Tracked Contributors</span>
              <Users2 className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold font-mono">
              {contributors.length}
            </div>
            <p className="text-[10px] text-muted-foreground">Active code authors</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Total Commits Tracked</span>
              <GitCommit className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {formatNumber(totalContributions)}
            </div>
            <p className="text-[10px] text-muted-foreground">Across top contributor pool</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Top Contributor Share</span>
              <Trophy className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400">
              {top1Share}%
            </div>
            <p className="text-[10px] text-muted-foreground">
              {top1Share > 60 ? "High solo dependency" : "Balanced workload share"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top 10 Contributors Volume Chart */}
      {contributors.length > 0 && (
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Top Contributors Activity</CardTitle>
            <CardDescription className="text-xs">
              Commit counts for top repository code authors
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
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
                  <Bar dataKey="commits" fill="#6366f1" name="Commits" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter and Contributor Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search contributor username..."
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="pl-8 h-8 text-xs"
            />
          </div>
          <span className="text-xs text-muted-foreground">
            Showing {filteredContributors.length} contributors
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : filteredContributors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredContributors.map((c, index) => {
              const share = totalContributions > 0 ? ((c.contributions / totalContributions) * 100).toFixed(1) : 0;
              return (
                <Card key={c.id} className="border-border hover:border-primary/40 transition-all">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.avatar}
                          alt={c.login}
                          className="h-11 w-11 rounded-full border border-border bg-background"
                        />
                        <div className="min-w-0">
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold hover:text-primary transition-colors flex items-center gap-1"
                          >
                            @{c.login}
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </a>
                          <span className="text-[10px] text-muted-foreground">Rank #{c.rank}</span>
                        </div>
                      </div>

                      {c.rank === 1 && (
                        <span className="text-base" title="Top Contributor">🥇</span>
                      )}
                      {c.rank === 2 && (
                        <span className="text-base" title="Runner Up">🥈</span>
                      )}
                      {c.rank === 3 && (
                        <span className="text-base" title="Third Place">🥉</span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Commits:</span>
                        <span className="font-mono font-semibold text-foreground">
                          {formatNumber(c.contributions)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Workload Share:</span>
                        <span className="font-mono">{share}%</span>
                      </div>
                      <Progress value={Number(share)} className="h-1.5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="border-border p-12 text-center text-muted-foreground">
            <p className="text-sm font-medium">No contributors found</p>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

export default function ContributorsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <ContributorsContent />
    </Suspense>
  );
}
