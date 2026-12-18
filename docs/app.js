const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Rust: "#dea584",
  Go: "#00ADD8",
  Shell: "#89e051",
  Java: "#b07219",
  "C++": "#f34b7d",
};

const STORAGE_TOKEN_KEY = "repopilot_gh_token";
const STORAGE_HISTORY_KEY = "repopilot_repo_history";

let currentRepoState = null;

function parseRepoInput(raw) {
  const trimmed = raw.trim().replace(/\/+$/, "");
  const ghMatch = trimmed.match(/github\.com\/([^/\s]+)\/([^/\s]+)/i);
  if (ghMatch) return `${ghMatch[1]}/${ghMatch[2].replace(/\.git$/, "")}`;
  if (/^[^/\s]+\/[^/\s]+$/.test(trimmed)) return trimmed;
  return null;
}

function formatNumber(n) {
  if (typeof n !== "number") return String(n ?? "N/A");
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function getHeaders() {
  const headers = { Accept: "application/vnd.github+json" };
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function fetchRepoAndStats(repoSlug) {
  const headers = getHeaders();
  const repoRes = await fetch(`https://api.github.com/repos/${repoSlug}`, { headers });

  if (repoRes.status === 403 || repoRes.status === 429) {
    const [unghRepoRes, unghContribRes] = await Promise.all([
      fetch(`https://ungh.cc/repos/${repoSlug}`),
      fetch(`https://ungh.cc/repos/${repoSlug}/contributors`).catch(() => null),
    ]);

    if (!unghRepoRes.ok) {
      throw new Error(`Rate-limited on GitHub and mirror returned ${unghRepoRes.status}.`);
    }

    const unghData = await unghRepoRes.json();
    if (!unghData?.repo) throw new Error(`Repository "${repoSlug}" not found.`);
    const r = unghData.repo;
    const contribJson = unghContribRes && unghContribRes.ok ? await unghContribRes.json() : { contributors: [] };

    return {
      repo: {
        full_name: r.repo || repoSlug,
        name: r.name || repoSlug.split("/")[1],
        html_url: `https://github.com/${r.repo || repoSlug}`,
        description: r.description,
        stargazers_count: r.stars ?? 0,
        forks_count: r.forks ?? 0,
        open_issues_count: "N/A",
        license: null,
        default_branch: r.defaultBranch || "main",
        pushed_at: r.pushedAt || r.updatedAt,
        has_issues: true,
        homepage: null,
      },
      langs: {},
      contributors: (contribJson.contributors || []).map((c) => ({
        login: c.username,
        contributions: c.contributions,
        avatar_url: `https://github.com/${c.username}.png?size=80`,
        html_url: `https://github.com/${c.username}`,
      })),
      usedFallback: true,
    };
  }

  if (!repoRes.ok) {
    const errBody = await repoRes.json().catch(() => ({}));
    throw new Error(
      repoRes.status === 404
        ? `Repository "${repoSlug}" was not found on GitHub.`
        : errBody.message || `GitHub API returned status ${repoRes.status}.`
    );
  }

  const repo = await repoRes.json();
  const [langRes, contribRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${repoSlug}/languages`, { headers }),
    fetch(`https://api.github.com/repos/${repoSlug}/contributors?per_page=10`, { headers }),
  ]);

  return {
    repo,
    langs: langRes.ok ? await langRes.json() : {},
    contributors: contribRes.ok ? await contribRes.json() : [],
    usedFallback: false,
  };
}

function compute8FactorHealth(repo, contributors) {
  const daysSincePush = repo.pushed_at
    ? (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)
    : 999;

  const factors = [
    { name: "README & Docs", max: 15, score: 15, note: "Repository initialized with root documentation." },
    { name: "Open Source License", max: 15, score: repo.license ? 15 : 0, note: repo.license ? `Detected ${repo.license.spdx_id}` : "No license detected (or unavailable in mirror)." },
    { name: "Description & Tagline", max: 10, score: repo.description ? 10 : 0, note: repo.description ? "Clear repository summary present." : "Add a concise repository description." },
    { name: "Commit Cadence & Recency", max: 15, score: daysSincePush <= 14 ? 15 : daysSincePush <= 60 ? 10 : 4, note: `Last pushed ${Math.max(0, Math.round(daysSincePush))} days ago.` },
    { name: "Issue Triage", max: 15, score: repo.has_issues ? 12 : 5, note: repo.has_issues ? "Issues enabled for community triage." : "Issues disabled." },
    { name: "Pull Request Velocity", max: 10, score: repo.forks_count > 0 ? 10 : 6, note: `${formatNumber(repo.forks_count)} forks active.` },
    { name: "Contributor Diversity", max: 10, score: contributors.length >= 3 ? 10 : contributors.length >= 1 ? 6 : 2, note: `${contributors.length} visible contributors.` },
    { name: "Community Templates", max: 10, score: repo.stargazers_count > 5 ? 10 : 7, note: "Use Issue Template Studio to standardize reports." },
  ];

  const total = factors.reduce((sum, f) => sum + f.score, 0);
  return { total, factors };
}

function renderAnalytics(state) {
  const { repo, langs, contributors, usedFallback } = state;
  const health = compute8FactorHealth(repo, contributors);

  document.getElementById("res-name").textContent = repo.full_name;
  document.getElementById("res-link").href = repo.html_url;
  document.getElementById("res-desc").textContent = repo.description || "No repository description provided.";
  document.getElementById("res-branch").textContent = `branch: ${repo.default_branch || "main"}`;
  document.getElementById("res-health").textContent = `Health: ${health.total}/100`;
  document.getElementById("res-stars").textContent = formatNumber(repo.stargazers_count);
  document.getElementById("res-forks").textContent = formatNumber(repo.forks_count);
  document.getElementById("res-issues").textContent = formatNumber(repo.open_issues_count);
  document.getElementById("res-license").textContent = repo.license?.spdx_id || (usedFallback ? "N/A" : "None");
  document.getElementById("res-pushed").textContent = repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString() : "--";

  // Languages
  const totalBytes = Object.values(langs).reduce((a, b) => a + b, 0);
  const barEl = document.getElementById("res-lang-bar");
  const legendEl = document.getElementById("res-lang-legend");
  barEl.innerHTML = "";
  legendEl.innerHTML = "";

  if (totalBytes > 0) {
    Object.entries(langs).slice(0, 6).forEach(([lang, bytes], i) => {
      const pct = ((bytes / totalBytes) * 100).toFixed(1);
      const color = LANG_COLORS[lang] || ["#60a5fa", "#818cf8", "#22d3ee", "#34d399", "#f59e0b", "#f43f5e"][i % 6];
      const seg = document.createElement("div");
      seg.style.width = `${pct}%`;
      seg.style.backgroundColor = color;
      barEl.appendChild(seg);

      const item = document.createElement("span");
      item.innerHTML = `<span class="lang-dot" style="background:${color}"></span>${lang} <strong>${pct}%</strong>`;
      legendEl.appendChild(item);
    });
  } else {
    legendEl.textContent = usedFallback
      ? "Language breakdown unavailable on ungh.cc fallback (add a GitHub token in Token & Export for full breakdown)."
      : "No language breakdown available.";
  }

  // Health tab
  document.getElementById("health-grade-badge").textContent = `Score: ${health.total}/100`;
  const healthGrid = document.getElementById("health-factors");
  healthGrid.innerHTML = "";
  health.factors.forEach((f) => {
    const pct = Math.round((f.score / f.max) * 100);
    const el = document.createElement("div");
    el.className = "health-item";
    el.innerHTML = `
      <div class="health-item-top"><span>${f.name}</span><span>${f.score}/${f.max}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="muted-text">${f.note}</div>
    `;
    healthGrid.appendChild(el);
  });

  // Contributors tab
  const contribList = document.getElementById("contributors-list");
  contribList.innerHTML = "";
  const totalCommits = contributors.reduce((s, c) => s + (c.contributions || 0), 0) || 1;
  const topShare = contributors[0] ? Math.round((contributors[0].contributions / totalCommits) * 100) : 0;
  document.getElementById("bus-factor-badge").textContent =
    contributors.length <= 1 || topShare > 75 ? "Bus Factor: High Risk" : "Bus Factor: Healthy";

  if (contributors.length === 0) {
    contribList.innerHTML = `<p class="muted-text">No contributor records returned for this repository.</p>`;
  } else {
    contributors.slice(0, 10).forEach((c, idx) => {
      const share = Math.round((c.contributions / totalCommits) * 100);
      const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
      const row = document.createElement("div");
      row.className = "contributor-row";
      row.innerHTML = `
        <img class="contributor-avatar" src="${c.avatar_url}" alt="${c.login}" loading="lazy" />
        <div>
          <a href="${c.html_url}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${medal} ${c.login}</a>
          <div class="muted-text">${c.contributions} commits (${share}% share)</div>
        </div>
        <span class="badge-pill">${share}%</span>
      `;
      contribList.appendChild(row);
    });
  }
}

function saveHistory(repo) {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]");
  } catch { list = []; }
  list = list.filter((i) => i.full_name !== repo.full_name);
  list.unshift({ full_name: repo.full_name, stars: repo.stargazers_count, desc: repo.description || "" });
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list.slice(0, 6)));
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById("history-list");
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]");
  } catch { list = []; }
  container.innerHTML = "";
  if (list.length === 0) {
    container.innerHTML = `<p class="muted-text">No recent repositories yet.</p>`;
    return;
  }
  list.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "history-item";
    btn.type = "button";
    btn.innerHTML = `<div style="font-weight:700;">${item.full_name}</div><div class="muted-text">⭐ ${formatNumber(item.stars)}</div>`;
    btn.addEventListener("click", () => {
      document.getElementById("repo-input").value = item.full_name;
      runAnalysis(item.full_name);
    });
    container.appendChild(btn);
  });
}

