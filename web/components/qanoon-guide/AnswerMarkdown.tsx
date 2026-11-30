import React, { type ReactNode } from "react";
import type { QanoonSource } from "@/lib/qanoon-guide";

interface AnswerMarkdownProps {
  content: string;
  sources: QanoonSource[];
  onSelectSource: (index: number) => void;
}

function citationMap(content: string, sources: QanoonSource[]): Map<number, number> {
  const refs = [...new Set([...content.matchAll(/\[SOURCE\s+(\d+)\]/gi)].map(match => Number(match[1])))]
    .filter(value => Number.isInteger(value) && value > 0)
    .sort((a, b) => a - b);
  return new Map(refs.slice(0, sources.length).map((ref, index) => [ref, index]));
}

export function answerTextForCopy(content: string, sources: QanoonSource[]): string {
  const references = citationMap(content, sources);
  return content.replace(/\[SOURCE\s+(\d+)\]/gi, (_marker, digits: string) => {
    const sourceIndex = references.get(Number(digits));
    return sourceIndex === undefined ? "" : `[${sourceIndex + 1}]`;
  });
}

function renderInline(
  text: string,
  sources: QanoonSource[],
  references: Map<number, number>,
  onSelectSource: (index: number) => void,
): ReactNode[] {
  const parts = text.split(/(\[SOURCE\s+\d+\]|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_)/gi);
  return parts.map((part, index) => {
    const citation = /^\[SOURCE\s+(\d+)\]$/i.exec(part);
    if (citation) {
      const ref = Number(citation[1]);
      const sourceIndex = references.get(ref);
      if (sourceIndex === undefined || !sources[sourceIndex]) return null;
      const label = [...references.keys()].sort((a, b) => a - b).indexOf(ref) + 1;
      return (
        <button
          key={`citation-${index}`}
          type="button"
          aria-label={`Source ${label}`}
          onClick={() => onSelectSource(sourceIndex)}
          className="mx-0.5 inline-flex min-h-6 min-w-6 items-center justify-center rounded-full border border-[var(--qg-gold)]/40 bg-[var(--qg-gold)]/10 px-1.5 align-middle text-[11px] font-semibold leading-none text-[var(--qg-gold)] hover:bg-[var(--qg-gold)]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qg-gold)]"
        >[{label}]</button>
      );
    }
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export function AnswerMarkdown({ content, sources, onSelectSource }: AnswerMarkdownProps) {
  const references = citationMap(content, sources);
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    if (!lines[index]?.trim()) { index++; continue; }
    const line = lines[index] ?? "";
    const listMatch = /^\s*([-*+]\s+|\d+[.)]\s+)/.exec(line);
    if (listMatch) {
      const ordered = /^\s*\d/.test(line);
      const items: ReactNode[] = [];
      while (index < lines.length) {
        const item = /^\s*([-*+]\s+|\d+[.)]\s+)(.*)$/.exec(lines[index] ?? "");
        if (!item || /^\s*\d/.test(lines[index] ?? "") !== ordered) break;
        items.push(<li key={items.length}>{renderInline(item[2] ?? "", sources, references, onSelectSource)}</li>);
        index++;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(<List key={key++} className={ordered ? "list-decimal ps-6" : "list-disc ps-6"}>{items}</List>);
      continue;
    }
    if (/^\s*&gt;|^\s*>/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index] ?? "")) {
        quote.push((lines[index] ?? "").replace(/^\s*>\s?/, ""));
        index++;
      }
      blocks.push(<blockquote key={key++} className="border-s-2 border-[var(--qg-gold)]/60 ps-3 text-muted-foreground">{quote.map((value, i) => <span key={i}>{i > 0 && <br />}{renderInline(value, sources, references, onSelectSource)}</span>)}</blockquote>);
      continue;
    }
    const paragraph: string[] = [];
    while (index < lines.length && lines[index]?.trim() && !/^\s*>/.test(lines[index] ?? "") && !/^\s*([-*+]\s+|\d+[.)]\s+)/.test(lines[index] ?? "")) {
      paragraph.push(lines[index] ?? "");
      index++;
    }
    blocks.push(<p key={key++} className="whitespace-normal">{paragraph.map((value, i) => <span key={i}>{i > 0 && <br />}{renderInline(value, sources, references, onSelectSource)}</span>)}</p>);
  }

  return <div className="qg-answer-markdown space-y-3 break-words text-sm leading-7" dir="auto">{blocks}</div>;
}
