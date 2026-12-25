import { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-bash';
import { Check, Copy, AlertCircle, ShieldCheck } from 'lucide-react';
import type { CodeComparison, CodeLanguage, CodeSnippet } from '../types/study';

interface CodeBlockProps {
  snippet: CodeSnippet;
  variant: 'junior' | 'senior';
}

const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  csharp: 'C#',
  typescript: 'TypeScript',
  tsx: 'TSX',
  sql: 'SQL',
  python: 'Python',
  javascript: 'JS',
  json: 'JSON',
  yaml: 'YAML',
  bash: 'Bash',
};

export function CodeBlock({ snippet, variant }: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [snippet.code, snippet.language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isSenior = variant === 'senior';
  const borderClass = isSenior ? 'border-emerald-500/30' : 'border-rose-500/25';
  const headerBg = isSenior ? 'bg-emerald-950/25' : 'bg-rose-950/20';
  const badgeClass = isSenior
    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

  return (
    <div className={`flex flex-col rounded-xl border ${borderClass} bg-slate-950 overflow-hidden`}>
      <div className={`flex items-center justify-between gap-2 border-b ${borderClass} ${headerBg} px-3.5 py-2.5`}>
        <div className="flex items-center gap-2 min-w-0">
          {isSenior ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeClass}`}>
            {isSenior ? '25+ LPA Senior' : 'Naive / Junior'}
          </span>
          <span className="truncate text-xs font-medium text-slate-200">{snippet.title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            {LANGUAGE_LABELS[snippet.language]}
          </span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-300 hover:text-white transition"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto bg-slate-950">
        <pre className={`language-${snippet.language}`}>
          <code ref={codeRef} className={`language-${snippet.language}`}>
            {snippet.code.trim()}
          </code>
        </pre>
      </div>

      {(snippet.complexityOrImpact || (snippet.annotations && snippet.annotations.length > 0)) && (
        <div className={`border-t ${borderClass} bg-slate-900/60 px-3.5 py-2.5 space-y-1.5`}>
          {snippet.complexityOrImpact && (
            <div className="text-[11px] font-mono">
              <span className="text-slate-400">Impact: </span>
              <span className={isSenior ? 'text-emerald-300' : 'text-rose-300'}>
                {snippet.complexityOrImpact}
              </span>
            </div>
          )}
          {snippet.annotations && snippet.annotations.length > 0 && (
            <ul className="space-y-1">
              {snippet.annotations.map((note, idx) => (
                <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      isSenior ? 'bg-emerald-400' : 'bg-rose-400'
                    }`}
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function CodeComparisonView({ comparison }: { comparison: CodeComparison }) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-100">{comparison.scenario}</h4>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <CodeBlock snippet={comparison.junior} variant="junior" />
        <CodeBlock snippet={comparison.senior} variant="senior" />
      </div>
      <div className="rounded-lg border border-indigo-500/25 bg-indigo-950/25 px-3.5 py-2.5 text-xs text-indigo-200">
        <span className="font-semibold text-indigo-300">Senior Takeaway: </span>
        {comparison.keyTakeaway}
      </div>
    </div>
  );
}
