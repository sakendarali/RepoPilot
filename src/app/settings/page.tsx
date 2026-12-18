"use client";

import * as React from "react";
import {
  Settings as SettingsIcon,
  Github,
  KeyRound,
  Shield,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  Save,
  Check,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [tokenInput, setTokenInput] = React.useState("");
  const [plan, setPlan] = React.useState("FREE");
  const [saving, setSaving] = React.useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      setData(json);
      setPlan(json.user?.plan || "FREE");
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          customGithubToken: tokenInput || undefined,
        }),
      });
      if (res.ok) {
        toast.success("Settings saved successfully!");
        fetchSettings();
        setTokenInput("");
      } else {
        toast.error("Failed to update settings");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePlan = async (newPlan: "FREE" | "PRO") => {
    setPlan(newPlan);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: newPlan }),
      });
      if (res.ok) {
        toast.success(`Switched active plan to ${newPlan}!`);
        fetchSettings();
      }
    } catch {
      toast.error("Failed to change plan");
    }
  };

  return (
    <AppLayout>
      <div className="pb-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Platform Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage appearance, GitHub credentials, security tokens, and monetization tier.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Appearance / Theme */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Theme & Appearance</CardTitle>
              <CardDescription className="text-xs">
                Select your preferred dashboard visual theme
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    theme === "dark"
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-accent/40"
                  }`}
                >
                  <Moon className="h-5 w-5 mx-auto mb-1.5 text-primary" />
                  <span className="text-xs font-semibold">Dark Theme</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    theme === "light"
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-accent/40"
                  }`}
                >
                  <Sun className="h-5 w-5 mx-auto mb-1.5 text-amber-500" />
                  <span className="text-xs font-semibold">Light Theme</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("system")}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    theme === "system"
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-accent/40"
                  }`}
                >
                  <Laptop className="h-5 w-5 mx-auto mb-1.5 text-muted-foreground" />
                  <span className="text-xs font-semibold">System Default</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* GitHub Credentials & PAT */}
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Github className="h-5 w-5" />
                <CardTitle className="text-base font-semibold">GitHub Integration & Tokens</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Provide a Personal Access Token (PAT) for 5,000 requests/hour limit without OAuth restrictions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">
                  Personal Access Token (Classic / Fine-Grained)
                </label>
                <div className="flex gap-2">
                  <Input
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    className="font-mono text-xs"
                  />
                  <Button
                    onClick={handleSaveSettings}
                    disabled={saving || !tokenInput.trim()}
                    className="text-xs h-10 px-4 shrink-0"
                  >
                    Save Token
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Stored securely on the server with AES/HMAC encryption. Token never leaves the backend.
                </p>
              </div>

              {data?.settings?.hasCustomToken && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>A custom GitHub Token is active and securing 5,000 requests/hour.</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Subscription Plan Tier */}
        <div>
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Subscription Tier</CardTitle>
                <Badge variant={plan === "PRO" ? "purple" : "secondary"}>
                  {plan} TIER
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Configurable freemium tier for feature gating and multi-repo telemetry
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="p-4 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Developer Free</span>
                  <span className="font-mono">$0/mo</span>
                </div>
                <p className="text-muted-foreground text-[11px]">
                  Public repository analysis, standard README templates, CSV exports.
                </p>
                <Button
                  variant={plan === "FREE" ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => handleTogglePlan("FREE")}
                  disabled={plan === "FREE"}
                  className="w-full text-xs h-8"
                >
                  {plan === "FREE" ? "Current Plan" : "Downgrade to Free"}
                </Button>
              </div>

              <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-primary">
                    <Sparkles className="h-4 w-4" />
                    <span>RepoPilot Pro</span>
                  </div>
                  <span className="font-mono font-bold">$12/mo</span>
                </div>
                <p className="text-muted-foreground text-[11px]">
                  Executive PDF audits, multi-repo saved telemetry, enterprise templates, YAML forms.
                </p>
                <Button
                  variant={plan === "PRO" ? "secondary" : "gradient"}
                  size="sm"
                  onClick={() => handleTogglePlan("PRO")}
                  disabled={plan === "PRO"}
                  className="w-full text-xs h-8"
                >
                  {plan === "PRO" ? "Current Plan" : "Upgrade to Pro (Simulation)"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
