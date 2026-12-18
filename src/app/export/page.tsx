"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileDown,
  FileSpreadsheet,
  FileText,
  CheckSquare,
  Search,
  Sparkles,
  Download,
  Clock,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  FolderArchive,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { generateRepositoryPdfReport } from "@/lib/export/pdf-generator";
import { generateRepositoryCsv } from "@/lib/export/csv-generator";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

function ExportContent() {
  const searchParams = useSearchParams();
  const repoParam = searchParams.get("repo") || "vercel/next.js";

  const [repoInput, setRepoInput] = React.useState(repoParam);
  const [loading, setLoading] = React.useState(false);
  const [repoData, setRepoData] = React.useState<any>(null);
  const [exportHistory, setExportHistory] = React.useState<any[]>([]);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);
  const [downloadingCsv, setDownloadingCsv] = React.useState(false);

  const fetchRepo = async (repo: string) => {
    if (!repo.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/github/repo?query=${encodeURIComponent(repo.trim())}`);
      const data = await res.json();
      if (res.ok && data.repository) {
        setRepoData(data);
      } else {
        toast.error(data.error || "Failed to load repository");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await fetch("/api/export");
      const data = await res.json();
      setExportHistory(data.reports || []);
    } catch {
      // optional
    }
  };

  React.useEffect(() => {
    if (repoParam) {
      setRepoInput(repoParam);
      fetchRepo(repoParam);
    }
    loadHistory();
  }, [repoParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoInput.trim()) return;
    fetchRepo(repoInput);
  };

  const recordExport = async (format: string, title: string) => {
    if (!repoData?.repository) return;
    try {
      await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoFullName: repoData.repository.fullName,
          format,
          title,
        }),
      });
      loadHistory();
    } catch (e) {
      console.warn("Could not log export record", e);
    }
  };

  const handleExportPdf = () => {
    if (!repoData) {
      toast.error("Please load a repository first");
      return;
    }
    setDownloadingPdf(true);
    try {
      const doc = generateRepositoryPdfReport(repoData);
      const filename = `${repoData.repository.name}-audit-report.pdf`;
      doc.save(filename);
      recordExport("pdf", `${repoData.repository.fullName} Executive Audit`);
      toast.success(`Downloaded ${filename}!`);
    } catch (err: any) {
      toast.error("Failed to generate PDF: " + err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleExportCsv = () => {
    if (!repoData) {
      toast.error("Please load a repository first");
      return;
    }
    setDownloadingCsv(true);
    try {
      const csvStr = generateRepositoryCsv(repoData);
      const filename = `${repoData.repository.name}-telemetry.csv`;
      const blob = new Blob([csvStr], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      recordExport("csv", `${repoData.repository.fullName} Telemetry Spreadsheet`);
      toast.success(`Downloaded ${filename}!`);
    } catch (err: any) {
      toast.error("Failed to export CSV: " + err.message);
    } finally {
      setDownloadingCsv(false);
    }
  };

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Export & Report Center</h1>
          <p className="text-sm text-muted-foreground">
            Generate executive PDF reports, telemetry spreadsheets, READMEs, and issue templates.
          </p>
        </div>
      </div>

      {/* Target Repo Bar */}
      <Card className="border-border bg-card/60">
        <CardContent className="p-3.5 sm:p-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="Enter repository to export (e.g. facebook/react, vercel/next.js)..."
                className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto text-xs h-9">
              {loading ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : null}
              Load Target Repository
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Selected Repository Confirmation */}
      {repoData?.repository && (
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <img
              src={repoData.repository.avatar}
              alt=""
              className="h-9 w-9 rounded-lg border border-border"
            />
            <div>
              <p className="font-bold text-sm text-foreground">{repoData.repository.fullName}</p>
              <p className="text-xs text-muted-foreground">
                Health Score: {repoData.health.overallScore}/100 • Stars: {repoData.repository.stars} • Language: {repoData.repository.language}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            Ready for Export
          </Badge>
        </div>
      )}

      {/* 4 Core Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDF Executive Report */}
        <Card className="border-border hover:border-primary/40 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <Badge variant="purple">Pro Format</Badge>
            </div>
            <CardTitle className="text-lg">Executive Audit PDF</CardTitle>
            <CardDescription className="text-xs">
              Formatted PDF report with cover banner, repository metrics, algorithmic health checks, contributor rankings, and recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg font-mono">
              <div>✓ Includes 8-Factor Health Audit Table</div>
              <div>✓ Top 8 Contributor Commits Leaderboard</div>
              <div>✓ Codebase Language Breakdown</div>
              <div>✓ Executive Actionable Recommendations</div>
            </div>

            <Button
              onClick={handleExportPdf}
              disabled={downloadingPdf || !repoData}
              variant="default"
              className="w-full text-xs h-9 gap-1.5 shadow-sm"
            >
              {downloadingPdf ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Generate & Download PDF
            </Button>
          </CardContent>
        </Card>

        {/* CSV Telemetry Spreadsheet */}
        <Card className="border-border hover:border-primary/40 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <Badge variant="secondary">Universal</Badge>
            </div>
            <CardTitle className="text-lg">Analytics Telemetry CSV</CardTitle>
            <CardDescription className="text-xs">
              Standard RFC-4180 CSV spreadsheet containing stars, forks, issues, PR rates, language byte counts, and full contributor rankings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg font-mono">
              <div>✓ Complete repository metrics table</div>
              <div>✓ Individual language byte allocations</div>
              <div>✓ All tracked contributor commit totals</div>
              <div>✓ Compatible with Excel, Google Sheets, BI</div>
            </div>

            <Button
              onClick={handleExportCsv}
              disabled={downloadingCsv || !repoData}
              variant="outline"
              className="w-full text-xs h-9 gap-1.5 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
            >
              {downloadingCsv ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download Telemetry CSV
            </Button>
          </CardContent>
        </Card>

        {/* README File Exporter */}
        <Card className="border-border hover:border-primary/40 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <FileDown className="h-5 w-5" />
              </div>
              <Badge variant="outline">Markdown</Badge>
            </div>
            <CardTitle className="text-lg">README.md Package</CardTitle>
            <CardDescription className="text-xs">
              Jump straight to the README Generator with this repository auto-populated to edit, customize, or download directly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg font-mono">
              <div>✓ Auto-filled project title & description</div>
              <div>✓ Badges for license, build, issues, stars</div>
              <div>✓ 4 Layout templates (Modern, Minimal, Enterprise)</div>
            </div>

            <Link
              href={
                repoData?.repository
                  ? `/readme-generator?repo=${encodeURIComponent(repoData.repository.fullName)}`
                  : "/readme-generator"
              }
              className="block w-full"
            >
              <Button variant="outline" className="w-full text-xs h-9 gap-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
                Open in README Generator
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Issue Templates Bundle */}
        <Card className="border-border hover:border-primary/40 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <CheckSquare className="h-5 w-5" />
              </div>
              <Badge variant="outline">YAML / MD</Badge>
            </div>
            <CardTitle className="text-lg">GitHub Issue Templates</CardTitle>
            <CardDescription className="text-xs">
              Standardized issue forms (YAML) and templates (.md) for bug reports, feature proposals, and security disclosures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg font-mono">
              <div>✓ Bug report form (.github/ISSUE_TEMPLATE)</div>
              <div>✓ Feature request form with options</div>
              <div>✓ Security disclosure template</div>
            </div>

            <Link
              href={
                repoData?.repository
                  ? `/issue-templates?repo=${encodeURIComponent(repoData.repository.fullName)}`
                  : "/issue-templates"
              }
              className="block w-full"
            >
              <Button variant="outline" className="w-full text-xs h-9 gap-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
                Configure Issue Templates
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Export Log */}
      {exportHistory.length > 0 && (
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Recent Export Activity</CardTitle>
            <CardDescription className="text-xs">
              History of generated PDF and CSV audit documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border/60">
              {exportHistory.map((report) => (
                <div key={report.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <Badge variant={report.format === "pdf" ? "purple" : "secondary"} className="uppercase text-[10px]">
                      {report.format}
                    </Badge>
                    <span className="font-medium text-foreground">{report.title}</span>
                  </div>
                  <span className="text-muted-foreground">{formatDate(report.createdAt)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}

export default function ExportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-8 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <ExportContent />
    </Suspense>
  );
}
