import { useState, useEffect } from 'react';
import {
  BookOpen,
  GitBranch,
  Code2,
  MessageSquareQuote,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Circle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lightbulb,
  ShieldAlert,
  Briefcase,
  Scale,
  Cpu,
  Target,
  PlayCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import type {
  ConceptBlockData,
  InterviewFrequency,
  MasteryStatus,
  Module,
  StepFlowData,
  TldrStripData,
  Topic,
} from '../types/study';
import { MermaidDiagram } from './MermaidDiagram';
import { CodeComparisonView } from './CodeBlock';
import {
  ComparisonGrid,
  ConceptBlock,
  MetricChartBlock,
  StepFlowBlock,
  TLDRStrip,
} from './VisualBlocks';

type TabKey = 'theory' | 'diagrams' | 'code' | 'script' | 'traps';

interface TopicViewProps {
  module: Module;
  topic: Topic;
  status: MasteryStatus;
  onStatusChange: (status: MasteryStatus) => void;
  onBackToDashboard: () => void;
  prevTopic?: { moduleId: string; topic: Topic };
  nextTopic?: { moduleId: string; topic: Topic };
  onNavigateTopic: (moduleId: string, topicId: string) => void;
}

const TABS: { key: TabKey; label: string; icon: typeof BookOpen }[] = [
  { key: 'theory', label: 'Deep Theory & Internals', icon: BookOpen },
  { key: 'diagrams', label: 'Architecture & Diagrams', icon: GitBranch },
  { key: 'code', label: 'Practical & Production Code', icon: Code2 },
  { key: 'script', label: 'How to Answer', icon: MessageSquareQuote },
  { key: 'traps', label: 'Follow-up Traps', icon: AlertTriangle },
];

const FREQUENCY_STYLES: Record<InterviewFrequency, { badge: string; icon: typeof Flame }> = {
  'Must-Know': {
    badge: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    icon: Flame,
  },
  High: {
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    icon: Target,
  },
  Medium: {
    badge: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    icon: Clock,
  },
};

export function TopicView({
  module,
  topic,
  status,
  onStatusChange,
  onBackToDashboard,
  prevTopic,
  nextTopic,
  onNavigateTopic,
}: TopicViewProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('theory');
  const [openTraps, setOpenTraps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab('theory');
    setOpenTraps({});
  }, [topic.id]);

  const toggleTrap = (id: string) => {
    setOpenTraps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const freqMeta = FREQUENCY_STYLES[topic.frequency];
  const FreqIcon = freqMeta.icon;

  const statusOptions: { key: MasteryStatus; label: string; activeClass: string; icon: typeof Circle }[] = [
    {
      key: 'not_started',
      label: 'Not Started',
      activeClass: 'bg-slate-700 text-slate-100 border-slate-500',
      icon: Circle,
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      activeClass: 'bg-indigo-600/30 text-indigo-200 border-indigo-400/60',
      icon: Clock,
    },
    {
      key: 'mastered',
      label: 'Mastered',
      activeClass: 'bg-emerald-600/25 text-emerald-200 border-emerald-400/60',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Breadcrumb & Header */}
      <div className="rounded-lg border border-[#262629] bg-[#141416] p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="hover:text-white transition"
            >
              Dashboard
            </button>
            <span>/</span>
            <span className="text-slate-300 font-medium">
              M{module.number}: {module.shortTitle}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {topic.level && (
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-mono font-medium ${
                  topic.level === 'Beginner'
                    ? 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
                    : topic.level === 'Intermediate'
                      ? 'border-amber-500/30 bg-amber-950/40 text-amber-400'
                      : 'border-rose-500/30 bg-rose-950/40 text-rose-400'
                }`}
              >
                {topic.level === 'Advanced (25+ LPA)' ? 'Advanced · 25+ LPA' : topic.level}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${freqMeta.badge}`}
            >
              <FreqIcon className="h-3 w-3" />
              {topic.frequency}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#262629] bg-[#0A0A0B] px-2 py-0.5 text-[11px] font-mono text-slate-400">
              <Clock className="h-3 w-3" />
              {topic.estimatedMinutes}m
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              {topic.title}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{topic.subtitle}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {topic.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[11px] font-mono text-indigo-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Mastery Toggle */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Mastery Status
            </span>
            <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1 gap-1">
              {statusOptions.map((opt) => {
                const Icon = opt.icon;
                const active = status === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onStatusChange(opt.key)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? opt.activeClass
                        : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5-Tab Bar */}
      <div className="sticky top-[57px] z-20 -mx-1 px-1 py-2 bg-[#0A0A0B]">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-[#262629] bg-[#111113] p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            const count =
              tab.key === 'diagrams'
                ? topic.diagrams.length
                : tab.key === 'code'
                  ? topic.codeComparisons.length
                  : tab.key === 'traps'
                    ? topic.trapQuestions.length
                    : undefined;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs md:text-sm font-medium transition ${
                  active
                    ? 'bg-[#EDEDEF] text-[#0A0A0B]'
                    : 'text-[#8E8E93] hover:bg-[#1A1A1D] hover:text-[#EDEDEF]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                {count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active ? 'bg-indigo-400/30 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-5">
        {/* TAB 1: Deep Theory & Internals (Visual Building Blocks) */}
        {activeTab === 'theory' && (() => {
          const tldrData: TldrStripData = topic.tldr ?? {
            metric: topic.codeComparisons[0]?.senior.complexityOrImpact ?? `~${topic.estimatedMinutes} min study`,
            useCase: topic.subtitle,
            frequency: topic.frequency,
            level:
              topic.level === 'Advanced (25+ LPA)'
                ? 'Advanced · 25+ LPA'
                : topic.level ?? 'Intermediate',
          };

          const conceptData: ConceptBlockData = topic.conceptBlock ?? {
            whatItIs: topic.theory.summary,
            whyItMatters:
              topic.interviewScript.tradeOff ||
              topic.foundations?.mentalModel ||
              'High-signal concept tested across technical and architecture rounds.',
            keyTakeaway:
              topic.codeComparisons[0]?.keyTakeaway ||
              topic.interviewScript.directAnswer,
          };

          const stepFlowData: StepFlowData | undefined =
            topic.stepFlow ??
            (topic.visualWalkthrough && topic.visualWalkthrough.steps.length > 0
              ? {
                  title: topic.visualWalkthrough.title,
                  steps: topic.visualWalkthrough.steps.slice(0, 4).map((text, idx) => ({
                    step: `Step ${idx + 1}`,
                    title: text.split(/[:—–]/)[0].slice(0, 42),
                    detail: text,
                  })),
                }
              : undefined);

          return (
            <div className="space-y-4">
              <TLDRStrip data={tldrData} />
              <ConceptBlock data={conceptData} />

              {stepFlowData && <StepFlowBlock data={stepFlowData} />}
              {topic.comparison && <ComparisonGrid data={topic.comparison} />}
              {topic.metricChart && <MetricChartBlock data={topic.metricChart} />}

              {topic.foundations && (
                <div className="rounded-lg border border-[#262629] bg-[#111113] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#262629] pb-2">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
                      0 → 1 Mental Model &amp; Quick Syntax
                    </span>
                    <span className="text-[10px] font-mono text-[#8E8E93]">Start here if new</span>
                  </div>
                  <p className="text-xs md:text-sm leading-relaxed text-[#D4D4D8]">
                    {topic.foundations.mentalModel}
                  </p>
                  <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2 font-mono text-xs text-[#EDEDEF] overflow-x-auto">
                    {topic.foundations.coreSyntax}
                  </div>
                  <p className="text-xs text-rose-300">
                    <span className="font-mono font-semibold uppercase text-[10px]">Common Mistake: </span>
                    {topic.foundations.commonMistake}
                  </p>
                </div>
              )}

              {/* Structured Deep-Dive Cards */}
              <div className="grid grid-cols-1 gap-3">
                {topic.theory.sections.map((section, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#262629] bg-[#141416] p-4 md:p-5 space-y-2.5"
                  >
                    <h3 className="text-sm md:text-base font-semibold text-[#EDEDEF] flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#262629] bg-[#0A0A0B] font-mono text-[11px] text-[#A1A1AA]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {section.heading}
                    </h3>
                    <p className="text-xs md:text-sm leading-relaxed text-[#A1A1AA]">
                      {section.content}
                    </p>
                    {section.bulletPoints && section.bulletPoints.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                        {section.bulletPoints.map((pt, pIdx) => (
                          <div
                            key={pIdx}
                            className="flex items-start gap-2 rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2 text-xs text-[#D4D4D8]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]" />
                            <span className="leading-relaxed">{pt}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {section.callout && (
                      <div
                        className={`mt-1 rounded-md border p-3 text-xs leading-relaxed ${
                          section.callout.type === 'warning'
                            ? 'border-amber-500/30 bg-amber-950/15 text-amber-200'
                            : section.callout.type === 'mental-model'
                              ? 'border-emerald-500/30 bg-emerald-950/15 text-emerald-200'
                              : 'border-[#3F3F46] bg-[#111113] text-[#D4D4D8]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                          <Lightbulb className="h-3.5 w-3.5" />
                          {section.callout.title}
                        </div>
                        <p className="opacity-90">{section.callout.text}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* TAB 2: Architecture & Diagrams */}
        {activeTab === 'diagrams' && (
          <div className="space-y-6">
            {topic.diagrams.map((diagram) => (
              <MermaidDiagram
                key={diagram.id}
                title={diagram.title}
                caption={diagram.caption}
                chart={diagram.mermaid}
                keyInsights={diagram.keyInsights}
              />
            ))}

            {topic.visualWalkthrough && (
              <div className="rounded-lg border border-[#262629] bg-[#111113] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Visual Analogy &amp; Step-by-Step Trace
                </div>
                <h4 className="text-base font-semibold text-white">
                  {topic.visualWalkthrough.title}
                </h4>
                <p className="rounded-lg border border-emerald-500/20 bg-slate-950/60 px-3.5 py-2.5 text-sm italic text-emerald-100/90">
                  &ldquo;{topic.visualWalkthrough.analogy}&rdquo;
                </p>
                <ol className="space-y-2 pt-1">
                  {topic.visualWalkthrough.steps.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-3 text-sm text-slate-200">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-300 border border-emerald-500/30">
                        {sIdx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {topic.tradeOffChart && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-white">{topic.tradeOffChart.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{topic.tradeOffChart.description}</p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={topic.tradeOffChart.data}
                      margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                      <YAxis yAxisId="left" stroke="#818cf8" fontSize={12} label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', fill: '#818cf8', fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#34d399" fontSize={12} label={{ value: 'Throughput (RPS)', angle: 90, position: 'insideRight', fill: '#34d399', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '0.5rem',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar
                        yAxisId="left"
                        dataKey="latencyMs"
                        name="p95 Latency (ms)"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={48}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="throughputRps"
                        name="Throughput (RPS)"
                        stroke="#34d399"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#34d399' }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Practical & Production Code */}
        {activeTab === 'code' && (
          <div className="space-y-6">
            {topic.codeComparisons.map((comparison) => (
              <CodeComparisonView key={comparison.id} comparison={comparison} />
            ))}
          </div>
        )}

        {/* TAB 4: How to Answer in Interviews */}
        {activeTab === 'script' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-300">
                <span className="font-semibold text-indigo-300">25+ LPA Answer Framework:</span>{' '}
                Direct Answer → Under-the-Hood Mechanic → Trade-off → Resume Example
              </div>
              {topic.interviewScript.elevatorPitchDuration && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-300">
                  Target: {topic.interviewScript.elevatorPitchDuration}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-indigo-500/30 bg-slate-900/80 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  <Target className="h-4 w-4" />
                  1. Direct Answer (Lead with Signal)
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {topic.interviewScript.directAnswer}
                </p>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <Cpu className="h-4 w-4" />
                  2. Under-the-Hood Mechanic
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {topic.interviewScript.underTheHood}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-slate-900/80 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Scale className="h-4 w-4" />
                  3. Trade-off & Nuance
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {topic.interviewScript.tradeOff}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <Briefcase className="h-4 w-4" />
                    4. Real-World Production Example
                  </div>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    {topic.interviewScript.resumeExample.project}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {topic.interviewScript.resumeExample.story}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Follow-up Trap Questions */}
        {activeTab === 'traps' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Try answering each trap question out loud before expanding the senior response.
            </p>
            {topic.trapQuestions.map((trap, idx) => {
              const isOpen = !!openTraps[trap.id];
              return (
                <div
                  key={trap.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => toggleTrap(trap.id)}
                    className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left hover:bg-slate-800/40 transition"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400">
                        Trap #{idx + 1} · {trap.interviewerIntent}
                      </span>
                      <h4 className="text-sm md:text-base font-medium text-slate-100">
                        {trap.question}
                      </h4>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform mt-1 ${
                        isOpen ? 'rotate-180 text-indigo-400' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-800 bg-slate-950/60 px-5 py-4 space-y-3">
                      <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
                          25+ LPA Winning Answer
                        </p>
                        <p className="text-sm leading-relaxed text-slate-200">
                          {trap.winningAnswer}
                        </p>
                      </div>
                      <div className="rounded-lg border border-rose-500/25 bg-rose-950/15 p-3.5 flex items-start gap-2.5">
                        <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300 mb-0.5">
                            Red Flag to Avoid
                          </p>
                          <p className="text-xs leading-relaxed text-rose-100/90">
                            {trap.redFlag}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Videos (By Popularity) */}
      {topic.videoResources && topic.videoResources.length > 0 && (
        <div className="rounded-lg border border-[#262629] bg-[#141416] overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[#262629] bg-[#111113] px-4 py-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EDEDEF] flex items-center gap-2">
              <PlayCircle className="h-4 w-4 text-slate-400" />
              Top Videos (By Popularity)
            </h3>
            <span className="text-[11px] text-[#8E8E93]">Ordered by community trust &amp; ROI</span>
          </div>
          <div className="divide-y divide-[#262629]">
            {[...topic.videoResources]
              .sort((a, b) => (a.popularityRank ?? 99) - (b.popularityRank ?? 99))
              .map((vid, idx) => {
                const rank = vid.popularityRank ?? idx + 1;
                return (
                  <a
                    key={idx}
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#1A1A1D] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          rank === 1
                            ? 'border-[#EDEDEF] bg-[#EDEDEF] text-[#0A0A0B]'
                            : 'border-[#262629] bg-[#0A0A0B] text-[#8E8E93]'
                        }`}
                      >
                        {rank === 1 ? '#1 Most Popular' : `#${rank}`}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[#EDEDEF] group-hover:text-white truncate">
                          {vid.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#8E8E93]">
                          <span>{vid.channel}</span>
                          {vid.viewsEstimate && (
                            <span className="font-mono text-[10px]">· {vid.viewsEstimate}</span>
                          )}
                          {vid.duration && (
                            <span className="font-mono text-[10px]">· {vid.duration}</span>
                          )}
                          {vid.level && (
                            <span
                              className={`rounded border px-1.5 py-0 font-mono text-[10px] ${
                                vid.level === 'Beginner'
                                  ? 'border-emerald-500/30 text-emerald-400'
                                  : vid.level === 'Intermediate'
                                    ? 'border-amber-500/30 text-amber-400'
                                    : 'border-rose-500/30 text-rose-400'
                              }`}
                            >
                              {vid.level}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8E8E93] group-hover:text-[#EDEDEF]" />
                  </a>
                );
              })}
          </div>
        </div>
      )}

      {/* Footer Prev / Next Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onNavigateTopic(prevTopic.moduleId, prevTopic.topic.id)}
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-left hover:border-indigo-500/50 transition"
          >
            <ChevronLeft className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Previous</p>
              <p className="text-sm font-medium text-slate-200">{prevTopic.topic.title}</p>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextTopic ? (
          <button
            type="button"
            onClick={() => onNavigateTopic(nextTopic.moduleId, nextTopic.topic.id)}
            className="flex items-center justify-end gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-right hover:border-emerald-500/50 transition"
          >
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Next Topic</p>
              <p className="text-sm font-medium text-slate-200">{nextTopic.topic.title}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
