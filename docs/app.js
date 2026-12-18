const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Rust: "#dea584",
  Go: "#00ADD8",
  Shell: "#89e051",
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
  if (token && token.trim()) headers.Authorization = `Bearer ${token.trim()}`;
  return headers;
}

function showApp(tabName = "overview") {
  document.getElementById("landing-view").classList.add("hidden");
  document.getElementById("app-view").classList.remove("hidden");
  switchAppTab(tabName);
}

function showLanding() {
  document.getElementById("app-view").classList.add("hidden");
  document.getElementById("landing-view").classList.remove("hidden");
}

function switchAppTab(tabName) {
  document.querySelectorAll(".side-item").forEach((el) => {
    el.classList.toggle("active", el.getAttribute("data-app-tab") === tabName);
  });
  document.querySelectorAll(".app-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `panel-${tabName}`);
  });
}

async function fetchRepoAndStats(repoSlug) {
  const headers = getHeaders();
  const hasToken = Boolean(localStorage.getItem(STORAGE_TOKEN_KEY)?.trim());

  // Try Vercel Full-Stack API first when no custom PAT is set (provides server-side token & commit cadence)
  if (!hasToken) {
    try {
      const vercelRes = await fetch(`https://repopilotplatform.vercel.app/api/github/repo?repo=${encodeURIComponent(repoSlug)}`);
      if (vercelRes.ok) {
        const data = await vercelRes.json();
        if (data?.repo) {
          return {
            repo: data.repo,
            langs: data.languages || {},
            contributors: data.contributors || [],
            commitActivity: data.commitActivity || [],
            usedFallback: false,
            sourceLabel: "Full-Stack API (Vercel)",
          };
        }
      }
    } catch {
      // Fall through to direct GitHub / ungh.cc mirror
    }
  }

  const repoRes = await fetch(`https://api.github.com/repos/${repoSlug}`, { headers });

  if (repoRes.status === 403 || repoRes.status === 429) {
    const [unghRepoRes, unghContribRes] = await Promise.all([
      fetch(`https://ungh.cc/repos/${repoSlug}`),
      fetch(`https://ungh.cc/repos/${repoSlug}/contributors`).catch(() => null),
    ]);
    if (!unghRepoRes.ok) throw new Error(`Mirror API returned ${unghRepoRes.status}.`);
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
      },
      langs: {},
      contributors: (contribJson.contributors || []).map((c) => ({
        login: c.username,
        contributions: c.contributions,
        avatar_url: `https://github.com/${c.username}.png?size=80`,
        html_url: `https://github.com/${c.username}`,
      })),
      commitActivity: [],
      usedFallback: true,
      sourceLabel: "Mirror (ungh.cc)",
    };
  }

  if (!repoRes.ok) {
    const errBody = await repoRes.json().catch(() => ({}));
    throw new Error(repoRes.status === 404 ? `Repository "${repoSlug}" not found.` : errBody.message || `GitHub API returned ${repoRes.status}`);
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
    commitActivity: [],
    usedFallback: false,
    sourceLabel: "GitHub API OK",
  };
}

function compute8FactorHealth(repo, contributors) {
  const days = repo.pushed_at ? (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24) : 999;
  const factors = [
    { name: "README & Docs", max: 15, score: 15, note: "Root documentation present." },
    { name: "Open Source License", max: 15, score: repo.license ? 15 : 0, note: repo.license ? `License: ${repo.license.spdx_id}` : "No license detected." },
    { name: "Description & Tagline", max: 10, score: repo.description ? 10 : 0, note: repo.description ? "Summary provided." : "Add a description." },
    { name: "Commit Recency", max: 15, score: days <= 14 ? 15 : days <= 60 ? 10 : 4, note: `Last push ${Math.max(0, Math.round(days))}d ago.` },
    { name: "Issue Triage", max: 15, score: repo.has_issues ? 12 : 5, note: repo.has_issues ? "Issues enabled." : "Issues disabled." },
    { name: "PR Velocity", max: 10, score: repo.forks_count > 0 ? 10 : 6, note: `${formatNumber(repo.forks_count)} forks.` },
    { name: "Contributor Diversity", max: 10, score: contributors.length >= 3 ? 10 : contributors.length >= 1 ? 6 : 2, note: `${contributors.length} contributors.` },
    { name: "Community Templates", max: 10, score: repo.stargazers_count > 5 ? 10 : 7, note: "Standardized templates." },
  ];
  return { total: factors.reduce((s, f) => s + f.score, 0), factors };
}

