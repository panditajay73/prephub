import type { Topic } from '../types/study';

export const FRONTEND_TOPICS: Topic[] = [
  {
    id: 'react-fiber-renders',
    moduleId: 'm2-frontend',
    title: 'React Rendering, Fiber Architecture & Memoization Trade-offs',
    subtitle:
      'Render vs Commit phases, Fiber linked-list scheduling, reconciliation keys, and when NOT to use React.memo / useMemo / useCallback.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['react', 'fiber', 'reconciliation', 'memoization', 'keys'],
    theory: {
      summary:
        'React 18 decouples rendering (computing Fiber tree diffs interruptibly) from committing (applying DOM mutations synchronously). Understanding reference equality and component composition fixes 90% of wasted re-renders without drowning code in memo hooks.',
      sections: [
        {
          heading: 'Fiber Architecture: Render Phase vs Commit Phase',
          content:
            'Legacy stack reconcilers blocked the main thread recursively until the whole tree finished. Fiber represents every component as a linked-list node (`child`, `sibling`, `return`) so React can pause, yield to urgent input, and resume work.',
          bulletPoints: [
            'Render Phase (pure, interruptible): calls component functions, builds workInProgress Fiber tree, diffs against current tree using heuristics: different element type = unmount & rebuild; same type = update props.',
            'Commit Phase (synchronous, uninterruptible): mutates the real DOM, runs `useLayoutEffect` synchronously before browser paint, and schedules `useEffect` asynchronously AFTER paint.',
            'Keys give siblings stable identity across reorders/insertions. Using array index as key causes React to reuse the wrong DOM inputs/state when items are spliced.',
          ],
        },
        {
          heading: 'Memoization: When It Helps vs When It Hurts',
          content:
            '`React.memo`, `useMemo`, and `useCallback` are NOT free — each stores extra dependency arrays, retains closures in memory, and runs `Object.is` comparisons on every render.',
          bulletPoints: [
            'Before adding `React.memo`, prefer **structural fixes**: push state down to leaf components, or pass `{children}` so parent state updates never re-render static children.',
            'DO use `useMemo` for genuinely expensive computations (filtering/sorting 5,000+ rows) OR preserving reference identity passed into a `React.memo` child / `useEffect` dependency.',
            'DON’T wrap trivial primitives (`const label = useMemo(() => a + b, [a, b])`) — comparison overhead exceeds the addition!',
          ],
          callout: {
            type: 'mental-model',
            title: 'Golden Rule of React Re-renders',
            text: 'A re-render in React does NOT mean a real DOM repaint! It means calling your JS function to diff Fibers. Fix slow renders proven by React DevTools Profiler — don’t memoize blindly.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-react-fiber-phases',
        title: 'React 18 Fiber Double-Buffering: Render vs Commit',
        caption: 'Urgent typing events can interrupt a low-priority transition during Render, never during Commit.',
        mermaid: `flowchart LR
  U["setState / Urgent Input"] --> R["Render Phase: Build workInProgress Fiber"]
  R --> Y{"Higher Priority Event?"}
  Y -->|Yes| R
  Y -->|No| C["Commit Phase: Swap Current Tree & Patch DOM"]
  C --> LE["useLayoutEffect (Sync Pre-Paint)"]
  LE --> P["Browser Paint"]
  P --> E["useEffect (Async Post-Paint)"]`,
        keyInsights: [
          'Never trigger side effects or mutate external objects during Render — React may invoke it twice (StrictMode) or discard it.',
          'useLayoutEffect prevents visual flicker for DOM measurements (tooltips/scroll) but delays paint.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-react-memo-structure',
        scenario: 'Typing in a search input slows down a 500-row dashboard table',
        junior: {
          title: 'Top-Level State + Broken Inline Props + Index Key',
          language: 'tsx',
          code: `export function Dashboard({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState('');
  // Re-renders HeavyTable on EVERY keystroke!
  // Inline object defeats React.memo anyway!
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <HeavyTable
        rows={rows}
        options={{ dense: true }} // New reference every render!
      />
    </>
  );
}`,
          complexityOrImpact: '500-row diff on every keystroke · Janky INP (>200ms)',
          annotations: [
            'Holding ephemeral input state next to HeavyTable forces full subtree re-render.',
            'options={{ dense: true }} creates a new object reference, breaking shallow React.memo.',
          ],
        },
        senior: {
          title: 'Push State Down + useDeferredValue + Stable Key',
          language: 'tsx',
          code: `const TABLE_OPTIONS = { dense: true } as const; // Stable module reference

export function Dashboard({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const visibleRows = useMemo(
    () => rows.filter((r) => r.name.toLowerCase().includes(deferredQuery.toLowerCase())),
    [rows, deferredQuery]
  );

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <HeavyTableMemo rows={visibleRows} options={TABLE_OPTIONS} />
    </>
  );
}`,
          complexityOrImpact: 'Responsive 60fps typing · Zero wasted HeavyTable diffs',
          annotations: [
            'useDeferredValue keeps input urgent while deferring expensive table filtering.',
            'Use stable row.id keys inside HeavyTable so reconciliation preserves DOM state.',
          ],
        },
        keyTakeaway:
          'Prefer state colocation, children composition, and React 18 concurrent primitives (`useDeferredValue`) before reaching for `useMemo`/`useCallback`.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'React reconciles updates in two phases using its Fiber tree: an interruptible Render phase to diff changes and a synchronous Commit phase to patch the DOM — so stable keys and smart state placement matter more than sprinkling useMemo everywhere.',
      underTheHood:
        'Each Fiber node is a JS object linked via child/sibling/return pointers, enabling double-buffered updates and concurrent yielding. Shallow equality checks in React.memo fail whenever inline objects/functions produce new references each render.',
      tradeOff:
        'Memoization trades extra memory and dependency comparison CPU for skipped child renders; measure with React Profiler before memoizing cheap components.',
      resumeExample: {
        project: 'CollabBox & Frontend Dashboards',
        story:
          'In CollabBox’s collaborative workspace UI where live updates streamed frequently, isolating fast-changing editor/cursor state from static navigation panels and keying list items by stable backend IDs kept typing smooth without sluggish full-page re-renders.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-fe-1',
        question: 'If you pass a JSX prop `<Card><HeavyChart /></Card>`, does toggling state inside Card re-render HeavyChart?',
        interviewerIntent: 'Tests composition-based optimization understanding.',
        winningAnswer:
          'No! Because `<HeavyChart />` was created by Card’s parent, its React element reference stays identical across Card’s internal state updates, so React bails out of re-rendering it automatically without React.memo.',
        redFlag: 'Saying "Yes, every child inside Card always re-renders."',
      },
      {
        id: 'trap-fe-2',
        question: 'Why does React warn against calling hooks inside `if` statements or loops?',
        interviewerIntent: 'Fiber linked-list hook storage.',
        winningAnswer:
          'React stores hook states in a positional linked list (`memoizedState`) attached to the Fiber node without string keys. Conditional hooks shift the indices between renders, pairing state with the wrong hook.',
        redFlag: 'Giving a vague "just a linting rule" answer.',
      },
      {
        id: 'trap-fe-3',
        question: 'Why can `key={index}` cause a subtle checkbox or input bug when deleting the first row?',
        interviewerIntent: 'Real reconciliation bug scenario.',
        winningAnswer:
          'When row 0 is removed, row 1 shifts to index 0. React sees key=0 still exists and reuses row 0’s uncontrolled DOM node (keeping its checked/input state) while updating text props — leaking old state into the wrong item.',
        redFlag: 'Saying "index keys only hurt performance, never correctness."',
      },
    ],
  },
  {
    id: 'state-management-scale',
    moduleId: 'm2-frontend',
    title: 'State Management at Scale (Context vs Redux Toolkit vs React Query)',
    subtitle:
      'Client state vs server cache, Context re-render cascades, RTK slices & memoized Reselect selectors, and TanStack Query invalidation.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['redux-toolkit', 'context-api', 'react-query', 'reselect', 'state'],
    theory: {
      summary:
        'Most bloated React apps confuse **Server State** (async API data owned by the backend) with **Client UI State** (modals, theme, drafts). Combining TanStack Query for server cache with lean Redux Toolkit/Zustand or split Context for UI state cuts boilerplate by 70%.',
      sections: [
        {
          heading: 'Context API Pitfall: Broadcast Re-render Cascade',
          content:
            'Context is a dependency injection mechanism — NOT a subscription-based state manager. Whenever the Provider’s `value` object changes, **every** component calling `useContext` re-renders, even if it only reads `theme` while `notificationsCount` changed.',
          bulletPoints: [
            'Good for low-frequency globals: theme, locale, authenticated user profile.',
            'Mitigate by splitting contexts (`UserStateContext` + `UserDispatchContext`) and memoizing provider values.',
            'Never put rapidly changing search/cursor/API lists into one giant AppContext.',
          ],
        },
        {
          heading: 'Redux Toolkit (RTK) + Reselect',
          content:
            'RTK uses Immer under the hood so "mutating" reducer code compiles cleanly to immutable updates. Unlike Context, `useSelector` subscribes to a slice and only re-renders when the selected return value changes by strict `===`.',
          bulletPoints: [
            'Derived selectors returning `.filter()`/`.map()` allocate a new array every call — wrap them in `createSelector` (Reselect) to memoize and stop infinite re-renders!',
            'Use Redux Toolkit when you have complex interdependent client workflows, undo/redo, or strong Redux DevTools time-travel debugging needs.',
          ],
        },
        {
          heading: 'React Query / TanStack Query (Server State)',
          content:
            'API data requires caching, background refetching, deduplication, stale-while-revalidate, retries, and optimistic updates — re-implementing these in Redux thunks creates hundreds of brittle `isLoading`/`error` flags.',
          callout: {
            type: 'mental-model',
            title: '25+ LPA Architecture Rule',
            text: 'Server state → TanStack Query (or RTK Query). Complex global client state → Redux Toolkit / Zustand. Low-frequency app config → Context. URL filters/pagination → Search Params!',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-state-decision',
        title: 'Right-Tool State Classification Tree',
        caption: 'Separating server cache, URL state, local state, and global UI state eliminates unnecessary Redux bloat.',
        mermaid: `flowchart TD
  S["New Piece of State"] --> URL{"Shareable / Bookmarkable Filter or Page?"}
  URL -->|Yes| Params["URL Search Params (?page=2&sort=asc)"]
  URL -->|No| Srv{"Owned by Backend API?"}
  Srv -->|Yes| RQ["TanStack Query / RTK Query (Cache + SWR)"]
  Srv -->|No| Local{"Only 1 Component Subtree Needs It?"}
  Local -->|Yes| US["useState / useReducer"]
  Local -->|No| Freq{"Changes Frequently or Complex Logic?"}
  Freq -->|No| Ctx["Split React Context (Theme / Auth)"]
  Freq -->|Yes| RTK["Redux Toolkit (Slices + Reselect) / Zustand"]`,
        keyInsights: [
          'Moving search/pagination state into URL params fixes browser Back button & link sharing for free.',
          'RTK Query gives you TanStack-like server caching inside existing Redux apps.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-state-rtk-query',
        scenario: 'Fetching, caching & avoiding Context cascade for an Orders page',
        junior: {
          title: 'Mega Context + Manual useEffect Fetch (No Race Guard)',
          language: 'tsx',
          code: `// Every update to notifications re-renders ALL orders consumers!
const AppCtx = createContext<any>(null);

function Orders() {
  const { setOrders, orders, setLoading } = useContext(AppCtx);
  useEffect(() => {
    setLoading(true);
    // BUG: Race condition if component unmounts or filter changes fast
    // BUG: No cache, no dedupe, no retry
    fetch('/api/orders').then(r => r.json()).then(d => {
      setOrders(d);
      setLoading(false);
    });
  }, []);
  return <div>{orders.length}</div>;
}`,
          complexityOrImpact: 'Broadcast re-renders · Stale race responses · Boilerplate flags',
          annotations: [
            'If 2 components call fetch simultaneously, API gets hit twice.',
            'No AbortController or stale-response guard.',
          ],
        },
        senior: {
          title: 'TanStack Query (Server State) + Memoized RTK Selector',
          language: 'tsx',
          code: `// Server state: automatic dedupe, caching, retries, abort signal
export function useOrders(status: OrderStatus) {
  return useQuery({
    queryKey: ['orders', status],
    queryFn: ({ signal }) => fetchOrders(status, signal),
    staleTime: 30_000,
  });
}

// Client derived state: memoized selector prevents wasted re-renders
const selectFilteredIds = createSelector(
  [(s: RootState) => s.ui.items, (_: RootState, tag: string) => tag],
  (items, tag) => items.filter((i) => i.tag === tag).map((i) => i.id)
);`,
          complexityOrImpact: 'Request dedupe · Zero race bugs · Fine-grained subscriptions',
          annotations: [
            'signal cancels superseded in-flight HTTP calls cleanly.',
            'createSelector keeps array reference identical until inputs change.',
          ],
        },
        keyTakeaway:
          'Never use Context as a high-frequency store, never hand-roll API caches in useEffect, and memoize derived Redux selectors with Reselect.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'I split state by ownership: TanStack Query / RTK Query for server cache, URL params for filters/pagination, Redux Toolkit or Zustand for complex client workflows, and split Context only for low-frequency config like theme or locale.',
      underTheHood:
        'React Context lacks selector subscriptions — changing any field in the provider value re-renders every consumer subtree. Redux Toolkit solves this with `useSelector` reference checks and Immer-powered immutable slices, while TanStack Query handles stale-while-revalidate caching, request deduplication, and race-condition cancellation.',
      tradeOff:
        'Redux Toolkit adds structured indirection and action boilerplate that feels heavy for small apps, yet shines in large teams needing predictable state transitions, middleware, and DevTools audit trails.',
      resumeExample: {
        project: 'CollabBox & Enterprise React Dashboards',
        story:
          'Across React + TypeScript dashboards, separating asynchronous API state from local/Redux UI state eliminated repetitive loading/error reducer boilerplate and prevented unrelated header/sidebar re-renders when table data refreshed.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-state-1',
        question: 'If you wrap a Context consumer in `React.memo`, does it stop re-rendering when an unrelated field in that Context changes?',
        interviewerIntent: 'Exposes a super common misconception.',
        winningAnswer:
          'No! `React.memo` only guards against prop/parent re-renders. Context updates bypass `React.memo` and force every consuming component to re-render regardless.',
        redFlag: 'Thinking React.memo blocks Context updates.',
      },
      {
        id: 'trap-state-2',
        question: 'Why does `useSelector(state => state.items.filter(...))` log a warning and degrade performance in RTK v2?',
        interviewerIntent: 'Reference equality selector contract.',
        winningAnswer:
          '`.filter()` allocates a brand-new array reference on every store dispatch, so strict `===` comparison fails every time and forces a re-render even when items didn’t change. Wrap in `createSelector`.',
        redFlag: 'Ignoring selector stability warnings.',
      },
      {
        id: 'trap-state-3',
        question: 'How do you handle an optimistic update rollback if a PATCH API fails in React Query?',
        interviewerIntent: 'Real UX polish under unreliable networks.',
        winningAnswer:
          'In `onMutate`, cancel in-flight queries, snapshot the previous cache value, optimistically update the cache, return `{ previous }`. In `onError`, restore `context.previous`; in `onSettled`, invalidate the query to sync with server truth.',
        redFlag: 'Optimistically mutating state without a rollback snapshot.',
      },
    ],
  },
  {
    id: 'browser-web-performance',
    moduleId: 'm2-frontend',
    title: 'Browser Critical Rendering Path, Code Splitting & Core Web Vitals',
    subtitle:
      'DOM/CSSOM → Layout → Paint → Composite, bundle splitting, debounce vs throttle, and optimizing LCP, INP & CLS.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['web-perf', 'core-web-vitals', 'lcp', 'inp', 'cls', 'debounce'],
    theory: {
      summary:
        'Browsers turn HTML/CSS/JS into pixels via the Critical Rendering Path. Fast 25+ LPA frontends minimize render-blocking JS, animate only compositor properties (`transform`/`opacity`), and engineer directly against LCP, INP, and CLS.',
      sections: [
        {
          heading: 'Critical Rendering Path & Avoiding Layout Thrashing',
          content:
            'DOM + CSSOM combine into the Render Tree → Layout (geometry) → Paint (pixels) → Composite (GPU layers).',
          bulletPoints: [
            'Animating `top`, `left`, `width`, or `height` triggers expensive Layout + Paint on every frame (60Hz jank). Animate `transform` and `opacity` instead — they run straight on the GPU compositor thread!',
            'Layout Thrashing: interleaving DOM reads (`offsetHeight`) and writes (`style.width = ...`) inside a loop forces synchronous reflow on every iteration. Batch reads first, then writes.',
            'JS `<script>` without `defer`/`async` blocks HTML parsing; CSS is render-blocking.',
          ],
        },
        {
          heading: 'Core Web Vitals (2024+ Metrics)',
          content:
            'Google replaced FID with **INP (Interaction to Next Paint)** to capture responsiveness across the entire session, not just the first click.',
          bulletPoints: [
            '**LCP (Largest Contentful Paint ≤ 2.5s)**: hero image/heading load speed. Fix with `fetchpriority="high"`, preloading hero image, WebP/AVIF, server caching/CDN, and eliminating huge JS bundles.',
            '**INP (Interaction to Next Paint ≤ 200ms)**: time from user tap/click to next painted frame. Fix by breaking long JS tasks (>50ms), virtualizing large lists, and using `useTransition` / debouncing.',
            '**CLS (Cumulative Layout Shift ≤ 0.1)**: unexpected jumps while loading. Fix by reserving explicit `width`/`height` or `aspect-ratio` on images, skeletons, and fonts (`font-display: swap`).',
          ],
        },
        {
          heading: 'Debounce vs Throttle',
          content:
            'Debounce waits until X ms of *silence* after the last event (ideal for autocomplete/search API calls). Throttle executes at most once every X ms during continuous events (ideal for scroll/resize/mouse-move telemetry).',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-crp-pipeline',
        title: 'Browser Critical Rendering Path & GPU Fast-Path',
        caption: 'Animating transform/opacity skips Layout and Paint, running purely on the Compositor thread.',
        mermaid: `flowchart LR
  HTML["HTML -> DOM"] --> RT["Render Tree"]
  CSS["CSS -> CSSOM"] --> RT
  RT --> L["Layout (Reflow)"]
  L --> P["Paint (Pixels)"]
  P --> C["Composite (GPU Layers)"]
  T["transform / opacity change"] -.->|"Skips Layout & Paint!"| C`,
        keyInsights: [
          'Code-split heavy routes (charts, PDF viewers, editors) via React.lazy + dynamic import() to shrink initial JS.',
          'Always reserve image/ad slot dimensions with aspect-ratio so CLS stays below 0.1.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fe-perf',
        scenario: 'Shipping a heavy analytics route & handling search input requests',
        junior: {
          title: 'Eager Monolithic Bundle & Unthrottled Search',
          language: 'tsx',
          code: `import { HugePdfViewer } from './HugePdfViewer'; // +1.4MB on landing page!

export function SearchBar({ onSearch }: { onSearch: (q: string) => void }) {
  // Fires an HTTP API call on EVERY single keystroke (no debounce / cancel)
  return (
    <>
      <img src="/hero.png" /> {/* Missing dimensions -> CLS jump! */}
      <input onChange={(e) => onSearch(e.target.value)} />
      {false && <HugePdfViewer />}
    </>
  );
}`,
          complexityOrImpact: 'Poor LCP (>4s) · CLS jump · Backend DDoS while typing',
          annotations: [
            'Bundling heavy dormant components destroys initial parse/compile time.',
            'Images without width/height push content down when loaded.',
          ],
        },
        senior: {
          title: 'Lazy Route Splitting + Debounce + Reserved Hero Dimensions',
          language: 'tsx',
          code: `const HugePdfViewer = lazy(() => import('./HugePdfViewer'));

export function SearchBar({ onSearch }: { onSearch: (q: string) => void }) {
  const [val, setVal] = useState('');
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => onSearch(val), 250);
    return () => window.clearTimeout(id); // Cancels prior pending call
  }, [val, onSearch]);

  return (
    <>
      <img src="/hero.avif" width={1200} height={630} fetchPriority="high" alt="Hero" />
      <input value={val} onChange={(e) => setVal(e.target.value)} />
      {showPdf && (
        <Suspense fallback={<div className="h-64 animate-pulse" />}>
          <HugePdfViewer />
        </Suspense>
      )}
    </>
  );
}`,
          complexityOrImpact: 'Tiny initial JS · Low LCP/CLS · Clean debounced search',
          annotations: [
            'cleanup function cancels stale timeouts so only the final pause triggers a call.',
            'fetchPriority="high" prioritizes hero LCP image over below-the-fold assets.',
          ],
        },
        keyTakeaway:
          'Shrink initial JS via route-level lazy splitting, reserve media dimensions for CLS, and keep interactions under 200ms INP.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'Web performance optimizes two goals: fast initial load (LCP + CLS via small split bundles and reserved image dimensions) and snappy runtime responsiveness (INP ≤ 200ms by avoiding long tasks and layout thrashing).',
      underTheHood:
        'During rendering, changing layout properties like `width`/`top` forces full Layout + Paint reflows on the main thread, whereas `transform` and `opacity` jump straight to GPU Compositing. Debouncing collapses burst events until silence; throttling enforces a steady cadence.',
      tradeOff:
        'Over-splitting tiny components creates dozens of extra HTTP waterfall requests; split at route boundaries and genuinely heavy leaf widgets (charts, editors, PDF viewers).',
      resumeExample: {
        project: 'IntelliApply & React SPA Builds',
        story:
          'Using Vite chunk splitting, debounced search inputs with request cancellation, and lazy-loading heavy dashboard views ensures fast first paint even on mobile networks.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-perf-1',
        question: 'What is the difference between `<script async>` and `<script defer>`?',
        interviewerIntent: 'Classic Critical Rendering Path check.',
        winningAnswer:
          'Both download in parallel without blocking HTML parsing. `async` executes immediately once downloaded (potentially pausing HTML parsing, order NOT guaranteed — good for analytics). `defer` executes in exact document order AFTER HTML parsing completes (ideal for app bundles).',
        redFlag: 'Saying async and defer execute at the same time.',
      },
      {
        id: 'trap-perf-2',
        question: 'How does debouncing alone still leave a race condition on search results?',
        interviewerIntent: 'Async UI correctness beyond simple debounce.',
        winningAnswer:
          'Even debounced, Request A ("re") can resolve SLOWER over the network than Request B ("react"), overwriting newer results with older ones. Pair debounce with `AbortController` or TanStack Query keys.',
        redFlag: 'Assuming a 300ms debounce guarantees response ordering.',
      },
      {
        id: 'trap-perf-3',
        question: 'What happens if you render 10,000 rows in a DOM table even with React.memo?',
        interviewerIntent: 'Virtualization awareness.',
        winningAnswer:
          'Memory, style recalc, and browser Layout cost scale with live DOM node count. Use list virtualization (e.g., TanStack Virtual / react-window) so only ~20–30 visible viewport rows exist in the DOM.',
        redFlag: 'Suggesting useMemo alone fixes a 10,000-node DOM bottleneck.',
      },
    ],
  },
  {
    id: 'typescript-deep-dive',
    moduleId: 'm2-frontend',
    title: 'TypeScript Deep Dive (Generics, Discriminated Unions, Utility Types & Narrowing)',
    subtitle:
      'Making illegal states unrepresentable, unknown vs any, exhaustive never checks, and reusable mapped/utility types.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['typescript', 'generics', 'discriminated-unions', 'narrowing', 'unknown'],
    theory: {
      summary:
        'TypeScript is a structural compile-time type system that erases entirely at runtime. Senior TS engineers use discriminated unions, generics, and `unknown` narrowing to make invalid runtime states impossible to compile.',
      sections: [
        {
          heading: 'unknown vs any (And Why any Spreads Like a Virus)',
          content:
            '`any` turns off the type checker completely — passing an `any` value silently infects downstream variables and hides crashes until production.',
          bulletPoints: [
            '`unknown` is the type-safe top type: it accepts any value, BUT TypeScript forces you to narrow it (`typeof`, `instanceof`, `in`, or custom type predicate / Zod schema) before accessing properties.',
            'Always type `catch (err)` as `unknown` (`useUnknownInCatchVariables: true` in strict mode) and untrusted JSON API payloads as `unknown` before validating.',
          ],
        },
        {
          heading: 'Discriminated Unions & Exhaustiveness Checking',
          content:
            'Instead of optional flag soup (`{ loading?: boolean; error?: string; data?: User }`), model mutually exclusive states with a literal tag (`status: "idle" | "loading" | "success" | "error"`).',
          bulletPoints: [
            'Switching on `state.status` automatically narrows available properties inside each branch.',
            'Assigning the `default` branch to `const _exhaustive: never = state` triggers a **compile error** the moment someone adds a new union variant without handling it!',
          ],
        },
        {
          heading: 'Core Utility Types & Generics',
          content:
            'Generics preserve caller type relationships without duplication. Compose built-in utility types (`Partial<T>`, `Required<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `ReturnType<F>`) to derive DTOs from a single source of truth.',
          callout: {
            type: 'warning',
            title: 'Compile-Time Illusion',
            text: 'TypeScript interfaces disappear after `tsc` compiles to JS! Typing `res.json() as User` does NOT validate runtime payloads — pair with runtime validators (e.g., Zod) at trust boundaries.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-ts-narrowing',
        title: 'Trust Boundary Narrowing: Runtime JSON → Safe Domain Type',
        caption: 'unknown forces explicit runtime validation before entering strictly typed application code.',
        mermaid: `flowchart LR
  API["Raw HTTP JSON"] --> U["unknown (Unverified Boundary)"]
  U --> G["Type Guard / Zod.safeParse()"]
  G -->|Invalid| Err["Explicit Error Branch"]
  G -->|Valid| D["Discriminated Union State"]
  D --> Sw["switch (state.status)"]
  Sw --> N["default: const _: never = state"]`,
        keyInsights: [
          'Exhaustive `never` checks turn future enum/state additions into instant compile-time TODO lists.',
          'Type predicates (`x is User`) must perform real runtime checks — TypeScript trusts your predicate blindly!',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-ts-unions',
        scenario: 'Typing an async API state & generic fetch helper',
        junior: {
          title: 'Flag Soup + Unsafe any Cast',
          language: 'typescript',
          code: `interface AsyncState {
  loading?: boolean;
  error?: string;
  data?: any; // Virus: disables type checking downstream!
}

// Allows impossible state: { loading: true, error: '500', data: {...} }!
async function fetchJson(url: string): Promise<any> {
  const res = await fetch(url);
  return res.json();
}`,
          complexityOrImpact: 'Impossible state bugs · Silent undefined crashes in prod',
          annotations: [
            'Every consumer must defensively write `state.data?.user?.name` forever.',
            'Adding a new status won’t flag missing UI branches.',
          ],
        },
        senior: {
          title: 'Discriminated Union + Generic Constraint + Exhaustive never',
          language: 'typescript',
          code: `export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

export type UserUpdateDto = Partial<Pick<User, 'name' | 'avatarUrl'>>;

export function renderStatus<T>(state: AsyncState<T>): string {
  switch (state.status) {
    case 'idle': return 'Ready';
    case 'loading': return 'Loading...';
    case 'success': return JSON.stringify(state.data);
    case 'error': return state.message;
    default: {
      const _exhaustive: never = state;
      throw new Error(\`Unhandled state: \${String(_exhaustive)}\`);
    }
  }
}

export async function fetchJson<T>(
  url: string,
  validate: (input: unknown) => T
): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  const raw: unknown = await res.json();
  return validate(raw);
}`,
          complexityOrImpact: 'Illegal states unrepresentable · Runtime-safe boundary',
          annotations: [
            'Inside case "success", `state.data` is guaranteed present and typed as T.',
            'Partial<Pick<...>> derives DTOs safely without duplicating fields.',
          ],
        },
        keyTakeaway:
          'Model mutually exclusive states with discriminated unions + `never` exhaustiveness, replace `any` with `unknown`, and validate external JSON at runtime.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'Great TypeScript eliminates entire classes of bugs at compile time using discriminated unions, strict `unknown` narrowing, generics, and utility types — while remembering to validate untrusted API boundaries at runtime since types erase.',
      underTheHood:
        'TypeScript is structurally typed (duck typing checked at compile time). Narrowing tracks control-flow analysis across `switch`, `typeof`, `in`, and literal discriminants, shrinking a union until only `never` remains in the default branch.',
      tradeOff:
        'Overly clever recursive conditional types slow IDE autocomplete and make compiler errors unreadable for teammates; reserve type gymnastics for shared library helpers and keep app code crystal clear.',
      resumeExample: {
        project: '25+ LPA Prep Hub & TypeScript Frontends',
        story:
          'Across React/TS apps I model API responses, form states, and module schemas with strict TypeScript discriminated unions and derived utility types (`Pick`, `Omit`, `Partial`) so refactors surface every broken call site immediately during `tsc`.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-ts-1',
        question: 'If `const data = await res.json() as User` compiles cleanly, what happens if the backend renames `fullName` to `name`?',
        interviewerIntent: 'Tests understanding of type erasure.',
        winningAnswer:
          'Type assertions (`as User`) emit zero runtime code. Compilation passes, and `data.fullName` silently becomes `undefined` at runtime. Always parse untrusted JSON through a runtime guard/schema (e.g., Zod) or contract codegen (OpenAPI).',
        redFlag: 'Thinking `as User` validates JSON shape automatically.',
      },
      {
        id: 'trap-ts-2',
        question: 'Difference between `interface` and `type` in TypeScript?',
        interviewerIntent: 'Nuanced TS knowledge beyond "same thing".',
        winningAnswer:
          '`interface` supports declaration merging (useful for augmenting third-party types) and slightly faster compiler caching on object shapes. `type` is required for unions, intersections, tuples, primitives, and mapped/conditional types.',
        redFlag: 'Saying there is zero difference between them.',
      },
      {
        id: 'trap-ts-3',
        question: 'Why does `keyof typeof MY_OBJ` often beat duplicating a string union manually?',
        interviewerIntent: 'Single-source-of-truth habit.',
        winningAnswer:
          'Pairing `as const` with `keyof typeof` (or `(typeof ARR)[number]`) derives the exact literal union directly from the runtime constant object, guaranteeing compile-time types never drift from runtime keys.',
        redFlag: 'Hardcoding identical keys in both an enum/union and a lookup map.',
      },
    ],
  },
];
