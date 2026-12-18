"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileCode2,
  Copy,
  Download,
  Save,
  Sparkles,
  RefreshCw,
  Check,
  Code2,
  Eye,
  Sliders,
  Layers,
  CheckSquare,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownPreview } from "@/components/markdown-preview";
import {
  DEFAULT_README_CONFIG,
  ReadmeConfig,
  generateReadmeMarkdown,
} from "@/lib/templates/readme-templates";
import { toast } from "sonner";

function ReadmeGeneratorContent() {
  const searchParams = useSearchParams();
  const repoParam = searchParams.get("repo") || "";

  const [config, setConfig] = React.useState<ReadmeConfig>(DEFAULT_README_CONFIG);
  const [markdown, setMarkdown] = React.useState<string>(() => generateReadmeMarkdown(DEFAULT_README_CONFIG));
  const [activeTab, setActiveTab] = React.useState<"form" | "raw">("form");
  const [copied, setCopied] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [autoFilling, setAutoFilling] = React.useState(false);
  const [repoInput, setRepoInput] = React.useState(repoParam);

  // Auto-fill from repo if provided in query
  const autoFillFromRepo = async (targetRepo: string) => {
    if (!targetRepo.trim()) return;
    setAutoFilling(true);
    try {
      const res = await fetch(`/api/github/repo?query=${encodeURIComponent(targetRepo.trim())}`);
      const data = await res.json();
      if (res.ok && data.repository) {
        const repo = data.repository;
        const newConfig: ReadmeConfig = {
          ...config,
          projectTitle: repo.name,
          tagline: repo.description || "Production-grade software component.",
          owner: repo.owner,
          repo: repo.name,
          license: repo.license !== "None" ? repo.license : "MIT",
          techStack: [
            repo.language || "TypeScript",
            ...Object.keys(data.languages || {}).filter((l) => l !== repo.language),
          ],
        };
        setConfig(newConfig);
        setMarkdown(generateReadmeMarkdown(newConfig));
        toast.success(`Populated template with details from ${repo.fullName}!`);
      } else {
        toast.error("Could not fetch repository metadata for auto-fill");
      }
    } catch {
      toast.error("Failed to auto-fill repository details");
    } finally {
      setAutoFilling(false);
    }
  };

  React.useEffect(() => {
    if (repoParam) {
      setRepoInput(repoParam);
      autoFillFromRepo(repoParam);
    }
  }, [repoParam]);

  const updateConfig = (updates: Partial<ReadmeConfig>) => {
    const updated = { ...config, ...updates };
    setConfig(updated);
    setMarkdown(generateReadmeMarkdown(updated));
  };

  const handleTemplateChange = (type: "modern" | "minimal" | "enterprise" | "library") => {
    const updated = { ...config, templateType: type };
    setConfig(updated);
    setMarkdown(generateReadmeMarkdown(updated));
    toast.info(`Switched to ${type.toUpperCase()} template`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast.success("Markdown copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded README.md!");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${config.projectTitle} README`,
          templateType: config.templateType,
          content: markdown,
          config,
          repoFullName: `${config.owner}/${config.repo}`,
        }),
      });
      if (res.ok) {
        toast.success("README saved to your account library!");
      } else {
        toast.error("Failed to save README");
      }
    } catch {
      toast.error("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">README Generator</h1>
          <p className="text-sm text-muted-foreground">
            Construct publication-ready Markdown READMEs with live split-screen preview and templates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} className="text-xs h-9 gap-1.5">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Markdown"}
          </Button>

          <Button variant="outline" size="sm" onClick={handleDownload} className="text-xs h-9 gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Download README.md
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="text-xs h-9 gap-1.5 shadow-sm"
          >
            {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Readme
          </Button>
        </div>
      </div>

      {/* Auto-fill from Repo Toolbar */}
      <Card className="border-border bg-card/60">
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Auto-Fill from GitHub:</span>
            </div>
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="Enter repo (e.g. facebook/react, vercel/next.js)..."
                className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => autoFillFromRepo(repoInput)}
              disabled={autoFilling || !repoInput.trim()}
              className="text-xs h-8 shrink-0"
            >
              {autoFilling ? <RefreshCw className="h-3 w-3 animate-spin mr-1" /> : null}
              Populate Fields
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Template Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-semibold text-muted-foreground mr-1">Template Style:</span>
        {[
          { id: "modern", label: "Modern Developer", desc: "Hero header, shields, cards, and clean typography" },
          { id: "minimal", label: "Minimalist", desc: "Quick reading, minimal badges, ultra clean" },
          { id: "enterprise", label: "Enterprise / SaaS", desc: "Security, architecture, compliance, deep sections" },
          { id: "library", label: "NPM / Library", desc: "Package manager install, API definitions, typings" },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={config.templateType === t.id ? "default" : "outline"}
            onClick={() => handleTemplateChange(t.id as any)}
            className="text-xs h-8"
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Side: Editor / Form Config */}
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-semibold">Content & Structure</CardTitle>
              </div>
              <div className="flex items-center rounded-lg bg-muted p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("form")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    activeTab === "form" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                  }`}
                >
                  Structured Form
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("raw")}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    activeTab === "raw" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                  }`}
                >
                  Raw Markdown
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 space-y-4 max-h-[750px] overflow-y-auto">
            {activeTab === "form" ? (
              <div className="space-y-4 text-xs">
                {/* Project Title & Tagline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-foreground">Project Title</label>
                    <Input
                      value={config.projectTitle}
                      onChange={(e) => updateConfig({ projectTitle: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-semibold text-foreground">License</label>
                    <Input
                      value={config.license}
                      onChange={(e) => updateConfig({ license: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">Tagline / Description</label>
                  <Input
                    value={config.tagline}
                    onChange={(e) => updateConfig({ tagline: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-foreground">GitHub Owner</label>
                    <Input
                      value={config.owner}
                      onChange={(e) => updateConfig({ owner: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-semibold text-foreground">Repository Name</label>
                    <Input
                      value={config.repo}
                      onChange={(e) => updateConfig({ repo: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                </div>

                {/* Badges Toggles */}
                <div className="space-y-2 pt-1 border-t border-border/60">
                  <label className="font-semibold text-foreground block">Badges & Shields</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(config.badges).map(([key, val]) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={val}
                          onChange={(e) =>
                            updateConfig({
                              badges: { ...config.badges, [key]: e.target.checked },
                            })
                          }
                          className="rounded border-input text-primary focus:ring-primary h-3.5 w-3.5"
                        />
                        <span className="capitalize">{key}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Installation Commands */}
                <div className="space-y-1.5 pt-1 border-t border-border/60">
                  <label className="font-semibold text-foreground">Installation Block</label>
                  <textarea
                    rows={4}
                    value={config.installation}
                    onChange={(e) => updateConfig({ installation: e.target.value })}
                    className="w-full bg-background border border-border rounded-lg p-2.5 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Usage Code Snippet */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">Usage Example</label>
                  <textarea
                    rows={4}
                    value={config.usage}
                    onChange={(e) => updateConfig({ usage: e.target.value })}
                    className="w-full bg-background border border-border rounded-lg p-2.5 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Screenshot URL */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">Screenshot / Banner URL (optional)</label>
                  <Input
                    value={config.screenshotUrl || ""}
                    onChange={(e) => updateConfig({ screenshotUrl: e.target.value })}
                    className="h-8 text-xs"
                    placeholder="https://..."
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Directly edit the generated Markdown below. Changes update the preview on the right in real time.
                </p>
                <textarea
                  rows={28}
                  value={markdown}
                  onChange={(e) => setMarkdown(e.target.value)}
                  className="w-full bg-[#0d1117] text-[#c9d1d9] border border-border rounded-lg p-3.5 font-mono text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Side: GitHub Live Preview */}
        <Card className="border-border shadow-md">
          <CardHeader className="pb-3 border-b border-border/80 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">GitHub Live Preview</CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              README.md
            </Badge>
          </CardHeader>
          <CardContent className="p-6 max-h-[750px] overflow-y-auto bg-card/40">
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <MarkdownPreview content={markdown} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function ReadmeGeneratorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <ReadmeGeneratorContent />
    </Suspense>
  );
}
