import {
  ArrowRight,
  ArrowDown,
  Zap,
  Compass,
  Flame,
  Gauge,
  CheckCircle2,
  Target,
  Bookmark,
  BarChart3,
  Scale,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type {
  ComparisonGridData,
  ConceptBlockData,
  MetricChartData,
  StepFlowData,
  TldrStripData,
} from '../types/study';

export function TLDRStrip({ data }: { data: TldrStripData }) {
  return (
    <div className="rounded-lg border border-[#262629] bg-[#111113] p-3.5">
      <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93] mb-2.5">
        <Zap className="h-3 w-3 text-[#22C55E]" />
        30-Second Revision Strip
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
            <Gauge className="h-3 w-3" />
            Complexity / Metric
          </div>
          <p className="mt-1 text-xs font-mono font-semibold text-[#EDEDEF] line-clamp-2">
            {data.metric}
          </p>
        </div>
        <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
            <Compass className="h-3 w-3" />
            Primary Use Case
          </div>
          <p className="mt-1 text-xs text-[#D4D4D8] line-clamp-2">{data.useCase}</p>
        </div>
        <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
            <Flame className="h-3 w-3" />
            Interview Frequency
          </div>
          <p className="mt-1 text-xs font-semibold text-[#EDEDEF]">
            {data.frequency ?? 'High'}
          </p>
        </div>
        <div className="rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
            <Target className="h-3 w-3" />
            Difficulty Level
          </div>
          <p className="mt-1 text-xs font-mono font-semibold text-[#EDEDEF]">
            {data.level ?? 'Intermediate'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ConceptBlock({ data }: { data: ConceptBlockData }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="rounded-lg border border-[#262629] bg-[#141416] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93]">
          <Bookmark className="h-3 w-3 text-[#EDEDEF]" />
          What It Is
        </div>
        <p className="text-xs md:text-sm leading-relaxed text-[#D4D4D8]">{data.whatItIs}</p>
      </div>

      <div className="rounded-lg border border-[#262629] bg-[#141416] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93]">
          <Target className="h-3 w-3 text-amber-400" />
          Why It Matters
        </div>
        <p className="text-xs md:text-sm leading-relaxed text-[#D4D4D8]">{data.whyItMatters}</p>
      </div>

      <div className="rounded-lg border border-[#3F3F46] bg-[#111113] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          Key Takeaway
        </div>
        <p className="text-xs md:text-sm font-semibold leading-relaxed text-[#EDEDEF]">
          {data.keyTakeaway}
        </p>
      </div>
    </div>
  );
}

export function StepFlowBlock({ data }: { data: StepFlowData }) {
  return (
    <div className="rounded-lg border border-[#262629] bg-[#141416] p-4 md:p-5 space-y-3.5">
      {data.title && (
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EDEDEF]">
            {data.title}
          </h3>
          <span className="text-[10px] font-mono text-[#8E8E93]">
            {data.steps.length} steps
          </span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-stretch gap-2">
        {data.steps.map((item, idx) => (
          <div
            key={`${item.step}-${idx}`}
            className="flex flex-col lg:flex-row items-center gap-2 flex-1 min-w-0"
          >
            <div className="w-full h-full rounded-md border border-[#262629] bg-[#0A0A0B] p-3.5 flex flex-col justify-between gap-1.5">
              <div>
                <span className="inline-block rounded border border-[#262629] bg-[#141416] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A1A1AA]">
                  {item.step}
                </span>
                <p className="mt-2 text-xs font-semibold text-[#EDEDEF] leading-snug">
                  {item.title}
                </p>
              </div>
              <p className="text-[11px] leading-relaxed text-[#8E8E93]">{item.detail}</p>
            </div>
            {idx < data.steps.length - 1 && (
              <>
                <ArrowRight className="hidden lg:block h-4 w-4 shrink-0 text-[#52525B]" />
                <ArrowDown className="lg:hidden h-3.5 w-3.5 shrink-0 text-[#52525B]" />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ComparisonGrid({ data }: { data: ComparisonGridData }) {
  return (
    <div className="rounded-lg border border-[#262629] bg-[#141416] overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[#262629] bg-[#111113] px-4 py-3">
        <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EDEDEF] flex items-center gap-2">
          <Scale className="h-3.5 w-3.5 text-[#8E8E93]" />
          {data.title ?? `${data.optionALabel} vs ${data.optionBLabel}`}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#262629] bg-[#0A0A0B] text-[10px] font-mono uppercase tracking-wider text-[#8E8E93]">
              <th className="px-4 py-2.5 font-semibold w-[22%]">Dimension</th>
              <th className="px-4 py-2.5 font-semibold text-[#EDEDEF] border-l border-[#262629] w-[39%]">
                {data.optionALabel}
              </th>
              <th className="px-4 py-2.5 font-semibold text-[#EDEDEF] border-l border-[#262629] w-[39%]">
                {data.optionBLabel}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262629]">
            {data.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-[#1A1A1D]/50 transition">
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#A1A1AA] align-top">
                  {row.criterion}
                </td>
                <td className="px-4 py-2.5 text-[#D4D4D8] border-l border-[#262629] leading-relaxed align-top">
                  {row.optionA}
                </td>
                <td className="px-4 py-2.5 text-[#D4D4D8] border-l border-[#262629] leading-relaxed align-top">
                  {row.optionB}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const DEFAULT_SERIES_COLORS = ['#EDEDEF', '#A1A1AA', '#71717A', '#22C55E', '#52525B'];

export function MetricChartBlock({ data }: { data: MetricChartData }) {
  const xKey = data.xKey ?? 'label';

  return (
    <div className="rounded-lg border border-[#262629] bg-[#141416] p-4 md:p-5 space-y-3">
      <div>
        <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EDEDEF] flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-[#8E8E93]" />
          {data.title}
        </h3>
        {data.subtitle && (
          <p className="mt-1 text-xs text-[#8E8E93]">{data.subtitle}</p>
        )}
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {data.type === 'line' ? (
            <LineChart data={data.data} margin={{ top: 10, right: 20, left: 4, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262629" />
              <XAxis dataKey={xKey} stroke="#71717A" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#71717A"
                fontSize={11}
                tickLine={false}
                scale={data.logScale ? 'log' : 'auto'}
                domain={data.logScale ? ['auto', 'auto'] : [0, 'auto']}
                unit={data.unit ? ` ${data.unit}` : ''}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0A0B',
                  borderColor: '#3F3F46',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                  color: '#EDEDEF',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#A1A1AA' }} />
              {data.series.map((s, idx) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={data.data} margin={{ top: 10, right: 20, left: 4, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262629" vertical={false} />
              <XAxis dataKey={xKey} stroke="#71717A" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#71717A"
                fontSize={11}
                tickLine={false}
                scale={data.logScale ? 'log' : 'auto'}
                domain={data.logScale ? [1, 'auto'] : [0, 'auto']}
                unit={data.unit ? ` ${data.unit}` : ''}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0A0B',
                  borderColor: '#3F3F46',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                  color: '#EDEDEF',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#A1A1AA' }} />
              {data.series.map((s, idx) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  fill={s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={44}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