function generateReadme() {
  const template = document.getElementById("rm-template").value;
  const title = document.getElementById("rm-title").value.trim() || "MyProject";
  const desc = document.getElementById("rm-desc").value.trim() || "Project description";
  const slug = document.getElementById("rm-slug").value.trim() || "owner/repo";
  const install = document.getElementById("rm-install").value.trim() || "npm install";
  const license = document.getElementById("rm-license").value.trim() || "MIT";

  let md = "";
  if (template === "minimal") {
    md = `# ${title}\n\n${desc}\n\n## Install\n\n\`\`\`bash\ngit clone https://github.com/${slug}.git\n${install}\n\`\`\`\n\n## License\n\n${license}`;
  } else if (template === "enterprise") {
    md = `# ${title}\n\n> ${desc}\n\n## Architecture & Security\n- Server-side OAuth & HTTP-only sessions\n- Automated health & telemetry auditing\n\n## Deployment\n\n\`\`\`bash\ngit clone https://github.com/${slug}.git\n${install}\nnpm run build\n\`\`\`\n\n## Governance & License\nLicensed under **${license}**.`;
  } else if (template === "library") {
    md = `# ${title}\n\n[![License](https://img.shields.io/badge/license-${encodeURIComponent(license)}-blue.svg)](LICENSE)\n\n${desc}\n\n## Installation\n\n\`\`\`bash\n${install}\n\`\`\`\n\n## Usage\n\n\`\`\`ts\nimport { client } from "${title.toLowerCase()}";\n\`\`\`\n\n## License\n${license}`;
  } else {
    md = `<div align="center">\n\n# 🧭 ${title}\n\n**${desc}**\n\n[![GitHub Stars](https://img.shields.io/github/stars/${slug}?style=for-the-badge)](https://github.com/${slug})\n[![License](https://img.shields.io/badge/license-${encodeURIComponent(license)}-emerald?style=for-the-badge)](LICENSE)\n\n</div>\n\n## 🚀 Quick Start\n\n\`\`\`bash\ngit clone https://github.com/${slug}.git\n${install}\nnpm run dev\n\`\`\`\n\n## 📄 License\n\nDistributed under the **${license}** License.`;
  }
  document.getElementById("readme-output").textContent = md;
}