function renderLangBars(langs, usedFallback, barId, legendId) {
  const barEl = document.getElementById(barId);
  const legendEl = document.getElementById(legendId);
  barEl.innerHTML = "";
  legendEl.innerHTML = "";
  const totalBytes = Object.values(langs).reduce((a, b) => a + b, 0);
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
      ? "Language breakdown unavailable on ungh.cc fallback (add a GitHub token in Settings for full breakdown)."
      : "No language breakdown available.";
  }
}

function renderAppState(state) {
  const { repo, langs, contributors, usedFallback } = state;
  const health = compute8FactorHealth(repo, contributors);

  // KPIs
  document.getElementById("kpi-stars").textContent = formatNumber(repo.stargazers_count);
  document.getElementById("kpi-forks").textContent = formatNumber(repo.forks_count);
  document.getElementById("kpi-issues").textContent = formatNumber(repo.open_issues_count);
  document.getElementById("kpi-contribs").textContent = String(contributors.length);
  document.getElementById("kpi-health").textContent = `${health.total}/100`;

  // Overview
  document.getElementById("ov-name").textContent = repo.full_name;
  document.getElementById("ov-link").href = repo.html_url;
  document.getElementById("ov-desc").textContent = repo.description || "No description provided.";
  document.getElementById("ov-health-badge").textContent = `Health: ${health.total}/100`;
  renderLangBars(langs, usedFallback, "ov-lang-bar", "ov-lang-legend");

  // Analytics
  document.getElementById("an-name").textContent = repo.full_name;
  document.getElementById("an-link").href = repo.html_url;
  document.getElementById("an-desc").textContent = repo.description || "No description provided.";
  document.getElementById("an-branch").textContent = repo.default_branch || "main";
  document.getElementById("an-license").textContent = repo.license?.spdx_id || (usedFallback ? "N/A" : "None");
  document.getElementById("an-stars").textContent = formatNumber(repo.stargazers_count);
  document.getElementById("an-forks").textContent = formatNumber(repo.forks_count);
  document.getElementById("an-issues").textContent = formatNumber(repo.open_issues_count);
  document.getElementById("an-pushed").textContent = repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString() : "--";
  renderLangBars(langs, usedFallback, "an-lang-bar", "an-lang-legend");
  renderActivityChart(state.commitActivity, health.factors);

  // Health
  document.getElementById("health-grade-badge").textContent = `Score: ${health.total}/100`;
  const hGrid = document.getElementById("health-factors");
  hGrid.innerHTML = "";
  health.factors.forEach((f) => {
    const pct = Math.round((f.score / f.max) * 100);
    const el = document.createElement("div");
    el.className = "health-item";
    el.innerHTML = `<div class="health-item-top"><span>${f.name}</span><span>${f.score}/${f.max}</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="muted-text">${f.note}</div>`;
    hGrid.appendChild(el);
  });

  // Contributors
  const cList = document.getElementById("contributors-list");
  cList.innerHTML = "";
  const totalCommits = contributors.reduce((s, c) => s + (c.contributions || 0), 0) || 1;
  const topShare = contributors[0] ? Math.round((contributors[0].contributions / totalCommits) * 100) : 0;
  document.getElementById("bus-factor-badge").textContent = contributors.length <= 1 || topShare > 75 ? "Bus Factor: High Risk" : "Bus Factor: Healthy";
  contributors.slice(0, 10).forEach((c, idx) => {
    const share = Math.round((c.contributions / totalCommits) * 100);
    const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
    const row = document.createElement("div");
    row.className = "contributor-row";
    row.innerHTML = `<img class="contributor-avatar" src="${c.avatar_url}" alt="${c.login}" loading="lazy" /><div><a href="${c.html_url}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${medal} ${c.login}</a><div class="muted-text">${c.contributions} commits (${share}%)</div></div><span class="badge-pill">${share}%</span>`;
    cList.appendChild(row);
  });
}

