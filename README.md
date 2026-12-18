<div align="center">

# 🧭 RepoPilot
### The Full-Stack GitHub Ecosystem & Productivity Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Ready-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>RepoPilot</strong> is an all-in-one developer platform to inspect repository telemetry, architect publication-ready READMEs, scaffold structured issue templates, monitor contributor workload, and diagnose repository health with actionable recommendations.
</p>

<p align="center">
  <a href="https://repopilotplatform.vercel.app/"><strong>🚀 Live Full-Stack App (Vercel)</strong></a>
  ·
  <a href="https://sakendarali.github.io/RepoPilot/"><strong>🌐 GitHub Pages Showcase</strong></a>
</p>

</div>

---

## 📑 Table of Contents

1. [Architectural Overview](#-architectural-overview)
2. [Key Application Modules](#-key-application-modules)
3. [Technology Stack](#-technology-stack)
4. [Project Directory Structure](#-project-directory-structure)
5. [Database Architecture & Prisma Schema](#-database-architecture--prisma-schema)
6. [Environment Configuration](#-environment-configuration)
7. [GitHub OAuth Application Setup Guide](#-github-oauth-application-setup-guide)
8. [Local Installation & Development](#-local-installation--development)
9. [Testing & Verification Guide](#-testing--verification-guide)
10. [Production Vercel & PostgreSQL Deployment Guide](#-production-vercel--postgresql-deployment-guide)

---

## 🏛️ Architectural Overview

RepoPilot bridges the GitHub developer experience gap with deep analytics and standardized open-source tooling:

- **Security-First Architecture**: OAuth tokens and cryptographic sessions are handled strictly server-side using signed HTTP-only cookies (`repopilot_session`). Client-side state never accesses GitHub client secrets or user tokens.
- **Resilient API Layer**: Features automatic handling of GitHub HTTP 202 status codes (computing commit activity/participation), rate-limit tracking (`x-ratelimit-remaining`), and automatic database caching fallback.
- **Freemium-Ready Architecture**: Built-in support for Free (public analytics, standard README, CSV export) and Pro (executive PDF audits, saved repository monitoring, YAML forms, advanced templates).

---

## 🚀 Key Application Modules

### 1. Landing Page (`/`)
- Modern, developer-focused landing page with glowing gradient orbs.
- Real-time GitHub search bar to analyze any repository directly from the hero section.
- Quick preset buttons (`vercel/next.js`, `facebook/react`, `shadcn-ui/ui`, `torvalds/linux`).
- Feature showcase, 3-step workflow, Freemium pricing comparison, and instant Demo Mode access.

### 2. Dashboard Overview (`/dashboard`)
- Metric telemetry cards: Total Monitored Repositories, Total Stars, Total Forks, Open Issues, Contributors, and Average Health Score.
- Interactive Recharts: Repository scale comparison (BarChart) and Language composition (PieChart).
- Monitored repositories activity table with direct action buttons.

### 3. Repository Analytics (`/analytics`)
- Input by GitHub repository URL (`https://github.com/owner/repo`) or `owner/repo`.
- Real-time stars, forks, watchers, license, and default branch badges.
- 26-week commit cadence AreaChart from GitHub participation statistics.
- Language percentage distribution with colored progress bars and byte allocations.
- Issue resolution and pull request closure rate comparisons.
- Top contributors leaderboard.

### 4. README Generator (`/readme-generator`)
- 4 production-grade templates:
  - **Modern Developer**: Hero banner, badges, features, and quick start.
  - **Minimalist**: Concise, fast-reading overview.
  - **Enterprise / SaaS**: Compliance, architecture, security, and governance.
  - **NPM / Library**: Package installation, API reference, and typings.
- Split-screen workspace: structured configuration form on the left, live GitHub-styled Markdown preview on the right.
- Auto-fill repository metadata directly from GitHub.
- Live raw Markdown editor, One-click Copy, Download `README.md`, and Save to database.

### 5. Issue Template Generator (`/issue-templates`)
- Pre-configured templates: **Bug Report**, **Feature Request**, **Documentation**, **Security Report**, and **Custom Form**.
- Dual format engine:
  - **GitHub Issue Forms (YAML)**: `.github/ISSUE_TEMPLATE/*.yml`
  - **Standard Markdown**: `.github/ISSUE_TEMPLATE/*.md`
- Live syntax preview and form simulation.
- One-click copy, download, and database persistence.

### 6. Contributor Dashboard (`/contributors`)
- Tracked author rankings with podium medals (🥇 #1, 🥈 #2, 🥉 #3).
- Contributor activity BarChart comparing commit volume.
- Workload share percentage and bus-factor analysis.
- Live search filter by contributor username.

### 7. Repository Health Checker (`/health`)
- 8-factor automated algorithm evaluating:
  1. README Presence (15 pts)
  2. Open Source License (15 pts)
  3. Description & Tagline (10 pts)
  4. Commit Cadence & Recency (15 pts)
  5. Issue Triage & Resolution Rate (15 pts)
  6. Pull Request Velocity (10 pts)
  7. Contributor Diversity & Resilience (10 pts)
  8. Community Templates (10 pts)
- Big score gauge (`/100`) and Letter Grade (`A+` to `F`).
- Clear algorithm disclaimer explaining estimates vs official GitHub ratings.
- Prioritized actionable improvement recommendations with direct jump links.

### 8. Export Center (`/export`)
- **Executive Audit PDF**: Branded, high-fidelity PDF report with metrics table, health audit breakdown, and contributor leaderboard generated using `jspdf` and `jspdf-autotable`.
- **Telemetry CSV**: RFC-4180 compliant CSV spreadsheet ready for Excel, Google Sheets, or BI tools.
- **README & Template Packages**: One-click download bundles.
- Export history audit log persisted in Prisma.

### 9. Platform Settings (`/settings`)
- Dark, Light, and System theme controls.
- Personal Access Token (PAT) input for 5,000 requests/hour limit without OAuth restrictions.
- Configurable Freemium tier toggle (Free vs Pro simulation) for testing monetization gates.

---

## 💻 Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 14 (App Router) | Server components, route handlers, and streaming |
| **Language** | TypeScript 5.6 | Strict type-safety across all modules |
| **Styling** | Tailwind CSS 3.4 | Utility-first styling with custom dark developer tokens |
| **UI Components** | Radix UI + shadcn/ui | Accessible dialogs, tabs, dropdowns, and progress bars |
| **Database ORM** | Prisma ORM 5.22 | Type-safe schema, migrations, and model relations |
| **Database** | SQLite (Dev) / PostgreSQL (Prod) | Zero-config local execution and high-scale production |
| **Charts** | Recharts 2.13 | Interactive area, bar, and pie charts |
| **PDF Generation** | jsPDF + autotable | Vector-based executive PDF reports |
| **Icons** | Lucide React | Modern, crisp iconography |
| **Notifications** | Sonner | Rich, responsive toast notifications |

---

## 📂 Project Directory Structure

```
RepoPilot/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml         # GitHub Actions workflow for GitHub Pages
├── docs/
│   ├── .nojekyll                    # Bypass Jekyll processing on GitHub Pages
│   ├── index.html                   # Static GitHub Pages showcase & live inspector
│   ├── styles.css                   # Showcase styling
│   └── app.js                       # Client-side GitHub inspector with rate-limit fallback
├── prisma/
│   ├── dev.db                       # Local zero-config SQLite database
│   ├── schema.prisma                # Active Prisma schema (SQLite dev / interchangeable)
│   ├── schema.postgresql.prisma     # Production PostgreSQL schema (Supabase / Neon / RDS)
│   └── seed.ts                      # Telemetry seed script (vercel/next.js, facebook/react, etc.)
├── src/
│   ├── app/
│   │   ├── (auth)/...
│   │   ├── analytics/page.tsx       # Repository Analytics view
│   │   ├── api/
│   │   │   ├── auth/                # OAuth login, callback, logout, me, demo
│   │   │   ├── dashboard/stats/     # Aggregated dashboard metrics
│   │   │   ├── export/              # Export history and logging
│   │   │   ├── github/              # REST API proxy: repo, search, rate-limit
│   │   │   ├── readme/              # Readme CRUD
│   │   │   ├── settings/            # Settings and plan updates
│   │   │   └── templates/           # Issue templates CRUD
│   │   ├── contributors/page.tsx    # Contributor Intelligence dashboard
│   │   ├── dashboard/page.tsx       # Main dashboard overview
│   │   ├── export/page.tsx          # Export Center (PDF, CSV, bundles)
│   │   ├── health/page.tsx          # Repository Health Checker
│   │   ├── issue-templates/page.tsx # Issue Template Generator
│   │   ├── readme-generator/page.tsx# Interactive README Generator
│   │   ├── repositories/page.tsx    # Monitored repositories list
│   │   ├── settings/page.tsx        # Settings & Pro simulation
│   │   ├── globals.css              # Custom developer tokens and scrollbars
│   │   ├── layout.tsx               # Root layout with ThemeProvider & Toaster
│   │   └── page.tsx                 # Landing Page
│   ├── components/
│   │   ├── layout/                  # Sidebar, Header, AppLayout shell
│   │   ├── ui/                      # Button, Card, Input, Badge, Dialog, Progress, etc.
│   │   ├── markdown-preview.tsx     # GitHub-styled Markdown renderer
│   │   └── theme-provider.tsx       # NextThemes dark/light provider
│   └── lib/
│       ├── analytics/health.ts      # 8-Factor Health scoring algorithm
│       ├── auth/session.ts          # Cryptographic session & cookie management
│       ├── export/                  # PDF and CSV generator engines
│       ├── github/api.ts            # GitHub REST client with retry and 202 handling
│       ├── templates/               # Readme and Issue template engines
│       ├── prisma.ts                # Prisma client singleton
│       └── utils.ts                 # Utility helpers (cn, formatNumber, formatDate)
├── .env.example                     # Environment template
├── package.json                     # Project scripts and dependencies
├── tailwind.config.ts               # Tailwind design tokens
└── tsconfig.json                    # Strict TypeScript configuration
```

---

## 🗄️ Database Architecture & Prisma Schema

RepoPilot includes 9 models with complete relational mapping and indexes:

1. **`User`**: Account identity, GitHub credentials, active plan (`FREE` / `PRO`).
2. **`Account`**: OAuth tokens, token types, scopes, and expiration.
3. **`Repository`**: Full repository metadata, stars, forks, license, health score, and sync timestamps.
4. **`RepositoryAnalytics`**: Historical snapshots of language ratios, commit cadence, and PR throughput.
5. **`Contributor`**: Contributor rankings, avatar URLs, profile links, and commit totals.
6. **`GeneratedReadme`**: Persisted README configurations and generated Markdown content.
7. **`IssueTemplate`**: Persisted issue forms, YAML/Markdown content, and labels.
8. **`AnalyticsReport`**: Export log for generated PDFs, CSVs, and audit reports.
9. **`UserSettings`**: User preferences, theme, and optional custom GitHub access token.

---

## ⚙️ Environment Configuration

Create a `.env` file in the project root based on `.env.example`:

```bash
# Database URL (SQLite for local zero-config development)
DATABASE_URL="file:./dev.db"

# Or PostgreSQL for production:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/repopilot?schema=public"

# GitHub OAuth Credentials (https://github.com/settings/developers)
GITHUB_CLIENT_ID="your_github_client_id"
GITHUB_CLIENT_SECRET="your_github_client_secret"

# Optional: Personal Access Token fallback (5,000 requests/hr)
GITHUB_TOKEN=""

# Session Secret (cryptographic HMAC key)
SESSION_SECRET="repopilot_ultra_secure_session_secret_key_production_grade"

# Next.js App Base URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

---

## 🔐 GitHub OAuth Application Setup Guide

To enable live **Sign in with GitHub**:

1. Navigate to your GitHub account: **Settings > Developer Settings > OAuth Apps**.
2. Click **New OAuth App**.
3. Fill in the application details:
   - **Application name**: `RepoPilot`
   - **Homepage URL**: `http://localhost:3000` (or your production Vercel URL)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback` (or `https://your-domain.vercel.app/api/auth/callback`)
4. Click **Register application**.
5. Copy the generated **Client ID** into your `.env` as `GITHUB_CLIENT_ID`.
6. Click **Generate a new client secret**, and copy the secret into your `.env` as `GITHUB_CLIENT_SECRET`.
7. Restart your development server.

> **💡 Note:** Even without OAuth credentials configured, RepoPilot allows you to immediately evaluate the platform via the **Instant Demo** button or by providing an optional classic Personal Access Token in Settings.

---

## 🚀 Local Installation & Development

### 1. Prerequisites
- **Node.js**: `v18.0.0` or later (`node -v`)
- **npm**: `v9.0.0` or later (`npm -v`)

### 2. Clone and Install
```bash
git clone https://github.com/repopilot/repopilot.git
cd repopilot
npm install
```

### 3. Initialize the Database
```bash
# Push Prisma schema to create SQLite dev.db
npx prisma db push

# Seed initial repository telemetry (vercel/next.js, facebook/react, shadcn-ui/ui)
npx tsx prisma/seed.ts
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Verification Guide

### 1. Verify TypeScript & Next.js Production Build
```bash
npm run build
```
Expected result: `✓ Compiled successfully`, all static and dynamic routes generated without errors.

### 2. Verify API Endpoints Locally
You can test the core API routes using curl or PowerShell:

- **Search Repositories**:
  ```bash
  curl http://localhost:3000/api/github/search?q=next.js
  ```
- **Fetch Repository Analytics & Health**:
  ```bash
  curl http://localhost:3000/api/github/repo?query=vercel/next.js
  ```
- **Dashboard Telemetry Stats**:
  ```bash
  curl http://localhost:3000/api/dashboard/stats
  ```
- **Rate Limit Status**:
  ```bash
  curl http://localhost:3000/api/github/rate-limit
  ```

---

## 🌐 Production Vercel & PostgreSQL Deployment Guide

### Step 1: Provision a PostgreSQL Database
Create a free PostgreSQL database on **Neon** (https://neon.tech), **Supabase** (https://supabase.com), or **Vercel Postgres**:
1. Copy the connection string, e.g.:
   `postgresql://user:password@ep-cool-db.us-east-2.aws.neon.tech/neondb?sslmode=require`

### Step 2: Switch Prisma Datasource to PostgreSQL
In `prisma/schema.prisma`, update the datasource:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
*(Or use `prisma/schema.postgresql.prisma`)*.

Run Prisma push against your production database:
```bash
npx prisma db push
```

### Step 3: Deploy to Vercel
1. Push your repository to GitHub.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New > Project** and import `RepoPilot`.
3. In **Environment Variables**, add:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `GITHUB_CLIENT_ID`: Your production GitHub OAuth Client ID.
   - `GITHUB_CLIENT_SECRET`: Your production GitHub OAuth Client Secret.
   - `SESSION_SECRET`: A 32+ character random secret string.
   - `NEXT_PUBLIC_APP_URL`: Your Vercel deployment URL (e.g. `https://repopilot.vercel.app`).
4. Click **Deploy**.
5. Update your GitHub OAuth Application's **Authorization callback URL** to match your production domain:
   `https://repopilot.vercel.app/api/auth/callback`.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
Built with ❤️ for the global software engineering community.
