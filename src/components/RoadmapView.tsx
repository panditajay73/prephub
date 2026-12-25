import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Flame,
  Code2,
  BookOpen,
} from 'lucide-react';

const ROADMAP_KEY = 'sde-prep-hub:roadmap-60:v1';

interface RoadmapMilestone {
  id: string;
  weekLabel: string;
  days: string;
  theme: string;
  dsaFocus: string;
  coreFocus: string;
  mockFocus: string;
  checklist: { id: string; text: string }[];
  actionLabel: string;
  actionTarget: 'dsa' | 'mock' | { moduleId: string; topicId: string };
}

const ROADMAP_WEEKS: RoadmapMilestone[] = [
  {
    id: 'w1',
    weekLabel: 'Week 1',
    days: 'Days 1–7',
    theme: 'C#/.NET Internals + Arrays & Pointers',
    dsaFocus: 'P1 Two Pointers + P2 Sliding Window (9 problems)',
    coreFocus: 'M1 CLR Memory, GC/LOH, Async/Await State Machine, DI & Middleware',
    mockFocus: 'Daily 30m: Captive DI, ThreadPool starvation, Boxing traps',
    checklist: [
      { id: 'w1-1', text: 'Master CLR Gen 0/1/2/LOH & IDisposable disposal flow' },
      { id: 'w1-2', text: 'Solve Valid Palindrome, 3Sum, Container Water, Min Window Substring' },
      { id: 'w1-3', text: 'Explain async/await state machine out loud in 90s' },
    ],
    actionLabel: 'Open C# & .NET',
    actionTarget: { moduleId: 'm1-backend', topicId: 'clr-memory-gc' },
  },
  {
    id: 'w2',
    weekLabel: 'Week 2',
    days: 'Days 8–14',
    theme: 'EF Core, Auth Security & SQL B+Trees',
    dsaFocus: 'P3 Binary Search on Answers + P5 Prefix Sum & Hashing',
    coreFocus: 'M1 EF Core + JWT/Refresh Rotation; M3 B+Tree Covering Indexes & Plans',
    mockFocus: 'Daily 30m: Parameter sniffing, Key Lookups, IDOR & Refresh Reuse',
    checklist: [
      { id: 'w2-1', text: 'Master ESR composite rule + INCLUDE covering index trace' },
      { id: 'w2-2', text: 'Solve Koko Bananas, Ship Packages, Subarray Sum K, Product Except Self' },
      { id: 'w2-3', text: 'Practice Wipro 20% SQL optimization STAR-L script' },
    ],
    actionLabel: 'Open SQL B+Trees',
    actionTarget: { moduleId: 'm3-database', topicId: 'sql-btree-indexing' },
  },
  {
    id: 'w3',
    weekLabel: 'Week 3',
    days: 'Days 15–21',
    theme: 'DB Concurrency, MongoDB & Monotonic Stacks',
    dsaFocus: 'P4 Monotonic Stack + P8 Heaps / Top-K Elements',
    coreFocus: 'M3 Isolation Levels (RCSI vs Snapshot), Deadlocks, MongoDB Sharding',
    mockFocus: 'Daily 30m: NOLOCK hazards, canonical lock order, Two-Heap Median',
    checklist: [
      { id: 'w3-1', text: 'Memorize anomaly matrix: Read Committed vs RCSI vs Serializable' },
      { id: 'w3-2', text: 'Solve Daily Temps, Largest Rectangle, Top K Freq, Median Stream' },
      { id: 'w3-3', text: 'Explain unbounded MongoDB array 16 MB limit & shard keys' },
    ],
    actionLabel: 'Open DSA Hub',
    actionTarget: 'dsa',
  },
  {
    id: 'w4',
    weekLabel: 'Week 4',
    days: 'Days 22–28',
    theme: 'Frontend Architecture & Trees',
    dsaFocus: 'P6 Trees (DFS/BFS/LCA) + P11 Intervals & Greedy',
    coreFocus: 'M2 React Fiber, RTK vs Query, Core Web Vitals (INP/LCP/CLS), TS Unions',
    mockFocus: 'Daily 30m: Context cascade, index keys, exhaustive never checks',
    checklist: [
      { id: 'w4-1', text: 'Master Fiber double-buffering & state colocation over blind memo' },
      { id: 'w4-2', text: 'Solve LCA, Diameter, Serialize Tree, Merge Intervals, Meeting Rooms II' },
      { id: 'w4-3', text: 'Write discriminated union async state with never check from memory' },
    ],
    actionLabel: 'Open React & TS',
    actionTarget: { moduleId: 'm2-frontend', topicId: 'react-fiber-renders' },
  },
  {
    id: 'w5',
    weekLabel: 'Week 5',
    days: 'Days 29–35',
    theme: 'Distributed Systems Core & Graphs',
    dsaFocus: 'P7 Graphs (BFS, Kahn Topo Sort, Dijkstra)',
    coreFocus: 'M5 HLD 4-Step Framework, CAP/PACELC, Consistent Hashing, Kafka vs RabbitMQ',
    mockFocus: 'Daily 30m: Cache Stampede mutex/Lua, Kafka partition parallelism trap',
    checklist: [
      { id: 'w5-1', text: 'Drill 10^5 sec/day back-of-the-envelope estimation math' },
      { id: 'w5-2', text: 'Solve Islands, Rotting Oranges, Course Schedule II, Network Delay' },
      { id: 'w5-3', text: 'Explain Redis Lua owner-checked distributed lock release' },
    ],
    actionLabel: 'Open HLD Blueprint',
    actionTarget: { moduleId: 'm5-system-design', topicId: 'hld-blueprint-estimation' },
  },
  {
    id: 'w6',
    weekLabel: 'Week 6',
    days: 'Days 36–42',
    theme: 'HLD Flagship Case Studies & LLD/SOLID',
    dsaFocus: 'P9 Backtracking + P12 Tries & Union-Find (DSU)',
    coreFocus: 'M5 CollabBox at Scale, Rate Limiter, Outbox Payments, SOLID & Concurrency',
    mockFocus: 'Daily 30m: Whiteboard 25-min CollabBox + Rate Limiter drills',
    checklist: [
      { id: 'w6-1', text: 'Draw CollabBox SignalR + Redis Backplane + CRDT architecture cold' },
      { id: 'w6-2', text: 'Write Token Bucket Lua & Transactional Outbox C# cleanly' },
      { id: 'w6-3', text: 'Solve Subsets, Word Search II, Redundant Connection' },
    ],
    actionLabel: 'Open CollabBox HLD',
    actionTarget: { moduleId: 'm5-system-design', topicId: 'hld-case-collabbox' },
  },
  {
    id: 'w7',
    weekLabel: 'Week 7',
    days: 'Days 43–49',
    theme: 'GenAI, RAG, LangGraph & Dynamic Programming',
    dsaFocus: 'P10 Dynamic Programming (1D, 2D, Knapsack, LIS)',
    coreFocus: 'M4 Hybrid RAG + RRF + Reranking, LangGraph StateGraphs, LLMOps Caching',
    mockFocus: 'Daily 30m: RAG Triad debugging, prompt injection, bounded loops',
    checklist: [
      { id: 'w7-1', text: 'Explain RRF math + Cross-Encoder Lost-in-the-Middle fix' },
      { id: 'w7-2', text: 'Solve Coin Change, House Robber, LCS, LIS, Edit Distance' },
      { id: 'w7-3', text: 'Defend IntelliApply LangGraph loop caps & semantic cache traps' },
    ],
    actionLabel: 'Open GenAI & RAG',
    actionTarget: { moduleId: 'm4-genai', topicId: 'rag-agentic-overview' },
  },
  {
    id: 'w8',
    weekLabel: 'Week 8',
    days: 'Days 50–56',
    theme: 'Python Internals, Cloud/K8s & Bit Tricks',
    dsaFocus: 'Bonus Bit Manipulation + Revisit all "Revisit" marked problems',
    coreFocus: 'M9 CPython/GIL/FastAPI/pytest; M6 Docker, K8s Probes, OTel, CI/CD',
    mockFocus: 'Daily 30m: Liveness restart storm, Expand-Contract SQL, GIL vs asyncio',
    checklist: [
      { id: 'w8-1', text: 'Master FastAPI def vs async def event-loop difference' },
      { id: 'w8-2', text: 'Write multi-stage non-root .NET 8 Dockerfile + K8s probes' },
      { id: 'w8-3', text: 'Clear at least 80% of flagged DSA Revisit problems' },
    ],
    actionLabel: 'Open Python Internals',
    actionTarget: { moduleId: 'm9-python', topicId: 'python-gil-concurrency' },
  },
  {
    id: 'w9',
    weekLabel: 'Final Sprint',
    days: 'Days 57–60',
    theme: 'Project Defense & Full 25+ LPA Mock Simulations',
    dsaFocus: 'Timed 45-min mock rounds (1 Medium + 1 Hard per day)',
    coreFocus: 'M7 STAR-L Defense: Wipro, Saral ERP, CollabBox, IntelliApply',
    mockFocus: '60m/day randomized Mock Drill across ALL modules',
    checklist: [
      { id: 'w9-1', text: 'Rehearse all 4 STAR-L project stories out loud with 10x scale angle' },
      { id: 'w9-2', text: 'Run 3 consecutive 25+ LPA Mock Drills scoring >80% Mastered' },
      { id: 'w9-3', text: 'Review Radar Chart gaps & polish final weak topics' },
    ],
    actionLabel: 'Start Mock Drill',
    actionTarget: 'mock',
  },
];

