// GitHub Issue Template Generator for RepoPilot

export type TemplateType = "bug_report" | "feature_request" | "documentation" | "security" | "custom";
export type TemplateFormat = "yaml" | "markdown";

export interface IssueTemplateConfig {
  name: string;
  type: TemplateType;
  format: TemplateFormat;
  about: string;
  titlePattern: string;
  labels: string[];
  assignees: string[];
  fields: {
    id: string;
    label: string;
    description?: string;
    placeholder?: string;
    required?: boolean;
    type: "input" | "textarea" | "checkboxes" | "dropdown";
    options?: string[];
  }[];
}

export const DEFAULT_TEMPLATES: Record<TemplateType, IssueTemplateConfig> = {
  bug_report: {
    name: "Bug Report",
    type: "bug_report",
    format: "yaml",
    about: "Create a structured bug report to help us reproduce and fix an issue.",
    titlePattern: "[Bug]: ",
    labels: ["bug", "triage"],
    assignees: [],
    fields: [
      {
        id: "summary",
        label: "Bug Summary",
        description: "A clear and concise description of what the bug is.",
        placeholder: "Expected behavior differs from actual...",
        required: true,
        type: "input",
      },
      {
        id: "reproduction",
        label: "Steps to Reproduce",
        description: "Exact step-by-step instructions to reproduce the behavior.",
        placeholder: "1. Go to '...'\n2. Click on '....'\n3. Scroll down to '....'\n4. See error",
        required: true,
        type: "textarea",
      },
      {
        id: "expected",
        label: "Expected Behavior",
        description: "What did you expect to happen?",
        placeholder: "A clear and concise description of what you expected to happen.",
        required: true,
        type: "textarea",
      },
      {
        id: "environment",
        label: "System & Environment",
        description: "Operating system, browser, Node/Runtime version, etc.",
        placeholder: "OS: Windows 11 / macOS 14\nBrowser: Chrome 124\nVersion: v1.0.0",
        required: true,
        type: "textarea",
      },
      {
        id: "validation",
        label: "Checklist",
        type: "checkboxes",
        options: [
          "I have checked for existing issues before filing.",
          "I can reproduce this issue consistently.",
        ],
      },
    ],
  },

  feature_request: {
    name: "Feature Request",
    type: "feature_request",
    format: "yaml",
    about: "Suggest an idea or new capability for this project.",
    titlePattern: "[Feat]: ",
    labels: ["enhancement"],
    assignees: [],
    fields: [
      {
        id: "problem",
        label: "Is your feature request related to a problem?",
        description: "A clear and concise description of what the problem is. E.g. I'm always frustrated when...",
        required: true,
        type: "textarea",
      },
      {
        id: "solution",
        label: "Describe the solution you'd like",
        description: "A clear and concise description of what you want to happen.",
        required: true,
        type: "textarea",
      },
      {
        id: "alternatives",
        label: "Describe alternatives you've considered",
        description: "Any alternative solutions or features you've considered.",
        required: false,
        type: "textarea",
      },
    ],
  },

  documentation: {
    name: "Documentation Improvement",
    type: "documentation",
    format: "yaml",
    about: "Propose improvements, corrections, or missing sections in documentation.",
    titlePattern: "[Docs]: ",
    labels: ["documentation"],
    assignees: [],
    fields: [
      {
        id: "doc_page",
        label: "Documentation Page URL",
        description: "Which page or markdown file needs improvement?",
        required: true,
        type: "input",
      },
      {
        id: "suggestion",
        label: "Proposed Changes",
        description: "What should be added, changed, or clarified?",
        required: true,
        type: "textarea",
      },
    ],
  },

  security: {
    name: "Security Vulnerability Report",
    type: "security",
    format: "markdown",
    about: "Report a confidential security vulnerability or risk.",
    titlePattern: "[Security]: ",
    labels: ["security"],
    assignees: [],
    fields: [
      {
        id: "vuln_type",
        label: "Vulnerability Description",
        description: "Provide a detailed technical description of the security issue.",
        required: true,
        type: "textarea",
      },
      {
        id: "impact",
        label: "Security Impact",
        description: "What privileges or data can an attacker compromise?",
        required: true,
        type: "textarea",
      },
      {
        id: "remediation",
        label: "Suggested Remediation",
        description: "Recommended patch or defensive configuration.",
        required: false,
        type: "textarea",
      },
    ],
  },

  custom: {
    name: "Custom Template",
    type: "custom",
    format: "yaml",
    about: "Create a custom issue form tailored to your organization.",
    titlePattern: "[Task]: ",
    labels: ["custom"],
    assignees: [],
    fields: [
      {
        id: "title",
        label: "Objective / Summary",
        required: true,
        type: "input",
      },
      {
        id: "details",
        label: "Details & Scope",
        required: true,
        type: "textarea",
      },
    ],
  },
};

export function generateTemplateSource(config: IssueTemplateConfig): string {
  if (config.format === "yaml") {
    // Generate GitHub Issue Form YAML
    const labelsStr = config.labels.length > 0 ? `\nlabels: [${config.labels.map((l) => `"${l}"`).join(", ")}]` : "";
    const assigneesStr = config.assignees.length > 0 ? `\nassignees: [${config.assignees.map((a) => `"${a}"`).join(", ")}]` : "";

    let yaml = `name: "${config.name}"
description: "${config.about}"
title: "${config.titlePattern}"${labelsStr}${assigneesStr}
body:`;

    config.fields.forEach((field) => {
      if (field.type === "input") {
        yaml += `\n  - type: input
    id: ${field.id}
    attributes:
      label: "${field.label}"
      description: "${field.description || ""}"
      placeholder: "${field.placeholder || ""}"
    validations:
      required: ${field.required ? "true" : "false"}`;
      } else if (field.type === "textarea") {
        yaml += `\n  - type: textarea
    id: ${field.id}
    attributes:
      label: "${field.label}"
      description: "${field.description || ""}"
      placeholder: "${field.placeholder || ""}"
    validations:
      required: ${field.required ? "true" : "false"}`;
      } else if (field.type === "checkboxes") {
        yaml += `\n  - type: checkboxes
    id: ${field.id}
    attributes:
      label: "${field.label}"
      options:
${(field.options || []).map((opt) => `        - label: "${opt}"`).join("\n")}`;
      }
    });

    return yaml;
  }

  // Generate GitHub Issue Markdown (.md)
  let md = `---
name: ${config.name}
about: ${config.about}
title: '${config.titlePattern}'
labels: '${config.labels.join(", ")}'
assignees: '${config.assignees.join(", ")}'
---

`;

  config.fields.forEach((field) => {
    md += `### ${field.label}\n\n`;
    if (field.description) {
      md += `_${field.description}_\n\n`;
    }
    if (field.type === "checkboxes" && field.options) {
      field.options.forEach((opt) => {
        md += `- [ ] ${opt}\n`;
      });
      md += "\n";
    } else {
      md += `${field.placeholder ? `<!-- ${field.placeholder} -->\n\n` : ""}`;
    }
  });

  return md;
}
