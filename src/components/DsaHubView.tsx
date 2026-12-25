import { useEffect, useMemo, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-csharp';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  ExternalLink,
  PlayCircle,
  Copy,
  Check,
  Sparkles,
  Layers,
  Grid,
  Code2,
  Lightbulb,
  Filter,
} from 'lucide-react';
import {
  DSA_PATTERNS,
  DSA_TOPIC_CATEGORIES,
  type DsaDifficulty,
  type DsaProblem,
  type DsaStatus,
  type DsaTopicCategory,
  type DsaVisualStep,
} from '../data/dsaData';
import { DSA_FOUNDATIONS, PATTERN_VISUAL_DRY_RUNS } from '../data/dsaFoundations';
import { MermaidDiagram } from './MermaidDiagram';
import { MetricChartBlock } from './VisualBlocks';

const ALL_DSA_PATTERNS = [...DSA_FOUNDATIONS, ...DSA_PATTERNS];

const BIG_O_CHART_DATA = [
  { label: 'n=4', o1: 1, ologn: 2, on: 4, onlogn: 8, on2: 16 },
  { label: 'n=8', o1: 1, ologn: 3, on: 8, onlogn: 24, on2: 64 },
  { label: 'n=16', o1: 1, ologn: 4, on: 16, onlogn: 64, on2: 256 },
  { label: 'n=32', o1: 1, ologn: 5, on: 32, onlogn: 160, on2: 1024 },
  { label: 'n=64', o1: 1, ologn: 6, on: 64, onlogn: 384, on2: 4096 },
];

