// GitHub REST API Integration Layer for RepoPilot

export interface GitHubRepoDetails {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  html_url: string;
  description: string | null;
  fork: boolean;
  homepage: string | null;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  default_branch: string;
  license: {
    key: string;
    name: string;
    spdx_id: string;
    url: string | null;
  } | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  archived: boolean;
  visibility: string;
  subscribers_count?: number;
  network_count?: number;
}

export interface GitHubContributor {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
  type: string;
}

export interface GitHubCommitActivity {
  days: number[];
  total: number;
  week: number;
}

export interface GitHubCommunityProfile {
  health_percentage: number;
  description: string | null;
  documentation: string | null;
  files: {
    code_of_conduct: { name: string; url: string } | null;
    contributing: { name: string; url: string } | null;
    issue_template: { name: string; url: string } | null;
    pull_request_template: { name: string; url: string } | null;
    license: { name: string; url: string } | null;
    readme: { name: string; url: string } | null;
  };
  updated_at: string | null;
}

export function parseRepoInput(input: string): { owner: string; repo: string } | null {
  if (!input) return null;
  let cleaned = input.trim();

  // Remove protocols and domain
  cleaned = cleaned.replace(/^https?:\/\/(www\.)?github\.com\//i, "");
  // Remove .git suffix
  cleaned = cleaned.replace(/\.git$/i, "");
  // Remove trailing slashes
  cleaned = cleaned.replace(/\/+$/, "");

  const parts = cleaned.split("/").filter(Boolean);
  if (parts.length >= 2) {
    return {
      owner: parts[0],
      repo: parts[1],
    };
  }

  return null;
}

function getAuthHeader(token?: string): Record<string, string> {
  const authToken = token || process.env.GITHUB_TOKEN;
  if (authToken && authToken.trim().length > 0) {
    return { Authorization: `Bearer ${authToken}` };
  }
  return {};
}

/**
 * Fetch GitHub REST API with exponential backoff for HTTP 202 (stats computing)
 * and rate-limit parsing.
 */
export async function githubFetch<T>(
  endpoint: string,
  token?: string,
  options: {
    retry202?: boolean;
    maxRetries?: number;
    delayMs?: number;
  } = {}
): Promise<{ data: T | null; status: number; headers: Headers; error?: string }> {
  const { retry202 = true, maxRetries = 3, delayMs = 1200 } = options;
  const url = endpoint.startsWith("http") ? endpoint : `https://api.github.com${endpoint}`;

  let attempts = 0;

  while (attempts <= maxRetries) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "RepoPilot-Analytics-Platform",
          ...getAuthHeader(token),
        },
        next: { revalidate: 60 }, // 1 min ISR cache where applicable
      });

      // Handle HTTP 202 Accepted (Computing statistics)
      if (res.status === 202 && retry202 && attempts < maxRetries) {
        attempts++;
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempts));
        continue;
      }

      // Handle Rate Limit 403
      if (res.status === 403) {
        const remaining = res.headers.get("x-ratelimit-remaining");
        const reset = res.headers.get("x-ratelimit-reset");
        const resetDate = reset ? new Date(parseInt(reset, 10) * 1000).toLocaleTimeString() : "soon";
        if (remaining === "0") {
          return {
            data: null,
            status: 403,
            headers: res.headers,
            error: `GitHub API rate limit reached. Limit resets at ${resetDate}. Add a GitHub Token in Settings for 5,000 requests/hr.`,
          };
        }
      }

      // Handle 404
      if (res.status === 404) {
        return {
          data: null,
          status: 404,
          headers: res.headers,
          error: "Repository or resource not found. Please verify the owner and repo name.",
        };
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        return {
          data: null,
          status: res.status,
          headers: res.headers,
          error: errJson.message || `GitHub API error: ${res.statusText}`,
        };
      }

      const data = await res.json();
      return { data, status: res.status, headers: res.headers };
    } catch (err: any) {
      if (attempts >= maxRetries) {
        return {
          data: null,
          status: 500,
          headers: new Headers(),
          error: err.message || "Network error while connecting to GitHub",
        };
      }
      attempts++;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return {
    data: null,
    status: 500,
    headers: new Headers(),
    error: "Maximum retries exceeded",
  };
}

