import type { StudyLevel, Topic, TopicFoundations, VideoResource, VisualWalkthrough } from '../types/study';

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

interface TopicEnrichment {
  level: StudyLevel;
  foundations?: TopicFoundations;
  videoResources: VideoResource[];
  visualWalkthrough?: VisualWalkthrough;
}

const ENRICHMENTS: Record<string, TopicEnrichment> = {
  // ===== Module 1: Backend (.NET / C#) =====
  'dotnet-di-middleware': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'Middleware is an airport security line (Passport check → Bag scan → Gate); DI is a parts desk that hands each controller the exact helper tools it asks for.',
      coreSyntax: 'builder.Services.AddScoped<IOrderRepo, OrderRepo>();',
      commonMistake: 'Registering `DbContext` as `Singleton` — sharing one database connection state across concurrent users.',
    },
    videoResources: [
      { title: 'Dependency Injection in ASP.NET Core Explained', channel: 'Nick Chapsas', url: yt('Nick Chapsas ASP.NET Core dependency injection lifetimes'), duration: '18 min', popularityRank: 1, viewsEstimate: '650K+ views', level: 'Beginner' },
      { title: 'ASP.NET Core Middleware Pipeline & Ordering', channel: 'Milan Jovanović', url: yt('Milan Jovanovic ASP.NET Core middleware pipeline'), duration: '15 min', popularityRank: 2, viewsEstimate: '420K+ views', level: 'Intermediate' },
      { title: 'Captive Dependency Bug & Fix in Production', channel: 'Nick Chapsas', url: yt('captive dependency ASP.NET Core service scope factory'), duration: '12 min', popularityRank: 3, viewsEstimate: '210K+ views', level: 'Advanced' },
    ],
  },
  'clr-memory-gc': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'Think of Stack as neat cafeteria trays (fast in/out per thread) and Heap as a big warehouse cleaned automatically by the Garbage Collector.',
      coreSyntax: 'using var stream = new FileStream(path, FileMode.Open);',
      commonMistake: 'Forgetting `using` on `FileStream`/`SqlConnection` and thinking the GC releases OS handles immediately.',
    },
    videoResources: [
      { title: '.NET Garbage Collection & Generations Explained', channel: 'Nick Chapsas', url: yt('Nick Chapsas .NET garbage collection memory'), duration: '20 min', popularityRank: 1, viewsEstimate: '540K+ views', level: 'Intermediate' },
      { title: 'Stack vs Heap & Boxing in C#', channel: 'Programming with Mosh / Nick Chapsas', url: yt('C# stack vs heap boxing unboxing'), duration: '14 min', popularityRank: 2, viewsEstimate: '380K+ views', level: 'Beginner' },
      { title: 'High-Performance ArrayPool & Span<T>', channel: 'Nick Chapsas', url: yt('Nick Chapsas ArrayPool Span memory LOH'), duration: '16 min', popularityRank: 3, viewsEstimate: '290K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: 120 KB Export Request Through the CLR Heap',
      analogy: 'Gen 0 is your desk sticky-note pad (wiped in milliseconds); LOH is the heavy freight warehouse (expensive to rearrange).',
      steps: [
        'Request starts: small DTOs allocate at the Gen 0 bump pointer in nanoseconds.',
        'Naive `new byte[120_000]` (>= 85 KB) skips Gen 0/1 completely and lands on uncompacted LOH.',
        '100 concurrent exports fragment LOH and trigger a costly Stop-The-World Gen 2 GC pause.',
        'With `ArrayPool<byte>.Shared.Rent()`, zero new LOH arrays allocate — Gen 0 cleans up DTOs in <1ms.',
      ],
    },
  },
  'async-threadpool-starvation': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: '`await` lets a waiter take other tables’ orders while the kitchen cooks — instead of staring frozen at the stove.',
      coreSyntax: 'var data = await _http.GetStringAsync(url, ct);',
      commonMistake: 'Calling `.Result` or `.Wait()` on a Task inside an ASP.NET Core controller.',
    },
    videoResources: [
      { title: 'Async / Await in C# Deep Dive', channel: 'Nick Chapsas', url: yt('Nick Chapsas async await state machine'), duration: '22 min', popularityRank: 1, viewsEstimate: '780K+ views', level: 'Intermediate' },
      { title: 'ThreadPool Starvation in ASP.NET Core', channel: 'Milan Jovanović', url: yt('ASP.NET Core ThreadPool starvation ValueTask'), duration: '16 min', popularityRank: 2, viewsEstimate: '250K+ views', level: 'Advanced' },
      { title: 'Task vs ValueTask Benchmark', channel: 'Nick Chapsas', url: yt('Nick Chapsas ValueTask vs Task'), duration: '13 min', popularityRank: 3, viewsEstimate: '310K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Why `.Result` Crashes High-RPS APIs',
      analogy: 'A waiter standing frozen at the kitchen window waiting for Soup #1 cannot seat Guests #2–#20.',
      steps: [
        'Kestrel receives 200 concurrent requests on an 8-core pod (MinThreads = 8).',
        'With `await`, Worker 1 fires SQL I/O and IMMEDIATELY serves Request #9.',
        'With `.Result`, all 8 workers freeze waiting for SQL — queue explodes to 15s timeouts while CPU sits idle at 15%.',
      ],
    },
  },
  'ef-core-internals': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'EF Core translates C# LINQ into SQL so you stay productive — but `AsNoTracking()` tells it "just read, don’t keep a photocopy of every row!"',
      coreSyntax: 'await _db.Orders.AsNoTracking().Select(o => o.Id).ToListAsync(ct);',
      commonMistake: 'Calling `.ToList()` BEFORE `.Where()` — dragging the entire table into RAM before filtering!',
    },
    videoResources: [
      { title: 'EF Core Performance Optimization Tips', channel: 'Milan Jovanović', url: yt('Milan Jovanovic EF Core performance AsNoTracking SplitQuery'), duration: '19 min', popularityRank: 1, viewsEstimate: '510K+ views', level: 'Intermediate' },
      { title: 'EF Core vs Dapper — When to Use Each', channel: 'Nick Chapsas', url: yt('Nick Chapsas EF Core vs Dapper'), duration: '15 min', popularityRank: 2, viewsEstimate: '460K+ views', level: 'Intermediate' },
    ],
  },
  'auth-jwt-oauth-rbac': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'A JWT is a digitally stamped festival wristband: guards verify the stamp locally without calling the ticket office every time.',
      coreSyntax: '[Authorize(Policy = "CanModifyRequest")]',
      commonMistake: 'Putting passwords/PII inside JWT payload (Base64URL is readable by anyone, NOT encrypted!).',
    },
    videoResources: [
      { title: 'OAuth 2.0, OIDC & JWT Explained Visually', channel: 'ByteByteGo', url: yt('ByteByteGo OAuth2 OIDC JWT explained'), duration: '15 min', popularityRank: 1, viewsEstimate: '1.8M+ views', level: 'Beginner' },
      { title: 'Refresh Token Rotation & Reuse Detection', channel: 'Milan Jovanović', url: yt('Milan Jovanovic JWT refresh token ASP.NET Core'), duration: '18 min', popularityRank: 2, viewsEstimate: '390K+ views', level: 'Intermediate' },
      { title: 'Policy & Resource-Based Auth in .NET', channel: 'Nick Chapsas', url: yt('ASP.NET Core policy resource based authorization'), duration: '14 min', popularityRank: 3, viewsEstimate: '220K+ views', level: 'Advanced' },
    ],
  },

  // ===== Module 2: Frontend (React / TS) =====
  'react-fiber-renders': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'React treats UI as a pure function of state (`UI = f(state)`): when state changes, it drafts the changes off-screen (Fiber) and patches only what actually differed.',
      coreSyntax: 'items.map(item => <Row key={item.id} item={item} />)',
      commonMistake: 'Using array index (`key={i}`) on lists where items get inserted, deleted, or reordered.',
    },
    videoResources: [
      { title: 'React Fiber & Virtual DOM Explained', channel: 'ByteByteGo / Web Dev Simplified', url: yt('React Fiber reconciliation virtual DOM explained'), duration: '16 min', popularityRank: 1, viewsEstimate: '1.4M+ views', level: 'Beginner' },
      { title: 'When NOT to Use React.memo / useMemo / useCallback', channel: 'Jack Herrington', url: yt('Jack Herrington useMemo useCallback React memo'), duration: '14 min', popularityRank: 2, viewsEstimate: '520K+ views', level: 'Intermediate' },
    ],
  },
  'state-management-scale': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Store API data in a smart cache (React Query), share URL filters in the address bar, and reserve Redux/Context strictly for UI state.',
      coreSyntax: 'const { data } = useQuery({ queryKey: ["orders"], queryFn });',
      commonMistake: 'Putting rapidly changing search text inside a giant top-level AppContext, re-rendering every component.',
    },
    videoResources: [
      { title: 'Redux Toolkit Crash Course & Modern Patterns', channel: 'Dave Gray / freeCodeCamp', url: yt('Redux Toolkit tutorial React Query comparison'), duration: '22 min', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Beginner' },
      { title: 'React Query vs Redux vs Context API', channel: 'Cosden Solutions', url: yt('React Query vs Redux Toolkit vs Context API'), duration: '17 min', popularityRank: 2, viewsEstimate: '430K+ views', level: 'Intermediate' },
    ],
  },
  'browser-web-performance': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Speed is two things: showing the main content quickly (LCP, no jumping CLS) and reacting immediately to clicks/typing (INP ≤ 200ms).',
      coreSyntax: 'const Heavy = lazy(() => import("./Heavy"));',
      commonMistake: 'Animating `width`/`top` (forces slow Layout reflow) instead of GPU-friendly `transform`/`opacity`.',
    },
    videoResources: [
      { title: 'Core Web Vitals Explained (LCP, INP, CLS)', channel: 'Chrome for Developers', url: yt('Core Web Vitals LCP INP CLS explained'), duration: '15 min', popularityRank: 1, viewsEstimate: '720K+ views', level: 'Beginner' },
      { title: 'Browser Critical Rendering Path Deep Dive', channel: 'Hussein Nasser / Fireship', url: yt('browser critical rendering path layout paint composite'), duration: '18 min', popularityRank: 2, viewsEstimate: '490K+ views', level: 'Intermediate' },
    ],
  },
  'typescript-deep-dive': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'TypeScript adds sticky labels that vanish after compiling — catching typos and missing branches in your editor before users ever see them.',
      coreSyntax: 'type State<T> = { status: "ok"; data: T } | { status: "err"; msg: string };',
      commonMistake: 'Using `any` to silence compiler errors — disabling safety across your entire app.',
    },
    videoResources: [
      { title: 'TypeScript Generics & Discriminated Unions', channel: 'Matt Pocock', url: yt('Matt Pocock TypeScript generics discriminated unions'), duration: '18 min', popularityRank: 1, viewsEstimate: '980K+ views', level: 'Intermediate' },
      { title: 'TypeScript Full Course for Beginners', channel: 'Programming with Mosh', url: yt('Programming with Mosh TypeScript tutorial'), duration: '1 hr', popularityRank: 2, viewsEstimate: '3.9M+ views', level: 'Beginner' },
    ],
  },

  // ===== Module 3: Database Internals =====
  'sql-btree-indexing': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'An index is a sorted book index at the back — jump straight to page 412 instead of flipping every page from 1 to 1,000.',
      coreSyntax: 'CREATE INDEX IX_Orders ON Orders (TenantId, CreatedAt) INCLUDE (Total);',
      commonMistake: 'Putting range columns (`CreatedAt`) before equality columns (`TenantId`) in composite indexes.',
    },
    videoResources: [
      { title: 'How Database Indexes (B+ Trees) Actually Work', channel: 'Hussein Nasser', url: yt('Hussein Nasser B+ tree database indexing'), duration: '24 min', popularityRank: 1, viewsEstimate: '1.2M+ views', level: 'Intermediate' },
      { title: 'Clustered vs Non-Clustered & Covering Indexes', channel: 'ByteByteGo', url: yt('ByteByteGo database indexing explained'), duration: '12 min', popularityRank: 2, viewsEstimate: '1.6M+ views', level: 'Beginner' },
      { title: 'Composite Index Column Ordering (ESR Rule)', channel: 'Use The Index Luke / Hussein', url: yt('SQL composite index column order covering include'), duration: '16 min', popularityRank: 3, viewsEstimate: '310K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Actual 3-Level B+Tree Lookup Trace (1M Rows)',
      analogy: 'Dictionary thumb-tabs jump directly to the word page instead of reading page 1 to 1,200.',
      steps: [
        'Level 1 (Root, RAM-cached): `(TenantId=7, CreatedAt=2026-06-01)` matches pointer slot #3.',
        'Level 2 (Intermediate, 1 read): binary search inside 8 KB page points to Leaf Page #4182.',
        'Level 3 (Leaf, 1 read): reads `OrderTotal` & `Status` straight from `INCLUDE` columns — **3 logical reads total**!',
        'Without `INCLUDE`, SQL jumps back to the Clustered B+Tree per row (500 rows = 1,500+ random reads!).',
      ],
    },
  },
  'sql-execution-plans': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'An Execution Plan is SQL’s GPS route showing whether it took the index highway (Seek) or drove down every neighborhood street (Scan).',
      coreSyntax: 'WHERE CreatedAt >= \'2026-01-01\' AND CreatedAt < \'2027-01-01\'',
      commonMistake: 'Writing `WHERE YEAR(CreatedAt) = 2026` — forcing SQL to run `YEAR()` on every single row.',
    },
    videoResources: [
      { title: 'Parameter Sniffing & SQL Execution Plans', channel: 'Brent Ozar', url: yt('Brent Ozar parameter sniffing execution plan'), duration: '24 min', popularityRank: 1, viewsEstimate: '480K+ views', level: 'Advanced' },
      { title: 'SQL Query Optimization Fundamentals', channel: 'Hussein Nasser', url: yt('Hussein Nasser SQL query optimization SARGable'), duration: '20 min', popularityRank: 2, viewsEstimate: '610K+ views', level: 'Intermediate' },
    ],
  },
  'sql-acid-isolation-locks': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'Transactions are all-or-nothing bank transfers; isolation levels control whether other people see half-finished transfers while you’re writing.',
      coreSyntax: 'UPDATE Products SET Stock = Stock - @q WHERE Id = @id AND Stock >= @q;',
      commonMistake: 'Adding `WITH (NOLOCK)` everywhere — silently skipping or duplicating rows during page splits.',
    },
    videoResources: [
      { title: 'ACID & Database Isolation Levels Explained', channel: 'Hussein Nasser', url: yt('Hussein Nasser ACID isolation levels MVCC'), duration: '28 min', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Intermediate' },
      { title: 'Deadlocks & Optimistic Concurrency Control', channel: 'ByteByteGo', url: yt('ByteByteGo database locking deadlocks'), duration: '12 min', popularityRank: 2, viewsEstimate: '820K+ views', level: 'Intermediate' },
    ],
  },
  'mongodb-vs-sql-server': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'SQL stores neat linked spreadsheets; MongoDB stores self-contained JSON folders. Keep bounded items inside the folder; split infinite lists into another drawer.',
      coreSyntax: '{ _id: "doc_1", recentComments: [...], commentCount: 14820 }',
      commonMistake: 'Pushing unbounded comments/logs into an embedded array until it crashes at the 16 MB BSON limit.',
    },
    videoResources: [
      { title: 'SQL vs NoSQL — Complete Comparison', channel: 'ByteByteGo / Fireship', url: yt('ByteByteGo SQL vs NoSQL MongoDB'), duration: '14 min', popularityRank: 1, viewsEstimate: '2.2M+ views', level: 'Beginner' },
      { title: 'Database Sharding & Replication Internals', channel: 'Hussein Nasser', url: yt('Hussein Nasser database sharding replication'), duration: '22 min', popularityRank: 2, viewsEstimate: '790K+ views', level: 'Advanced' },
    ],
  },

  // ===== Module 4: GenAI & Agentic Systems =====
  'rag-agentic-overview': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'RAG is giving an open-book exam: look up the exact right paragraphs first (Retrieval), then ask the LLM to answer strictly from them (Generation).',
      coreSyntax: 'fused_score = 1 / (60 + dense_rank) + 1 / (60 + bm25_rank)',
      commonMistake: 'Dumping 20 noisy chunks into the prompt and hoping the LLM ignores irrelevant text.',
    },
    videoResources: [
      { title: 'RAG Explained Simply + Hybrid Search & Reranking', channel: 'Krish Naik / LangChain', url: yt('RAG hybrid search BM25 RRF reranking explained'), duration: '22 min', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Intermediate' },
      { title: 'Intro to LLMs & Retrieval-Augmented Generation', channel: 'Andrej Karpathy / IBM', url: yt('Andrej Karpathy intro to large language models'), duration: '60 min', popularityRank: 2, viewsEstimate: '3.8M+ views', level: 'Beginner' },
      { title: 'Evaluating RAG with Faithfulness & Recall@K', channel: 'LangChain Official', url: yt('LangChain RAG evaluation RAGAS triad'), duration: '18 min', popularityRank: 3, viewsEstimate: '340K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Sample Query Trace Through IntelliApply RAG',
      analogy: 'Librarian grabs 50 plausible books fast (BM25 + Vectors), skims exact pages to pick top 5 (Reranker), then answers quoting them.',
      steps: [
        'Query: "Does the candidate have SQL Server indexing experience with measurable impact?" (`user_id=u_123`).',
        'BM25 hits exact token `"SQL Server"` (`#1`); Dense HNSW hits `"20% API optimization"` (`#2`).',
        'RRF fuses ranks (`1/(60+1) + 1/(60+2)`) → top-30 unique candidate chunks.',
        'Cross-Encoder scores `(query, chunk)` jointly → picks top-5 parent experience blocks → grounded answer!',
      ],
    },
  },
  'langgraph-agentic-workflows': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'A chain is a conveyor belt (can’t go back); LangGraph is a whiteboard flowchart where a Reviewer can send a sloppy draft back for up to 3 fixes.',
      coreSyntax: 'g.add_conditional_edges("reviewer", route_after_review)',
      commonMistake: 'Writing `while not done:` agent loops without `max_iterations` or token cost caps.',
    },
    videoResources: [
      { title: 'LangGraph Full Course: StateGraphs & Multi-Agents', channel: 'LangChain Official', url: yt('LangChain LangGraph full course stategraph'), duration: '35 min', popularityRank: 1, viewsEstimate: '890K+ views', level: 'Intermediate' },
      { title: 'Agentic AI Workflows & Guardrails', channel: 'Krish Naik', url: yt('Krish Naik LangGraph agentic AI tutorial'), duration: '24 min', popularityRank: 2, viewsEstimate: '640K+ views', level: 'Advanced' },
    ],
  },
  'llm-production-engineering': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'Treat every LLM call like a slow, pricey third-party payment API: cache repeats, validate JSON strictly, stream output, and never trust raw user text.',
      coreSyntax: 'response_format=ParsedJD, temperature=0.0, timeout=10.0',
      commonMistake: 'Concatenating scraped Job Descriptions straight inside the `system` prompt (prompt injection!).',
    },
    videoResources: [
      { title: 'LLM System Design: Caching, Routing & Latency', channel: 'ByteByteGo', url: yt('ByteByteGo LLM system design caching routing'), duration: '16 min', popularityRank: 1, viewsEstimate: '720K+ views', level: 'Advanced' },
      { title: 'Prompt Injection Defense & Structured Outputs', channel: 'LangChain / Fireship', url: yt('LLM prompt injection defense structured outputs'), duration: '14 min', popularityRank: 2, viewsEstimate: '410K+ views', level: 'Intermediate' },
    ],
  },

  // ===== Module 5: System Design & Distributed Systems =====
  'hld-blueprint-estimation': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'Always ask "how big?" before drawing boxes — `1 day ≈ 100,000 seconds`, so dividing daily traffic by `10^5` gives instant RPS!',
      coreSyntax: '10M req/day ÷ 86,400s ≈ 116 RPS avg (~500 RPS peak)',
      commonMistake: 'Drawing Kafka and 12 shards in minute 3 before checking whether 1 SQL server handles the load.',
    },
    videoResources: [
      { title: 'System Design Interview Blueprint', channel: 'ByteByteGo', url: yt('ByteByteGo system design interview step by step'), duration: '16 min', popularityRank: 1, viewsEstimate: '3.1M+ views', level: 'Beginner' },
      { title: 'Back-of-the-Envelope Estimation Made Simple', channel: 'Gaurav Sen', url: yt('Gaurav Sen back of the envelope estimation'), duration: '14 min', popularityRank: 2, viewsEstimate: '1.2M+ views', level: 'Beginner' },
    ],
  },
  'hld-case-collabbox': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'Because WebSockets stay glued to one server, Redis Pub/Sub acts as the megaphone letting Pod A shout document edits to Bob on Pod B.',
      coreSyntax: 'builder.Services.AddSignalR().AddStackExchangeRedis(conn);',
      commonMistake: 'Saving the entire document to SQL Server on every single keystroke.',
    },
    videoResources: [
      { title: 'Design Google Docs (WebSockets, OT vs CRDT)', channel: 'Gaurav Sen / ByteByteGo', url: yt('system design Google Docs CRDT OT websockets'), duration: '24 min', popularityRank: 1, viewsEstimate: '1.4M+ views', level: 'Advanced' },
      { title: 'Scaling WebSockets with Redis Pub/Sub', channel: 'Hussein Nasser', url: yt('Hussein Nasser scaling WebSockets Redis'), duration: '18 min', popularityRank: 2, viewsEstimate: '680K+ views', level: 'Intermediate' },
    ],
  },
  'hld-case-rate-limiter': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Token Bucket gives each user a jar of 5 coins refilling 1 coin/sec; no coin left = HTTP `429 Too Many Requests`.',
      coreSyntax: 'EVALSHA token_bucket.lua 1 rl:tenant1 100 10',
      commonMistake: 'Using separate `GET` + `INCR` commands (race condition!) instead of one atomic Redis Lua script.',
    },
    videoResources: [
      { title: 'Design a Rate Limiter (Token Bucket, Sliding Window)', channel: 'ByteByteGo', url: yt('ByteByteGo design a rate limiter'), duration: '14 min', popularityRank: 1, viewsEstimate: '2.6M+ views', level: 'Intermediate' },
      { title: 'Redis Rate Limiter with Lua Scripts', channel: 'Hussein Nasser / Gaurav Sen', url: yt('distributed rate limiter Redis Lua script'), duration: '17 min', popularityRank: 2, viewsEstimate: '540K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Token Bucket Draining & Refilling (Cap=5, Refill=1/sec)',
      analogy: 'A bucket holds 5 arcade coins; 1 new coin drops in every second while each API request spends 1 coin.',
      steps: [
        '`t = 0.0s`: Bucket full `[5 tokens]`. Burst of 4 requests arrives → all 4 succeed (`remaining = 1`).',
        '`t = 0.2s`: 2 more requests hit → 1st succeeds (`remaining = 0`), 2nd gets **HTTP 429 (`Retry-After: 1s`)**!',
        '`t = 2.2s`: Elapsed `2.0s × 1 token/s = 2` tokens refilled atomically via Redis Lua → next 2 requests pass!',
      ],
    },
  },
  'transactional-outbox': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'Write your order AND your "send email" sticky-note into the SAME database transaction so a crash never loses the sticky-note.',
      coreSyntax: '_db.Orders.Add(o); _db.Outbox.Add(evt); await _db.SaveChangesAsync();',
      commonMistake: 'Publishing to Kafka right after `SaveChangesAsync()` without Outbox — losing events on crash.',
    },
    videoResources: [
      { title: 'Transactional Outbox Pattern & Idempotency', channel: 'Milan Jovanović', url: yt('Milan Jovanovic Outbox Pattern idempotency'), duration: '19 min', popularityRank: 1, viewsEstimate: '620K+ views', level: 'Intermediate' },
      { title: 'How Stripe Ensures Zero Double Payments', channel: 'ByteByteGo', url: yt('ByteByteGo payment system idempotency'), duration: '15 min', popularityRank: 2, viewsEstimate: '1.9M+ views', level: 'Advanced' },
    ],
  },
  'distributed-systems-core': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'CAP picks safety vs uptime during network splits; Consistent Hashing moves minimal keys when servers restart; Kafka keeps replayable logs while RabbitMQ delivers tasks.',
      coreSyntax: 'hash(key) -> clockwise node on virtual-node ring',
      commonMistake: 'Scaling Kafka consumers higher than partition count and wondering why extra pods sit idle.',
    },
    videoResources: [
      { title: 'Consistent Hashing Explained Visually', channel: 'ByteByteGo', url: yt('ByteByteGo consistent hashing'), duration: '12 min', popularityRank: 1, viewsEstimate: '2.4M+ views', level: 'Intermediate' },
      { title: 'Kafka vs RabbitMQ Architecture', channel: 'ByteByteGo / Gaurav Sen', url: yt('ByteByteGo Kafka vs RabbitMQ'), duration: '15 min', popularityRank: 2, viewsEstimate: '1.7M+ views', level: 'Intermediate' },
      { title: 'CAP & PACELC Theorem in Real Databases', channel: 'Hussein Nasser', url: yt('CAP PACELC theorem distributed systems'), duration: '19 min', popularityRank: 3, viewsEstimate: '890K+ views', level: 'Advanced' },
    ],
  },
  'lld-solid-patterns-concurrency': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'SOLID keeps classes small and swappable so adding "UPI Payment" means adding 1 new file instead of risking a 500-line `if/else` switch.',
      coreSyntax: 'await _gate.WaitAsync(ct); try { ... } finally { _gate.Release(); }',
      commonMistake: 'Using in-memory `lock (obj)` thinking it synchronizes across multiple Kubernetes pods!',
    },
    videoResources: [
      { title: 'SOLID Principles Explained in 10 Minutes', channel: 'Fireship / Milan Jovanović', url: yt('SOLID principles C# real examples'), duration: '15 min', popularityRank: 1, viewsEstimate: '1.5M+ views', level: 'Beginner' },
      { title: 'Top Design Patterns for Interviews', channel: 'Christopher Okhravi / ByteByteGo', url: yt('Strategy Factory Decorator Observer design patterns'), duration: '24 min', popularityRank: 2, viewsEstimate: '1.1M+ views', level: 'Intermediate' },
    ],
  },

  // ===== Module 6: Cloud & DevOps =====
  'docker-containerization-internals': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'A Docker container ships your app + exact runtime libraries in one lightweight box — sharing the host OS kernel for sub-second startup.',
      coreSyntax: 'COPY *.csproj ./ && RUN dotnet restore && COPY . .',
      commonMistake: 'Running `COPY . .` before `dotnet restore` / `npm ci`, wrecking build cache on every edit.',
    },
    videoResources: [
      { title: 'Docker Tutorial for Beginners (Full Crash Course)', channel: 'TechWorld with Nana', url: yt('TechWorld with Nana Docker tutorial beginners'), duration: '3 hr', popularityRank: 1, viewsEstimate: '6.9M+ views', level: 'Beginner' },
      { title: 'Docker Multi-Stage Builds & Container Internals', channel: 'ByteByteGo', url: yt('ByteByteGo Docker containers vs VMs internals'), duration: '14 min', popularityRank: 2, viewsEstimate: '1.3M+ views', level: 'Intermediate' },
    ],
  },
  'k8s-probes-docker': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Readiness = "ready to take customers" (unready = pause traffic); Liveness = "still breathing" (dead = restart container).',
      coreSyntax: 'livenessProbe: /health/live  |  readinessProbe: /health/ready',
      commonMistake: 'Checking SQL health inside `livenessProbe` — turning a 3-second DB blip into a cluster restart storm!',
    },
    videoResources: [
      { title: 'Kubernetes Explained in 15 Minutes', channel: 'TechWorld with Nana', url: yt('TechWorld with Nana Kubernetes crash course'), duration: '15 min', popularityRank: 1, viewsEstimate: '5.4M+ views', level: 'Beginner' },
      { title: 'Kubernetes Probes (Startup, Readiness, Liveness)', channel: 'ByteByteGo / Nana', url: yt('Kubernetes liveness readiness startup probe best practices'), duration: '14 min', popularityRank: 2, viewsEstimate: '620K+ views', level: 'Intermediate' },
    ],
  },
  'observability-production-debugging': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Metrics tell you *when* it hurts (alarm), Traces show *which hop* is slow (X-ray), Logs tell you *why* (doctor’s note) — joined by one `TraceId`.',
      coreSyntax: '_logger.LogError(ex, "Failed {OrderId} in {Ms}ms", id, ms);',
      commonMistake: 'Putting high-cardinality `userId` into Prometheus metric labels — exploding monitoring RAM.',
    },
    videoResources: [
      { title: 'OpenTelemetry & The 3 Pillars of Observability', channel: 'ByteByteGo / Nick Chapsas', url: yt('Nick Chapsas OpenTelemetry Serilog ASP.NET Core'), duration: '18 min', popularityRank: 1, viewsEstimate: '480K+ views', level: 'Intermediate' },
      { title: 'Debugging Memory Leaks & High CPU in .NET', channel: 'Nick Chapsas', url: yt('.NET dotnet-trace dotnet-dump memory leak debugging'), duration: '20 min', popularityRank: 2, viewsEstimate: '230K+ views', level: 'Advanced' },
    ],
  },
  'cicd-zero-downtime-deployments': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'Blue-Green keeps a spare twin ready for instant switch-back; Canary lets 5% of users test the water first before everyone jumps in.',
      coreSyntax: 'Expand (add nullable col) -> Dual-Write -> Switch -> Contract (drop old)',
      commonMistake: 'Running `sp_rename` or `DROP COLUMN` directly while v1 pods are still serving traffic.',
    },
    videoResources: [
      { title: 'Blue-Green vs Canary vs Rolling Deployments', channel: 'ByteByteGo', url: yt('ByteByteGo deployment strategies blue green canary'), duration: '12 min', popularityRank: 1, viewsEstimate: '1.5M+ views', level: 'Beginner' },
      { title: 'Zero-Downtime Database Migrations (Expand-Contract)', channel: 'ByteByteGo / Hussein Nasser', url: yt('zero downtime database migration expand contract'), duration: '16 min', popularityRank: 2, viewsEstimate: '360K+ views', level: 'Advanced' },
    ],
  },

  // ===== Module 7: Project Defense & Behavioral =====
  'project-defense-overview': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'Lead with the problem & metric ("cut latency 20%"), explain the *evidence* you checked, and finish with what changes at 10× scale.',
      coreSyntax: 'STAR-L: Situation -> Task -> Action -> Result -> Learning (10x)',
      commonMistake: 'Spending 3 minutes describing team background and only 10 seconds on YOUR engineering decision.',
    },
    videoResources: [
      { title: 'STAR Method for Software Engineering Interviews', channel: 'Dan Croitor / Exponent', url: yt('software engineer behavioral interview STAR method'), duration: '15 min', popularityRank: 1, viewsEstimate: '1.9M+ views', level: 'Beginner' },
      { title: 'How to Walk Through Past Projects Like a Senior', channel: 'Gaurav Sen / ByteByteGo', url: yt('how to explain project architecture in interview'), duration: '14 min', popularityRank: 2, viewsEstimate: '640K+ views', level: 'Intermediate' },
    ],
  },
  'project-defense-saral-erp': {
    level: 'Intermediate',
    videoResources: [
      { title: 'Payment System Design & Webhook Reconciliation', channel: 'ByteByteGo', url: yt('ByteByteGo payment system webhook idempotency'), duration: '15 min', popularityRank: 1, viewsEstimate: '1.8M+ views', level: 'Intermediate' },
      { title: 'Strangler Fig Pattern for Legacy Modernization', channel: 'Milan Jovanović', url: yt('Strangler Fig pattern ASP.NET Core migration'), duration: '14 min', popularityRank: 2, viewsEstimate: '210K+ views', level: 'Advanced' },
    ],
  },
  'project-defense-collabbox': {
    level: 'Intermediate',
    videoResources: [
      { title: 'Multi-Tenancy in EF Core & SQL Server', channel: 'Milan Jovanović', url: yt('Milan Jovanovic multi tenancy EF Core global query filter'), duration: '18 min', popularityRank: 1, viewsEstimate: '390K+ views', level: 'Intermediate' },
      { title: 'Multi-Tenant SaaS Architecture Patterns', channel: 'ByteByteGo', url: yt('multi tenant SaaS architecture silo pool bridge'), duration: '12 min', popularityRank: 2, viewsEstimate: '740K+ views', level: 'Intermediate' },
    ],
  },
  'project-defense-intelliapply': {
    level: 'Advanced (25+ LPA)',
    videoResources: [
      { title: 'How to Defend AI / RAG Projects in Interviews', channel: 'Krish Naik / LangChain', url: yt('GenAI RAG project interview questions architecture'), duration: '24 min', popularityRank: 1, viewsEstimate: '820K+ views', level: 'Intermediate' },
      { title: 'LLMOps, Prompt Versioning & Eval Suites', channel: 'LangChain Official', url: yt('LangSmith evaluation prompt versioning RAG'), duration: '18 min', popularityRank: 2, viewsEstimate: '290K+ views', level: 'Advanced' },
    ],
  },

  // ===== Module 9: Python Internals =====
  'cpython-internals-memory': {
    level: 'Beginner',
    foundations: {
      mentalModel: 'Python variables are sticky-name tags stuck onto heap objects. Deleting the last tag lets Python free that object immediately.',
      coreSyntax: 'def add_item(x, items=None): items = [] if items is None else items',
      commonMistake: 'Writing `def fn(bucket=[]):` — sharing one list permanently across every caller!',
    },
    videoResources: [
      { title: 'Python Memory Management & Refcounting', channel: 'Corey Schafer / mCoding', url: yt('mCoding Python memory management reference counting'), duration: '18 min', popularityRank: 1, viewsEstimate: '610K+ views', level: 'Intermediate' },
      { title: 'Mutable Default Arguments Explained', channel: 'Corey Schafer', url: yt('Corey Schafer Python mutable default arguments'), duration: '12 min', popularityRank: 2, viewsEstimate: '540K+ views', level: 'Beginner' },
    ],
  },
  'python-gil-concurrency': {
    level: 'Advanced (25+ LPA)',
    foundations: {
      mentalModel: 'GIL = 1 knife in a kitchen: threads take turns chopping CPU work, yield nicely while waiting on ovens (I/O), and multiprocessing gives every chef their own kitchen.',
      coreSyntax: 'await asyncio.gather(*(fetch(u) for u in urls))',
      commonMistake: 'Calling blocking `requests.get()` or `time.sleep()` inside `async def` FastAPI routes.',
    },
    videoResources: [
      { title: 'Python GIL, Asyncio & Multiprocessing Explained', channel: 'mCoding / Corey Schafer', url: yt('mCoding Python GIL asyncio multiprocessing'), duration: '22 min', popularityRank: 1, viewsEstimate: '920K+ views', level: 'Intermediate' },
      { title: 'FastAPI Async vs Sync Concurrency', channel: 'ArjanCodes', url: yt('ArjanCodes FastAPI async def vs def'), duration: '15 min', popularityRank: 2, viewsEstimate: '380K+ views', level: 'Advanced' },
    ],
    visualWalkthrough: {
      title: 'Real-World Analogy: The Single-Chef Kitchen',
      analogy: 'GIL = 1 knife (only 1 chef chops at a time).',
      steps: [
        'CPU-bound (chopping 100 onions): 4 chefs sharing 1 knife (threading) is NO faster — use **multiprocessing**.',
        'I/O-bound (baking 10 pizzas): 1 chef starts Pizza 1, preps Pizza 2 while Pizza 1 bakes (**asyncio**!).',
        'Blocking `requests.get()` inside `async def`: chef freezes staring at the oven door while all customers wait.',
      ],
    },
  },
  'python-decorators-generators-ctx': {
    level: 'Intermediate',
    foundations: {
      mentalModel: '`yield` hands out one plate at a time (constant RAM) instead of cooking 1,000,000 plates on the counter first.',
      coreSyntax: 'def lines(path): with open(path) as f: yield from f',
      commonMistake: 'Forgetting `@functools.wraps(fn)` in custom decorators (breaks OpenAPI/logging names).',
    },
    videoResources: [
      { title: 'Python Decorators Explained Simply', channel: 'Corey Schafer', url: yt('Corey Schafer Python decorators tutorial'), duration: '30 min', popularityRank: 1, viewsEstimate: '2.1M+ views', level: 'Intermediate' },
      { title: 'Python Generators & Yield Masterclass', channel: 'Corey Schafer', url: yt('Corey Schafer Python generators yield'), duration: '11 min', popularityRank: 2, viewsEstimate: '1.5M+ views', level: 'Beginner' },
    ],
  },
  'fastapi-production-apis': {
    level: 'Intermediate',
    foundations: {
      mentalModel: 'FastAPI turns Python type hints into automatic validation + Swagger docs — pair it behind ASP.NET Core so each runtime owns its best workload.',
      coreSyntax: 'class Req(BaseModel): jd_text: str = Field(max_length=15000)',
      commonMistake: 'Using in-process `BackgroundTasks` for critical jobs that must survive container restarts.',
    },
    videoResources: [
      { title: 'FastAPI Full Course & Production Tips', channel: 'freeCodeCamp', url: yt('freeCodeCamp FastAPI course Python API'), duration: '4 hr', popularityRank: 1, viewsEstimate: '2.6M+ views', level: 'Beginner' },
      { title: 'FastAPI Lifespan, Pydantic v2 & Depends()', channel: 'ArjanCodes', url: yt('ArjanCodes FastAPI production architecture lifespan'), duration: '18 min', popularityRank: 2, viewsEstimate: '410K+ views', level: 'Intermediate' },
    ],
  },
  'python-typing-pytest-mocking': {
    level: 'Intermediate',
    foundations: {
      mentalModel: '`Protocol` is Python’s duck-typed interface; `AsyncMock` lets CI test every AI retry path in 1ms for `$0`.',
      coreSyntax: 'mock_llm = AsyncMock(spec=LlmClient)',
      commonMistake: 'Calling the real OpenAI API inside PR unit tests (slow, flaky, costs money!).',
    },
    videoResources: [
      { title: 'Pytest Fixtures, Parametrize & Mocking Guide', channel: 'Corey Schafer / Tech With Tim', url: yt('pytest fixtures AsyncMock tutorial'), duration: '22 min', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Beginner' },
      { title: 'Python Protocol & Structural Typing', channel: 'ArjanCodes', url: yt('ArjanCodes Python Protocol typing'), duration: '16 min', popularityRank: 2, viewsEstimate: '340K+ views', level: 'Intermediate' },
    ],
  },
};

export function enrichTopics(topics: Topic[]): Topic[] {
  return topics.map((topic) => {
    const extra = ENRICHMENTS[topic.id];
    if (!extra) {
      return {
        ...topic,
        level: topic.level ?? 'Intermediate',
      };
    }
    return {
      ...topic,
      level: extra.level,
      foundations: topic.foundations ?? extra.foundations,
      videoResources: extra.videoResources,
      visualWalkthrough: topic.visualWalkthrough ?? extra.visualWalkthrough,
    };
  });
}
