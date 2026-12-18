// README Template Generator Engine for RepoPilot

export interface ReadmeConfig {
  projectTitle: string;
  tagline: string;
  templateType: "modern" | "minimal" | "enterprise" | "library";
  owner: string;
  repo: string;
  badges: {
    license: boolean;
    stars: boolean;
    forks: boolean;
    issues: boolean;
    pr: boolean;
    build: boolean;
  };
  features: string[];
  techStack: string[];
  installation: string;
  usage: string;
  screenshotUrl?: string;
  apiDocs?: string;
  contributing: boolean;
  license: string;
}

export const DEFAULT_README_CONFIG: ReadmeConfig = {
  projectTitle: "RepoPilot",
  tagline: "The all-in-one GitHub productivity and ecosystem platform for modern software engineers.",
  templateType: "modern",
  owner: "repopilot",
  repo: "repopilot",
  badges: {
    license: true,
    stars: true,
    forks: true,
    issues: true,
    pr: true,
    build: true,
  },
  features: [
    "🚀 Real-time repository analytics and telemetry",
    "📝 Interactive README generator with live split-screen preview",
    "🛡️ Automated GitHub issue and PR template builder",
    "👥 Comprehensive contributor tracking and bus-factor analysis",
    "📊 8-factor automated repository health assessment",
    "📑 Multi-format report export (CSV & Executive PDF)",
  ],
  techStack: [
    "Next.js 14 (App Router)",
    "TypeScript",
    "Tailwind CSS",
    "shadcn/ui",
    "Prisma ORM",
    "PostgreSQL",
    "Recharts",
    "GitHub REST API",
  ],
  installation: `\`\`\`bash
# Clone the repository
git clone https://github.com/repopilot/repopilot.git

# Navigate to project directory
cd repopilot

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Push database schema
npx prisma db push

# Start local development server
npm run dev
\`\`\``,
  usage: `\`\`\`typescript
import { RepoPilotClient } from "@repopilot/sdk";

const client = new RepoPilotClient({
  apiKey: process.env.REPOPILOT_API_KEY,
});

// Analyze any repository
const report = await client.analyze("vercel/next.js");
console.log("Health Score:", report.health.overallScore);
\`\`\``,
  screenshotUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  apiDocs: `### API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| \`/api/github/repo\` | \`GET\` | Fetches repo details, commits, and health scores |
| \`/api/github/search\` | \`GET\` | Queries public GitHub repositories |
| \`/api/dashboard/stats\` | \`GET\` | Aggregated telemetry across saved repositories |
`,
  contributing: true,
  license: "MIT",
};

export function buildBadges(config: ReadmeConfig): string {
  const { owner, repo, badges, license } = config;
  const list: string[] = [];

  if (badges.build) {
    list.push(`![Build](https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge&logo=github-actions)`);
  }
  if (badges.license && license) {
    list.push(`![License](https://img.shields.io/badge/license-${encodeURIComponent(license)}-blue?style=for-the-badge)`);
  }
  if (badges.stars) {
    list.push(`![Stars](https://img.shields.io/github/stars/${owner}/${repo}?style=for-the-badge&color=amber)`);
  }
  if (badges.forks) {
    list.push(`![Forks](https://img.shields.io/github/forks/${owner}/${repo}?style=for-the-badge&color=indigo)`);
  }
  if (badges.issues) {
    list.push(`![Issues](https://img.shields.io/github/issues/${owner}/${repo}?style=for-the-badge&color=rose)`);
  }
  if (badges.pr) {
    list.push(`![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)`);
  }

  return list.join(" ");
}