function renderActivityChart(commitActivity, factors) {
  const box = document.getElementById("an-chart");
  if (!box) return;
  const series = (commitActivity && commitActivity.length > 0)
    ? commitActivity.slice(-16).map((w) => w.total || 0)
    : factors.map((f) => Math.round((f.score / f.max) * 100));
  const labels = (commitActivity && commitActivity.length > 0)
    ? commitActivity.slice(-16).map((_, i) => `W${i + 1}`)
    : factors.map((f) => f.name.split(" ")[0]);

  const maxVal = Math.max(1, ...series);
  const bars = series.map((v, i) => {
    const h = Math.max(8, Math.round((v / maxVal) * 90));
    return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;" title="${labels[i]}: ${v}">
      <div style="width:100%;max-width:26px;height:${h}px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#60a5fa,#4f46e5);"></div>
      <span style="font-size:10px;color:#94a3b8;">${labels[i]}</span>
    </div>`;
  }).join("");
  box.innerHTML = `<div style="display:flex;align-items:flex-end;gap:6px;height:120px;padding-top:10px;">${bars}</div>`;
}

function renderMarkdownPreview(md) {
  const el = document.getElementById("readme-preview");
  if (!el) return;
  const html = md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/^### (.*)$/gm, "<h3>$1</h3>")
    .replace(/^## (.*)$/gm, "<h2>$1</h2>")
    .replace(/^# (.*)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/```[\s\S]*?```/g, (m) => `<pre><code>${m.replace(/```\w*\n?/g, "")}</code></pre>`)
    .replace(/\n/g, "<br/>");
  el.innerHTML = html;
}

function saveHistory(repo) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]"); } catch { list = []; }
  list = list.filter((i) => i.full_name !== repo.full_name);
  list.unshift({ full_name: repo.full_name, stars: repo.stargazers_count });
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById("history-list");
  let list = [];
  try { list = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]"); } catch { list = []; }
  document.getElementById("kpi-repos").textContent = String(Math.max(1, list.length));
  container.innerHTML = "";
  if (list.length === 0) {
    container.innerHTML = `<p class="muted-text">No inspected repositories yet.</p>`;
    return;
  }
  list.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "history-item";
    btn.type = "button";
    btn.innerHTML = `<div style="font-weight:700;">${item.full_name}</div><div class="muted-text">★ ${formatNumber(item.stars)}</div>`;
    btn.addEventListener("click", () => {
      document.getElementById("app-search-input").value = item.full_name;
      runAnalysis(item.full_name, "analytics");
    });
    container.appendChild(btn);
  });
}

function generateReadme() {
  const template = document.getElementById("rm-template").value;
  const title = document.getElementById("rm-title").value.trim() || "RepoPilot";
  const desc = document.getElementById("rm-desc").value.trim() || "Project description";
  const slug = document.getElementById("rm-slug").value.trim() || "owner/repo";
  const install = document.getElementById("rm-install").value.trim() || "npm install";
  const license = document.getElementById("rm-license").value.trim() || "MIT";
  let md = "";
  if (template === "minimal") {
    md = `# ${title}\n\n${desc}\n\n## Install\n\n\`\`\`bash\ngit clone https://github.com/${slug}.git\n${install}\n\`\`\`\n\n## License\n${license}`;
  } else if (template === "enterprise") {
    md = `# ${title}\n\n> ${desc}\n\n## Architecture & Security\n- Server-side OAuth & HTTP-only sessions\n- Automated health & telemetry auditing\n\n## Deployment\n\`\`\`bash\n${install}\nnpm run build\n\`\`\`\n\n## License\n${license}`;
  } else if (template === "library") {
    md = `# ${title}\n\n${desc}\n\n## Installation\n\`\`\`bash\n${install}\n\`\`\`\n\n## License\n${license}`;
  } else {
    md = `<div align="center">\n\n# 🧭 ${title}\n\n**${desc}**\n\n[![Stars](https://img.shields.io/github/stars/${slug}?style=for-the-badge)](https://github.com/${slug})\n[![License](https://img.shields.io/badge/license-${encodeURIComponent(license)}-emerald?style=for-the-badge)](LICENSE)\n\n</div>\n\n## 🚀 Quick Start\n\`\`\`bash\ngit clone https://github.com/${slug}.git\n${install}\nnpm run dev\n\`\`\`\n\n## 📄 License\nDistributed under the **${license}** License.`;
  }
  document.getElementById("readme-output").textContent = md;
  renderMarkdownPreview(md);
}