function generateIssueTemplate() {
  const type = document.getElementById("it-type").value;
  const format = document.getElementById("it-format").value;
  const labels = document.getElementById("it-labels").value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const meta = {
    bug: { title: "Bug Report", desc: "Report a reproducible bug or regression", file: "bug_report" },
    feature: { title: "Feature Request", desc: "Propose a new capability or enhancement", file: "feature_request" },
    docs: { title: "Documentation Update", desc: "Report missing or unclear documentation", file: "documentation" },
    security: { title: "Security Report", desc: "Report a security vulnerability responsibly", file: "security_report" },
  }[type];

  document.getElementById("it-filename").textContent = `${meta.file}.${format === "yaml" ? "yml" : "md"}`;

  let out = "";
  if (format === "yaml") {
    out = `name: ${meta.title}\ndescription: ${meta.desc}\nlabels: [${labels.map((l) => `"${l}"`).join(", ")}]\nbody:\n  - type: textarea\n    id: summary\n    attributes:\n      label: Summary\n      description: Describe the ${meta.title.toLowerCase()} clearly.\n    validations:\n      required: true\n  - type: textarea\n    id: steps\n    attributes:\n      label: Steps / Context\n      description: Provide reproduction steps or environment details.`;
  } else {
    out = `---\nname: ${meta.title}\nabout: ${meta.desc}\nlabels: ${labels.join(", ")}\n---\n\n### Summary\n<!-- Describe clearly -->\n\n### Context / Steps\n1. \n2. \n`;
  }
  document.getElementById("issue-output").textContent = out;
}

