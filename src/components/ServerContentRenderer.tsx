// src/components/ServerContentRenderer.tsx
// Server component — renders processed HTML directly into the initial response.
// Google and other crawlers see the full educational content without needing JS.
// KaTeX CSS is imported here so it ships with the page stylesheet bundle.

import 'katex/dist/katex.min.css';
import { processMathInHTML } from '@/lib/math-processor';

interface ServerContentRendererProps {
  /** Raw HTML content, possibly containing LaTeX math tokens */
  content: string;
  className?: string;
}

export default function ServerContentRenderer({
  content,
  className = '',
}: ServerContentRendererProps) {
  const isFullHTMLDocument = /^\s*(?:<!doctype\s+html\b|<html(?:\s|>))/i.test(content);
  const headHTML = isFullHTMLDocument
    ? content.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? ''
    : '';
  const bodyHTML = isFullHTMLDocument
    ? content.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1] ?? content
    : content;
  const headStyles = headHTML.match(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi)?.join('\n') ?? '';
  const bodyWithoutScripts = isFullHTMLDocument
    ? bodyHTML.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
    : bodyHTML;
  const processedHTML = isFullHTMLDocument
    ? `${headStyles}\n${processMathInHTML(bodyWithoutScripts)}`
    : processMathInHTML(content);
  const contentClasses = isFullHTMLDocument
    ? `max-w-none overflow-x-auto ${className}`
    : `prose prose-lg max-w-none text-gray-900 overflow-x-auto ${className}`;

  return (
    <>
      <div
        className={contentClasses.trim()}
        dangerouslySetInnerHTML={{ __html: processedHTML }}
      />
      {/* Scoped styles for KaTeX layout — identical to what MathRenderer used */}
      <style>{`
        .katex-display-block {
          margin: 0.1em 0;
          overflow-x: auto;
          overflow-y: hidden;
          text-align: center;
        }
        .katex-inline {
          display: inline-block;
          margin: 0;
        }
        .katex {
          color: #111827 !important;
        }
        .katex .mord,
        .katex .mop,
        .katex .mrel,
        .katex .mbin,
        .katex .mpunct {
          color: #111827 !important;
        }
        .math-error {
          color: #dc2626;
          background: #fef2f2;
          padding: 0.5em;
          border-radius: 0.25em;
          font-size: 0.875em;
          border: 1px solid #fecaca;
        }
        @media (max-width: 768px) {
          .katex-display-block { font-size: 0.9em; margin: 0.6em 0; }
          .katex-inline { font-size: 0.9em; }
        }
      `}</style>
    </>
  );
}
