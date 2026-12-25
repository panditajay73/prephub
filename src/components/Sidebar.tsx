import { useState } from 'react';
import {
  LayoutDashboard,
  Search,
  ChevronDown,
  Server,
  Layout,
  Database,
  Sparkles,
  Network,
  Cloud,
  Briefcase,
  Code2,
  Terminal,
  CheckCircle2,
  Clock,
  Circle,
  X,
  RotateCcw,
  CalendarCheck,
  BookOpen,
  Download,
} from 'lucide-react';
import type { MasteryStatus, Module, StudyLevel } from '../types/study';

interface SidebarProps {
  modules: Module[];
  activeView: 'dashboard' | 'topic' | 'dsa' | 'roadmap';
  activeTopicId: string | null;
  getStatus: (topicId: string) => MasteryStatus;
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
    weightedScore: number;
  };
  onSelectDashboard: () => void;
  onSelectTopic: (moduleId: string, topicId: string) => void;
  onSelectDsa: () => void;
  onSelectRoadmap: () => void;
  dsaProgress?: { solved: number; total: number };
  onOpenSearch: () => void;
  onResetProgress: () => void;
  showInstallButton?: boolean;
  onInstallApp?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MODULE_ICONS: Record<Module['iconName'], typeof Server> = {
  server: Server,
  layout: Layout,
  database: Database,
  sparkles: Sparkles,
  network: Network,
  cloud: Cloud,
  briefcase: Briefcase,
  code: Code2,
  terminal: Terminal,
  book: BookOpen,
};

function StatusDot({ status }: { status: MasteryStatus }) {
  if (status === 'mastered') return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />;
  if (status === 'in_progress') return <Clock className="h-3.5 w-3.5 shrink-0 text-indigo-400" />;
  return <Circle className="h-3 w-3 shrink-0 text-slate-600" />;
}