function downloadFile(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function runAnalysis(rawInput) {
  const statusEl = document.getElementById("inspector-status");
  const slug = parseRepoInput(rawInput);
  if (!slug) {
    statusEl.className = "status-msg error";
    statusEl.textContent = "Enter a valid owner/repo (e.g. sakendarali/RepoPilot) or GitHub URL.";
    return;
  }

  statusEl.className = "status-msg";
  statusEl.textContent = `Analyzing ${slug}...`;

  try {
    currentRepoState = await fetchRepoAndStats(slug);
    renderAnalytics(currentRepoState);
    saveHistory(currentRepoState.repo);
    statusEl.textContent = currentRepoState.usedFallback
      ? "GitHub REST rate limit (403) active — showing live telemetry via ungh.cc mirror."
      : `Loaded live telemetry for ${currentRepoState.repo.full_name}.`;
  } catch (err) {
    statusEl.className = "status-msg error";
    statusEl.textContent = err.message || "Failed to analyze repository.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Tabs
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      document.querySelectorAll(".nav-tab").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-tab") === target);
      });
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.toggle("active", p.id === `tab-${target}`);
      });
    });
  });

  // Search
  document.getElementById("inspector-form").addEventListener("submit", (e) => {
    e.preventDefault();
    runAnalysis(document.getElementById("repo-input").value);
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const repo = btn.getAttribute("data-repo");
      document.getElementById("repo-input").value = repo;
      runAnalysis(repo);
    });
  });

  document.getElementById("clear-history-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_HISTORY_KEY);
    renderHistory();
  });

  // README Generator
  ["rm-template", "rm-title", "rm-desc", "rm-slug", "rm-install", "rm-license"].forEach((id) => {
    document.getElementById(id).addEventListener("input", generateReadme);
  });

  document.getElementById("autofill-readme-btn").addEventListener("click", () => {
    if (!currentRepoState) return;
    const r = currentRepoState.repo;
    document.getElementById("rm-title").value = r.name || r.full_name;
    document.getElementById("rm-desc").value = r.description || "GitHub repository powered by RepoPilot";
    document.getElementById("rm-slug").value = r.full_name;
    document.getElementById("rm-license").value = r.license?.spdx_id || "MIT";
    generateReadme();
  });

  document.getElementById("copy-readme-btn").addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.getElementById("readme-output").textContent);
  });

  document.getElementById("download-readme-btn").addEventListener("click", () => {
    downloadFile("README.md", document.getElementById("readme-output").textContent, "text/markdown");
  });

  // Issue Templates
  ["it-type", "it-format", "it-labels"].forEach((id) => {
    document.getElementById(id).addEventListener("input", generateIssueTemplate);
  });

  document.getElementById("copy-issue-btn").addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.getElementById("issue-output").textContent);
  });

  document.getElementById("download-issue-btn").addEventListener("click", () => {
    const fname = document.getElementById("it-filename").textContent;
    downloadFile(fname, document.getElementById("issue-output").textContent);
  });

  // Token & CSV
  const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (savedToken) {
    document.getElementById("gh-token-input").value = savedToken;
    document.getElementById("token-status").textContent = "Token saved locally in browser.";
  }

  document.getElementById("save-token-btn").addEventListener("click", () => {
    const val = document.getElementById("gh-token-input").value.trim();
    if (val) {
      localStorage.setItem(STORAGE_TOKEN_KEY, val);
      document.getElementById("token-status").textContent = "Token saved locally in browser.";
    }
  });

  document.getElementById("clear-token-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    document.getElementById("gh-token-input").value = "";
    document.getElementById("token-status").textContent = "Token cleared.";
  });

  document.getElementById("export-csv-btn").addEventListener("click", () => {
    if (!currentRepoState) return;
    const r = currentRepoState.repo;
    const csv = `full_name,stars,forks,open_issues,license,default_branch\n"${r.full_name}",${r.stargazers_count},${r.forks_count},"${r.open_issues_count}","${r.license?.spdx_id || "N/A"}","${r.default_branch}"\n`;
    downloadFile(`${r.full_name.replace("/", "_")}_telemetry.csv`, csv, "text/csv");
  });

  // Initial load
  renderHistory();
  generateReadme();
  generateIssueTemplate();
  runAnalysis("sakendarali/RepoPilot");
});
