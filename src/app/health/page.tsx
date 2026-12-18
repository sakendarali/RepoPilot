"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ActivitySquare,
  Search,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  ArrowRight,
  Info,
  FileCode2,
  CheckSquare,
  RefreshCw,
  Sliders,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function HealthContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const repoQuery = searchParams.get("repo") || "vercel/next.js";
  const [searchInput, setSearchInput] = React.useState(repoQuery);
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);

  const fetchHealthData = async (repo: string) => {
    if (!repo.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/github/repo?query=${encodeURIComponent(repo.trim())}`);
      const json = await res.json();
      if (res.ok && json.health) {
        setData(json);
      } else {
        toast.error(json.error || "Failed to load health assessment");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (repoQuery) {
      setSearchInput(repoQuery);
      fetchHealthData(repoQuery);
    }
  }, [repoQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push(`/health?repo=${encodeURIComponent(searchInput.trim())}`);
  };

  const health = data?.health;
  const repo = data?.repository;

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Repository Health Checker</h1>
          <p className="text-sm text-muted-foreground">
            8-factor algorithmic audit for open-source hygiene, maintenance cadence, and governance.
          </p>
        </div>

        {repo && (
          <Link href={`/analytics?repo=${encodeURIComponent(repo.fullName)}`}>
            <Button variant="outline" size="sm" className="text-xs h-9">
              Back to Full Analytics
            </Button>
          </Link>
        )}
      </div>

      {/* Search Input */}
      <Card className="border-border bg-card/60">
        <CardContent className="p-3.5 sm:p-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter repository to evaluate (e.g. facebook/react, vercel/next.js)..."
                className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto text-xs h-9">
              {loading ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : null}
              Evaluate Repository Health
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Mandatory Disclaimer Alert */}
      <Card className="border-blue-500/30 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3 text-xs text-muted-foreground">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">Algorithm Disclaimer</span>
            <p>
              Health scores and grades are automated estimates computed by RepoPilot using public repository signals, community best practices, and documentation presence. They do not constitute official GitHub ratings, endorsements, or formal code audits.
            </p>
          </div>
        </CardContent>
      </Card>

      {loading && (
        <div className="space-y-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {health && !loading && (
        <div className="space-y-6">
          {/* Health Score Overview Hero */}
          <Card className="border-border bg-gradient-to-br from-card via-card to-secondary/30">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2">
                    <Badge variant="outline" className="text-xs font-mono">
                      {repo.fullName}
                    </Badge>
                    <Badge
                      variant={
                        health.overallScore >= 85
                          ? "success"
                          : health.overallScore >= 70
                          ? "info"
                          : "warning"
                      }
                      className="text-xs"
                    >
                      Grade {health.grade}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight">Health Assessment Summary</h2>
                  <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
                    {health.summary}
                  </p>
                </div>

                {/* Big Score Gauge */}
                <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-card border border-border shadow-inner shrink-0 min-w-[200px]">
                  <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                    Overall Health Score
                  </span>
                  <div className="text-5xl font-black tracking-tight text-primary my-1 font-mono">
                    {health.overallScore}
                    <span className="text-lg text-muted-foreground font-normal">/100</span>
                  </div>
                  <span className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Tier: {health.grade} Standing
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actionable Suggestions Checklist */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <CardTitle className="text-base font-semibold">Actionable Improvement Suggestions</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Targeted steps to raise your repository health score and developer adoption
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {health.actionableSuggestions.map((suggestion: string, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-border/80 bg-card/60 flex items-start justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="h-5 w-5 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[11px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-foreground/90 font-medium leading-relaxed">
                      {suggestion}
                    </span>
                  </div>

                  {suggestion.toLowerCase().includes("readme") && (
                    <Link href={`/readme-generator?repo=${encodeURIComponent(repo.fullName)}`}>
                      <Button size="sm" variant="outline" className="text-xs h-7 shrink-0 text-primary">
                        Open Generator
                      </Button>
                    </Link>
                  )}
                  {suggestion.toLowerCase().includes("template") && (
                    <Link href={`/issue-templates?repo=${encodeURIComponent(repo.fullName)}`}>
                      <Button size="sm" variant="outline" className="text-xs h-7 shrink-0 text-primary">
                        Build Templates
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Individual 8-Factor Health Checks */}
          <div className="space-y-3">
            <h3 className="text-base font-bold tracking-tight">Detailed Audit Criteria</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {health.checks.map((item: any) => {
                const isPassed = item.status === "passed";
                const isWarning = item.status === "warning";
                return (
                  <Card key={item.id} className="border-border">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isPassed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          ) : isWarning ? (
                            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                          )}
                          <span className="font-semibold text-sm text-foreground">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="font-bold text-foreground">{item.score}</span>
                          <span className="text-muted-foreground">/{item.maxScore} pts</span>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground">{item.description}</p>

                      {item.recommendation && (
                        <div className="p-2 rounded bg-muted/60 text-[11px] text-foreground/80 mt-1">
                          💡 <strong>Recommendation:</strong> {item.recommendation}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default function HealthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <HealthContent />
    </Suspense>
  );
}
