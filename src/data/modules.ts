import type { Module, ParetoItem, ResumeGapItem } from '../types/study';
import { BACKEND_TOPICS } from './backendData';
import { DATABASE_TOPICS } from './databaseData';
import { FRONTEND_TOPICS } from './frontendData';
import { AI_TOPICS } from './aiData';
import { SYSTEM_DESIGN_TOPICS } from './systemDesignData';
import { CLOUD_DEVOPS_TOPICS } from './cloudDevOpsData';
import { PYTHON_TOPICS } from './pythonData';
import { PROJECT_DEFENSE_TOPICS } from './projectDefenseData';
import { FOUNDATIONS_TOPICS } from './foundationsData';
import { BACKEND_BEGINNER_TOPICS } from './beginner/backendBasics';
import { FRONTEND_BEGINNER_TOPICS } from './beginner/frontendBasics';
import { DATABASE_BEGINNER_TOPICS } from './beginner/databaseBasics';
import { PYTHON_BEGINNER_TOPICS } from './beginner/pythonBasics';
import { AI_BEGINNER_TOPICS } from './beginner/aiBasics';
import { SYSTEM_DESIGN_BEGINNER_TOPICS } from './beginner/systemDesignBasics';
import { CLOUD_DEVOPS_BEGINNER_TOPICS } from './beginner/cloudDevOpsBasics';
import { enrichTopics } from './topicEnrichments';

export const MODULES_DATA: Module[] = [
  {
    id: 'm0-foundations',
    number: 0,
    title: 'Module 0: CS & Programming Foundations (0 → 1)',
    shortTitle: 'CS Foundations',
    description:
      'Programming basics, OOP from scratch, Big-O & core data structures, SQL/HTTP fundamentals, and Git/debugging workflows.',
    iconName: 'book',
    accentColor: '#EDEDEF',
    interviewWeight: 70,
    roiTier: 'Tier 0 (Foundations)',
    topics: FOUNDATIONS_TOPICS,
  },
  {
    id: 'm1-backend',
    number: 1,
    title: 'Module 1: Resume Deep-Dive (C# / ASP.NET Core / EF Core)',
    shortTitle: 'C# & .NET Internals',
    description:
      'CLR memory model, async/await state machine, DI lifetimes, ASP.NET Core middleware pipeline, EF Core internals, and JWT/OAuth2 auth.',
    iconName: 'server',
    accentColor: '#A1A1AA',
    interviewWeight: 95,
    roiTier: 'Tier 1 (80/20 Core)',
    topics: [...BACKEND_BEGINNER_TOPICS, ...enrichTopics(BACKEND_TOPICS)],
  },
  {
    id: 'm2-frontend',
    number: 2,
    title: 'Module 2: Frontend Architecture (React, TS, Redux, Performance)',
    shortTitle: 'React & Frontend',
    description:
      'React Fiber reconciliation, rendering optimization, state management trade-offs, TypeScript generics, and Core Web Vitals.',
    iconName: 'layout',
    accentColor: '#A1A1AA',
    interviewWeight: 85,
    roiTier: 'Tier 1 (80/20 Core)',
    topics: [...FRONTEND_BEGINNER_TOPICS, ...enrichTopics(FRONTEND_TOPICS)],
  },
  {
    id: 'm3-database',
    number: 3,
    title: 'Module 3: Database Internals & Optimization (SQL Server, Indexing, MongoDB)',
    shortTitle: 'DB Internals & SQL',
    description:
      'B+Tree indexing, clustered vs non-clustered lookups, execution plans, isolation levels, deadlocks, and MongoDB schema design.',
    iconName: 'database',
    accentColor: '#A1A1AA',
    interviewWeight: 92,
    roiTier: 'Tier 1 (80/20 Core)',
    topics: [...DATABASE_BEGINNER_TOPICS, ...enrichTopics(DATABASE_TOPICS)],
  },
  {
    id: 'm4-genai',
    number: 4,
    title: 'Module 4: GenAI & Agentic Systems (RAG, LangGraph, Prompt/Loop Engineering)',
    shortTitle: 'GenAI & Agents',
    description:
      'Production RAG pipelines, chunking/hybrid retrieval, LangGraph state machines, tool calling loops, guardrails, and evals.',
    iconName: 'sparkles',
    accentColor: '#A1A1AA',
    interviewWeight: 82,
    roiTier: 'Tier 2 (Differentiator)',
    topics: [...AI_BEGINNER_TOPICS, ...enrichTopics(AI_TOPICS)],
  },
  {
    id: 'm5-system-design',
    number: 5,
    title: 'Module 5: Missing 25+ LPA Gaps (System Design HLD, LLD, Distributed Systems)',
    shortTitle: 'HLD, LLD & Distributed',
    description:
      'Consistent hashing, Outbox pattern, idempotency, rate limiters, sharding, CAP/PACELC, and clean OOP/LLD machine coding.',
    iconName: 'network',
    accentColor: '#EDEDEF',
    interviewWeight: 98,
    roiTier: 'Tier 1 (80/20 Core)',
    topics: [...SYSTEM_DESIGN_BEGINNER_TOPICS, ...enrichTopics(SYSTEM_DESIGN_TOPICS)],
  },
  {
    id: 'm6-cloud',
    number: 6,
    title: 'Module 6: Cloud, DevOps & Production Readiness (Azure, Docker, K8s, CI/CD)',
    shortTitle: 'Cloud & Production',
    description:
      'Docker multi-stage builds, Kubernetes probes/HPA, Azure services, OpenTelemetry observability, and zero-downtime rollouts.',
    iconName: 'cloud',
    accentColor: '#A1A1AA',
    interviewWeight: 78,
    roiTier: 'Tier 2 (Differentiator)',
    topics: [...CLOUD_DEVOPS_BEGINNER_TOPICS, ...enrichTopics(CLOUD_DEVOPS_TOPICS)],
  },
  {
    id: 'm7-behavioral',
    number: 7,
    title: 'Module 7: Project Defense & Behavioral (Reference Templates)',
    shortTitle: 'Projects & Behavioral',
    description:
      'STAR-L templates adaptable to any resume: enterprise REST/SQL APIs, payment idempotency, multi-tenant SaaS, and agentic AI defense.',
    iconName: 'briefcase',
    accentColor: '#A1A1AA',
    interviewWeight: 88,
    roiTier: 'Tier 1 (80/20 Core)',
    topics: enrichTopics(PROJECT_DEFENSE_TOPICS),
  },
  {
    id: 'm9-python',
    number: 9,
    title: 'Module 9: Python Internals & Backend Modernization',
    shortTitle: 'Python Internals',
    description:
      'CPython refcounting & cyclic GC, GIL/asyncio concurrency, decorators/generators, FastAPI + .NET integration, and pytest mocking.',
    iconName: 'terminal',
    accentColor: '#A1A1AA',
    interviewWeight: 80,
    roiTier: 'Tier 2 (Differentiator)',
    topics: [...PYTHON_BEGINNER_TOPICS, ...enrichTopics(PYTHON_TOPICS)],
  },
];

