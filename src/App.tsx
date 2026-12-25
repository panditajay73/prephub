import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Download, Flame, Menu, Search } from 'lucide-react';
import { MODULES_DATA, PARETO_BREAKDOWN, RESUME_GAP_MATRIX } from './data/modules';
import { useMastery } from './hooks/useMastery';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TopicView } from './components/TopicView';
import { SearchModal } from './components/SearchModal';
import { DsaHubView } from './components/DsaHubView';
import { RoadmapView } from './components/RoadmapView';
import { MockInterviewModal } from './components/MockInterviewModal';
import { InstallAppModal } from './components/InstallAppModal';
import { Footer } from './components/Footer';

export default function App() {
  const [activeView, setActiveView] = useState<'dashboard' | 'topic' | 'dsa' | 'roadmap'>(
    'dashboard'
  );
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mockOpen, setMockOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dsaProgress, setDsaProgress] = useState<{ solved: number; total: number } | undefined>(
    undefined
  );

  const handleDsaProgressChange = useCallback((solved: number, total: number) => {
    setDsaProgress((prev) =>
      prev && prev.solved === solved && prev.total === total ? prev : { solved, total }
    );
  }, []);

  const { getStatus, setStatus, resetAll, getModuleStats, overallStats } =
    useMastery(MODULES_DATA);
  const { isInstalled, isIos, helpOpen, closeHelp, triggerInstall } = useInstallPrompt();

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Flatten topics for prev/next traversal
  const flatTopics = useMemo(
    () =>
      MODULES_DATA.flatMap((mod) =>
        mod.topics.map((topic) => ({ moduleId: mod.id, module: mod, topic }))
      ),
    []
  );

  const currentIndex = useMemo(
    () => flatTopics.findIndex((entry) => entry.topic.id === activeTopicId),
    [flatTopics, activeTopicId]
  );

  const currentEntry = currentIndex >= 0 ? flatTopics[currentIndex] : null;
  const prevEntry = currentIndex > 0 ? flatTopics[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < flatTopics.length - 1
      ? flatTopics[currentIndex + 1]
      : undefined;

  const handleNavigateTopic = (_moduleId: string, topicId: string) => {
    setActiveTopicId(topicId);
    setActiveView('topic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDsa = () => {
    setActiveView('dsa');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRoadmap = () => {
    setActiveView('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProgress = () => {
    if (
      window.confirm(
        'Reset all mastery progress, DSA solved statuses, and 60-day roadmap checks stored in this browser?'
      )
    ) {
      resetAll();
      try {
        window.localStorage.removeItem('sde-prep-hub:dsa-status:v1');
        window.localStorage.removeItem('sde-prep-hub:roadmap-60:v1');
        window.localStorage.removeItem('sde-prep-hub:level-filter:v1');
      } catch {
        // ignore storage errors
      }
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <Sidebar
        modules={MODULES_DATA}
        activeView={activeView}
        activeTopicId={activeTopicId}
        getStatus={getStatus}
        getModuleStats={getModuleStats}
        overallStats={overallStats}
        onSelectDashboard={() => {
          setActiveView('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectTopic={handleNavigateTopic}
        onSelectDsa={handleOpenDsa}
        onSelectRoadmap={handleOpenRoadmap}
        dsaProgress={dsaProgress}
        onOpenSearch={() => setSearchOpen(true)}
        onResetProgress={handleResetProgress}
        showInstallButton={!isInstalled}
        onInstallApp={triggerInstall}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Global Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#262629] bg-[#0A0A0B] px-4 md:px-8 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-md border border-[#262629] bg-[#141416] p-2 text-[#EDEDEF] hover:bg-[#1A1A1D]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#8E8E93] truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] shrink-0" />
              <span className="font-medium text-[#EDEDEF] truncate">
                {activeView === 'dashboard' && 'Executive Dashboard'}
                {activeView === 'roadmap' && '60-Day Study Roadmap'}
                {activeView === 'dsa' && 'Module 8 · DSA Mastery Hub'}
                {activeView === 'topic' && currentEntry
                  ? `M${currentEntry.module.number} · ${currentEntry.topic.title}`
                  : ''}
              </span>
            </div>
            <span className="sm:hidden text-sm font-semibold text-[#EDEDEF] truncate">PrepHub</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-[#262629] bg-[#141416] px-2.5 sm:px-3 py-1.5 text-xs text-[#8E8E93] hover:border-[#3F3F46] hover:text-[#EDEDEF] transition"
              aria-label="Open search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search</span>
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={triggerInstall}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 transition"
                aria-label="Install PrepHub as an app"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Install App</span>
                <span className="sm:hidden">Install</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenRoadmap}
              className={`hidden md:inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activeView === 'roadmap'
                  ? 'border-[#3F3F46] bg-[#1A1A1D] text-[#EDEDEF]'
                  : 'border-[#262629] bg-[#141416] text-[#8E8E93] hover:border-[#3F3F46] hover:text-[#EDEDEF]'
              }`}
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              60-Day Plan
            </button>

            <button
              type="button"
              onClick={() => setMockOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#EDEDEF] px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0B] hover:bg-white transition"
            >
              <Flame className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Start Mock Drill</span>
              <span className="sm:hidden">Mock</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          {activeView === 'dsa' ? (
            <DsaHubView onStatusMapChange={handleDsaProgressChange} />
          ) : activeView === 'roadmap' ? (
            <RoadmapView
              onNavigateTopic={handleNavigateTopic}
              onOpenDsa={handleOpenDsa}
              onOpenMock={() => setMockOpen(true)}
            />
          ) : activeView === 'dashboard' || !currentEntry ? (
            <Dashboard
              modules={MODULES_DATA}
              resumeGapMatrix={RESUME_GAP_MATRIX}
              paretoItems={PARETO_BREAKDOWN}
              getModuleStats={getModuleStats}
              overallStats={overallStats}
              onNavigateTopic={handleNavigateTopic}
            />
          ) : (
            <TopicView
              module={currentEntry.module}
              topic={currentEntry.topic}
              status={getStatus(currentEntry.topic.id)}
              onStatusChange={(status) => setStatus(currentEntry.topic.id, status)}
              onBackToDashboard={() => setActiveView('dashboard')}
              prevTopic={prevEntry ? { moduleId: prevEntry.moduleId, topic: prevEntry.topic } : undefined}
              nextTopic={nextEntry ? { moduleId: nextEntry.moduleId, topic: nextEntry.topic } : undefined}
              onNavigateTopic={handleNavigateTopic}
            />
          )}
        </main>
        <Footer />
      </div>

      <SearchModal
        open={searchOpen}
        modules={MODULES_DATA}
        onClose={() => setSearchOpen(false)}
        onSelect={handleNavigateTopic}
      />

      <MockInterviewModal
        open={mockOpen}
        modules={MODULES_DATA}
        onClose={() => setMockOpen(false)}
        onUpdateTopicMastery={setStatus}
      />

      <InstallAppModal open={helpOpen} isIos={isIos} onClose={closeHelp} />
    </div>
  );
}
