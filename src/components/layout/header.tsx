"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, Activity, Github, ShieldAlert, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  user?: {
    name?: string | null;
    githubUsername?: string | null;
    image?: string | null;
    plan?: string;
  } | null;
}

export function Header({ user }: HeaderProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = React.useState("");
  const [rateLimit, setRateLimit] = React.useState<{
    remaining: number;
    limit: number;
    authenticated: boolean;
  } | null>(null);

  React.useEffect(() => {
    fetch("/api/github/rate-limit")
      .then((res) => res.json())
      .then((data) => setRateLimit(data))
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push(`/analytics?repo=${encodeURIComponent(searchInput.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 px-4 md:px-8 backdrop-blur-md">
      {/* Search Input / Quick Analyzer */}
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md hidden sm:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Analyze any repo (e.g. facebook/react, vercel/next.js)..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9 pr-24 h-9 bg-card/60 text-xs rounded-lg border-border focus:ring-1"
        />
        <Button
          type="submit"
          size="sm"
          variant="ghost"
          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 text-xs px-2 text-primary font-medium"
        >
          Analyze
        </Button>
      </form>

      {/* Right Controls */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Repository Link */}
        <a
          href="https://github.com/sakendarali/RepoPilot"
          target="_blank"
          rel="noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-card/60 hover:bg-accent text-[11px] font-medium text-foreground transition-colors"
          title="View RepoPilot on GitHub"
        >
          <Github className="h-3.5 w-3.5" />
          <span>Repository</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>

        {/* API Rate Limit Monitor Pill */}
        {rateLimit && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-card/60 text-[11px] text-muted-foreground shadow-xs"
            title={`GitHub API Core Rate Limit: ${rateLimit.remaining} of ${rateLimit.limit} remaining.`}
          >
            <Activity className="h-3 w-3 text-emerald-500 animate-pulse" />
            <span className="font-mono font-medium text-foreground">{rateLimit.remaining}</span>
            <span className="text-[10px] text-muted-foreground">/{rateLimit.limit} req/hr</span>
          </div>
        )}

        {/* Auth Buttons */}
        {!user && (
          <div className="flex items-center gap-2">
            <a href="/api/auth/login">
              <Button variant="github" size="sm" className="text-xs h-8 gap-1.5">
                <Github className="h-3.5 w-3.5" />
                Connect GitHub
              </Button>
            </a>
          </div>
        )}

        {user && (
          <Badge variant="outline" className="border-border text-xs px-2 py-0.5 font-normal">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 inline-block" />
            Connected as @{user.githubUsername || "user"}
          </Badge>
        )}
      </div>
    </header>
  );
}
