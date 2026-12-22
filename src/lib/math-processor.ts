// src/lib/math-processor.ts
// Server-side LaTeX → HTML processor using KaTeX.
// This file must NOT contain 'use client' — it runs at SSR/SSG time.

import katex from 'katex';

const KATEX_OPTIONS_DISPLAY: katex.KatexOptions = {
  displayMode: true,
  throwOnError: false,
  strict: false,
  maxSize: 10,
  maxExpand: 100,
};

const KATEX_OPTIONS_INLINE: katex.KatexOptions = {
  displayMode: false,
  throwOnError: false,
  strict: false,
  maxSize: 10,
  maxExpand: 100,
};

function renderDisplay(latex: string): string {
  try {
    const clean = latex.trim();
    if (!clean || clean.length > 1000)
      return `<div class="math-error">Math too long or empty</div>`;
    return `<div class="katex-display-block">${katex.renderToString(clean, KATEX_OPTIONS_DISPLAY)}</div>`;
  } catch {
    return `<div class="math-error">Math render error</div>`;
  }
}

function renderInline(latex: string): string {
  try {
    const clean = latex.trim();
    if (!clean) return '';
    return `<span class="katex-inline">${katex.renderToString(clean, KATEX_OPTIONS_INLINE)}</span>`;
  } catch {
    return `<span class="math-error">Math render error</span>`;
  }
}

/**
 * Takes raw HTML content (with embedded LaTeX) and returns fully-processed HTML
 * where all math tokens have been replaced with KaTeX-rendered markup.
 *
 * Supported syntax:
 *  - \[...\]          display block
 *  - \(...\)          inline
 *  - $$...$$          display block
 *  - $...$            inline
 *  - <div class="math-display">$$...$$</div>   editor display block
 *  - <span class="math-inline">$...$</span>    editor inline
 *
 * Double-escaped backslashes (\\\\) from JSON are normalised to \\ first.
 */
export function processMathInHTML(html: string): string {
  // Normalise double-escaped backslashes that come from JSON serialisation
  let out = html.replace(/\\\\/g, '\\');

  // Editor-wrapped display blocks:  <div class="math-display">$$...$$</div>
  out = out.replace(
    /<div class="math-display">\$\$([\s\S]{1,1000}?)\$\$<\/div>/g,
    (_, latex) => renderDisplay(latex),
  );

  // Editor-wrapped inline:  <span class="math-inline">$...$</span>
  out = out.replace(
    /<span class="math-inline">\$([^\$]{1,200})\$<\/span>/g,
    (_, latex) => renderInline(latex),
  );

  // \[...\]  display block
  out = out.replace(/\\\[([\s\S]{1,1000}?)\\\]/g, (_, latex) =>
    renderDisplay(latex),
  );

  // \(...\) inline; allow backslashes inside LaTeX commands such as \frac.
  out = out.replace(/\\\(([^\n\r]{1,200}?)\\\)/g, (_, latex) =>
    renderInline(latex),
  );

  // $$...$$  display block (must come before $ ... $ to avoid partial match)
  out = out.replace(/\$\$([\s\S]{1,1000}?)\$\$/g, (_, latex) =>
    renderDisplay(latex),
  );

  // $...$  inline (no newlines, no dollar inside)
  out = out.replace(/\$([^\$\n\r]{1,200})\$/g, (_, latex) =>
    renderInline(latex),
  );

  return out;
}

/**
 * Estimate reading time (in minutes) from an HTML string.
 * Strips tags, counts words at 200 wpm.
 */
export function estimateReadingTime(html: string): number {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.split(' ').filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