function VisualArraySteps({ steps }: { steps: DsaVisualStep[] }) {
  return (
    <div className="rounded-lg border border-[#262629] bg-[#111113] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#EDEDEF]">
          Step-by-Step Visual Pointer Blocks
        </p>
        <span className="text-[10px] font-mono text-[#8E8E93]">
          {steps.length} states
        </span>
      </div>
      <div className="space-y-3">
        {steps.map((step, sIdx) => (
          <div
            key={sIdx}
            className="rounded-md border border-[#262629] bg-[#0A0A0B] p-3 space-y-2.5"
          >
            <p className="text-[11px] font-mono text-[#A1A1AA]">
              <span className="text-[#EDEDEF] font-semibold">S{sIdx + 1}:</span> {step.label}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {step.cells.map((val, cIdx) => {
                const isHl = step.highlight?.includes(cIdx) ?? false;
                const ptr = step.pointers?.[cIdx];
                return (
                  <div key={cIdx} className="flex flex-col items-center gap-0.5 min-w-[42px]">
                    <span className="h-3.5 text-[9px] font-mono font-bold text-emerald-400">
                      {ptr ?? ''}
                    </span>
                    <div
                      className={`w-full min-w-[42px] rounded border px-2 py-1.5 text-center font-mono text-xs font-semibold transition ${
                        isHl
                          ? 'border-[#EDEDEF] bg-[#EDEDEF] text-[#0A0A0B]'
                          : 'border-[#262629] bg-[#141416] text-[#D4D4D8]'
                      }`}
                    >
                      {val}
                    </div>
                    <span className="text-[9px] font-mono text-[#52525B]">{cIdx}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const DSA_STORAGE_KEY = 'sde-prep-hub:dsa-status:v1';

type ViewMode = 'pattern' | 'topic';
type CodeLang = 'python' | 'csharp';

function loadDsaStatus(): Record<string, DsaStatus> {
  try {
    const raw = window.localStorage.getItem(DSA_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, DsaStatus>;
  } catch {
    // ignore corrupted storage
  }
  return {};
}

const DIFFICULTY_BADGE: Record<DsaDifficulty, string> = {
  Easy: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  Medium: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  Hard: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
};

function TemplateCode({ code, lang }: { code: string; lang: CodeLang }) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ref.current) Prism.highlightElement(ref.current);
  }, [code, lang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-indigo-500/60 transition"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className={`language-${lang}`}>
        <code ref={ref} className={`language-${lang}`}>
          {code.trim()}
        </code>
      </pre>
    </div>
  );
}

interface DsaHubViewProps {
  onStatusMapChange?: (solvedCount: number, totalCount: number) => void;
}

export function DsaHubView({ onStatusMapChange }: DsaHubViewProps) {
  const [mode, setMode] = useState<ViewMode>('pattern');
  const [selectedPatternId, setSelectedPatternId] = useState<string>(ALL_DSA_PATTERNS[0].id);
  const [selectedTopic, setSelectedTopic] = useState<DsaTopicCategory>('Arrays');
  const [codeLang, setCodeLang] = useState<CodeLang>('python');
  const [diffFilter, setDiffFilter] = useState<'All' | DsaDifficulty>('All');
  const [statusMap, setStatusMap] = useState<Record<string, DsaStatus>>(loadDsaStatus);

  useEffect(() => {
    try {
      window.localStorage.setItem(DSA_STORAGE_KEY, JSON.stringify(statusMap));
    } catch {
      // ignore quota error
    }
  }, [statusMap]);

  const allProblems = useMemo<DsaProblem[]>(() => {
    const map = new Map<string, DsaProblem>();
    for (const pat of ALL_DSA_PATTERNS) {
      for (const prob of pat.problems) {
        if (!map.has(prob.id)) map.set(prob.id, prob);
      }
    }
    return Array.from(map.values());
  }, []);

  const stats = useMemo(() => {
    const counts = {
      total: allProblems.length,
      solved: 0,
      revisit: 0,
      Easy: { total: 0, solved: 0 },
      Medium: { total: 0, solved: 0 },
      Hard: { total: 0, solved: 0 },
    };
    for (const p of allProblems) {
      const s = statusMap[p.id] ?? 'todo';
      counts[p.difficulty].total += 1;
      if (s === 'solved') {
        counts.solved += 1;
        counts[p.difficulty].solved += 1;
      } else if (s === 'revisit') {
        counts.revisit += 1;
      }
    }
    return counts;
  }, [allProblems, statusMap]);

  useEffect(() => {
    onStatusMapChange?.(stats.solved, stats.total);
  }, [stats.solved, stats.total, onStatusMapChange]);

  const setStatus = (problemId: string, next: DsaStatus) => {
    setStatusMap((prev) => ({ ...prev, [problemId]: next }));
  };

  const activePattern =
    ALL_DSA_PATTERNS.find((p) => p.id === selectedPatternId) ?? ALL_DSA_PATTERNS[0];

  const topicProblems = useMemo(
    () => allProblems.filter((p) => p.topics.includes(selectedTopic)),
    [allProblems, selectedTopic]
  );

  const relatedPatternsForTopic = useMemo(
    () => ALL_DSA_PATTERNS.filter((pat) => pat.topics.includes(selectedTopic)),
    [selectedTopic]
  );

  const displayProblems = (mode === 'pattern' ? activePattern.problems : topicProblems).filter(
    (p) => diffFilter === 'All' || p.difficulty === diffFilter
  );

  const pct = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header + Dual View Switcher */}
      <div className="rounded-lg border border-[#262629] bg-[#141416] p-5 md:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[#262629] bg-[#0A0A0B] px-2 py-0.5 text-[11px] font-mono text-[#8E8E93]">
              <Sparkles className="h-3 w-3 text-[#22C55E]" />
              Module 8 · Pattern-First DSA Mastery
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#EDEDEF]">
              DSA Hub: Patterns &amp; Topics
            </h1>
            <p className="text-xs md:text-sm text-[#8E8E93] max-w-2xl">
              Learn each reusable template once with visual dry-runs, Python/C# templates, curated video walkthroughs, and direct LeetCode practice links.
            </p>
          </div>

          {/* Dual View Switcher */}
          <div className="inline-flex shrink-0 rounded-md border border-[#262629] bg-[#0A0A0B] p-1 gap-1 self-start">
            <button
              type="button"
              onClick={() => setMode('pattern')}
              className={`inline-flex items-center gap-2 rounded px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'pattern'
                  ? 'bg-[#EDEDEF] text-[#0A0A0B]'
                  : 'text-[#8E8E93] hover:text-[#EDEDEF]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Pattern-Wise
            </button>
            <button
              type="button"
              onClick={() => setMode('topic')}
              className={`inline-flex items-center gap-2 rounded px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'topic'
                  ? 'bg-[#EDEDEF] text-[#0A0A0B]'
                  : 'text-[#8E8E93] hover:text-[#EDEDEF]'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              Topic-Wise
            </button>
          </div>
        </div>

        {/* DSA Progress Bar & Difficulty Breakdown */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white">Overall DSA Progress</span>
              <span className="font-mono text-sm font-bold text-emerald-400">
                {stats.solved} / {stats.total} ({pct}%)
              </span>
              {stats.revisit > 0 && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  {stats.revisit} to revisit
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="text-emerald-300">
                Easy {stats.Easy.solved}/{stats.Easy.total}
              </span>
              <span className="text-amber-300">
                Med {stats.Medium.solved}/{stats.Medium.total}
              </span>
              <span className="text-rose-300">
                Hard {stats.Hard.solved}/{stats.Hard.total}
              </span>
            </div>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${(stats.Easy.solved / Math.max(stats.total, 1)) * 100}%` }}
            />
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${(stats.Medium.solved / Math.max(stats.total, 1)) * 100}%` }}
            />
            <div
              className="h-full bg-rose-400 transition-all duration-300"
              style={{ width: `${(stats.Hard.solved / Math.max(stats.total, 1)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Big-O Visual Complexity Chart */}
      <MetricChartBlock
        data={{
          title: 'Big-O Growth Curve Comparison (Operations vs Input Size n)',
          subtitle:
            'Why optimizing from O(n²) to O(n log n) or O(n) matters — at n=64, O(n²) already does 4,096 steps vs 64 for O(n).',
          type: 'line',
          series: [
            { key: 'o1', label: 'O(1)', color: '#22C55E' },
            { key: 'ologn', label: 'O(log n)', color: '#EDEDEF' },
            { key: 'on', label: 'O(n)', color: '#A1A1AA' },
            { key: 'onlogn', label: 'O(n log n)', color: '#71717A' },
            { key: 'on2', label: 'O(n²)', color: '#EF4444' },
          ],
          data: BIG_O_CHART_DATA,
        }}
      />

      {/* Selector Rail: 0 -> 1 Foundations + Classic Patterns */}
      {mode === 'pattern' ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
            <span className="text-emerald-400 font-semibold">0 → 1 Foundations</span>
            <span>·</span>
            <span>Then move to Patterns P1+</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {ALL_DSA_PATTERNS.map((pat, idx) => {
              const solvedInPat = pat.problems.filter((p) => statusMap[p.id] === 'solved').length;
              const active = pat.id === activePattern.id;
              const isBoundary = idx === DSA_FOUNDATIONS.length;
              return (
                <div key={pat.id} className="flex items-stretch gap-2 shrink-0">
                  {isBoundary && (
                    <div className="w-px bg-[#262629] my-1" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedPatternId(pat.id)}
                    className={`shrink-0 rounded-lg border px-3.5 py-2 text-left transition ${
                      active
                        ? 'border-[#EDEDEF] bg-[#1A1A1D] text-[#EDEDEF]'
                        : pat.isFoundation
                          ? 'border-emerald-500/25 bg-[#111113] text-[#D4D4D8] hover:border-emerald-500/50'
                          : 'border-[#262629] bg-[#141416] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#EDEDEF]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
                      <span className={pat.isFoundation ? 'text-emerald-400 font-semibold' : ''}>
                        {pat.isFoundation ? `F${idx + 1}` : `P${pat.number}`}
                      </span>
                      <span
                        className={
                          solvedInPat === pat.problems.length ? 'text-emerald-400 font-bold' : ''
                        }
                      >
                        {solvedInPat}/{pat.problems.length}
                      </span>
                    </div>
                    <p className="text-xs font-semibold mt-0.5 whitespace-nowrap">
                      {pat.shortTitle}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {DSA_TOPIC_CATEGORIES.map((topic) => {
            const list = allProblems.filter((p) => p.topics.includes(topic));
            const solved = list.filter((p) => statusMap[p.id] === 'solved').length;
            const active = topic === selectedTopic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-indigo-400/70 bg-indigo-500/20 text-white'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span>{topic}</span>
                <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  {solved}/{list.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Pattern Deep Card (Shown in Pattern Mode, or top matching pattern in Topic Mode) */}
      {(() => {
        const featured =
          mode === 'pattern' ? activePattern : relatedPatternsForTopic[0] ?? DSA_PATTERNS[0];
        return (
          <div className="space-y-5">
            {mode === 'pattern' && (
              <div className="rounded-lg border border-[#262629] bg-[#141416] p-5 space-y-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold tracking-tight text-[#EDEDEF]">{featured.title}</h2>
                    <p className="text-sm text-[#8E8E93]">{featured.tagline}</p>
                    <p className="text-xs font-mono text-emerald-400 pt-1">
                      {featured.complexityNote}
                    </p>
                  </div>

                  {/* #1 Most Popular YouTube Explanation Card */}
                  <a
                    href={featured.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group shrink-0 flex items-center gap-3 rounded-lg border border-[#262629] bg-[#0A0A0B] px-3.5 py-2.5 hover:border-[#3F3F46] transition max-w-xs"
                  >
                    <PlayCircle className="h-7 w-7 shrink-0 text-[#8E8E93] group-hover:text-[#EDEDEF]" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="rounded bg-[#EDEDEF] px-1.5 py-0 font-mono text-[9px] font-bold text-[#0A0A0B]">
                          #1 Top Video
                        </span>
                        <span className="text-[10px] text-[#8E8E93] truncate">
                          {featured.youtubeChannel}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#EDEDEF] line-clamp-1">
                        {featured.youtubeTitle}
                      </p>
                    </div>
                  </a>
                </div>

                {/* When to Recognize Cheat Sheet */}
                <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/20 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5 mb-2">
                    <Lightbulb className="h-3.5 w-3.5" />
                    When to Recognize This Pattern (Interview Keywords)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {featured.whenToRecognize.map((kw, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-200">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{kw}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visual Dry-Run: Pointer Array Blocks + Mermaid Trace */}
                {(() => {
                  const visualSteps =
                    featured.dryRunVisual ?? PATTERN_VISUAL_DRY_RUNS[featured.id];
                  return visualSteps && visualSteps.length > 0 ? (
                    <VisualArraySteps steps={visualSteps} />
                  ) : null;
                })()}

                <MermaidDiagram
                  title="Visual Dry-Run Trace"
                  caption={featured.dryRunCaption}
                  chart={featured.dryRunMermaid}
                />

                {/* Reusable Code Template: Python vs C# Toggle */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-indigo-400" />
                      Reusable Interview Template
                    </h3>
                    <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 gap-0.5">
                      <button
                        type="button"
                        onClick={() => setCodeLang('python')}
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                          codeLang === 'python'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Python
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeLang('csharp')}
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                          codeLang === 'csharp'
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        C#
                      </button>
                    </div>
                  </div>
                  <TemplateCode
                    code={codeLang === 'python' ? featured.pythonTemplate : featured.csharpTemplate}
                    lang={codeLang}
                  />
                </div>
              </div>
            )}

            {mode === 'topic' && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">{selectedTopic} Practice Sheet</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Covers patterns:{' '}
                    {relatedPatternsForTopic.map((p) => p.shortTitle).join(' · ') || 'Core drills'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {relatedPatternsForTopic.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPatternId(p.id);
                        setMode('pattern');
                      }}
                      className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300 hover:bg-indigo-500/20 transition"
                    >
                      View {p.shortTitle} Template →
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Problem Table */}
            <div className="rounded-lg border border-[#262629] bg-[#141416] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262629] px-5 py-3.5">
                <h3 className="text-sm font-semibold text-[#EDEDEF]">
                  High-Frequency Problems ({displayProblems.length})
                </h3>
                <div className="flex flex-wrap items-center gap-1">
                  <Filter className="h-3.5 w-3.5 text-[#8E8E93] mr-1" />
                  {(
                    [
                      { key: 'All', label: 'All' },
                      { key: 'Easy', label: 'Beginner' },
                      { key: 'Medium', label: 'Intermediate' },
                      { key: 'Hard', label: 'Advanced' },
                    ] as const
                  ).map((lvl) => (
                    <button
                      key={lvl.key}
                      type="button"
                      onClick={() => setDiffFilter(lvl.key)}
                      className={`rounded border px-2.5 py-1 text-[11px] font-mono font-medium transition ${
                        diffFilter === lvl.key
                          ? 'border-[#EDEDEF] bg-[#EDEDEF] text-[#0A0A0B]'
                          : 'border-[#262629] bg-[#0A0A0B] text-[#8E8E93] hover:text-[#EDEDEF]'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Problem</th>
                      <th className="px-4 py-3 font-semibold">Difficulty</th>
                      <th className="px-4 py-3 font-semibold">Key Trick</th>
                      <th className="px-4 py-3 font-semibold">Complexity</th>
                      <th className="px-4 py-3 font-semibold text-right">Links</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {displayProblems.map((prob) => {
                      const st = statusMap[prob.id] ?? 'todo';
                      return (
                        <tr key={prob.id} className="hover:bg-slate-800/30 transition">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 gap-0.5">
                              <button
                                type="button"
                                onClick={() => setStatus(prob.id, 'todo')}
                                title="Mark Todo"
                                className={`rounded p-1 transition ${
                                  st === 'todo'
                                    ? 'bg-slate-700 text-slate-100'
                                    : 'text-slate-500 hover:text-slate-300'
                                }`}
                              >
                                <Circle className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setStatus(prob.id, 'revisit')}
                                title="Mark Revisit"
                                className={`rounded p-1 transition ${
                                  st === 'revisit'
                                    ? 'bg-amber-500/25 text-amber-300'
                                    : 'text-slate-500 hover:text-amber-300'
                                }`}
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setStatus(prob.id, 'solved')}
                                title="Mark Solved"
                                className={`rounded p-1 transition ${
                                  st === 'solved'
                                    ? 'bg-emerald-500/25 text-emerald-300'
                                    : 'text-slate-500 hover:text-emerald-300'
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-100 min-w-[180px]">
                            <span className={st === 'solved' ? 'line-through text-slate-400' : ''}>
                              {prob.title}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_BADGE[prob.difficulty]}`}
                            >
                              {prob.difficulty}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-300 max-w-sm leading-relaxed">
                            {prob.keyTrick}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-indigo-300">
                            <div>T: {prob.timeComplexity}</div>
                            <div className="text-slate-400">S: {prob.spaceComplexity}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <a
                                href={prob.leetcodeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 transition"
                              >
                                Solve
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={prob.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Watch ${prob.videoChannel} solution`}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25 transition"
                              >
                                <PlayCircle className="h-3.5 w-3.5" />
                                Video
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
