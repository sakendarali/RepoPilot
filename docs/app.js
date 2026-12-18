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

function parseRepoInput(raw) {
  const trimmed = raw.trim().replace(/\/+$/, "");
  const ghMatch = trimmed.match(/github\.com\/([^/\s]+)\/([^/\s]+)/i);
  if (ghMatch) {
    return `${ghMatch[1]}/${ghMatch[2].replace(/\.git$/, "")}`;
  }
  if (/^[^/\s]+\/[^/\s]+$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function formatNumber(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function estimateQuickHealth(repo) {
  let score = 0;
  if (repo.description) score += 15;
  if (repo.license) score += 20;
  if (repo.homepage) score += 10;
  if (repo.has_issues) score += 10;
  if (repo.stargazers_count > 10) score += 15;
  if (repo.forks_count > 0) score += 10;
  const daysSincePush = (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSincePush <= 30) score += 20;
  else if (daysSincePush <= 90) score += 10;
  return Math.min(100, score);
}

async function fetchViaUnghFallback(repoSlug) {
  const res = await fetch(`https://ungh.cc/repos/${repoSlug}`);
  if (!res.ok) {
    throw new Error(`Mirror API returned status ${res.status}.`);
  }
  const data = await res.json();
  if (!data?.repo) {
    throw new Error(`Repository "${repoSlug}" was not found.`);
  }
  const r = data.repo;
  return {
    repo: {
      full_name: r.repo || repoSlug,
      html_url: `https://github.com/${r.repo || repoSlug}`,
      description: r.description,
      stargazers_count: r.stars ?? 0,
      forks_count: r.forks ?? 0,
      open_issues_count: "N/A",
      license: null,
      has_issues: true,
      homepage: null,
      pushed_at: r.pushedAt || r.updatedAt,
    },
    langs: {},
    usedFallback: true,
  };
}

async function inspectRepo(repoSlug) {
  const statusEl = document.getElementById("inspector-status");
  const resultEl = document.getElementById("repo-result");

  statusEl.className = "status-msg";
  statusEl.textContent = `Fetching live telemetry for ${repoSlug}...`;
  resultEl.classList.remove("visible");

  try {
    let repo;
    let langs = {};
    let usedFallback = false;

    const repoRes = await fetch(`https://api.github.com/repos/${repoSlug}`, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (repoRes.status === 403 || repoRes.status === 429) {
      const fallback = await fetchViaUnghFallback(repoSlug);
      repo = fallback.repo;
      langs = fallback.langs;
      usedFallback = fallback.usedFallback;
    } else if (!repoRes.ok) {
      const errBody = await repoRes.json().catch(() => ({}));
      throw new Error(
        repoRes.status === 404
          ? `Repository "${repoSlug}" was not found on GitHub.`
          : errBody.message || `GitHub API returned status ${repoRes.status}.`
      );
    } else {
      repo = await repoRes.json();
      const langRes = await fetch(`https://api.github.com/repos/${repoSlug}/languages`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      langs = langRes.ok ? await langRes.json() : {};
    }

    document.getElementById("res-name").textContent = repo.full_name;
    document.getElementById("res-link").href = repo.html_url;
    document.getElementById("res-desc").textContent =
      repo.description || "No repository description provided.";
    document.getElementById("res-stars").textContent = formatNumber(repo.stargazers_count);
    document.getElementById("res-forks").textContent = formatNumber(repo.forks_count);
    document.getElementById("res-issues").textContent =
      typeof repo.open_issues_count === "number"
        ? formatNumber(repo.open_issues_count)
        : repo.open_issues_count;
    document.getElementById("res-license").textContent = repo.license?.spdx_id || (usedFallback ? "N/A" : "None");

    const health = estimateQuickHealth(repo);
    document.getElementById("res-health").textContent = `Health Est: ${health}/100`;

    // Render language bar
    const totalBytes = Object.values(langs).reduce((acc, v) => acc + v, 0);
    const barEl = document.getElementById("res-lang-bar");
    const legendEl = document.getElementById("res-lang-legend");
    barEl.innerHTML = "";
    legendEl.innerHTML = "";

    if (totalBytes > 0) {
      const entries = Object.entries(langs).slice(0, 5);
      entries.forEach(([lang, bytes], idx) => {
        const pct = ((bytes / totalBytes) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || ["#60a5fa", "#818cf8", "#22d3ee", "#34d399", "#f59e0b"][idx % 5];

        const seg = document.createElement("div");
        seg.style.width = `${pct}%`;
        seg.style.backgroundColor = color;
        seg.title = `${lang}: ${pct}%`;
        barEl.appendChild(seg);

        const item = document.createElement("span");
        item.innerHTML = `<span class="lang-dot" style="background:${color}"></span>${lang} <strong>${pct}%</strong>`;
        legendEl.appendChild(item);
      });
    } else {
      legendEl.textContent = usedFallback
        ? "Language breakdown unavailable while using rate-limit fallback mirror."
        : "No language breakdown available.";
    }

    statusEl.textContent = usedFallback
      ? "GitHub REST API rate limit reached (403) — showing live data via ungh.cc mirror."
      : "";
    resultEl.classList.add("visible");
  } catch (err) {
    statusEl.className = "status-msg error";
    statusEl.textContent = err.message || "Failed to fetch repository telemetry.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("inspector-form");
  const input = document.getElementById("repo-input");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const parsed = parseRepoInput(input.value);
    if (!parsed) {
      const statusEl = document.getElementById("inspector-status");
      statusEl.className = "status-msg error";
      statusEl.textContent = "Enter a valid owner/repo (e.g. sakendarali/RepoPilot) or GitHub URL.";
      return;
    }
    inspectRepo(parsed);
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const repo = btn.getAttribute("data-repo");
      input.value = repo;
      inspectRepo(repo);
    });
  });

  const copyBtn = document.getElementById("copy-setup-btn");
  const setupCode = document.getElementById("setup-code");
  if (copyBtn && setupCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(setupCode.textContent.trim());
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1800);
      } catch {
        copyBtn.textContent = "Select & Copy";
      }
    });
  }
});