export function Sidebar({
  modules,
  activeView,
  activeTopicId,
  getStatus,
  getModuleStats,
  overallStats,
  onSelectDashboard,
  onSelectTopic,
  onSelectDsa,
  onSelectRoadmap,
  dsaProgress,
  onOpenSearch,
  onResetProgress,
  showInstallButton,
  onInstallApp,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    modules.forEach((m, i) => {
      initial[m.id] = i === 0 || i === 1;
    });
    return initial;
  });
  const [levelFilter, setLevelFilter] = useState<'All' | StudyLevel>(() => {
    try {
      const saved = window.localStorage.getItem('sde-prep-hub:level-filter:v1');
      if (
        saved === 'All' ||
        saved === 'Beginner' ||
        saved === 'Intermediate' ||
        saved === 'Advanced (25+ LPA)'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'All';
  });

  const handleSetLevelFilter = (next: 'All' | StudyLevel) => {
    setLevelFilter(next);
    try {
      window.localStorage.setItem('sde-prep-hub:level-filter:v1', next);
    } catch {
      // ignore storage errors
    }
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#111113] border-r border-[#262629]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-[#262629] px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EDEDEF] text-[10px] font-bold text-[#0A0A0B] font-mono">
              SH
            </span>
            <div className="truncate">
              <p className="text-sm font-semibold tracking-tight text-[#EDEDEF] leading-tight">
                SDE Prep Hub
              </p>
              <p className="text-[11px] text-[#8E8E93] truncate">0 → 25+ LPA Guide</p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-md p-1.5 text-[#8E8E93] hover:bg-[#1A1A1D] hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Global Search Trigger */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex w-full items-center justify-between rounded-md border border-[#262629] bg-[#0A0A0B] px-3 py-1.5 text-xs text-[#8E8E93] hover:border-[#3F3F46] hover:text-[#EDEDEF] transition"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search concepts...
          </span>
          <kbd className="rounded border border-[#262629] bg-[#141416] px-1.5 py-0.5 font-mono text-[10px] text-[#8E8E93]">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Overall Mastery Bar */}
      <div className="px-4 py-2 border-b border-[#262629]">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-[#8E8E93]">Readiness</span>
          <span className="font-mono font-semibold text-[#EDEDEF]">
            {overallStats.weightedScore}%
          </span>
        </div>
        <div className="h-1 w-full rounded-sm bg-[#262629] overflow-hidden">
          <div
            className="h-full bg-[#22C55E] transition-all duration-300"
            style={{ width: `${overallStats.weightedScore}%` }}
          />
        </div>
        <p className="mt-1.5 font-mono text-[10px] text-[#8E8E93]">
          {overallStats.mastered}/{overallStats.total} mastered · {overallStats.inProgress} active
        </p>
      </div>

      {/* Dashboard Nav Button */}
      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onSelectDashboard();
            onCloseMobile();
          }}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            activeView === 'dashboard'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-300 border border-transparent hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard & Gap Matrix
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectRoadmap();
            onCloseMobile();
          }}
          className={`mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            activeView === 'roadmap'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-300 border border-transparent hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <CalendarCheck className="h-4 w-4 text-emerald-400" />
          60-Day Study Roadmap
        </button>
      </div>

      {/* Modules List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        <div className="px-1 pt-2 pb-1.5 space-y-2">
          <p className="px-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8E8E93]">
            Learning Modules ({modules.length})
          </p>
          <div className="grid grid-cols-4 gap-1 rounded-md border border-[#262629] bg-[#0A0A0B] p-0.5">
            {(
              [
                { key: 'All', label: 'All' },
                { key: 'Beginner', label: 'Beg' },
                { key: 'Intermediate', label: 'Int' },
                { key: 'Advanced (25+ LPA)', label: 'Adv' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSetLevelFilter(opt.key)}
                className={`rounded py-1 text-[10px] font-mono font-medium transition ${
                  levelFilter === opt.key
                    ? 'bg-[#EDEDEF] text-[#0A0A0B]'
                    : 'text-[#8E8E93] hover:text-[#EDEDEF]'
                }`}
                title={opt.key}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {modules.map((mod) => {
          const Icon = MODULE_ICONS[mod.iconName] ?? Server;
          const stats = getModuleStats(mod);
          const visibleTopics =
            levelFilter === 'All'
              ? mod.topics
              : mod.topics.filter((t) => (t.level ?? 'Intermediate') === levelFilter);
          if (levelFilter !== 'All' && visibleTopics.length === 0) return null;
          const isExpanded = levelFilter !== 'All' || !!expandedModules[mod.id];
          const hasActiveTopic = mod.topics.some((t) => t.id === activeTopicId);

          return (
            <div key={mod.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left transition ${
                  hasActiveTopic
                    ? 'bg-[#1A1A1D] text-[#EDEDEF]'
                    : 'text-[#D4D4D8] hover:bg-[#1A1A1D]/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#8E8E93]" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">
                      M{mod.number}: {mod.shortTitle}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 w-14 rounded-sm bg-[#262629] overflow-hidden">
                        <div
                          className="h-full bg-[#22C55E] transition-all"
                          style={{ width: `${stats.weightedScore}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#8E8E93]">
                        {stats.mastered}/{stats.total}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#8E8E93] transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isExpanded && (
                <div className="ml-4 border-l border-[#262629] pl-2 py-0.5 space-y-0.5">
                  {visibleTopics.map((topic) => {
                    const status = getStatus(topic.id);
                    const isActive = activeView === 'topic' && activeTopicId === topic.id;
                    const lvl = topic.level ?? 'Intermediate';
                    const lvlChar = lvl === 'Beginner' ? 'B' : lvl === 'Intermediate' ? 'I' : 'A';
                    const lvlColor =
                      lvl === 'Beginner'
                        ? 'text-emerald-400'
                        : lvl === 'Intermediate'
                          ? 'text-amber-400'
                          : 'text-rose-400';
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          onSelectTopic(mod.id, topic.id);
                          onCloseMobile();
                        }}
                        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${
                          isActive
                            ? 'bg-[#1F1F23] text-[#EDEDEF] font-medium'
                            : 'text-[#8E8E93] hover:bg-[#1A1A1D]/60 hover:text-[#EDEDEF]'
                        }`}
                      >
                        <StatusDot status={status} />
                        <span className="truncate flex-1">{topic.title}</span>
                        <span
                          className={`shrink-0 font-mono text-[9px] font-semibold ${lvlColor}`}
                          title={lvl}
                        >
                          {lvlChar}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-2 border-t border-slate-800/80 space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectDsa();
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 text-left transition border ${
              activeView === 'dsa'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-white'
                : 'border-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Code2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">M8: DSA Mastery</p>
                <p className="text-[10px] text-slate-400 truncate">Patterns &amp; Topics</p>
              </div>
            </div>
            {dsaProgress && (
              <span className="shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                {dsaProgress.solved}/{dsaProgress.total}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Install App CTA */}
      {showInstallButton && onInstallApp && (
        <div className="border-t border-[#262629] px-3 py-2.5">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onInstallApp();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 transition"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            Install App (Phone / Tablet)
          </button>
        </div>
      )}

      {/* Footer Reset */}
      <div className="border-t border-slate-800 px-4 py-3 flex items-center justify-between">
        <span className="text-[10px] text-slate-500">Saved locally in browser</span>
        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] text-slate-400 hover:bg-slate-800 hover:text-rose-300 transition"
          title="Reset all mastery progress"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/80" onClick={onCloseMobile} />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full border-r border-[#262629]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