function loadChecked(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(ROADMAP_KEY);
    if (raw) return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    // ignore
  }
  return {};
}

interface RoadmapViewProps {
  onNavigateTopic: (moduleId: string, topicId: string) => void;
  onOpenDsa: () => void;
  onOpenMock: () => void;
}

export function RoadmapView({
  onNavigateTopic,
  onOpenDsa,
  onOpenMock,
}: RoadmapViewProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>(loadChecked);

  useEffect(() => {
    try {
      window.localStorage.setItem(ROADMAP_KEY, JSON.stringify(checked));
    } catch {
      // ignore
    }
  }, [checked]);

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const totalTasks = ROADMAP_WEEKS.reduce((acc, w) => acc + w.checklist.length, 0);
  const doneTasks = ROADMAP_WEEKS.reduce(
    (acc, w) => acc + w.checklist.filter((c) => checked[c.id]).length,
    0
  );
  const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header */}
      <div className="rounded-lg border border-[#262629] bg-[#141416] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
              <CalendarCheck className="h-3.5 w-3.5" />
              Smart 60-Day Execution Plan
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              60-Day 25+ LPA Study Roadmap
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Zero external spreadsheets needed — follow this exact daily cadence and check off milestones right inside your hub.
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 px-5 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Milestones Completed
            </p>
            <p className="mt-1 text-2xl font-bold font-mono text-emerald-400">
              {doneTasks}/{totalTasks} ({pct}%)
            </p>
          </div>
        </div>

        {/* Daily Split Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3.5 flex items-center gap-3">
            <Code2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">1.5 hrs · DSA Pattern</p>
              <p className="text-[11px] text-slate-400">Inside Module 8 DsaHubView</p>
            </div>
          </div>
          <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/15 p-3.5 flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-indigo-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">1.5 hrs · Core / SD / AI / Python</p>
              <p className="text-[11px] text-slate-400">Theory + Diagrams + Code Diff</p>
            </div>
          </div>
          <div className="rounded-xl border border-rose-500/25 bg-rose-950/15 p-3.5 flex items-center gap-3">
            <Flame className="h-5 w-5 text-rose-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">30 min · Active Mock Drill</p>
              <p className="text-[11px] text-slate-400">Out-loud timed trap questions</p>
            </div>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-sm bg-[#262629] overflow-hidden">
          <div
            className="h-full bg-[#22C55E] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Week-by-Week Timeline */}
      <div className="space-y-4">
        {ROADMAP_WEEKS.map((week) => {
          const wDone = week.checklist.filter((c) => checked[c.id]).length;
          const allDone = wDone === week.checklist.length;
          return (
            <div
              key={week.id}
              className={`rounded-lg border p-5 transition ${
                allDone
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-[#262629] bg-[#141416]'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-300">
                      {week.weekLabel} · {week.days}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {wDone}/{week.checklist.length} done
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white">{week.theme}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (week.actionTarget === 'dsa') onOpenDsa();
                    else if (week.actionTarget === 'mock') onOpenMock();
                    else onNavigateTopic(week.actionTarget.moduleId, week.actionTarget.topicId);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 hover:text-white transition self-start"
                >
                  {week.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    DSA Block (1.5h/day)
                  </p>
                  <p className="text-slate-300">{week.dsaFocus}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">
                    Core / SD / AI / Python (1.5h/day)
                  </p>
                  <p className="text-slate-300">{week.coreFocus}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-400 mb-1">
                    Mock Drill (30m/day)
                  </p>
                  <p className="text-slate-300">{week.mockFocus}</p>
                </div>
              </div>

              <div className="space-y-2">
                {week.checklist.map((item) => {
                  const isDone = !!checked[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggle(item.id)}
                      className="flex w-full items-center gap-2.5 rounded-lg border border-slate-800/80 bg-slate-950/40 px-3 py-2 text-left text-xs hover:border-slate-700 transition"
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-600" />
                      )}
                      <span className={isDone ? 'line-through text-slate-500' : 'text-slate-200'}>
                        {item.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