export function generateReadmeMarkdown(config: ReadmeConfig): string {
  const badgesStr = buildBadges(config);

  if (config.templateType === "minimal") {
    return `# ${config.projectTitle}

> ${config.tagline}

${badgesStr ? `\n${badgesStr}\n` : ""}
## Features

${config.features.map((f) => `- ${f}`).join("\n")}

## Quick Start

${config.installation}

## Usage

${config.usage}

## License

Distributed under the ${config.license} License. See \`LICENSE\` for more information.
`;
  }

  if (config.templateType === "enterprise") {
    return `<div align="center">

# ${config.projectTitle}

**Enterprise-Grade System Architecture & Documentation**

${badgesStr}

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#key-capabilities">Capabilities</a> •
  <a href="#architecture--tech-stack">Architecture</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#api-reference">API</a> •
  <a href="#compliance--security">Security</a> •
  <a href="#license">License</a>
</p>

</div>

---

## 📌 Overview

${config.tagline}

${config.screenshotUrl ? `\n![Platform Architecture](${config.screenshotUrl})\n` : ""}

## 🚀 Key Capabilities

${config.features.map((f) => `- **${f.split(" ")[0]}** ${f.substring(f.indexOf(" ") + 1)}`).join("\n")}

## 🛠️ Architecture & Tech Stack

${config.techStack.map((tech) => `- \`${tech}\``).join("\n")}

## 📦 Quick Start & Deployment

### Prerequisites
- Node.js >= 18.0.0
- PostgreSQL database cluster or compatible connection

### Installation
${config.installation}

## 💻 Programmatic Usage

${config.usage}

${config.apiDocs ? `## 🔌 API & Integration\n\n${config.apiDocs}\n` : ""}

## 🛡️ Compliance & Security

RepoPilot follows least-privilege token access and strict session signing protocols. Private repository credentials never touch client storage.
For security vulnerability reports, refer to our \`SECURITY.md\` guidelines.

## 🤝 Governance & Contributing

Contributions are welcomed under our formal engineering review guidelines.
1. Fork the Project
2. Create your Feature Branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your Changes (\`git commit -m 'feat: Add AmazingFeature'\`)
4. Push to the Branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request

## 📄 License

This enterprise platform is released under the **${config.license}** license.
`;
  }

  if (config.templateType === "library") {
    return `# ${config.projectTitle}

${badgesStr}

> ${config.tagline}

## 📥 Package Installation

\`\`\`bash
npm install ${config.repo}
# or
yarn add ${config.repo}
# or
pnpm add ${config.repo}
\`\`\`

## ⚡ Quick Example

${config.usage}

## ✨ Features

${config.features.map((f) => `- ${f}`).join("\n")}

## 📚 API Reference

${config.apiDocs || "Refer to the TypeScript definitions for complete interfaces and parameter documentation."}

## 🛠️ Technologies Used

${config.techStack.map((t) => `- ${t}`).join("\n")}

## 🤝 Contributing

We welcome community pull requests and issue discussions! Please read \`CONTRIBUTING.md\` before submitting PRs.

## 📜 License

[${config.license}](LICENSE) © [${config.owner}](https://github.com/${config.owner})
`;
  }

  // Default: Modern Developer
  return `<div align="center">

# ${config.projectTitle}

<p align="center">
  <strong>${config.tagline}</strong>
</p>

${badgesStr}

<br />

${config.screenshotUrl ? `\n<img src="${config.screenshotUrl}" alt="${config.projectTitle} Preview" width="100%" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.12);" />\n` : ""}

</div>

<br />

## ✨ Key Features

${config.features.map((f) => `- ${f}`).join("\n")}

## 🛠️ Built With

${config.techStack.map((tech) => `- **${tech}**`).join("\n")}

## 🚀 Getting Started

### Installation

${config.installation}

### Basic Usage

${config.usage}

${config.apiDocs ? `## 📖 Documentation & API\n\n${config.apiDocs}\n` : ""}

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/${config.owner}/${config.repo}/issues).

1. Fork the Project
2. Create your Feature Branch (\`git checkout -b feature/NewFeature\`)
3. Commit your Changes (\`git commit -m 'Add NewFeature'\`)
4. Push to the Branch (\`git push origin feature/NewFeature\`)
5. Open a Pull Request

## 📝 License

Distributed under the **${config.license}** License. See \`LICENSE\` for more information.

---

<div align="center">
  <sub>Built with ❤️ using <a href="https://github.com/repopilot">RepoPilot</a></sub>
</div>
`;
}