export async function fetchRepository(owner: string, repo: string, token?: string) {
  return githubFetch<GitHubRepoDetails>(`/repos/${owner}/${repo}`, token);
}

export async function fetchRepoLanguages(owner: string, repo: string, token?: string) {
  return githubFetch<Record<string, number>>(`/repos/${owner}/${repo}/languages`, token);
}

export async function fetchRepoContributors(
  owner: string,
  repo: string,
  token?: string,
  perPage = 30
) {
  return githubFetch<GitHubContributor[]>(
    `/repos/${owner}/${repo}/contributors?per_page=${perPage}`,
    token
  );
}

export async function fetchRepoCommitActivity(owner: string, repo: string, token?: string) {
  return githubFetch<GitHubCommitActivity[]>(
    `/repos/${owner}/${repo}/stats/commit_activity`,
    token,
    { retry202: true, maxRetries: 3 }
  );
}

export async function fetchRepoParticipation(owner: string, repo: string, token?: string) {
  return githubFetch<{ all: number[]; owner: number[] }>(
    `/repos/${owner}/${repo}/stats/participation`,
    token,
    { retry202: true, maxRetries: 3 }
  );
}

export async function fetchRepoCodeFrequency(owner: string, repo: string, token?: string) {
  // Returns [timestamp, additions, deletions]
  return githubFetch<[number, number, number][]>(
    `/repos/${owner}/${repo}/stats/code_frequency`,
    token,
    { retry202: true, maxRetries: 3 }
  );
}

export async function fetchRepoCommunityProfile(owner: string, repo: string, token?: string) {
  return githubFetch<GitHubCommunityProfile>(
    `/repos/${owner}/${repo}/community/profile`,
    token
  );
}

export async function fetchRepoReadme(owner: string, repo: string, token?: string) {
  return githubFetch<{ name: string; content?: string; encoding?: string; html_url: string }>(
    `/repos/${owner}/${repo}/readme`,
    token
  );
}

export async function fetchRepoIssuesCount(
  owner: string,
  repo: string,
  token?: string
): Promise<{ openIssues: number; closedIssues: number; openPulls: number; closedPulls: number }> {
  // Use search API to count issues vs pull requests precisely
  const qBase = `repo:${owner}/${repo}`;
  const [openIssuesRes, closedIssuesRes, openPullsRes, closedPullsRes] = await Promise.all([
    githubFetch<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(qBase + " is:issue is:open")}&per_page=1`, token),
    githubFetch<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(qBase + " is:issue is:closed")}&per_page=1`, token),
    githubFetch<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(qBase + " is:pr is:open")}&per_page=1`, token),
    githubFetch<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(qBase + " is:pr is:closed")}&per_page=1`, token),
  ]);

  return {
    openIssues: openIssuesRes.data?.total_count ?? 0,
    closedIssues: closedIssuesRes.data?.total_count ?? 0,
    openPulls: openPullsRes.data?.total_count ?? 0,
    closedPulls: closedPullsRes.data?.total_count ?? 0,
  };
}

export async function searchRepositories(query: string, token?: string, perPage = 10) {
  return githubFetch<{
    total_count: number;
    items: GitHubRepoDetails[];
  }>(`/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`, token);
}

export async function fetchRateLimit(token?: string) {
  return githubFetch<{
    resources: {
      core: { limit: number; remaining: number; reset: number; used: number };
      search: { limit: number; remaining: number; reset: number; used: number };
    };
  }>("/rate_limit", token);
}

export async function fetchUserRepositories(token: string, perPage = 30) {
  return githubFetch<GitHubRepoDetails[]>(
    `/user/repos?sort=updated&per_page=${perPage}&affiliation=owner,collaborator`,
    token
  );
}
