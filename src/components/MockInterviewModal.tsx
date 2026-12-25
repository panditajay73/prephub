import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Shuffle,
  Play,
  Pause,
  RotateCcw,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Timer,
  Flame,
} from 'lucide-react';
import type { MasteryStatus, Module } from '../types/study';
import { DSA_PATTERNS } from '../data/dsaData';
import { MermaidDiagram } from './MermaidDiagram';

interface MockQuestion {
  id: string;
  sourceId: string; // moduleId or 'dsa'
  sourceLabel: string;
  topicId?: string;
  topicTitle: string;
  question: string;
  interviewerIntent: string;
  winningAnswer: string;
  redFlag: string;
  diagram?: { title: string; chart: string };
}

interface MockInterviewModalProps {
  open: boolean;
  modules: Module[];
  onClose: () => void;
  onUpdateTopicMastery: (topicId: string, status: MasteryStatus) => void;
}

const TIMER_OPTIONS = [120, 180, 300] as const;

export function MockInterviewModal({
  open,
  modules,
  onClose,
  onUpdateTopicMastery,
}: MockInterviewModalProps) {
  const allSources = useMemo(
    () => [
      ...modules.map((m) => ({ id: m.id, label: `M${m.number}: ${m.shortTitle}`, color: m.accentColor })),
      { id: 'dsa', label: 'M8: DSA Patterns', color: '#34d399' },
    ],
    [modules]
  );

  const [selectedSources, setSelectedSources] = useState<string[]>(() =>
    allSources.map((s) => s.id)
  );
  const [durationSec, setDurationSec] = useState<number>(180);
  const [secondsLeft, setSecondsLeft] = useState<number>(180);
  const [running, setRunning] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [currentQ, setCurrentQ] = useState<MockQuestion | null>(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);

  const questionPool = useMemo<MockQuestion[]>(() => {
    const items: MockQuestion[] = [];
    for (const mod of modules) {
      for (const topic of mod.topics) {
        const firstDiag = topic.diagrams[0];
        for (const trap of topic.trapQuestions) {
          items.push({
            id: trap.id,
            sourceId: mod.id,
            sourceLabel: `M${mod.number}: ${mod.shortTitle}`,
            topicId: topic.id,
            topicTitle: topic.title,
            question: trap.question,
            interviewerIntent: trap.interviewerIntent,
            winningAnswer: trap.winningAnswer,
            redFlag: trap.redFlag,
            diagram: firstDiag
              ? { title: firstDiag.title, chart: firstDiag.mermaid }
              : undefined,
          });
        }
      }
    }
    for (const pat of DSA_PATTERNS) {
      items.push({
        id: `dsa-${pat.id}`,
        sourceId: 'dsa',
        sourceLabel: 'M8: DSA Patterns',
        topicTitle: pat.title,
        question: `When do you reach for "${pat.shortTitle}" in an interview, and what is its optimal complexity & core template idea?`,
        interviewerIntent: 'Pattern recognition speed under interview pressure.',
        winningAnswer: `Keywords: ${pat.whenToRecognize.join('; ')}. ${pat.tagline} Complexity: ${pat.complexityNote}.`,
        redFlag: 'Jumping straight into brute-force nested loops without recognizing the invariant first.',
        diagram: { title: `${pat.shortTitle} Dry-Run`, chart: pat.dryRunMermaid },
      });
    }
    return items;
  }, [modules]);

  const filteredPool = useMemo(
    () => questionPool.filter((q) => selectedSources.includes(q.sourceId)),
    [questionPool, selectedSources]
  );

  const pickRandom = (excludeId?: string) => {
    const pool = filteredPool.length > 0 ? filteredPool : questionPool;
    const candidates = pool.length > 1 ? pool.filter((q) => q.id !== excludeId) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? null;
    setCurrentQ(chosen);
    setRevealed(false);
    setSecondsLeft(durationSec);
    setRunning(true);
  };

  useEffect(() => {
    if (open && !currentQ) {
      pickRandom();
    }
    if (!open) {
      setRunning(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => window.clearInterval(id);
  }, [open, running, secondsLeft]);

  if (!open) return null;

  const toggleSource = (id: string) => {
    setSelectedSources((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((s) => s !== id);
      }
      return [...prev, id];
    });
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const isLowTime = secondsLeft <= 30;

  const handleGrade = (status: MasteryStatus) => {
    if (currentQ?.topicId) {
      onUpdateTopicMastery(currentQ.topicId, status);
    }
    setSessionCount((c) => c + 1);
    if (status === 'mastered') setMasteredCount((m) => m + 1);
    pickRandom(currentQ?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6">
      <div className="fixed inset-0 bg-black/85" onClick={onClose} />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col rounded-lg border border-[#262629] bg-[#111113] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262629] bg-[#0A0A0B] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1A1A1D] border border-[#262629]">
              <Flame className="h-4 w-4 text-[#EDEDEF]" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">25+ LPA Mock Drill Mode</h2>
              <p className="text-[11px] text-slate-400">
                Active recall under countdown · Answered: {sessionCount} · Mastered: {masteredCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Timer */}
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold ${
                isLowTime
                  ? 'border-rose-500/50 bg-rose-950/40 text-rose-300 animate-pulse'
                  : 'border-indigo-500/40 bg-indigo-950/30 text-indigo-200'
              }`}
            >
              <Timer className="h-4 w-4" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
              title={running ? 'Pause timer' : 'Resume timer'}
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(durationSec);
                setRunning(true);
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
              title="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close mock drill"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Filters + Timer presets */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {allSources.map((src) => {
                const active = selectedSources.includes(src.id);
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => toggleSource(src.id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {src.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {TIMER_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setDurationSec(t);
                    setSecondsLeft(t);
                    setRunning(true);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] font-mono transition ${
                    durationSec === t
                      ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {t / 60}m
                </button>
              ))}
            </div>
          </div>

          {/* Question Card */}
          {currentQ && (
            <div className="rounded-lg border border-[#262629] bg-[#141416] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-indigo-500/35 bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold text-indigo-300">
                  {currentQ.sourceLabel}
                </span>
                <span className="text-[11px] text-slate-400">{currentQ.topicTitle}</span>
              </div>

              <h3 className="text-lg md:text-2xl font-bold leading-snug text-white">
                {currentQ.question}
              </h3>

              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                Interviewer Intent: {currentQ.interviewerIntent}
              </p>

              {!revealed ? (
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRevealed(true);
                      setRunning(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
                  >
                    <Eye className="h-4 w-4" />
                    Reveal Senior Answer, Diagram &amp; Traps
                  </button>
                  <button
                    type="button"
                    onClick={() => pickRandom(currentQ.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700 transition"
                  >
                    <Shuffle className="h-4 w-4" />
                    Skip / Randomize
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-3 border-t border-slate-800">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      25+ LPA Senior Winning Answer
                    </p>
                    <p className="text-sm leading-relaxed text-slate-100">
                      {currentQ.winningAnswer}
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 flex items-start gap-2.5">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300 mb-0.5">
                        Red Flag to Avoid
                      </p>
                      <p className="text-xs leading-relaxed text-rose-100/90">
                        {currentQ.redFlag}
                      </p>
                    </div>
                  </div>

                  {currentQ.diagram && (
                    <MermaidDiagram
                      title={currentQ.diagram.title}
                      chart={currentQ.diagram.chart}
                    />
                  )}

                  {/* Self-Grade Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <span className="text-xs font-medium text-slate-400">
                      Self-grade &amp; move to next drill:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleGrade('not_started')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
                      >
                        Needs Revisit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGrade('in_progress')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 transition"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Getting There
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGrade('mastered')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Nailed It (Mastered)
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
