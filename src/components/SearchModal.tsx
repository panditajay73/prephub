import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, BookOpen, GitBranch, AlertTriangle, X } from 'lucide-react';
import type { Module } from '../types/study';

interface SearchResult {
  id: string;
  kind: 'topic' | 'diagram' | 'trap';
  title: string;
  context: string;
  moduleId: string;
  topicId: string;
  moduleShort: string;
}

interface SearchModalProps {
  open: boolean;
  modules: Module[];
  onClose: () => void;
  onSelect: (moduleId: string, topicId: string) => void;
}

export function SearchModal({ open, modules, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];
    for (const mod of modules) {
      for (const topic of mod.topics) {
        items.push({
          id: `t-${topic.id}`,
          kind: 'topic',
          title: topic.title,
          context: `${topic.subtitle} ${topic.tags.join(' ')}`,
          moduleId: mod.id,
          topicId: topic.id,
          moduleShort: `M${mod.number}: ${mod.shortTitle}`,
        });
        for (const diag of topic.diagrams) {
          items.push({
            id: `d-${diag.id}`,
            kind: 'diagram',
            title: diag.title,
            context: diag.caption,
            moduleId: mod.id,
            topicId: topic.id,
            moduleShort: `M${mod.number} · ${topic.title}`,
          });
        }
        for (const trap of topic.trapQuestions) {
          items.push({
            id: `q-${trap.id}`,
            kind: 'trap',
            title: trap.question,
            context: trap.interviewerIntent,
            moduleId: mod.id,
            topicId: topic.id,
            moduleShort: `M${mod.number} · ${topic.title}`,
          });
        }
      }
    }
    return items;
  }, [modules]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.context.toLowerCase().includes(q) ||
          item.moduleShort.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const item = results[activeIndex];
        onSelect(item.moduleId, item.topicId);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, activeIndex, onClose, onSelect]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      <div className="fixed inset-0 bg-black/85" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-lg border border-[#262629] bg-[#111113] overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-5 w-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any concept, diagram, or trap question..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matches for &ldquo;{query}&rdquo;. Try searching &ldquo;DI&rdquo;, &ldquo;index&rdquo;, &ldquo;RAG&rdquo;, or &ldquo;Outbox&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === activeIndex;
              const Icon =
                item.kind === 'diagram'
                  ? GitBranch
                  : item.kind === 'trap'
                    ? AlertTriangle
                    : BookOpen;
              const iconColor =
                item.kind === 'diagram'
                  ? 'text-emerald-400'
                  : item.kind === 'trap'
                    ? 'text-rose-400'
                    : 'text-indigo-400';

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelect(item.moduleId, item.topicId);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                    active ? 'bg-indigo-600/20 border border-indigo-500/30' : 'border border-transparent hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100 truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{item.moduleShort}</p>
                    </div>
                  </div>
                  <ArrowRight className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-300' : 'text-slate-600'}`} />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-4 py-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">↑↓</kbd> Navigate
            </span>
            <span>
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">↵</kbd> Open
            </span>
            <span>
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">Esc</kbd> Close
            </span>
          </div>
          <span>{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