export const RESUME_GAP_MATRIX: ResumeGapItem[] = [
  {
    id: 'gap-1',
    domain: 'C# & ASP.NET Core',
    onResume: 'Built REST APIs with ASP.NET Core & EF Core',
    interviewerExpects: 'DI captive dependencies, async state machine, thread-pool starvation, AsNoTracking & N+1 elimination',
    gapSeverity: 'Critical',
    linkedModuleId: 'm1-backend',
    linkedTopicId: 'dotnet-di-middleware',
  },
  {
    id: 'gap-2',
    domain: 'Databases & SQL',
    onResume: 'SQL Server schemas, queries & MongoDB integration',
    interviewerExpects: 'B+Tree internals, covering indexes, SARGability, isolation levels, and deadlock resolution',
    gapSeverity: 'Critical',
    linkedModuleId: 'm3-database',
    linkedTopicId: 'sql-btree-indexing',
  },
  {
    id: 'gap-3',
    domain: 'System Design (HLD/LLD)',
    onResume: 'Full-stack feature delivery & project architecture',
    interviewerExpects: 'Outbox pattern, idempotency keys, caching stampede prevention, rate limiters, SOLID/LLD patterns',
    gapSeverity: 'Critical',
    linkedModuleId: 'm5-system-design',
    linkedTopicId: 'transactional-outbox',
  },
  {
    id: 'gap-4',
    domain: 'Frontend Performance',
    onResume: 'React, TypeScript & Redux dashboards',
    interviewerExpects: 'Fiber reconciliation, stale closures, memoization trade-offs, virtualization & Core Web Vitals',
    gapSeverity: 'High',
    linkedModuleId: 'm2-frontend',
    linkedTopicId: 'react-fiber-renders',
  },
  {
    id: 'gap-5',
    domain: 'GenAI & Agentic Systems',
    onResume: 'IntelliApply AI workflows & LLM API integration',
    interviewerExpects: 'Hybrid RAG (BM25 + vector + rerank), bounded tool loops, hallucination evals & latency budgets',
    gapSeverity: 'High',
    linkedModuleId: 'm4-genai',
    linkedTopicId: 'rag-agentic-overview',
  },
  {
    id: 'gap-6',
    domain: 'Cloud & Production Ops',
    onResume: 'Cloud deployment & container basics',
    interviewerExpects: 'Liveness vs readiness probes, multi-stage Docker, OpenTelemetry tracing & zero-downtime CI/CD',
    gapSeverity: 'Medium',
    linkedModuleId: 'm6-cloud',
    linkedTopicId: 'k8s-probes-docker',
  },
];

export const PARETO_BREAKDOWN: ParetoItem[] = [
  {
    pillar: 'HLD / Distributed',
    effortPercent: 25,
    interviewRoiPercent: 95,
    whyItMatters: 'Round-decider for 25+ LPA offers; tests trade-off reasoning at scale.',
    priorityModuleId: 'm5-system-design',
  },
  {
    pillar: 'C# / .NET Core',
    effortPercent: 20,
    interviewRoiPercent: 90,
    whyItMatters: 'Primary resume stack; deep internals instantly separate seniors from juniors.',
    priorityModuleId: 'm1-backend',
  },
  {
    pillar: 'SQL & Indexing',
    effortPercent: 15,
    interviewRoiPercent: 88,
    whyItMatters: 'Compact syllabus with massive leverage across backend & system design rounds.',
    priorityModuleId: 'm3-database',
  },
  {
    pillar: 'Project Defense',
    effortPercent: 10,
    interviewRoiPercent: 85,
    whyItMatters: 'Direct multiplier in Hiring Manager & Bar Raiser rounds.',
    priorityModuleId: 'm7-behavioral',
  },
  {
    pillar: 'React & TS',
    effortPercent: 12,
    interviewRoiPercent: 72,
    whyItMatters: 'Essential for full-stack loops focusing on render behavior & state.',
    priorityModuleId: 'm2-frontend',
  },
  {
    pillar: 'GenAI & RAG',
    effortPercent: 10,
    interviewRoiPercent: 70,
    whyItMatters: 'High-signal differentiator for modern product engineering teams.',
    priorityModuleId: 'm4-genai',
  },
  {
    pillar: 'Cloud & K8s',
    effortPercent: 8,
    interviewRoiPercent: 55,
    whyItMatters: 'Covers production readiness and operational maturity questions.',
    priorityModuleId: 'm6-cloud',
  },
];
