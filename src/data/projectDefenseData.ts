import type { Topic } from '../types/study';

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const PROJECT_DEFENSE_TOPICS: Topic[] = [
  {
    id: 'project-defense-overview',
    moduleId: 'm7-behavioral',
    title: 'Wipro Technologies: REST APIs, Python Automation & 20% SQL Optimization',
    subtitle:
      'STAR-L defense of 10+ secured endpoints, 3+ modernized Python workflows, RBAC security, and what changes at 10× scale.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['behavioral', 'star-l', 'wipro', 'sql-optimization', 'rbac', 'python'],
    theory: {
      summary:
        'Enterprise Hiring Manager rounds test whether you actually **owned** outcomes or just closed Jira tickets. Anchor every Wipro bullet in exact diagnostics, trade-offs, and a clear 10× scaling plan.',
      sections: [
        {
          heading: 'STAR-L Breakdown: 10+ Secured REST APIs & RBAC',
          content:
            'Be concrete about security architecture, error contracts, and maintainability:',
          bulletPoints: [
            '**Situation**: Internal enterprise workflows exposed fragmented legacy operations without standardized JWT validation or role boundaries.',
            '**Task**: Design and deliver 10+ production ASP.NET Core REST endpoints secured by RBAC with predictable error contracts.',
            '**Action**: Implemented centralized exception middleware emitting RFC 7807 `ProblemDetails`, strict JWT Bearer validation (`iss`, `aud`, `exp`), policy-based authorization handlers, and async EF Core queries with `CancellationToken`.',
            '**Result**: Zero unauthorized-access defects during QA/security reviews and consistent OpenAPI contracts consumed by downstream teams.',
            '**Learning (10× Scale)**: Replace static role checks with fine-grained resource/tenant policies backed by a cached claim store, add distributed Redis Token Bucket rate limiting, and introduce OpenTelemetry correlation traces.',
          ],
        },
        {
          heading: 'STAR-L Breakdown: 20% SQL Optimization & 3+ Python Workflows',
          content:
            'Interviewers ALWAYS probe *how* you measured "20% faster":',
          bulletPoints: [
            '**SQL 20% Improvement**: Captured slow SQL via profiler/actual execution plans → discovered `SELECT *`, non-SARGable filters, and Key Lookups → added composite Equality-first indexes with `INCLUDE` covering columns + `AsNoTracking()` projections → measured ~20% lower average/p95 API response time under staging load.',
            '**3+ Legacy Python Workflows Modernized**: Replaced brittle manual/synchronous scripts with modular typed Python automation using context managers, retry/backoff, structured logging, and lazy streaming generators (`yield`) for large files.',
          ],
          callout: {
            type: 'warning',
            title: 'Never Inflate Numbers',
            text: 'If probed on methodology ("p50 or p95? How many rows?"), be transparently honest about your staging/benchmark baseline. Calm candor beats bluffing every single time.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-wipro-defense',
        title: 'Wipro Modernization Before vs After (10× Scale Evolution)',
        caption: 'Show interviewers you understand both what shipped AND how to evolve it for massive scale.',
        mermaid: `flowchart LR
  subgraph Shipped["Shipped at Wipro"]
    A["10+ ASP.NET Core APIs (JWT + RBAC)"] --> B["EF Core AsNoTracking + Covering Indexes (-20% latency)"]
    C["3+ Modernized Python Automation Jobs"] --> B
  end
  subgraph Scale10x["At 10x Scale"]
    B --> D["Redis Cache-Aside + Rate Limiter"]
    B --> E["SQL Read Replicas + Query Store"]
    C --> F["Async Queue Worker (DLQ + OTel Tracing)"]
  end`,
        keyInsights: [
          'Always end project stories with one crisp sentence on what you’d evolve next at 10× traffic.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'How to Deliver a 2-Minute STAR-L Answer Without Rambling',
      analogy: 'Think movie trailer, not full director’s cut — hit peak conflict and metrics fast, then pause for follow-ups.',
      steps: [
        'Context (15 sec): "At Wipro, I worked on enterprise backend APIs and legacy Python automation serving internal business workflows."',
        'Problem (20 sec): "Two pain points stood out: inconsistent auth/RBAC across endpoints and slow SQL-backed reads dragging API latency."',
        'Key Decisions (45 sec): "I built 10+ secured ASP.NET Core endpoints with strict JWT/policy checks, fixed N+1/Key Lookups with covering indexes, and modernized 3+ Python scripts with typing, generators, and retries."',
        'Impact & 10× Scale (25 sec): "That cut response time ~20% with cleaner reliability. At 10× load I’d add Redis read caching, read replicas, and queue-backed retries with OpenTelemetry traces."',
      ],
    },
    videoResources: [
      { title: 'How to Explain Your Work Experience for 25+ LPA Roles', channel: 'Gaurav Sen / ByteByteGo', url: yt('software engineer behavioral interview STAR method system design'), duration: '15 min' },
    ],
    codeComparisons: [
      {
        id: 'cc-wipro-story',
        scenario: 'Answering "Walk me through the 20% performance improvement on your resume"',
        junior: {
          title: 'Vague Task Recital',
          language: 'typescript',
          code: `// "The SQL queries were slow, so I added a few indexes
// and cleaned up the C# code. It became 20% faster."
// -> Interviewer marks: Shallow / possibly didn't own it`,
        },
        senior: {
          title: 'Evidence-Driven Root Cause Narrative',
          language: 'typescript',
          code: `// 1. Symptom: Reporting endpoint latency climbed under concurrent queries
// 2. Evidence: Actual Execution Plan revealed Index Scan + Key Lookups & SELECT *
// 3. Fix: ESR composite index + INCLUDE cols + EF Core AsNoTracking() projection
// 4. Verify: Re-ran same workload -> ~20% drop in response time & fewer logical reads
// 5. Trade-off: Checked write overhead so INSERT/UPDATE cost stayed minimal`,
        },
        keyTakeaway:
          'Always cite the diagnostic tool (execution plan, logical reads, profiler), the exact fix, the measured delta, and the write trade-off.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90–120 sec',
      directAnswer:
        'At Wipro I delivered 10+ RBAC-secured ASP.NET Core endpoints, cut SQL-backed API latency ~20% through execution-plan-driven indexing and EF Core projections, and modernized 3+ legacy Python automation workflows.',
      underTheHood:
        'On the backend I standardized JWT validation, middleware exception handling, and AsNoTracking projections. In SQL Server I reordered composite keys Equality-first with INCLUDE covering columns to eliminate Key Lookups.',
      tradeOff:
        'Adding covering indexes accelerated reads while imposing slight write amplification — so we avoided indexing every column and kept projections narrow.',
      resumeExample: {
        project: 'Wipro Technologies',
        story:
          'Modernizing 3+ legacy Python workflows also reduced manual intervention and fragility by introducing structured logging, context-managed I/O, and bounded retry handling.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-wipro-1',
        question: 'Did your new covering indexes slow down writes? How did you verify?',
        interviewerIntent: 'Proves you understand index trade-offs, not just read benchmarks.',
        winningAnswer:
          'Every extra non-clustered index adds B+Tree maintenance on INSERT/UPDATE. We kept `INCLUDE` lists strictly limited to projected columns, avoided indexing low-cardinality flags blindly, and checked logical reads alongside write execution time.',
        redFlag: 'Saying "Indexes only make databases faster with zero downside."',
      },
      {
        id: 'trap-wipro-2',
        question: 'What was the trickiest bug you hit while modernizing legacy Python automation?',
        interviewerIntent: 'Tests authentic hands-on debugging depth.',
        winningAnswer:
          'Discuss handling partial failures/dirty input rows (e.g., silent failures without retries, memory spikes loading full files instead of `yield` generators, or missing `with` context cleanup) and how structured logging + deterministic pytest cases locked the fix.',
        redFlag: 'Claiming "Everything migrated cleanly on the first run with zero bugs."',
      },
      {
        id: 'trap-wipro-3',
        question: 'If traffic suddenly jumped 10× tomorrow on your Wipro APIs, what breaks first?',
        interviewerIntent: 'Evaluates bottleneck intuition.',
        winningAnswer:
          'Primary SQL Server CPU/IOPS on hot read queries and unthrottled downstream Python scripts. First fixes: Redis Cache-Aside with TTL jitter, SQL read replicas, connection-pool & async audit, and moving heavy batch Python jobs behind an async queue.',
        redFlag: 'Saying "Just double the VM RAM and everything will scale infinitely."',
      },
    ],
  },
  {
    id: 'project-defense-saral-erp',
    moduleId: 'm7-behavioral',
    title: 'Saral ERP Solutions: Payments, Idempotency & Legacy → ASP.NET Core Migration',
    subtitle:
      'Defending payment gateway reliability, failed-transaction reconciliation, and translating Web Forms mental models to ASP.NET Core.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['behavioral', 'star-l', 'saral-erp', 'payments', 'idempotency', 'migration'],
    theory: {
      summary:
        'ERP & payment modules are interview gold because they let you connect real business pain (double charges, dropped webhooks, monolithic Web Forms state) straight to senior distributed patterns (**Idempotency, Outbox, Reconciliation, Stateless APIs**).',
      sections: [
        {
          heading: 'Payment Reliability & Failed Transaction Handling',
          content:
            'Show you know what happens when the network drops RIGHT after the customer’s bank debits money:',
          bulletPoints: [
            '**Idempotency Key** on every checkout/payment initiation prevents double charges on double-clicks or mobile retries.',
            '**State Machine Persistence**: `Initiated → PendingGateway → Succeeded | Failed | RefundPending | Reconciled` — NEVER flip straight to `Paid` from the client browser redirect alone!',
            '**Server-to-Server Webhook Verification**: verify HMAC signature, deduplicate by `gateway_event_id`, and run a periodic **reconciliation job** querying gateway status for orders stuck in `PendingGateway > 10m`.',
          ],
        },
        {
          heading: 'Translating ASP.NET Web Forms → Modern ASP.NET Core',
          content:
            'If asked about legacy .NET experience, articulate the architectural leap clearly:',
          bulletPoints: [
            'Heavy server-side `ViewState` + `Page_Load` lifecycle → stateless REST/JSON APIs + React SPA frontend.',
            'Tight `SqlConnection` code-behind coupling → constructor DI, layered services, EF Core + Dapper, middleware pipeline.',
            'Cross-platform containerizable Kestrel hosting instead of Windows/IIS-only lock-in.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-saral-payment',
        title: 'Saral ERP Payment Lifecycle & Reconciliation Safety Net',
        caption: 'Client redirect is merely UX; verified webhook + reconciliation cron own authoritative payment truth.',
        mermaid: `stateDiagram-v2
  [*] --> Initiated: Idempotency-Key saved
  Initiated --> PendingGateway: Call Payment SDK
  PendingGateway --> Succeeded: Verified HMAC Webhook
  PendingGateway --> Failed: Definitive Decline
  PendingGateway --> Reconciling: Stuck > 10m (Cron Job)
  Reconciling --> Succeeded: Gateway Confirms Paid
  Reconciling --> Failed: Gateway Confirms Expired
  Succeeded --> [*]`,
        keyInsights: [
          'Never mark an invoice Paid solely from the browser’s `success_url` query parameter — users can spoof URLs or close the tab before redirect!',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-saral-payment',
        scenario: 'Marking an ERP invoice paid after a payment redirect',
        junior: {
          title: 'Trusts Browser Callback Blindly',
          language: 'csharp',
          code: `[HttpGet("payment/success")]
public async Task<IActionResult> Success(int invoiceId)
{
    // BUG 1: Anyone can hit this URL directly without paying!
    // BUG 2: Tab closed before redirect leaves paid user marked Unpaid!
    await _db.MarkPaidAsync(invoiceId);
    return Ok("Paid!");
}`,
        },
        senior: {
          title: 'HMAC-Verified Idempotent Webhook + Pending Reconciliation',
          language: 'csharp',
          code: `[HttpPost("webhooks/payment")]
public async Task<IActionResult> HandleWebhook(CancellationToken ct)
{
    var payload = await ReadRawBodyAsync(Request, ct);
    if (!VerifyHmacSignature(payload, Request.Headers["X-Signature"]))
        return Unauthorized();

    var evt = ParseEvent(payload);
    // DB UNIQUE constraint on evt.EventId ensures replay/retry safety
    if (await _paymentService.TryApplyWebhookAsync(evt, ct) == ApplyStatus.Duplicate)
        return Ok(); // Ack duplicate idempotently so gateway stops retrying

    return Ok();
}`,
        },
        keyTakeaway:
          'Authoritative payment state lives strictly on the server via unique idempotency keys, HMAC-verified webhooks, and reconciliation jobs.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'At Saral ERP I worked on business workflows including payment handling and modernizing legacy ASP.NET patterns toward clean stateless APIs with strong transactional integrity.',
      underTheHood:
        'Payment safety relies on explicit state transitions, unique idempotency keys to stop double charges, server-side HMAC-verified webhooks (never trusting client redirects), and reconciliation polling for ambiguous network timeouts.',
      tradeOff:
        'Eventual webhook confirmation can briefly show a "Processing payment..." spinner to the user compared to optimistic redirect confirmation, which is a worthwhile UX trade-off for financial accuracy.',
      resumeExample: {
        project: 'Saral ERP Solutions',
        story:
          'Experiencing legacy Web Forms constraints firsthand taught me why stateless ASP.NET Core APIs, clear DI boundaries, and decoupled React frontends dramatically cut regression bugs and simplify cloud deployment.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-saral-1',
        question: 'The gateway charged the customer’s card, then the customer lost Wi-Fi before returning to your site. How does Saral ERP recover?',
        interviewerIntent: 'Classic real-world payment reliability test.',
        winningAnswer:
          'The server-to-server webhook still arrives asynchronously and transitions `PendingGateway → Succeeded`. If the webhook ALSO fails, a scheduled reconciliation worker checks all `PendingGateway` records older than 10 minutes directly against the gateway API.',
        redFlag: 'Relying only on the browser redirect URL to confirm payment.',
      },
      {
        id: 'trap-saral-2',
        question: 'What happens if the payment gateway delivers the SAME `payment.succeeded` webhook twice?',
        interviewerIntent: 'Idempotency enforcement.',
        winningAnswer:
          'We persist `gateway_event_id` with a UNIQUE constraint inside the same transaction updating invoice status. The duplicate hits the unique check and returns HTTP 200 immediately without double-triggering receipts or ledger entries.',
        redFlag: 'Returning HTTP 500 on duplicates (which triggers endless retries!).',
      },
      {
        id: 'trap-saral-3',
        question: 'If you migrated a legacy Web Forms module to ASP.NET Core, would you do a Big-Bang rewrite?',
        interviewerIntent: 'Mature risk management.',
        winningAnswer:
          'No — use the **Strangler Fig Pattern**: put a reverse proxy (YARP/Nginx) in front and migrate one vertical slice/API at a time while sharing the database safely, retiring Web Forms pages incrementally.',
        redFlag: 'Proposing a 6-month feature freeze for a full rewrite.',
      },
    ],
  },
  {
    id: 'project-defense-collabbox',
    moduleId: 'm7-behavioral',
    title: 'CollabBox: Multi-Tenancy, Auth Flow, SQL Schema & React Sync Defense',
    subtitle:
      'End-to-end architectural defense covering tenant isolation, EF Core global query filters, JWT auth, and real-time React state.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['behavioral', 'star-l', 'collabbox', 'multi-tenancy', 'sql-schema', 'react'],
    theory: {
      summary:
        'CollabBox is your flagship full-stack architecture showcase. Expect deep probes on **multi-tenant data leakage prevention**, SQL indexing keys, real-time state sync, and what you would cut or harden for v2.',
      sections: [
        {
          heading: 'Multi-Tenancy Data Isolation Trade-offs',
          content:
            'Know the 3 standard models and justify your choice clearly:',
          bulletPoints: [
            '**Pool Model (Shared DB, Shared Schema + `TenantId`)**: lowest cost & easiest migrations (best default for SaaS MVP). Risk: forgetting `WHERE TenantId = @t` leaks another company’s data! **Defense**: enforce **EF Core Global Query Filters** (AND optional SQL Row-Level Security) + derive `TenantId` strictly from verified JWT claims, never request body.',
            '**Bridge Model (Shared Server, Separate Schema)**: moderate isolation, harder pooled EF Core migrations.',
            '**Silo Model (DB per Tenant)**: strongest isolation & compliance (banks/hospitals), highest cost & migration ops burden.',
          ],
        },
        {
          heading: 'SQL Schema & Composite Index Design',
          content:
            'Every major tenant-scoped table (`Workspaces`, `Documents`, `Memberships`, `Tasks`) puts `TenantId` first in composite indexes (`(TenantId, WorkspaceId, UpdatedAt)`) so cross-tenant scans never happen and hot pages stay cached cleanly.',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-collabbox-defense',
        title: 'CollabBox Multi-Tenant Request Isolation Flow',
        caption: 'TenantId flows from signed JWT claim → scoped TenantContext → EF Core global query filter automatically.',
        mermaid: `flowchart LR
  U["React + TS Client"] -->|"Bearer JWT (tenantId claim)"| MW["ASP.NET Core Auth Middleware"]
  MW --> TC["Scoped ITenantContext (Immutable per request)"]
  TC --> EF["EF Core Global Query Filter (WHERE TenantId = _tenant.Id)"]
  EF --> SQL[("SQL Server (Composite IX: TenantId, WorkspaceId, Id)")]
  TC -.->|"SignalR Group: tenant:{t}:doc:{d}"| SR["SignalR Hub"]`,
        keyInsights: [
          'Never accept `tenantId` from a JSON request body or URL query string as authorization truth — always derive from the verified JWT/membership lookup.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-collabbox-tenant',
        scenario: 'Preventing accidental cross-tenant data leak in EF Core',
        junior: {
          title: 'Manual WHERE TenantId Remembered Per Query',
          language: 'csharp',
          code: `// One tired Friday commit forgetting .Where(d => d.TenantId == tenantId)
// exposes EVERY company's private docs!
[HttpGet("docs/{id}")]
public async Task<IActionResult> GetDoc(Guid id, [FromQuery] Guid tenantId)
    => Ok(await _db.Docs.FirstOrDefaultAsync(d => d.Id == id));`,
        },
        senior: {
          title: 'Global Query Filter Driven by Verified Scoped TenantContext',
          language: 'csharp',
          code: `// Inside AppDbContext.OnModelCreating:
modelBuilder.Entity<Doc>()
    .HasQueryFilter(d => d.TenantId == _tenantContext.TenantId);

// Also override SaveChangesAsync to auto-stamp TenantId & reject cross-tenant edits!
// On the endpoint, caller cannot spoof TenantId:
[HttpGet("docs/{id:guid}")]
public async Task<IActionResult> GetDoc(Guid id, CancellationToken ct)
{
    var doc = await _db.Docs.AsNoTracking()
        .FirstOrDefaultAsync(d => d.Id == id, ct);
    return doc is null ? NotFound() : Ok(doc);
}`,
        },
        keyTakeaway:
          'Make tenant isolation **impossible to forget** using EF Core Global Query Filters (plus SQL RLS for defense-in-depth) fed solely by server-verified JWT claims.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'CollabBox is a full-stack collaborative workspace built with React/TypeScript, ASP.NET Core, and SQL Server, designed around strict server-verified multi-tenancy, clean JWT auth, and lean real-time UI sync.',
      underTheHood:
        'Every request populates a scoped `ITenantContext` from the validated JWT so EF Core global query filters automatically isolate queries and writes by `TenantId`. Composite indexes lead with `TenantId` for predictable seek speed.',
      tradeOff:
        'Choosing the pooled shared-schema model maximized cost efficiency and iteration speed over DB-per-tenant isolation — with the trade-off that a single bad background query skipping filters (`IgnoreQueryFilters()`) demands strict code review and automated cross-tenant tests.',
      resumeExample: {
        project: 'CollabBox',
        story:
          'If rebuilding CollabBox for 100× enterprise traffic, I’d add SignalR Redis backplane + CRDT delta compaction, SQL Row-Level Security beneath EF Core, and automated integration tests verifying Tenant A can never read Tenant B’s IDs.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-cb-def-1',
        question: 'Where does an EF Core Global Query Filter silently get bypassed?',
        interviewerIntent: 'Exposes real production multi-tenant leaks.',
        winningAnswer:
          'Raw SQL (`FromSqlRaw`), Dapper queries, and explicit `.IgnoreQueryFilters()` calls bypass EF Core global filters! Pair EF filters with SQL Server **Row-Level Security (RLS)** (using `SESSION_CONTEXT`) when zero-leak guarantees matter.',
        redFlag: 'Assuming EF Core global filters automatically protect Dapper/raw SQL.',
      },
      {
        id: 'trap-cb-def-2',
        question: 'If you had to cut ONE piece of complexity to ship CollabBox faster, what would you drop?',
        interviewerIntent: 'Evaluates MVP pragmatism.',
        winningAnswer:
          'Cut custom real-time presence/CRDT complexity in v1 in favor of simple optimistic updates + polling/refetch until real concurrent editing demand justified Redis backplane + Yjs.',
        redFlag: 'Claiming every architectural layer was strictly necessary from day 1.',
      },
    ],
  },
  {
    id: 'project-defense-intelliapply',
    moduleId: 'm7-behavioral',
    title: 'IntelliApply: Agentic AI, LangGraph, Prompt Versioning & Hallucination Defense',
    subtitle:
      'Defending why LangGraph beat linear scripts, controlling token cost & latency, prompt regression tests, and factual grounding.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['behavioral', 'star-l', 'intelliapply', 'langgraph', 'rag', 'hallucinations'],
    theory: {
      summary:
        'Because GenAI is booming, interviewers love grilling "AI wrapper" resumes. Defend **IntelliApply** like a hardened systems engineer: discuss **failure modes, cost/latency trade-offs, deterministic guardrails, and prompt versioning**.',
      sections: [
        {
          heading: 'Why LangGraph Over Linear Scripts?',
          content:
            'Explain the concrete failure mode that broke a plain prompt chain:',
          bulletPoints: [
            'Linear prompt scripts couldn’t recover when the tailored output either missed key ATS keywords OR subtly invented skills not present in the source resume.',
            'LangGraph allowed a **cyclic critique loop**: `JD Analyzer → Tailor → Grounding Reviewer → (loop max 3x with feedback) → HITL Approval` backed by durable checkpoint state.',
          ],
        },
        {
          heading: 'Prompt Versioning, Latency & Hallucination Mitigation',
          content:
            'Show mature LLMOps hygiene beyond `client.chat.completions.create`:',
          bulletPoints: [
            '**Prompt Versioning**: treat prompts like source code (`jd-parse-v2`), include version in Redis cache keys so deployments never return stale schema shapes, and evaluate changes against a golden resume/JD test set.',
            '**Latency Handling**: fast mini model for structured extraction, Redis caching of parsed JDs, SSE streaming for instant Time-To-First-Token (~400ms perceived start).',
            '**Hallucination Mitigation**: strict RAG grounding (top-5 reranked user-scoped resume sections only), separate Reviewer node emitting Pydantic `hallucinated_claims[]`, and mandatory human diff review before final export.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-ia-defense',
        title: 'IntelliApply Production Defensibility Pillar Map',
        caption: 'Four engineering guarantees separating IntelliApply from a toy OpenAI wrapper.',
        mermaid: `flowchart TD
  IA["IntelliApply Core"] --> G1["1. Grounding: Hybrid RAG + User Filter + Reviewer Node"]
  IA --> G2["2. Control: Cyclic LangGraph + max_iters=3 + Token Cap"]
  IA --> G3["3. Speed/Cost: Mini-Model Routing + Redis Cache + SSE"]
  IA --> G4["4. Safety: Prompt Versioning + <untrusted_jd> Isolation + HITL"]`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-ia-def',
        scenario: 'Explaining IntelliApply in a Hiring Manager / Technical Deep Dive',
        junior: {
          title: 'Sounds Like an API Wrapper',
          language: 'python',
          code: `# "Users upload a PDF, I send it with the JD to OpenAI
# using a good prompt, and show the response on React."`,
        },
        senior: {
          title: 'Sounds Like an AI Systems Engineer',
          language: 'python',
          code: `# 1. Why NOT 1 prompt? Linear calls hallucinated skills & broke ATS rules.
# 2. Orchestration: Typed LangGraph StateGraph (Analyze -> Tailor -> Review -> HITL)
# 3. Grounding: Top-K reranked tenant-isolated resume chunks + claim verifier
# 4. Economics: Mini model for JD extraction + versioned Redis cache + SSE stream
# 5. Eval: Golden dataset checked Recall@K & Faithfulness before prompt bumps`,
        },
        keyTakeaway:
          'Frame AI projects around **failure modes prevented**, **evaluation metrics**, and **cost/latency engineering** — not model brand names.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'IntelliApply isn’t a single OpenAI wrapper — it’s a bounded LangGraph workflow pairing tenant-isolated RAG retrieval, a separate grounding reviewer node, versioned Redis-cached JD extraction on a fast mini model, and human-in-the-loop diff approval.',
      underTheHood:
        'Pydantic schemas enforce deterministic handoffs between nodes; conditional edges enforce hard `max_iterations` and token ceilings. Prompt version tags inside cache keys prevent stale schema collisions across releases.',
      tradeOff:
        'Adding a Reviewer verification loop roughly doubles LLM latency/cost on generation compared to single-shot output, so we offset both by caching/routing JD parsing to a cheap mini model and streaming the final draft via SSE.',
      resumeExample: {
        project: 'IntelliApply',
        story:
          'The biggest lesson was treating LLMs like untrusted external RPCs — strict data delimiters against JD prompt injection, hard token limits, and human sign-off turned a flaky demo into a dependable product.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-ia-def-1',
        question: 'If OpenAI has an outage or rate-limits you with HTTP 429, what happens to IntelliApply?',
        interviewerIntent: 'Resilience & vendor fallback thinking.',
        winningAnswer:
          'Exponential backoff with jitter for transient 429/5xx, strict per-call timeouts, provider abstraction behind a `Protocol` enabling automatic failover to a secondary model/provider (e.g., Gemini/Azure OpenAI), and graceful cached/queued fallback UI.',
        redFlag: 'Saying "We just show a raw 500 error spinner until OpenAI comes back."',
      },
      {
        id: 'trap-ia-def-2',
        question: 'How do you convince a skeptical senior engineer your prompt edit actually improved quality?',
        interviewerIntent: 'Eval discipline over "vibes".',
        winningAnswer:
          'Run the old vs new prompt version against a versioned golden dataset of representative resumes & JDs, scoring structured schema pass rate, groundedness/faithfulness (zero invented skills), keyword coverage, latency, and token cost.',
        redFlag: 'Saying "I tried it on two resumes and it looked better."',
      },
      {
        id: 'trap-ia-def-3',
        question: 'How do you prevent a malicious scraped Job Description from hijacking IntelliApply’s system prompt?',
        interviewerIntent: 'Prompt injection awareness.',
        winningAnswer:
          'Never inject JD text into the `system` role — wrap it in delimited `user` tags (`<untrusted_jd>`), constrain outputs via JSON Schema, isolate read/write tools outside the LLM, and keep human approval before any external submission.',
        redFlag: 'Trusting scraped web text as benign input.',
      },
    ],
  },
];
