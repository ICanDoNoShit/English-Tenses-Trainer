import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-slate-800 dark:text-amber-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-slate-900 dark:text-white">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic text-emerald-700 dark:text-emerald-300">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

type MarkdownBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'code'; lines: string[] }
  | { kind: 'p'; lines: string[] };

function parseMarkdownBlocks(text: string): MarkdownBlock[] {
  const lines = text.trim().split('\n').map((l) => l.trimEnd());
  const blocks: MarkdownBlock[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];

  for (const rawLine of lines) {
    if (/^\s*```/.test(rawLine)) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        blocks.push({ kind: 'code', lines: codeLines });
        inCodeBlock = false;
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (!rawLine.trim()) {
      // Blank line terminates any open paragraph or list
      if (blocks.length > 0 && blocks[blocks.length - 1].kind !== 'heading') {
        blocks.push({ kind: 'p', lines: [] });
      }
      continue;
    }

    const headingMatch = rawLine.match(/^\s*#{1,3}\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ kind: 'heading', text: headingMatch[1] });
      continue;
    }

    const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.+)$/);
    if (bulletMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === 'ul') {
        last.items.push(bulletMatch[1]);
      } else {
        blocks.push({ kind: 'ul', items: [bulletMatch[1]] });
      }
      continue;
    }

    const orderedMatch = rawLine.match(/^\s*\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === 'ol') {
        last.items.push(orderedMatch[1]);
      } else {
        blocks.push({ kind: 'ol', items: [orderedMatch[1]] });
      }
      continue;
    }

    const last = blocks[blocks.length - 1];
    if (last && last.kind === 'p') {
      last.lines.push(rawLine);
    } else {
      blocks.push({ kind: 'p', lines: [rawLine] });
    }
  }

  if (inCodeBlock) {
    blocks.push({ kind: 'code', lines: codeLines });
  }

  return blocks.filter((b) => !(b.kind === 'p' && b.lines.length === 0));
}

export function MarkdownText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const blocks = parseMarkdownBlocks(text);

  return (
    <div className={`space-y-2 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.kind === 'ul') {
          return (
            <ul key={bIdx} className="list-disc space-y-1 pl-4">
              {block.items.map((item, lIdx) => (
                <li key={lIdx}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.kind === 'ol') {
          return (
            <ol key={bIdx} className="list-decimal space-y-1 pl-4">
              {block.items.map((item, lIdx) => (
                <li key={lIdx}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }

        if (block.kind === 'heading') {
          return (
            <p key={bIdx} className="font-bold text-slate-900 dark:text-white">
              {renderInline(block.text)}
            </p>
          );
        }

        if (block.kind === 'code') {
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-100 p-2.5 font-mono text-[11px] text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <code>{block.lines.join('\n')}</code>
            </pre>
          );
        }

        return (
          <p key={bIdx}>
            {block.lines.map((line, lIdx) => (
              <span key={lIdx}>
                {renderInline(line)}
                {lIdx < block.lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
