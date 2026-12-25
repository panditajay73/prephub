import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { AlertTriangle, Check, Copy, Maximize2, Minimize2, Code2 } from 'lucide-react';

let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, sans-serif',
    themeVariables: {
      darkMode: true,
      background: '#0A0A0B',
      primaryColor: '#141416',
      primaryTextColor: '#EDEDEF',
      primaryBorderColor: '#3F3F46',
      secondaryColor: '#111113',
      secondaryTextColor: '#D4D4D8',
      secondaryBorderColor: '#3F3F46',
      tertiaryColor: '#1A1A1D',
      tertiaryTextColor: '#EDEDEF',
      lineColor: '#71717A',
      textColor: '#EDEDEF',
      mainBkg: '#141416',
      nodeBorder: '#3F3F46',
      clusterBkg: '#111113',
      clusterBorder: '#262629',
      edgeLabelBackground: '#0A0A0B',
      actorBkg: '#141416',
      actorBorder: '#3F3F46',
      actorTextColor: '#EDEDEF',
      actorLineColor: '#3F3F46',
      signalColor: '#A1A1AA',
      signalTextColor: '#EDEDEF',
      noteBkgColor: '#1A1A1D',
      noteBorderColor: '#3F3F46',
      noteTextColor: '#EDEDEF',
    },
  });
  mermaidInitialized = true;
}

interface MermaidDiagramProps {
  chart: string;
  title?: string;
  caption?: string;
  keyInsights?: string[];
}

export function MermaidDiagram({ chart, title, caption, keyInsights }: MermaidDiagramProps) {
  const reactId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    initMermaid();

    async function renderChart() {
      try {
        setError(null);
        const renderId = `mermaid-${reactId}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(renderId, chart.trim());
        if (!cancelled) {
          setSvg(renderedSvg);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram');
        }
      }
    }

    void renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, reactId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(chart.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in insecure contexts
    }
  };

  return (
    <div
      className={`rounded-lg border border-[#262629] bg-[#141416] overflow-hidden ${
        expanded ? 'fixed inset-4 z-50 flex flex-col bg-[#0A0A0B]' : ''
      }`}
    >
      {(title || caption) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div>
            {title && <h4 className="text-sm font-semibold text-slate-100">{title}</h4>}
            {caption && <p className="text-xs text-slate-400 mt-0.5">{caption}</p>}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSource((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-indigo-500/60 hover:text-white transition"
              title="Toggle Mermaid source"
            >
              <Code2 className="h-3.5 w-3.5" />
              {showSource ? 'Diagram' : 'Source'}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-indigo-500/60 hover:text-white transition"
              title="Copy Mermaid definition"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800/70 p-1 text-slate-300 hover:border-indigo-500/60 hover:text-white transition"
              title={expanded ? 'Exit fullscreen' : 'Expand diagram'}
            >
              {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      )}

      <div className={`p-4 overflow-auto ${expanded ? 'flex-1 flex items-center justify-center' : ''}`}>
        {showSource ? (
          <pre className="w-full rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs font-mono text-slate-300 overflow-x-auto">
            {chart.trim()}
          </pre>
        ) : error ? (
          <div className="rounded-md border border-rose-500/40 bg-rose-950/25 p-4 text-sm text-rose-200 space-y-2">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              Diagram render error (showing raw source)
            </div>
            <p className="text-xs text-rose-300/90 font-mono">{error}</p>
            <pre className="rounded border border-[#262629] bg-[#0A0A0B] p-3 text-xs font-mono text-[#8E8E93] overflow-x-auto">
              {chart.trim()}
            </pre>
          </div>
        ) : svg ? (
          <div
            className="mermaid-output w-full flex justify-center"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="flex h-40 items-center justify-center text-xs text-slate-500">
            Rendering architecture diagram...
          </div>
        )}
      </div>

      {keyInsights && keyInsights.length > 0 && (
        <div className="border-t border-slate-800 bg-slate-950/60 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-1.5">
            Key Visual Takeaways
          </p>
          <ul className="space-y-1">
            {keyInsights.map((insight, idx) => (
              <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
