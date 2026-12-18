// Repository Health Evaluation Algorithm for RepoPilot

export interface HealthCheckItem {
  id: string;
  name: string;
  category: "documentation" | "activity" | "community" | "governance";
  score: number; // 0 to maxScore
  maxScore: number;
  status: "passed" | "warning" | "failed";
  description: string;
  recommendation?: string;
}

export interface HealthAssessment {
  overallScore: number; // 0 to 100
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  summary: string;
  disclaimer: string;
  checks: HealthCheckItem[];
  actionableSuggestions: string[];
}

export function calculateRepoHealth(params: {
  hasReadme: boolean;
  hasLicense: boolean;
  hasDescription: boolean;
  hasContributing?: boolean;
  hasCodeOfConduct?: boolean;
  hasIssueTemplates?: boolean;
  starsCount: number;
  openIssuesCount: number;
  closedIssuesCount: number;
  openPullsCount: number;
  closedPullsCount: number;
  lastCommitDate?: string | Date;
  totalContributors: number;
  isArchived: boolean;
}): HealthAssessment {
  const {
    hasReadme,
    hasLicense,
    hasDescription,
    hasContributing = false,
    hasCodeOfConduct = false,
    hasIssueTemplates = false,
    starsCount,
    openIssuesCount,
    closedIssuesCount,
    openPullsCount,
    closedPullsCount,
    lastCommitDate,
    totalContributors,
    isArchived,
  } = params;

  const checks: HealthCheckItem[] = [];
  const suggestions: string[] = [];

  // Check 1: README
  if (hasReadme) {
    checks.push({
      id: "readme",
      name: "README Presence",
      category: "documentation",
      score: 15,
      maxScore: 15,
      status: "passed",
      description: "README file is present and accessible to new contributors.",
    });
  } else {
    checks.push({
      id: "readme",
      name: "README Presence",
      category: "documentation",
      score: 0,
      maxScore: 15,
      status: "failed",
      description: "Missing README.md file.",
      recommendation: "Generate a comprehensive README using RepoPilot's README Generator.",
    });
    suggestions.push("Create a README.md to help developers understand your project purpose, installation, and usage.");
  }

  // Check 2: License
  if (hasLicense) {
    checks.push({
      id: "license",
      name: "Open Source License",
      category: "governance",
      score: 15,
      maxScore: 15,
      status: "passed",
      description: "Repository includes an open-source license clarifying usage permissions.",
    });
  } else {
    checks.push({
      id: "license",
      name: "Open Source License",
      category: "governance",
      score: 0,
      maxScore: 15,
      status: "failed",
      description: "No formal license detected.",
      recommendation: "Add an OSI-approved license such as MIT, Apache 2.0, or GPL.",
    });
    suggestions.push("Add a LICENSE file (e.g., MIT, Apache 2.0) to legal clarity for open-source users.");
  }

  // Check 3: Description & Topics
  if (hasDescription) {
    checks.push({
      id: "description",
      name: "Repository Description",
      category: "documentation",
      score: 10,
      maxScore: 10,
      status: "passed",
      description: "Repository has a clear one-line tagline.",
    });
  } else {
    checks.push({
      id: "description",
      name: "Repository Description",
      category: "documentation",
      score: 0,
      maxScore: 10,
      status: "warning",
      description: "Missing repository description on GitHub.",
      recommendation: "Set a concise description and relevant tags in repository settings.",
    });
    suggestions.push("Add a repository description and tags in GitHub repo settings to improve discoverability.");
  }

  // Check 4: Recency of Activity / Commits
  let recencyScore = 15;
  let recencyStatus: "passed" | "warning" | "failed" = "passed";
  let recencyDesc = "Recent commit activity detected within the last 30 days.";

  if (isArchived) {
    recencyScore = 0;
    recencyStatus = "failed";
    recencyDesc = "Repository is archived (read-only).";
    suggestions.push("Repository is archived. Unarchive if active development continues.");
  } else if (lastCommitDate) {
    const lastDate = new Date(lastCommitDate);
    const daysSince = Math.floor((Date.now() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince > 180) {
      recencyScore = 3;
      recencyStatus = "failed";
      recencyDesc = `Last commit was ${daysSince} days ago (>6 months).`;
      suggestions.push("Repository appears stale. Push updates or tag maintenance status.");
    } else if (daysSince > 60) {
      recencyScore = 8;
      recencyStatus = "warning";
      recencyDesc = `Last commit was ${daysSince} days ago (>2 months).`;
      suggestions.push("Consider updating dependencies or triaging issues to maintain momentum.");
    } else {
      recencyScore = 15;
    }
  }
  checks.push({
    id: "recency",
    name: "Commit Activity & Cadence",
    category: "activity",
    score: recencyScore,
    maxScore: 15,
    status: recencyStatus,
    description: recencyDesc,
  });

  // Check 5: Issue Resolution & Triage Rate
  const totalIssues = openIssuesCount + closedIssuesCount;
  let issueScore = 15;
  let issueStatus: "passed" | "warning" | "failed" = "passed";
  let issueDesc = "Balanced issue triage and resolution rate.";

  if (totalIssues > 0) {
    const closedRatio = closedIssuesCount / totalIssues;
    if (closedRatio >= 0.6) {
      issueScore = 15;
      issueDesc = `${Math.round(closedRatio * 100)}% of total reported issues have been resolved.`;
    } else if (closedRatio >= 0.3) {
      issueScore = 10;
      issueStatus = "warning";
      issueDesc = `Moderate issue resolution rate: ${Math.round(closedRatio * 100)}% closed.`;
      suggestions.push("Prioritize closing or responding to backlog issues.");
    } else {
      issueScore = 5;
      issueStatus = "failed";
      issueDesc = `Low issue closure rate (${Math.round(closedRatio * 100)}% closed). Backlog accumulating.`;
      suggestions.push("Triage open issues and tag inactive issues with a bot or triage schedule.");
    }
  } else {
    issueScore = 12;
    issueDesc = "No open or closed issues yet.";
  }
  checks.push({
    id: "issues",
    name: "Issue Triage & Resolution",
    category: "activity",
    score: issueScore,
    maxScore: 15,
    status: issueStatus,
    description: issueDesc,
  });

  // Check 6: Pull Request Velocity
  const totalPRs = openPullsCount + closedPullsCount;
  let prScore = 10;
  let prStatus: "passed" | "warning" | "failed" = "passed";
  let prDesc = "Active pull request review and merge cadence.";

  if (totalPRs > 0) {
    const prMergedRatio = closedPullsCount / totalPRs;
    if (prMergedRatio >= 0.7) {
      prScore = 10;
      prDesc = `${Math.round(prMergedRatio * 100)}% of pull requests successfully processed.`;
    } else if (prMergedRatio >= 0.4) {
      prScore = 7;
      prStatus = "warning";
      prDesc = `Open pull requests accumulating (${openPullsCount} waiting).`;
      suggestions.push("Review and merge or close pending pull requests.");
    } else {
      prScore = 4;
      prStatus = "failed";
      prDesc = `Significant PR backlog with only ${Math.round(prMergedRatio * 100)}% processed.`;
      suggestions.push("Establish clear PR review workflows to prevent contributor pull requests from languishing.");
    }
  } else {
    prScore = 8;
    prDesc = "No pull requests submitted yet.";
  }
  checks.push({
    id: "prs",
    name: "Pull Request Velocity",
    category: "activity",
    score: prScore,
    maxScore: 10,
    status: prStatus,
    description: prDesc,
  });

  // Check 7: Contributor Diversity & Bus Factor
  let contribScore = 10;
  let contribStatus: "passed" | "warning" | "failed" = "passed";
  let contribDesc = `Healthy team diversity with ${totalContributors} active contributor(s).`;

  if (totalContributors >= 5) {
    contribScore = 10;
  } else if (totalContributors >= 2) {
    contribScore = 7;
    contribStatus = "warning";
    contribDesc = `Moderate contributor pool (${totalContributors} contributors). Maintainers share workload.`;
  } else {
    contribScore = 4;
    contribStatus = "warning";
    contribDesc = "Single maintainer project (high bus-factor risk).";
    suggestions.push("Encourage community participation and co-maintainers to mitigate solo maintainer fatigue.");
  }
  checks.push({
    id: "contributors",
    name: "Contributor Pool & Resilience",
    category: "community",
    score: contribScore,
    maxScore: 10,
    status: contribStatus,
    description: contribDesc,
  });

  // Check 8: Community Templates (Contributing, Issue Templates, CoC)
  let templatesScore = 0;
  if (hasContributing) templatesScore += 4;
  if (hasIssueTemplates) templatesScore += 3;
  if (hasCodeOfConduct) templatesScore += 3;

  checks.push({
    id: "templates",
    name: "Community Standards & Templates",
    category: "governance",
    score: templatesScore,
    maxScore: 10,
    status: templatesScore >= 7 ? "passed" : templatesScore >= 4 ? "warning" : "failed",
    description: `Community files found: ${[
      hasContributing ? "CONTRIBUTING.md" : null,
      hasIssueTemplates ? "Issue Templates" : null,
      hasCodeOfConduct ? "Code of Conduct" : null,
    ].filter(Boolean).join(", ") || "None"}`,
    recommendation: "Create structured issue templates and contribution guidelines in RepoPilot.",
  });
  if (!hasContributing) suggestions.push("Add a CONTRIBUTING.md guide to streamline incoming pull requests.");
  if (!hasIssueTemplates) suggestions.push("Adopt GitHub Issue Templates (Bug & Feature) using RepoPilot's Generator.");

  // Compute total
  const totalScore = checks.reduce((sum, item) => sum + item.score, 0);
  const normalizedScore = Math.min(100, Math.max(0, totalScore));

  let grade: "A+" | "A" | "B" | "C" | "D" | "F" = "F";
  if (normalizedScore >= 95) grade = "A+";
  else if (normalizedScore >= 85) grade = "A";
  else if (normalizedScore >= 70) grade = "B";
  else if (normalizedScore >= 55) grade = "C";
  else if (normalizedScore >= 40) grade = "D";

  let summary = "Repository demonstrates outstanding open-source hygiene and active maintenance.";
  if (normalizedScore < 55) {
    summary = "Repository requires attention regarding documentation, templates, or maintenance velocity.";
  } else if (normalizedScore < 85) {
    summary = "Repository is in good standing with some opportunities for community and governance enhancement.";
  }

  return {
    overallScore: normalizedScore,
    grade,
    summary,
    disclaimer:
      "Health scores are estimates generated by RepoPilot algorithms using public repository metrics and open-source best practices. They do not represent official GitHub ratings or audits.",
    checks,
    actionableSuggestions: suggestions.length > 0 ? suggestions : ["Continue maintaining current release and review cadence!"],
  };
}
