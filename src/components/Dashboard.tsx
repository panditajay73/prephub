import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Module, ParetoItem, ResumeGapItem } from '../types/study';

interface DashboardProps {
  modules: Module[];
  resumeGapMatrix: ResumeGapItem[];
  paretoItems: ParetoItem[];
  getModuleStats: (mod: Module) => {
    total: number;
    mastered: number;
    inProgress: number;
    notStarted: number;
    weightedScore: number;
  };
  overallStats: {
    total: number;
    mastered: number;
    inProgress: number;
    notStarted: number;
    weightedScore: number;
    masteredPercent: number;
  };
  onNavigateTopic: (moduleId: string, topicId: string) => void;
}

export function Dashboard({
  modules,
  resumeGapMatrix,
  paretoItems,
  getModuleStats,
  overallStats,
  onNavigateTopic,
}: DashboardProps) {
  const radarData = modules.map((mod) => {
    const stats = getModuleStats(mod);
    return {
      pillar: `M${mod.number} ${mod.shortTitle}`,
      current: stats.weightedScore,
      target: mod.interviewWeight,
    };
  });

  const severityStyle: Record<ResumeGapItem['gapSeverity'], string> = {
    Critical: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    High: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    Medium: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Hero Banner */}
      <div className="rounded-lg border border-[#262629] bg-[#141416] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[#262629] bg-[#0A0A0B] px-2.5 py-1 text-[11px] font-mono text-[#A1A1AA]">
              <Sparkles className="h-3 w-3 text-[#22C55E]" />
              0 → 25+ LPA Interview Command Center
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#EDEDEF]">
              SDE Interview Prep Hub (0 → 25+ LPA)
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your structured 25+ LPA interview hub — built around first-principles internals,
              side-by-side production code, Mermaid architecture diagrams, and senior follow-up traps.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-4 py-3">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93]">
                Readiness
              </p>
              <p className="mt-1 text-2xl font-bold font-mono text-[#22C55E]">
                {overallStats.weightedScore}%
              </p>
            </div>
            <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-4 py-3">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93] flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                Mastered
              </p>
              <p className="mt-1 text-2xl font-bold font-mono text-[#EDEDEF]">
                {overallStats.mastered}
              </p>
            </div>
            <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-4 py-3">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93] flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#A1A1AA]" />
                Active
              </p>
              <p className="mt-1 text-2xl font-bold font-mono text-[#EDEDEF]">
                {overallStats.inProgress}
              </p>
            </div>
            <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-4 py-3">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93] flex items-center gap-1">
                <Target className="h-3 w-3 text-[#A1A1AA]" />
                Total
              </p>
              <p className="mt-1 text-2xl font-bold font-mono text-[#EDEDEF]">
                {overallStats.total}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row: Radar Chart + 80/20 Pareto ROI */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* 7-Pillar Mastery Radar */}
        <div className="rounded-lg border border-[#262629] bg-[#141416] p-5 flex flex-col">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">
                Core Pillars Mastery vs 25+ LPA Target
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Live progress from your topic toggles overlaid against tier-1 interviewer expectations.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-300">
              {overallStats.masteredPercent}% Done
            </span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="pillar"
                  tick={{ fill: '#cbd5e1', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                />
                <Radar
                  name="25+ LPA Target"
                  dataKey="target"
                  stroke="#71717A"
                  fill="#71717A"
                  fillOpacity={0.14}
                  strokeDasharray="4 4"
                />
                <Radar
                  name="Your Mastery"
                  dataKey="current"
                  stroke="#22C55E"
                  fill="#22C55E"
                  fillOpacity={0.28}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 80/20 Pareto Rule Breakdown */}
        <div className="rounded-lg border border-[#262629] bg-[#141416] p-5 flex flex-col">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                80/20 Pareto Study Pattern (Interview ROI)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Prioritize high-ROI pillars first — 20% of concepts drive 80% of offer decisions.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              High ROI
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={paretoItems}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="pillar"
                  width={130}
                  stroke="#cbd5e1"
                  fontSize={11}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="interviewRoiPercent"
                  name="Interview ROI %"
                  fill="#EDEDEF"
                  radius={[0, 3, 3, 0]}
                  barSize={10}
                />
                <Bar
                  dataKey="effortPercent"
                  name="Study Effort %"
                  fill="#52525B"
                  radius={[0, 3, 3, 0]}
                  barSize={10}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {paretoItems.slice(0, 4).map((item) => (
              <div
                key={item.pillar}
                className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
              >
                <p className="text-[11px] font-semibold text-emerald-300 flex items-center justify-between">
                  <span>{item.pillar}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {item.interviewRoiPercent}% ROI
                  </span>
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{item.whyItMatters}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resume Gap Analysis Matrix */}
      <div className="rounded-lg border border-[#262629] bg-[#141416] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#EDEDEF] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Resume &amp; 25+ LPA Gap Matrix
            </h2>
            <p className="text-xs text-[#8E8E93] mt-0.5">
              Common experience listed on candidate resumes vs. what a 25+ LPA product-based interviewer actually probes.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#262629] bg-[#0A0A0B] text-[11px] uppercase tracking-wider text-[#8E8E93]">
                <th className="px-5 py-3 font-semibold">Domain</th>
                <th className="px-5 py-3 font-semibold">Typical Resume Claim</th>
                <th className="px-5 py-3 font-semibold">25+ LPA Interviewer Expects</th>
                <th className="px-5 py-3 font-semibold">Gap</th>
                <th className="px-5 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {resumeGapMatrix.map((row) => (
                <tr key={row.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-5 py-3.5 font-semibold text-slate-100 whitespace-nowrap">
                    {row.domain}
                  </td>
                  <td className="px-5 py-3.5 text-slate-300 max-w-xs">{row.onResume}</td>
                  <td className="px-5 py-3.5 text-indigo-100/90 max-w-sm">
                    {row.interviewerExpects}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityStyle[row.gapSeverity]}`}
                    >
                      {row.gapSeverity === 'Critical' && <Flame className="h-3 w-3" />}
                      {row.gapSeverity}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onNavigateTopic(row.linkedModuleId, row.linkedTopicId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-medium text-indigo-300 hover:bg-indigo-500/20 hover:text-white transition"
                    >
                      Study
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Module Quick Grid */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-white">Curriculum Pillars</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const stats = getModuleStats(mod);
            const firstTopic = mod.topics[0];
            return (
              <div
                key={mod.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-slate-700 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold"
                      style={{
                        backgroundColor: `${mod.accentColor}22`,
                        color: mod.accentColor,
                      }}
                    >
                      MODULE {mod.number}
                    </span>
                    <span className="text-[10px] text-slate-400">{mod.roiTier}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{mod.shortTitle}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{mod.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">
                      {stats.mastered}/{stats.total} topics mastered
                    </span>
                    <span className="font-mono font-semibold" style={{ color: mod.accentColor }}>
                      {stats.weightedScore}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${stats.weightedScore}%`,
                        backgroundColor: mod.accentColor,
                      }}
                    />
                  </div>
                  {firstTopic && (
                    <button
                      type="button"
                      onClick={() => onNavigateTopic(mod.id, firstTopic.id)}
                      className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500/50 hover:bg-slate-800 transition"
                    >
                      Open Module
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
