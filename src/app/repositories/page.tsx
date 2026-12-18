"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FolderGit2,
  Search,
  Star,
  GitFork,
  Activity,
  Plus,
  ExternalLink,
  Trash2,
  Sparkles,
  BarChart2,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function RepositoriesPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [repos, setRepos] = React.useState<any[]>([]);
  const [searchFilter, setSearchFilter] = React.useState("");

  const loadRepos = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      setRepos(data.repositories || []);
    } catch {
      toast.error("Failed to fetch repositories");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadRepos();
  }, []);

  const filtered = repos.filter((r) =>
    r.repoName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Monitored Repositories</h1>
          <p className="text-sm text-muted-foreground">
            Manage tracked codebases, view health status, and jump straight to generators.
          </p>
        </div>

        <Link href="/analytics">
          <Button size="sm" variant="gradient" className="text-xs h-9 gap-1.5">
            <Plus className="h-4 w-4" />
            Add New Repository
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter saved repositories..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {filtered.length} of {repos.length} repositories
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((repo) => (
            <Card key={repo.id} className="border-border hover:border-primary/40 transition-all flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="text-base truncate font-mono">
                      {repo.name}
                    </CardTitle>
                    <CardDescription className="text-xs truncate">
                      @{repo.owner}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={
                      repo.healthScore >= 85
                        ? "success"
                        : repo.healthScore >= 70
                        ? "info"
                        : "warning"
                    }
                    className="text-[10px]"
                  >
                    Health {repo.healthScore}/100
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-mono">{formatNumber(repo.stars)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <GitFork className="h-3.5 w-3.5 text-indigo-400" />
                    <span className="font-mono">{formatNumber(repo.forks)}</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {repo.language}
                  </Badge>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <span className="text-[10px] text-muted-foreground">
                    Synced {formatDate(repo.lastSyncedAt)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Link href={`/analytics?repo=${encodeURIComponent(repo.repoName)}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-primary">
                        Analytics
                      </Button>
                    </Link>
                    <Link href={`/readme-generator?repo=${encodeURIComponent(repo.repoName)}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs px-2">
                        README
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-border p-12 text-center space-y-3">
          <FolderGit2 className="h-10 w-10 mx-auto text-muted-foreground/40" />
          <p className="text-sm font-semibold">No repositories found</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Analyze any repository to add it to your dashboard overview and monitoring system.
          </p>
          <Link href="/analytics">
            <Button size="sm" className="text-xs">
              Go to Analytics Explorer
            </Button>
          </Link>
        </Card>
      )}
    </AppLayout>
  );
}
