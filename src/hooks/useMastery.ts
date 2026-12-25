import { useCallback, useEffect, useState } from 'react';
import type { MasteryStatus, Module } from '../types/study';

const STORAGE_KEY = 'sde-prep-hub:mastery:v1';

export type MasteryMap = Record<string, MasteryStatus>;

function loadInitialMastery(): MasteryMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as MasteryMap;
    }
  } catch {
    // Corrupted localStorage — reset gracefully
  }
  return {};
}

export function useMastery(modules: Module[]) {
  const [masteryMap, setMasteryMap] = useState<MasteryMap>(loadInitialMastery);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(masteryMap));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [masteryMap]);

  const getStatus = useCallback(
    (topicId: string): MasteryStatus => masteryMap[topicId] ?? 'not_started',
    [masteryMap]
  );

  const setStatus = useCallback((topicId: string, status: MasteryStatus) => {
    setMasteryMap((prev) => ({ ...prev, [topicId]: status }));
  }, []);

  const cycleStatus = useCallback((topicId: string) => {
    setMasteryMap((prev) => {
      const current = prev[topicId] ?? 'not_started';
      const next: MasteryStatus =
        current === 'not_started'
          ? 'in_progress'
          : current === 'in_progress'
            ? 'mastered'
            : 'not_started';
      return { ...prev, [topicId]: next };
    });
  }, []);

  const resetAll = useCallback(() => {
    setMasteryMap({});
  }, []);

  const getModuleStats = useCallback(
    (mod: Module) => {
      const total = mod.topics.length;
      let mastered = 0;
      let inProgress = 0;
      for (const topic of mod.topics) {
        const s = masteryMap[topic.id] ?? 'not_started';
        if (s === 'mastered') mastered += 1;
        else if (s === 'in_progress') inProgress += 1;
      }
      const notStarted = total - mastered - inProgress;
      const weightedScore = total > 0 ? Math.round(((mastered + inProgress * 0.4) / total) * 100) : 0;
      return { total, mastered, inProgress, notStarted, weightedScore };
    },
    [masteryMap]
  );

  const overallStats = (() => {
    let total = 0;
    let mastered = 0;
    let inProgress = 0;
    for (const mod of modules) {
      total += mod.topics.length;
      for (const topic of mod.topics) {
        const s = masteryMap[topic.id] ?? 'not_started';
        if (s === 'mastered') mastered += 1;
        else if (s === 'in_progress') inProgress += 1;
      }
    }
    const notStarted = total - mastered - inProgress;
    const weightedScore = total > 0 ? Math.round(((mastered + inProgress * 0.4) / total) * 100) : 0;
    const masteredPercent = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return { total, mastered, inProgress, notStarted, weightedScore, masteredPercent };
  })();

  return {
    masteryMap,
    getStatus,
    setStatus,
    cycleStatus,
    resetAll,
    getModuleStats,
    overallStats,
  };
}
