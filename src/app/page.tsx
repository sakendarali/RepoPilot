"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Search,
  Github,
  Sparkles,
  BarChart3,
  FileCode2,
  CheckSquare,
  Users2,
  ActivitySquare,
  FileDown,
  ArrowRight,
  ShieldCheck,
  Zap,
  Check,
  Code2,
  GitPullRequest,
  Star,
  Layers,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const POPULAR_REPOS = [
  { name: "vercel/next.js", stars: "125k", lang: "TypeScript" },
  { name: "facebook/react", stars: "228k", lang: "JavaScript" },
  { name: "shadcn-ui/ui", stars: "70k", lang: "TypeScript" },
  { name: "tailwindlabs/tailwindcss", stars: "82k", lang: "TypeScript" },
];

export default function LandingPage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = React.useState("");
  const [isDemoLoading, setIsDemoLoading] = React.useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      toast.error("Please enter a GitHub repository name or URL");
      return;
    }
    router.push(`/analytics?repo=${encodeURIComponent(searchInput.trim())}`);
  };

  const handleDemoLogin = async () => {
    setIsDemoLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (res.ok) {
        toast.success("Welcome to Demo Mode! Exploring RepoPilot...");
        router.push("/dashboard");
      } else {
        toast.error("Could not initialize demo session");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 text-white shadow-md shadow-indigo-500/25">
              <Compass className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
              RepoPilot
            </span>
            <Badge variant="outline" className="hidden sm:inline-flex text-[10px] uppercase font-semibold">
              v1.0 Production
            </Badge>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <Link href="/analytics" className="hover:text-foreground transition-colors">Live Explorer</Link>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDemoLogin}
              disabled={isDemoLoading}
              className="text-xs h-9 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {isDemoLoading ? "Loading..." : "Instant Demo"}
            </Button>
            <a href="/api/auth/login">
              <Button variant="github" size="sm" className="text-xs h-9 gap-1.5 shadow-sm">
                <Github className="h-4 w-4" />
                <span>Sign In</span>
              </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 px-4 sm:px-8">
        {/* Glowing Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-purple-600/20 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-4xl mx-auto text-center space-y-6">
          <Badge variant="secondary" className="px-3.5 py-1 text-xs font-medium rounded-full border border-primary/20 bg-primary/10 text-primary">
            <Zap className="h-3.5 w-3.5 mr-1.5 text-primary" />
            The Ultimate Developer Operating System for GitHub
          </Badge>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-[1.15]">
            Analyze, Document & Supercharge Your{" "}
            <span className="bg-gradient-to-r from-blue-500 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              GitHub Repositories
            </span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Gain deep engineering analytics, craft publication-ready READMEs, scaffold structured issue templates, track contributors, and evaluate repository health in seconds.
          </p>

          {/* Interactive Live Repository Search Box */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto pt-4">
            <div className="relative flex items-center shadow-lg shadow-indigo-500/10 rounded-xl overflow-hidden border border-border bg-card/90 backdrop-blur-md p-1.5 focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all">
              <Search className="h-5 w-5 text-muted-foreground ml-3 shrink-0" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter GitHub repo (e.g. vercel/next.js or full URL)..."
                className="w-full bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <Button type="submit" variant="gradient" size="default" className="shrink-0 h-10 px-5 gap-1.5">
                <span>Analyze</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Popular Repo Quick Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/70">Try analyzing:</span>
              {POPULAR_REPOS.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => router.push(`/analytics?repo=${encodeURIComponent(item.name)}`)}
                  className="px-2.5 py-1 rounded-md bg-secondary/70 hover:bg-secondary text-foreground/80 hover:text-foreground border border-border transition-all flex items-center gap-1.5"
                >
                  <span className="font-mono">{item.name}</span>
                  <span className="text-[10px] text-amber-400 flex items-center">
                    ★ {item.stars}
                  </span>
                </button>
              ))}
            </div>
          </form>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
            <Link href="/dashboard">
              <Button variant="default" size="lg" className="gap-2 shadow-md shadow-primary/25">
                <Compass className="h-4 w-4" />
                Launch Dashboard
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              onClick={handleDemoLogin}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Explore Demo Mode
            </Button>
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="py-20 border-t border-border/70 bg-card/30 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="outline" className="text-primary border-primary/20">
              Core Capabilities
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Engineered for Open-Source Creators & Teams
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Everything required to monitor codebases, elevate documentation, and standardize engineering workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Real-Time Repository Analytics</CardTitle>
                <CardDescription>
                  Deep telemetry into stars, forks, commit cadence, language ratios, issue velocity, and pull request closure metrics.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 2 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center mb-2">
                  <FileCode2 className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Intelligent README Generator</CardTitle>
                <CardDescription>
                  Construct publication-ready Markdown READMEs with live split-screen preview, multiple templates, badges, and instant download.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 3 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2">
                  <CheckSquare className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Issue & PR Template Builder</CardTitle>
                <CardDescription>
                  Scaffold GitHub Issue Forms (YAML) and Markdown templates for Bug Reports, Feature Requests, Documentation, and Security disclosures.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 4 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2">
                  <Users2 className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Contributor Intelligence</CardTitle>
                <CardDescription>
                  Rank and inspect top contributors, analyze pull request participation, commit distribution, and community bus-factor health.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 5 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center mb-2">
                  <ActivitySquare className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Repository Health Assessment</CardTitle>
                <CardDescription>
                  8-factor automated health scoring evaluating governance, README quality, license, commit cadence, and actionable optimization tips.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 6 */}
            <Card className="hover:border-primary/40 transition-all hover:shadow-md">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-2">
                  <FileDown className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Export & Report Center</CardTitle>
                <CardDescription>
                  Export telemetry to formatted CSV spreadsheets, generate branded PDF audit summaries, and bundle templates for your repository.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 sm:px-8 border-t border-border">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="outline" className="text-indigo-400 border-indigo-500/20">
              Streamlined Workflow
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How RepoPilot Works</h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Zero complicated configurations. Seamless insights in three steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary font-bold text-xl flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-semibold text-lg mb-2">Connect or Input Repository</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Enter any public GitHub repo URL or authenticate with GitHub OAuth to monitor private team repositories.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary font-bold text-xl flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-semibold text-lg mb-2">Analyze & Diagnose</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                RepoPilot retrieves commit histories, contributor metrics, issue throughput, and computes estimated health scores.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary font-bold text-xl flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-semibold text-lg mb-2">Generate & Standardize</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Export audit PDFs, download formatted README.md files, and generate ready-to-commit issue template configs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section (Freemium Ready) */}
      <section id="pricing" className="py-20 border-t border-border bg-card/20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="outline" className="text-primary border-primary/20">
              Pricing Plans
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Freemium-Ready Architecture
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Start completely free with public repositories. Upgrade to Pro for advanced telemetry and PDF reports.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <Card className="border-border bg-card flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">Developer Free</Badge>
                  <span className="text-2xl font-bold">$0</span>
                </div>
                <CardTitle className="text-xl">Essential Tooling</CardTitle>
                <CardDescription>
                  For individual developers analyzing public GitHub repositories.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>Public repository analytics</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>Basic README generator with live preview</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>Standard issue templates (Markdown)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>Contributor ranking and stats</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>CSV analytics export</span>
                </div>
              </CardContent>
              <div className="p-6 pt-0">
                <Link href="/dashboard" className="block w-full">
                  <Button variant="outline" className="w-full">
                    Start Free
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Pro Tier */}
            <Card className="border-primary bg-card/80 glow-border flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                Recommended
              </div>
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="purple">RepoPilot Pro</Badge>
                  <div>
                    <span className="text-2xl font-bold">$12</span>
                    <span className="text-xs text-muted-foreground">/month</span>
                  </div>
                </div>
                <CardTitle className="text-xl">Engineering Teams</CardTitle>
                <CardDescription>
                  For serious open-source authors, organizations, and team leads.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary font-bold" />
                  <span className="font-medium">Everything in Free, plus:</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Saved multi-repository dashboard monitoring</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Executive PDF audit reports generation</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Advanced README templates (Enterprise & SaaS)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary" />
                  <span>GitHub YAML Issue Forms (.github/ISSUE_TEMPLATE)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Deep bus-factor & health recommendations</span>
                </div>
              </CardContent>
              <div className="p-6 pt-0">
                <Link href="/settings" className="block w-full">
                  <Button variant="gradient" className="w-full">
                    Upgrade to Pro
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-8 bg-card/60">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm">RepoPilot Platform</span>
          </div>

          <p className="text-xs text-muted-foreground text-center md:text-left">
            Built with Next.js, TypeScript, Tailwind CSS, Prisma, and the GitHub REST API.
          </p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/analytics" className="hover:text-foreground">Analytics</Link>
            <Link href="/readme-generator" className="hover:text-foreground">README</Link>
            <Link href="/issue-templates" className="hover:text-foreground">Templates</Link>
            <a
              href="https://docs.github.com/en/rest"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground inline-flex items-center gap-1"
            >
              GitHub API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