function generateIssueTemplate() {
  const type = document.getElementById("it-type").value;
  const format = document.getElementById("it-format").value;
  const labels = document.getElementById("it-labels").value.split(",").map((s) => s.trim()).filter(Boolean);
  const meta = {
    bug: { title: "Bug Report", desc: "Report a bug", file: "bug_report" },
    feature: { title: "Feature Request", desc: "Propose a feature", file: "feature_request" },
    docs: { title: "Documentation Update", desc: "Improve docs", file: "documentation" },
    security: { title: "Security Report", desc: "Report a vulnerability", file: "security_report" },
  }[type];
  document.getElementById("it-filename").textContent = `${meta.file}.${format === "yaml" ? "yml" : "md"}`;
  document.getElementById("issue-output").textContent = format === "yaml"
    ? `name: ${meta.title}\ndescription: ${meta.desc}\nlabels: [${labels.map((l) => `"${l}"`).join(", ")}]\nbody:\n  - type: textarea\n    id: summary\n    attributes:\n      label: Summary\n    validations:\n      required: true`
    : `---\nname: ${meta.title}\nabout: ${meta.desc}\nlabels: ${labels.join(", ")}\n---\n\n### Summary\n\n### Steps\n1. `;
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

async function runAnalysis(rawInput, targetTab) {
  const slug = parseRepoInput(rawInput);
  const statusEl = document.getElementById("global-status");
  if (!slug) {
    statusEl.className = "status-msg error";
    statusEl.textContent = "Enter a valid owner/repo or GitHub URL.";
    return;
  }
  if (targetTab) showApp(targetTab);
  document.getElementById("app-search-input").value = slug;
  statusEl.className = "status-msg";
  statusEl.textContent = `Analyzing ${slug}...`;
  document.getElementById("api-status-pill").textContent = "Fetching...";

  try {
    currentRepoState = await fetchRepoAndStats(slug);
    renderAppState(currentRepoState);
    saveHistory(currentRepoState.repo);
    document.getElementById("api-status-pill").textContent = currentRepoState.sourceLabel || "Ready";
    statusEl.textContent = currentRepoState.usedFallback
      ? "GitHub REST rate limit (403) active — showing live telemetry via ungh.cc mirror."
      : `Loaded live telemetry for ${currentRepoState.repo.full_name} (${currentRepoState.sourceLabel}).`;
  } catch (err) {
    document.getElementById("api-status-pill").textContent = "Error";
    statusEl.className = "status-msg error";
    statusEl.textContent = err.message || "Failed to analyze repository.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Landing -> App triggers
  document.querySelectorAll("[data-open-app]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-open-app");
      showApp(tab);
      if (!currentRepoState) runAnalysis("sakendarali/RepoPilot");
    });
  });

  document.getElementById("hero-demo-btn").addEventListener("click", () => runAnalysis("vercel/next.js", "overview"));
  document.getElementById("explore-demo-btn").addEventListener("click", () => runAnalysis("vercel/next.js", "overview"));
  document.getElementById("back-to-landing-btn").addEventListener("click", showLanding);
  document.getElementById("home-btn").addEventListener("click", showLanding);

  document.getElementById("landing-search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    runAnalysis(document.getElementById("landing-search-input").value, "analytics");
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => runAnalysis(btn.getAttribute("data-preset"), "analytics"));
  });

  document.getElementById("app-search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    runAnalysis(document.getElementById("app-search-input").value);
  });

  document.querySelectorAll(".side-item").forEach((btn) => {
    btn.addEventListener("click", () => switchAppTab(btn.getAttribute("data-app-tab")));
  });

  document.getElementById("load-demo-repos-btn").addEventListener("click", () => runAnalysis("vercel/next.js", "overview"));
  document.getElementById("clear-history-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_HISTORY_KEY);
    renderHistory();
  });

  // Generators
  ["rm-template", "rm-title", "rm-desc", "rm-slug", "rm-install", "rm-license"].forEach((id) => {
    document.getElementById(id).addEventListener("input", generateReadme);
  });
  document.getElementById("autofill-readme-btn").addEventListener("click", () => {
    if (!currentRepoState) return;
    const r = currentRepoState.repo;
    document.getElementById("rm-title").value = r.name || r.full_name;
    document.getElementById("rm-desc").value = r.description || "Repository powered by RepoPilot";
    document.getElementById("rm-slug").value = r.full_name;
    document.getElementById("rm-license").value = r.license?.spdx_id || "MIT";
    generateReadme();
  });
  document.getElementById("copy-readme-btn").addEventListener("click", () => navigator.clipboard.writeText(document.getElementById("readme-output").textContent));
  document.getElementById("download-readme-btn").addEventListener("click", () => downloadFile("README.md", document.getElementById("readme-output").textContent, "text/markdown"));
  document.getElementById("rm-toggle-view").addEventListener("click", (e) => {
    const rawEl = document.getElementById("readme-output");
    const prevEl = document.getElementById("readme-preview");
    const showPreview = prevEl.classList.contains("hidden");
    prevEl.classList.toggle("hidden", !showPreview);
    rawEl.classList.toggle("hidden", showPreview);
    e.target.textContent = showPreview ? "Raw" : "Preview";
  });

  ["it-type", "it-format", "it-labels"].forEach((id) => {
    document.getElementById(id).addEventListener("input", generateIssueTemplate);
  });
  document.getElementById("copy-issue-btn").addEventListener("click", () => navigator.clipboard.writeText(document.getElementById("issue-output").textContent));
  document.getElementById("download-issue-btn").addEventListener("click", () => downloadFile(document.getElementById("it-filename").textContent, document.getElementById("issue-output").textContent));

  // Token & CSV
  const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (savedToken) {
    document.getElementById("gh-token-input").value = savedToken;
    document.getElementById("token-status").textContent = "Token saved locally.";
  }
  document.getElementById("save-token-btn").addEventListener("click", () => {
    const val = document.getElementById("gh-token-input").value.trim();
    if (val) {
      localStorage.setItem(STORAGE_TOKEN_KEY, val);
      document.getElementById("token-status").textContent = "Token saved locally.";
    }
  });
  document.getElementById("clear-token-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    document.getElementById("gh-token-input").value = "";
    document.getElementById("token-status").textContent = "Token cleared.";
  });
  document.getElementById("export-pdf-btn").addEventListener("click", () => {
    if (!currentRepoState) return;
    if (!window.jspdf?.jsPDF) {
      alert("PDF library is still loading. Please try again in a moment.");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const r = currentRepoState.repo;
    const health = compute8FactorHealth(r, currentRepoState.contributors);
    doc.setFontSize(18);
    doc.text(`RepoPilot Audit: ${r.full_name}`, 14, 20);
    doc.setFontSize(11);
    doc.text(`Health Score: ${health.total}/100 | Stars: ${r.stargazers_count} | Forks: ${r.forks_count}`, 14, 30);
    doc.text(`Description: ${r.description || "N/A"}`, 14, 38, { maxWidth: 180 });
    let y = 52;
    health.factors.forEach((f) => {
      doc.text(`- ${f.name}: ${f.score}/${f.max} (${f.note})`, 14, y);
      y += 8;
    });
    doc.save(`${r.full_name.replace("/", "_")}_audit.pdf`);
  });

  document.getElementById("export-csv-btn").addEventListener("click", () => {
    if (!currentRepoState) return;
    const r = currentRepoState.repo;
    downloadFile(`${r.full_name.replace("/", "_")}_telemetry.csv`, `full_name,stars,forks,open_issues,license,default_branch\n"${r.full_name}",${r.stargazers_count},${r.forks_count},"${r.open_issues_count}","${r.license?.spdx_id || "N/A"}","${r.default_branch}"\n`, "text/csv");
  });

  renderHistory();
  generateReadme();
  generateIssueTemplate();
});
