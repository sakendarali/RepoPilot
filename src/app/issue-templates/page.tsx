"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckSquare,
  Copy,
  Download,
  Save,
  Bug,
  Lightbulb,
  FileText,
  Shield,
  Layers,
  Check,
  Eye,
  Code2,
  FolderDown,
  Sparkles,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_TEMPLATES,
  IssueTemplateConfig,
  TemplateType,
  TemplateFormat,
  generateTemplateSource,
} from "@/lib/templates/issue-templates";
import { toast } from "sonner";

function IssueTemplatesContent() {
  const searchParams = useSearchParams();
  const repoParam = searchParams.get("repo") || "";

  const [selectedType, setSelectedType] = React.useState<TemplateType>("bug_report");
  const [config, setConfig] = React.useState<IssueTemplateConfig>(DEFAULT_TEMPLATES.bug_report);
  const [format, setFormat] = React.useState<TemplateFormat>("yaml");
  const [source, setSource] = React.useState<string>(() =>
    generateTemplateSource({ ...DEFAULT_TEMPLATES.bug_report, format: "yaml" })
  );
  const [copied, setCopied] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const handleSelectTemplate = (type: TemplateType) => {
    setSelectedType(type);
    const newConfig = { ...DEFAULT_TEMPLATES[type], format };
    setConfig(newConfig);
    setSource(generateTemplateSource(newConfig));
  };

  const handleFormatChange = (newFormat: TemplateFormat) => {
    setFormat(newFormat);
    const updated = { ...config, format: newFormat };
    setConfig(updated);
    setSource(generateTemplateSource(updated));
  };

  const updateConfig = (updates: Partial<IssueTemplateConfig>) => {
    const updated = { ...config, ...updates };
    setConfig(updated);
    setSource(generateTemplateSource(updated));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(source);
    setCopied(true);
    toast.success("Template source copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = format === "yaml" ? "yml" : "md";
    const filename = `${config.type.replace(/_/g, "-")}.${ext}`;
    const blob = new Blob([source], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}!`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: config.name,
          type: config.type,
          format: config.format,
          content: source,
          about: config.about,
          titlePattern: config.titlePattern,
          labels: config.labels,
          assignees: config.assignees,
          repoFullName: repoParam || undefined,
        }),
      });
      if (res.ok) {
        toast.success("Issue template saved to account database!");
      } else {
        toast.error("Failed to save template");
      }
    } catch {
      toast.error("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Issue Template Generator</h1>
          <p className="text-sm text-muted-foreground">
            Generate standardized GitHub Issue Forms (YAML) and Markdown templates for your repo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} className="text-xs h-9 gap-1.5">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Source"}
          </Button>

          <Button variant="outline" size="sm" onClick={handleDownload} className="text-xs h-9 gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Download File ({format === "yaml" ? ".yml" : ".md"})
          </Button>

          <Button variant="default" size="sm" onClick={handleSave} disabled={saving} className="text-xs h-9 gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save Template
          </Button>
        </div>
      </div>

      {/* Preset Template Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {[
          { id: "bug_report", label: "Bug Report", icon: Bug, color: "text-rose-500", bg: "bg-rose-500/10" },
          { id: "feature_request", label: "Feature Request", icon: Lightbulb, color: "text-amber-500", bg: "bg-amber-500/10" },
          { id: "documentation", label: "Documentation", icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
          { id: "security", label: "Security Report", icon: Shield, color: "text-purple-500", bg: "bg-purple-500/10" },
          { id: "custom", label: "Custom Form", icon: Layers, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = selectedType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTemplate(item.id as TemplateType)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary"
                  : "border-border bg-card hover:bg-accent/40"
              }`}
            >
              <div className={`h-8 w-8 rounded-lg ${item.bg} ${item.color} flex items-center justify-center mb-2`}>
                <Icon className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold text-foreground">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Format Toggle Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-card/60">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">Output Format:</span>
          <div className="flex items-center rounded-lg bg-muted p-0.5 text-xs">
            <button
              type="button"
              onClick={() => handleFormatChange("yaml")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                format === "yaml" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              GitHub Issue Form (YAML)
            </button>
            <button
              type="button"
              onClick={() => handleFormatChange("markdown")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                format === "markdown" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              Standard Markdown (.md)
            </button>
          </div>
        </div>

        <Badge variant="outline" className="text-[11px] font-mono">
          Path: .github/ISSUE_TEMPLATE/{config.type.replace(/_/g, "-")}.{format === "yaml" ? "yml" : "md"}
        </Badge>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Configuration Form */}
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/80">
            <CardTitle className="text-base font-semibold">Template Configuration</CardTitle>
            <CardDescription className="text-xs">
              Configure parameters, title prefixes, tags, and form fields
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4 max-h-[700px] overflow-y-auto text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Template Name</label>
                <Input
                  value={config.name}
                  onChange={(e) => updateConfig({ name: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Title Prefix Pattern</label>
                <Input
                  value={config.titlePattern}
                  onChange={(e) => updateConfig({ titlePattern: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">About / Description</label>
              <Input
                value={config.about}
                onChange={(e) => updateConfig({ about: e.target.value })}
                className="h-8 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Labels (comma-separated)</label>
                <Input
                  value={config.labels.join(", ")}
                  onChange={(e) =>
                    updateConfig({
                      labels: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="h-8 text-xs font-mono"
                  placeholder="bug, triage"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Default Assignees</label>
                <Input
                  value={config.assignees.join(", ")}
                  onChange={(e) =>
                    updateConfig({
                      assignees: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="h-8 text-xs font-mono"
                  placeholder="octocat, pilot"
                />
              </div>
            </div>

            {/* Field Definitions */}
            <div className="space-y-3 pt-2 border-t border-border/60">
              <label className="font-semibold text-foreground block">Form Fields & Sections</label>
              {config.fields.map((field, idx) => (
                <div key={field.id} className="p-3 rounded-lg border border-border bg-card/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {idx + 1}. {field.label}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {field.type}
                    </Badge>
                  </div>
                  {field.description && (
                    <p className="text-[11px] text-muted-foreground">{field.description}</p>
                  )}
                  {field.placeholder && (
                    <p className="text-[10px] text-muted-foreground/80 font-mono bg-muted p-1.5 rounded">
                      Placeholder: {field.placeholder.substring(0, 60)}...
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right: Code Preview */}
        <Card className="border-border shadow-md">
          <CardHeader className="pb-3 border-b border-border/80 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Generated Source Code</CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              {format === "yaml" ? "YAML Format" : "Markdown Format"}
            </Badge>
          </CardHeader>
          <CardContent className="p-0 max-h-[700px] overflow-hidden">
            <textarea
              readOnly
              rows={28}
              value={source}
              className="w-full bg-[#0d1117] text-[#c9d1d9] p-4 font-mono text-xs leading-relaxed focus:outline-none resize-none"
            />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function IssueTemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <IssueTemplatesContent />
    </Suspense>
  );
}
