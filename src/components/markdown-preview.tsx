"use client";

import * as React from "react";

interface MarkdownPreviewProps {
  content: string;
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  // A clean, lightweight GitHub-style Markdown parser
  const renderMarkdown = (md: string) => {
    let html = md;

    // Escape HTML entities inside plain text while allowing images and badges
    // Protect code blocks first
    const codeBlocks: string[] = [];
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      const idx = codeBlocks.length;
      // Extract language if present
      const firstLineBreak = code.indexOf("\n");
      let lang = "";
      let codeContent = code;
      if (firstLineBreak !== -1) {
        lang = code.slice(0, firstLineBreak).trim();
        codeContent = code.slice(firstLineBreak + 1);
      }
      const safeCode = codeContent
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      codeBlocks.push(
        `<div class="my-4 rounded-lg overflow-hidden border border-border bg-[#0d1117] text-[#c9d1d9] text-xs font-mono shadow-xs"><div class="px-3 py-1.5 bg-[#161b22] border-b border-[#30363d] text-[10px] text-muted-foreground flex items-center justify-between"><span>${lang || "code"}</span></div><pre class="p-3.5 overflow-x-auto"><code>${safeCode}</code></pre></div>`
      );
      return `__CODE_BLOCK_${idx}__`;
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-muted font-mono text-xs text-primary">$1</code>');

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-base font-bold text-foreground mt-5 mb-2 pb-1 border-b border-border/40">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold text-foreground mt-6 mb-3 pb-1.5 border-b border-border/60">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-extrabold text-foreground mt-4 mb-3 pb-2 border-b border-border">$1</h1>');

    // Images
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="my-2 max-w-full rounded-md shadow-xs inline-block" />');

    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-primary hover:underline font-medium">$1</a>');

    // Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-primary/50 pl-3.5 my-2.5 text-muted-foreground italic text-xs">$1</blockquote>');

    // Horizontal Rule
    html = html.replace(/^---$/gim, '<hr class="my-6 border-border" />');

    // Unordered lists
    html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="ml-4 list-disc text-xs text-foreground/90 my-1">$1</li>');

    // Bold & Italic
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');

    // Paragraphs & Linebreaks
    html = html.replace(/\n\n/g, '<div class="h-2"></div>');

    // Restore Code Blocks
    codeBlocks.forEach((block, idx) => {
      html = html.replace(`__CODE_BLOCK_${idx}__`, block);
    });

    return html;
  };

  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed text-foreground select-text"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
    />
  );
}
