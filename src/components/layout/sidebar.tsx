"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  FolderGit2,
  BarChart3,
  FileCode2,
  CheckSquare,
  Users2,
  ActivitySquare,
  FileDown,
  Settings,
  Github,
  Sun,
  Moon,
  LogOut,
  Sparkles,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";

export const navigationItems = [
  { name: "Overview", href: "/dashboard", icon: Compass },
  { name: "Repositories", href: "/repositories", icon: FolderGit2 },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "README Generator", href: "/readme-generator", icon: FileCode2 },
  { name: "Issue Templates", href: "/issue-templates", icon: CheckSquare },
  { name: "Contributors", href: "/contributors", icon: Users2 },
  { name: "Repository Health", href: "/health", icon: ActivitySquare },
  { name: "Export Reports", href: "/export", icon: FileDown },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  user?: {
    name?: string | null;
    githubUsername?: string | null;
    image?: string | null;
    plan?: string;
  } | null;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <>
      {/* Mobile Hamburger Toggle */}
      <div className="lg:hidden fixed top-3 left-3 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="bg-card shadow-md"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card/95 backdrop-blur-md transition-transform duration-300 ease-in-out lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-border">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-tight text-lg"
          >
            <img
              src="/logo.png"
              alt="RepoPilot logo"
              className="h-9 w-9 rounded-xl shadow-md shadow-indigo-500/20 object-cover"
            />
            <div className="flex flex-col">
              <span className="bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent font-extrabold text-base">
                RepoPilot
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground">
                GitHub Ecosystem
              </span>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Platform Navigation
          </div>
          {navigationItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20 font-semibold"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                  <span>{item.name}</span>
                </div>
                {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
              </Link>
            );
          })}

          {/* Pro Feature Pill */}
          <div className="pt-4 px-1">
            <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-secondary/30 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-primary mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Freemium Ready</span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Unlock multi-repo exports, PDF generation, and deep health audits.
              </p>
              <Link href="/settings" className="mt-2 block">
                <Button size="sm" variant="outline" className="w-full text-xs h-7 border-primary/30">
                  Manage Plan
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* User Profile / Status Footer */}
        <div className="border-t border-border p-3">
          {user ? (
            <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.githubUsername || "User"}
                    className="h-8 w-8 rounded-full border border-border"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-xs">
                    {user.name?.[0] || "U"}
                  </div>
                )}
                <div className="truncate flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-semibold leading-none">{user.name || user.githubUsername}</p>
                    <Badge variant={user.plan === "PRO" ? "purple" : "secondary"} className="text-[9px] px-1 py-0">
                      {user.plan || "FREE"}
                    </Badge>
                  </div>
                  <p className="truncate text-[10px] text-muted-foreground">@{user.githubUsername || "pilot"}</p>
                </div>
              </div>
              <Link href="/api/auth/logout" title="Sign out">
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/api/auth/login" className="block w-full">
                <Button variant="github" size="sm" className="w-full gap-2 text-xs">
                  <Github className="h-3.5 w-3.5" />
                  Sign In with GitHub
                </Button>
              </Link>
              <a
                href="https://github.com/sakendarali/RepoPilot"
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                <span>Repository: sakendarali/RepoPilot</span>
              </a>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
