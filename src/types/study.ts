export type MasteryStatus = 'not_started' | 'in_progress' | 'mastered';

export type InterviewFrequency = 'Must-Know' | 'High' | 'Medium';

export type StudyLevel = 'Beginner' | 'Intermediate' | 'Advanced (25+ LPA)';

export type CodeLanguage =
  | 'csharp'
  | 'typescript'
  | 'tsx'
  | 'sql'
  | 'python'
  | 'javascript'
  | 'json'
  | 'yaml'
  | 'bash';

export interface CodeSnippet {
  title: string;
  language: CodeLanguage;
  code: string;
  annotations?: string[];
  complexityOrImpact?: string;
}

export interface CodeComparison {
  id: string;
  scenario: string;
  junior: CodeSnippet;
  senior: CodeSnippet;
  keyTakeaway: string;
}

export interface InterviewScript {
  directAnswer: string;
  underTheHood: string;
  tradeOff: string;
  resumeExample: {
    project: string;
    story: string;
  };
  elevatorPitchDuration?: string;
}

export interface TrapQuestion {
  id: string;
  question: string;
  interviewerIntent: string;
  winningAnswer: string;
  redFlag: string;
}

export interface DiagramDefinition {
  id: string;
  title: string;
  caption: string;
  mermaid: string;
  keyInsights?: string[];
}

export interface TradeOffChartPoint {
  label: string;
  latencyMs: number;
  throughputRps: number;
  note?: string;
}

export interface TheorySection {
  heading: string;
  content: string;
  bulletPoints?: string[];
  callout?: {
    type: 'insight' | 'warning' | 'mental-model';
    title: string;
    text: string;
  };
}

export interface VideoResource {
  title: string;
  channel: string;
  url: string;
  duration?: string;
  popularityRank?: number; // 1 = Most popular / highest ROI
  viewsEstimate?: string;  // e.g., "2.4M views", "850K views"
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface TopicFoundations {
  mentalModel: string;
  coreSyntax: string;
  commonMistake: string;
}

export interface VisualWalkthrough {
  title: string;
  analogy: string;
  steps: string[];
}

export interface ConceptBlockData {
  whatItIs: string;
  whyItMatters: string;
  keyTakeaway: string;
}

export interface StepFlowItem {
  step: string;
  title: string;
  detail: string;
}

export interface StepFlowData {
  title?: string;
  steps: StepFlowItem[];
}

export interface ComparisonRow {
  criterion: string;
  optionA: string;
  optionB: string;
}

export interface ComparisonGridData {
  title?: string;
  optionALabel: string;
  optionBLabel: string;
  rows: ComparisonRow[];
}

export interface MetricChartSeries {
  key: string;
  label: string;
  color?: string;
}

export interface MetricChartData {
  title: string;
  subtitle?: string;
  type: 'bar' | 'line';
  xKey?: string;
  unit?: string;
  logScale?: boolean;
  series: MetricChartSeries[];
  data: Record<string, string | number>[];
}

export interface TldrStripData {
  metric: string;
  useCase: string;
  frequency?: string;
  level?: string;
}

export interface Topic {
  id: string;
  moduleId: string;
  title: string;
  subtitle: string;
  frequency: InterviewFrequency;
  level?: StudyLevel;
  estimatedMinutes: number;
  tags: string[];
  tldr?: TldrStripData;
  conceptBlock?: ConceptBlockData;
  stepFlow?: StepFlowData;
  comparison?: ComparisonGridData;
  metricChart?: MetricChartData;
  foundations?: TopicFoundations;
  theory: {
    summary: string;
    sections: TheorySection[];
  };
  diagrams: DiagramDefinition[];
  visualWalkthrough?: VisualWalkthrough;
  videoResources?: VideoResource[];
  tradeOffChart?: {
    title: string;
    description: string;
    data: TradeOffChartPoint[];
  };
  codeComparisons: CodeComparison[];
  interviewScript: InterviewScript;
  trapQuestions: TrapQuestion[];
}

export interface Module {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  iconName:
    | 'server'
    | 'layout'
    | 'database'
    | 'sparkles'
    | 'network'
    | 'cloud'
    | 'briefcase'
    | 'code'
    | 'terminal'
    | 'book';
  accentColor: string;
  interviewWeight: number; // 0-100 target benchmark for radar
  roiTier: 'Tier 0 (Foundations)' | 'Tier 1 (80/20 Core)' | 'Tier 2 (Differentiator)' | 'Tier 3 (Bonus)';
  topics: Topic[];
}

export interface ResumeGapItem {
  id: string;
  domain: string;
  onResume: string;
  interviewerExpects: string;
  gapSeverity: 'Critical' | 'High' | 'Medium';
  linkedTopicId: string;
  linkedModuleId: string;
}

export interface ParetoItem {
  pillar: string;
  effortPercent: number;
  interviewRoiPercent: number;
  whyItMatters: string;
  priorityModuleId: string;
}
