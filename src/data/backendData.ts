import type { Topic } from '../types/study';

export const BACKEND_TOPICS: Topic[] = [
  {
    id: 'clr-memory-gc',
    moduleId: 'm1-backend',
    title: 'CLR Internals & Memory Management (Stack, Heap, GC)',
    subtitle:
      'Value vs reference allocation, generational GC (Gen 0/1/2 + LOH/POH), IDisposable finalizer queues, and boxing costs.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['clr', 'gc', 'memory', 'idisposable', 'boxing', 'csharp'],
    theory: {
      summary:
        'The .NET CLR manages memory through a bump-pointer allocating, mark-sweep-compact generational garbage collector built on the Weak Generational Hypothesis: most objects die young. Understanding what lives on the thread stack vs the Small Object Heap (SOH) vs Large Object Heap (LOH >= 85,000 bytes) lets you eliminate GC pause spikes under load.',
      sections: [
        {
          heading: 'Stack vs Managed Heap & Value vs Reference Types',
          content:
            'The stack is a thread-local LIFO region (typically 1 MB on Windows x64) where moving a stack pointer allocates and frees frames in O(1). The managed heap is shared across threads and reclaimed by the GC.',
          bulletPoints: [
            'A value type (struct, int, DateTime) is stored wherever it is declared — on the stack when it is a local variable, or INLINE inside a class instance on the heap when it is a field (NOT always on the stack!).',
            'A reference type (class, string, array, delegate) stores its object header (SyncBlockIndex + MethodTable pointer, 16 bytes on 64-bit) plus fields on the heap, and a pointer on the stack or owning object.',
            'Boxing copies a stack value type onto the heap wrapped with an object header (e.g., passing an int to object or non-generic ArrayList); unboxing checks type identity and copies bytes back.',
          ],
          callout: {
            type: 'mental-model',
            title: 'Correction Senior Interviewers Love',
            text: 'Never say "value types live on the stack, reference types live on the heap." Say: "Reference types always live on the heap; value types live inline at their storage location — stack frame for locals, heap for class fields or boxed values."',
          },
        },
        {
          heading: 'Generational GC: Gen 0, Gen 1, Gen 2, LOH & POH',
          content:
            '.NET divides the managed heap into generations so the GC rarely scans long-lived state like DI singletons or route tables.',
          bulletPoints: [
            'Gen 0 (~256 KB–4 MB): newly allocated short-lived objects (DTOs, request strings). Collections are sub-millisecond.',
            'Gen 1: buffer between short-lived and long-lived objects. Survivors from Gen 0 promote here.',
            'Gen 2: long-lived state (static caches, Singletons). Full Gen 2 collections are Stop-The-World (STW) pauses unless using Background Workstation/Server GC.',
            'LOH (Large Object Heap): objects >= 85,000 bytes go straight to Gen 2-equivalent LOH and are NOT compacted by default (risk of fragmentation), which is why large byte[] buffers must be rented via ArrayPool<byte>.Shared.',
            'Card Table & Write Barriers: when a Gen 2 object points to a Gen 0 object, the JIT emits a write barrier marking the card table so Gen 0 GC does not have to scan all of Gen 2.',
          ],
        },
        {
          heading: 'IDisposable, Finalizers & SafeHandle',
          content:
            'GC only tracks managed bytes — it has no awareness of OS sockets, SQL connections, or file handles. Unmanaged wrappers implement IDisposable for deterministic cleanup.',
          bulletPoints: [
            'A class with a destructor/finalizer (~MyClass) is placed on the Finalization Queue at allocation; when unreachable it survives one extra GC cycle on the F-Reachable queue (promoting it to Gen 1 or Gen 2!).',
            'Calling Dispose() deterministically frees unmanaged handles and calls GC.SuppressFinalize(this) to skip the F-Reachable promotion penalty.',
            'Prefer SafeHandle over raw IntPtr finalizers so handle cleanup remains atomic even during thread aborts.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-clr-gc-generations',
        title: 'CLR Managed Heap & Generational GC Promotion Flow',
        caption:
          'Bump-pointer allocation hits Gen 0 first; objects >= 85 KB bypass Gen 0/1 directly to LOH and trigger Gen 2 pressure.',
        mermaid: `flowchart TD
  Alloc["new Object() Allocation"] --> Size{"Size >= 85,000 bytes?"}
  Size -->|No| Gen0["Gen 0 (SOH) - Bump Pointer"]
  Size -->|Yes| LOH["LOH (Gen 2 Frequency, Uncompacted)"]
  Gen0 --> G0GC["Gen 0 GC (Sub-ms Pause)"]
  G0GC -->|Dead| Reclaim["Reclaimed & Compacted"]
  G0GC -->|Alive| Gen1["Gen 1 (Survivor Buffer)"]
  Gen1 --> G1GC["Gen 1 GC"]
  G1GC -->|Alive| Gen2["Gen 2 (Long-Lived State)"]
  Gen2 -->|Full GC + Card Table| STW["Background / STW Compact"]
  Gen0 -.->|"Has Finalizer ~T()"| FQ["Finalization Queue -> F-Reachable (Extra Gen!)"]`,
        keyInsights: [
          'Every unnecessary finalizer promotes dead objects at least one generation higher, inflating Gen 1/2 GC pressure.',
          'Large JSON buffers or Excel exports (>= 85 KB) belong in ArrayPool<byte>.Shared or MemoryStream pooling to avoid LOH fragmentation.',
        ],
      },
      {
        id: 'diag-boxing-layout',
        title: 'Memory Layout: Stack Value vs Boxed Heap Object',
        caption: 'Boxing allocates 24+ bytes on the heap for a 4-byte Int32 on 64-bit CLR.',
        mermaid: `flowchart LR
  subgraph Stack["Thread Stack Frame"]
    V["int count = 42 (4 bytes)"]
    P["object boxedRef (8-byte ptr)"]
  end
  subgraph Heap["Managed Heap (Gen 0)"]
    H["Header: SyncBlock (8B) + MethodTable (8B) + Value 42 (4B) + Padding (4B)"]
  end
  P -->|"Boxing copies bytes"| H`,
        keyInsights: [
          'Use generics (List<int>, Dictionary<int, T>) and Span<T> to avoid silent boxing in hot loops.',
        ],
      },
    ],
    tradeOffChart: {
      title: 'Allocation Strategy: Fresh Buffers vs ArrayPool<byte> (10K Report Exports)',
      description: 'Simulated p95 latency and throughput impact when eliminating LOH allocations.',
      data: [
        { label: 'Fresh byte[128KB]', latencyMs: 185, throughputRps: 210, note: 'Frequent Gen 2 / LOH' },
        { label: 'Stream Chunked', latencyMs: 74, throughputRps: 490 },
        { label: 'ArrayPool<byte>', latencyMs: 28, throughputRps: 840, note: 'Zero LOH churn' },
        { label: 'RecyclableMS', latencyMs: 22, throughputRps: 910 },
      ],
    },
    codeComparisons: [
      {
        id: 'cc-clr-loh-disposable',
        scenario: 'Processing large PDF/CSV payloads without LOH churn or handle leaks',
        junior: {
          title: 'LOH byte[] Allocation, Boxing & Missing using',
          language: 'csharp',
          code: `public class ReportExporter
{
    public object ExportSummary(List<int> rowIds)
    {
        // BUG 1: >= 85KB buffer lands directly on LOH every request
        byte[] buffer = new byte[120_000];

        // BUG 2: Non-generic ArrayList boxes every int onto Gen 0
        var boxed = new System.Collections.ArrayList();
        foreach (var id in rowIds) boxed.Add(id);

        // BUG 3: Stream not disposed deterministically -> socket/FD leak
        var fs = new FileStream("export.bin", FileMode.Create);
        fs.Write(buffer, 0, buffer.Length);
        return boxed.Count; // BUG 4: Boxing int return as object
    }
}`,
          complexityOrImpact: 'High LOH fragmentation · Gen 2 pauses · File handle leak',
          annotations: [
            '120 KB array triggers LOH allocation and forces more Gen 2 collections.',
            'FileStream waits for finalizer thread instead of closing immediately.',
          ],
        },
        senior: {
          title: 'ArrayPool<byte> + Generic List + Deterministic using',
          language: 'csharp',
          code: `public sealed class ReportExporter
{
    public int ExportSummary(ReadOnlySpan<int> rowIds, string path)
    {
        byte[] buffer = ArrayPool<byte>.Shared.Rent(120_000);
        try
        {
            // Zero boxing, zero heap allocation for slicing
            Span<byte> payload = buffer.AsSpan(0, 120_000);
            payload.Clear();

            using var fs = new FileStream(
                path, FileMode.Create, FileAccess.Write, FileShare.None,
                bufferSize: 4096, useAsync: false);
            fs.Write(payload);
            return rowIds.Length;
        }
        finally
        {
            ArrayPool<byte>.Shared.Return(buffer, clearArray: true);
        }
    }
}`,
          complexityOrImpact: 'Zero LOH churn · Zero boxing · Immediate OS handle release',
          annotations: [
            'ArrayPool<byte>.Shared reuses buffers across requests; clearArray prevents PII leakage.',
            'using declaration guarantees Dispose() even if Write() throws.',
          ],
        },
        keyTakeaway:
          'Avoid LOH allocations (>= 85 KB), eliminate silent boxing with generics/Span<T>, and always dispose unmanaged handles deterministically.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'The CLR pairs O(1) stack frames with a generational managed heap (Gen 0, Gen 1, Gen 2, plus LOH/POH) so short-lived request objects are reclaimed cheaply without scanning long-lived application state.',
      underTheHood:
        'Objects allocate sequentially in Gen 0 via a bump pointer; objects >= 85,000 bytes go straight to LOH which isn’t compacted by default. Unmanaged resources implement IDisposable to free OS handles deterministically and call GC.SuppressFinalize so they skip the F-Reachable queue and avoid artificial promotion to Gen 1/2.',
      tradeOff:
        'Pooling with ArrayPool<T> slashes GC pauses and LOH fragmentation, but introduces manual lifetime discipline — forgetting Return() leaks pooled memory and forgetting clearArray: true risks leaking data between requests.',
      resumeExample: {
        project: 'Wipro / Saral ERP Document & API Workloads',
        story:
          'While building bulk export and report endpoints in Saral ERP (.NET / SQL Server), we profiled memory spikes during concurrent payroll/PDF downloads and ensured streams, DbContexts, and HTTP responses were scoped with using declarations while keeping per-request allocations lean and strongly typed.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-clr-1',
        question: 'Does a struct ALWAYS get allocated on the stack?',
        interviewerIntent: 'Exposes textbook memorization vs real CLR understanding.',
        winningAnswer:
          'No. A struct lives inline in its container: on the stack only if it is a non-captured local variable; on the heap if it is a field of a class, an element of an array, captured by a lambda closure, stored in an async state machine, or boxed into object/interface.',
        redFlag: 'Repeating "Value types go on the stack, reference types go on the heap."',
      },
      {
        id: 'trap-clr-2',
        question: 'Why does calling GC.Collect() inside a REST endpoint usually make performance WORSE?',
        interviewerIntent: 'Tests understanding of generational promotion heuristics.',
        winningAnswer:
          'It triggers an expensive Stop-The-World pause and forces still-in-flight request objects to survive into Gen 1/Gen 2 prematurely, poisoning the CLR’s self-tuning generation budget thresholds.',
        redFlag: 'Saying "GC.Collect() frees memory immediately so it’s good after big loops."',
      },
      {
        id: 'trap-clr-3',
        question: 'If you forget to call Dispose() on a SqlConnection, why does connection pool exhaustion happen even when GC runs?',
        interviewerIntent: 'Connects CLR finalization delay to real production outages.',
        winningAnswer:
          'The connection stays checked out in the ADO.NET pool until the managed wrapper is collected and finalized — which may not happen until Gen 2 pressure builds. Under load, the 100-connection default pool exhausts long before GC runs.',
        redFlag: 'Assuming the pool auto-reclaims connections as soon as the method returns.',
      },
      {
        id: 'trap-clr-4',
        question: 'What is the difference between Workstation GC and Server GC in ASP.NET Core?',
        interviewerIntent: 'Checks production .NET runtime tuning awareness.',
        winningAnswer:
          'Workstation GC uses fewer heaps tuned for UI responsiveness and low footprint. Server GC (default for ASP.NET Core) creates one heap and dedicated GC thread per CPU core for maximum allocation throughput at the cost of higher memory baseline.',
        redFlag: 'Not knowing ASP.NET Core runs Server GC by default in containers.',
      },
    ],
  },
  {
    id: 'async-threadpool-starvation',
    moduleId: 'm1-backend',
    title: 'Async/Await State Machine & ThreadPool Starvation',
    subtitle:
      'Compiler-generated IAsyncStateMachine, Task vs ValueTask, SynchronizationContext deadlocks, and sync-over-async outages.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['async', 'await', 'threadpool', 'valuetask', 'concurrency', 'csharp'],
    theory: {
      summary:
        'async/await does NOT spawn background threads — it compiles your method into a struct state machine (IAsyncStateMachine) that releases the calling thread during true I/O waits (IOCP/epoll) and resumes via a continuation callback when the OS signals completion.',
      sections: [
        {
          heading: 'How the Compiler Rewrites async/await',
          content:
            'When the C# compiler sees an async method, it transforms local variables and instruction pointers into fields on a state machine struct (boxed onto the heap only if it actually suspends asynchronously).',
          bulletPoints: [
            'Before the first incomplete await, code executes synchronously on the caller thread.',
            'At await task, it checks awaiter.IsCompleted. If true (hot path), it keeps running inline with zero pause.',
            'If false, it registers a continuation via awaiter.UnsafeOnCompleted(MoveNext) and returns an incomplete Task immediately, returning the thread to the ThreadPool.',
            'ASP.NET Core has NO SynchronizationContext (unlike legacy ASP.NET Framework / WPF), so continuations resume on any available ThreadPool thread — preventing the classic .Result deadlock in ASP.NET Core, though sync-over-async STILL causes ThreadPool starvation!',
          ],
        },
        {
          heading: 'Task<T> vs ValueTask<T> Rules',
          content:
            'Task<T> is a heap-allocated reference type. ValueTask<T> is a discriminated struct wrapping either T (sync hit) or Task<T>/IValueTaskSource (async miss).',
          bulletPoints: [
            'Use ValueTask<T> ONLY on measured hot paths that complete synchronously most of the time (e.g., cache hits, buffered socket reads).',
            'Strict ValueTask contract: NEVER await it twice, NEVER await it concurrently, NEVER call .Result before IsCompleted is true (call .AsTask() first if needed).',
          ],
        },
        {
          heading: 'ThreadPool Starvation Under Burst Traffic',
          content:
            'The .NET ThreadPool starts with MinThreads = CPU core count. When blocked threads (.Result, .Wait(), Thread.Sleep) saturate all workers, new thread injection uses a hill-climbing algorithm adding only ~1–2 threads per second — causing latency spikes from 20ms to 30+ seconds.',
          callout: {
            type: 'warning',
            title: 'Production Outage Signature',
            text: 'CPU stays low (10–20%), DB is idle, yet HTTP p99 explodes to 15s and logs show TaskCanceledException / TimeoutException. Almost always sync-over-async blocking ThreadPool workers.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-async-statemachine',
        title: 'async/await Execution & OS I/O Completion Flow (Zero Blocked Thread)',
        caption: 'During SQL/HTTP waits, the ASP.NET Core worker thread serves other requests immediately.',
        mermaid: `sequenceDiagram
  participant TP as ThreadPool Worker 1
  participant SM as Async StateMachine
  participant OS as OS IOCP / epoll
  participant DB as SQL Server

  TP->>SM: MoveNext() [State = 0]
  SM->>DB: Send async SQL packet
  SM->>SM: awaiter.IsCompleted? False
  SM-->>TP: Register continuation & return Task
  Note over TP: Worker 1 is FREE to serve Request #2!
  DB-->>OS: TCP Response packet arrives
  OS-->>TP: Queue MoveNext() continuation
  TP->>SM: MoveNext() [State = 1]
  SM-->>TP: Complete Task with result`,
        keyInsights: [
          'Async increases SCALABILITY (concurrent requests per core), NOT single-request execution speed.',
          'Blocking with .Result/.Wait() traps Worker 1 and stalls the OS continuation itself — classic starvation.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-async-starvation',
        scenario: 'Fetching user profile + permissions in an ASP.NET Core controller',
        junior: {
          title: 'Sync-over-Async & Sequential Awaits',
          language: 'csharp',
          code: `[HttpGet("dashboard")]
public IActionResult GetDashboard(int userId)
{
    // BUG 1: Blocks ThreadPool worker (.Result) -> starvation!
    var profile = _userSvc.GetProfileAsync(userId).Result;
    // BUG 2: Even if awaited, unnecessary sequential latency
    var perms = _permSvc.GetPermissionsAsync(userId).GetAwaiter().GetResult();
    // BUG 3: Async void swallowed crash if used in helper
    FireAuditLog(userId);
    return Ok(new { profile, perms });
}

private async void FireAuditLog(int id) => await _audit.LogAsync(id);`,
          complexityOrImpact: 'ThreadPool starvation · Crashes process on async void exception',
          annotations: [
            '.Result() and .GetAwaiter().GetResult() tie up worker threads during I/O.',
            'Unhandled exceptions in async void tear down the entire CLR process.',
          ],
        },
        senior: {
          title: 'Async All the Way + Task.WhenAll + CancellationToken',
          language: 'csharp',
          code: `[HttpGet("dashboard")]
public async Task<IActionResult> GetDashboard(
    int userId, CancellationToken ct)
{
    var profileTask = _userSvc.GetProfileAsync(userId, ct);
    var permsTask = _permSvc.GetPermissionsAsync(userId, ct);

    await Task.WhenAll(profileTask, permsTask);

    return Ok(new
    {
        profile = await profileTask,
        perms = await permsTask
    });
}`,
          complexityOrImpact: 'Zero blocked threads · ~50% lower p95 latency · Graceful cancel',
          annotations: [
            'Propagating CancellationToken aborts wasted SQL work if client disconnects.',
            'Task.WhenAll runs independent I/O calls concurrently without Task.Run overhead.',
          ],
        },
        keyTakeaway:
          'Go async all the way down, pass CancellationToken everywhere, and never wrap sync I/O in Task.Run on ASP.NET Core.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'async/await is syntactic sugar for a compiler-generated state machine that frees the calling ThreadPool thread while waiting on OS-level I/O completions, boosting server concurrency without creating extra threads.',
      underTheHood:
        'At an await boundary on an incomplete Task, the state machine stores local variables, attaches MoveNext as a continuation callback, and returns immediately. When IOCP/epoll completes, a ThreadPool thread picks up the continuation. Calling .Result blocks that worker thread, so under bursts the pool hits starvation because hill-climbing only injects ~1–2 threads/sec.',
      tradeOff:
        'ValueTask<T> saves heap allocations on cache-hit hot paths, but adds misuse hazards (cannot await twice or concurrently). For normal endpoints, Task<T> is safer and simpler.',
      resumeExample: {
        project: 'CollabBox & Wipro ASP.NET Core APIs',
        story:
          'In CollabBox real-time collaboration APIs and Wipro REST services, we kept endpoints async end-to-end with CancellationToken propagation so concurrent SignalR/HTTP calls never blocked ThreadPool threads waiting on SQL Server or downstream HTTP calls.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-async-1',
        question: 'Does ASP.NET Core still deadlock when you call .Result on an async method?',
        interviewerIntent: 'Distinguishes legacy ASP.NET Framework from modern ASP.NET Core.',
        winningAnswer:
          'Usually no single-request deadlock because ASP.NET Core removed SynchronizationContext, so continuations run on any ThreadPool thread. However, under concurrent load it causes ThreadPool starvation — every blocked thread prevents continuations from running, creating a cluster-wide livelock/timeout.',
        redFlag: 'Saying "Yes, ASP.NET Core has a request SynchronizationContext that deadlocks."',
      },
      {
        id: 'trap-async-2',
        question: 'When should library code still use ConfigureAwait(false)?',
        interviewerIntent: 'Tests library vs application awareness.',
        winningAnswer:
          'ASP.NET Core app code does not need ConfigureAwait(false) because there is no SynchronizationContext. Shared NuGet/class libraries SHOULD use ConfigureAwait(false) so consumers in WPF/WinForms/legacy ASP.NET do not deadlock or marshal unnecessarily to the UI thread.',
        redFlag: 'Blindly pasting ConfigureAwait(false) in controllers thinking it speeds up ASP.NET Core.',
      },
      {
        id: 'trap-async-3',
        question: 'Why is Task.Run(() => HeavyCpu()) dangerous inside a high-RPS ASP.NET Core API?',
        interviewerIntent: 'Understands ThreadPool is a single shared pool.',
        winningAnswer:
          'Task.Run borrows a worker from the SAME ThreadPool that processes incoming HTTP requests. Offloading CPU work inside an API steals threads from request handling and adds context-switching overhead; move CPU-heavy jobs to a dedicated queue/worker service.',
        redFlag: 'Claiming "Task.Run puts work on a separate magic background pool."',
      },
      {
        id: 'trap-async-4',
        question: 'What happens if you await the same Task<T> inside two parallel branches vs awaiting a ValueTask<T> twice?',
        interviewerIntent: 'Verifies ValueTask memory-safety contract.',
        winningAnswer:
          'A Task<T> caches its result safely and can be awaited multiple times. A ValueTask<T> backed by a pooled IValueTaskSource can be reset and recycled after the first await, causing silent corruption or InvalidOperationException on a second await.',
        redFlag: 'Treating ValueTask<T> as a drop-in performance replacement for Task<T>.',
      },
    ],
  },
  {
    id: 'dotnet-di-middleware',
    moduleId: 'm1-backend',
    title: 'ASP.NET Core Request Pipeline, Middleware & DI Lifetimes',
    subtitle:
      'Kestrel hosting, Russian-doll RequestDelegate ordering, short-circuiting, DI scopes, and captive dependency prevention.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['aspnet-core', 'kestrel', 'middleware', 'di', 'captive-dependency'],
    theory: {
      summary:
        'Kestrel parses raw TCP/HTTP frames into HttpContext and executes a composed Russian-doll delegate pipeline (`RequestDelegate`). Every request also establishes a child IServiceScope for Scoped/Transient dependency resolution and deterministic disposal.',
      sections: [
        {
          heading: 'Middleware Ordering & Short-Circuiting',
          content:
            'Middleware executes in registration order on the way IN and reverse order on the way OUT. Any middleware that skips `await next(context)` short-circuits the remainder of the pipeline (e.g., CORS preflight, response cache hit, auth 401).',
          bulletPoints: [
            'Recommended order: ExceptionHandler → HSTS → HTTPS Redirection → StaticFiles → Routing → CORS → RateLimiter → Authentication → Authorization → MapControllers.',
            'Authentication MUST precede Authorization (you need ClaimsPrincipal populated before checking policies).',
            'UseMiddleware<T> resolves constructor dependencies from root container (Singleton) — pass Scoped services into `InvokeAsync(HttpContext ctx, IScopedService svc)` instead!',
          ],
        },
        {
          heading: 'DI Lifetimes & The Captive Dependency Bug',
          content:
            'Microsoft.Extensions.DependencyInjection tracks object lifetimes across the root container and per-request child scopes.',
          bulletPoints: [
            'Singleton: one instance per app lifetime. Must be strictly thread-safe.',
            'Scoped: one instance per HTTP request scope. Ideal for EF Core DbContext, Unit of Work, per-request correlation context.',
            'Transient: new instance per resolve, BUT any IDisposable Transient is tracked by the resolving scope until disposal (root-resolved Disposable Transient = memory leak!).',
            'Captive Dependency: injecting a shorter-lived Scoped service into a longer-lived Singleton traps the Scoped instance forever, causing DbContext concurrency crashes and stale entity tracking.',
          ],
          callout: {
            type: 'warning',
            title: 'Production Trap',
            text: 'ASP.NET Core enables ValidateScopes & ValidateOnBuild only in Development by default. Always enable them in CI/staging — or explicitly in Program.cs — so captive dependencies never ship to production.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-middleware-pipeline',
        title: 'ASP.NET Core Request Pipeline & DI Scope Lifecycle',
        caption: 'Per-request IServiceScope wraps the entire middleware chain and disposes Scoped/Transient disposables at response end.',
        mermaid: `sequenceDiagram
  participant C as Client
  participant K as Kestrel
  participant S as Child IServiceScope
  participant E as ExceptionMiddleware
  participant AU as AuthN + AuthZ
  participant Ctrl as Controller

  C->>K: HTTP Request
  K->>S: Create Request Scope
  K->>E: InvokeAsync(ctx)
  E->>AU: await next(ctx)
  alt Unauthorized
    AU-->>E: Short-circuit 401
  else Authorized
    AU->>Ctrl: await next(ctx)
    Ctrl-->>AU: 200 OK JSON
    AU-->>E: Bubble Response
  end
  E-->>K: Commit HTTP Response
  K->>S: DisposeAsync() (DbContext, IDisposables)`,
        keyInsights: [
          'Global exception handling must sit outermost so downstream exceptions serialize cleanly into RFC 7807 ProblemDetails.',
          'Inside Singletons/BackgroundService, inject IServiceScopeFactory and create a fresh scope per unit of work.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-captive-di',
        scenario: 'Resolving EF Core DbContext inside a Singleton BackgroundService / Middleware',
        junior: {
          title: 'Captive Dependency & Wrong Middleware Order',
          language: 'csharp',
          code: `// Program.cs BUG: Authorization runs BEFORE Authentication!
app.UseAuthorization();
app.UseAuthentication();
app.MapControllers();

public class SyncWorker : BackgroundService
{
    private readonly AppDbContext _db; // BUG: Scoped trapped in Singleton!
    public SyncWorker(AppDbContext db) => _db = db;

    protected override async Task ExecuteAsync(CancellationToken ct)
        => await _db.Orders.ToListAsync(ct);
}`,
          complexityOrImpact: '401 on valid tokens · DbContext concurrency crash · Memory leak',
          annotations: [
            'Swapped auth middleware makes HttpContext.User anonymous during AuthZ.',
            'Single DbContext lives forever across overlapping background ticks.',
          ],
        },
        senior: {
          title: 'IServiceScopeFactory + Validated Build + Safe Pipeline',
          language: 'csharp',
          code: `// Program.cs: Catch captive dependencies even outside Dev
builder.Host.UseDefaultServiceProvider(o =>
{
    o.ValidateScopes = true;
    o.ValidateOnBuild = true;
});

app.UseExceptionHandler();
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

public sealed class SyncWorker(IServiceScopeFactory scopeFactory) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            await using var scope = scopeFactory.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            _ = await db.Orders.AsNoTracking().Take(50).ToListAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(30), ct);
        }
    }
}`,
          complexityOrImpact: 'Fail-fast startup checks · Zero leak · Clean scope disposal',
          annotations: [
            'ValidateOnBuild fails deployment immediately if any DI graph is invalid.',
            'CreateAsyncScope() disposes IAsyncDisposable DbContext after each iteration.',
          ],
        },
        keyTakeaway:
          'Never capture shorter-lived services inside longer-lived ones; always enable ValidateOnBuild + ValidateScopes and resolve Scoped services via IServiceScopeFactory.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'ASP.NET Core executes HTTP requests through an ordered Russian-doll middleware pipeline backed by Kestrel, while a hierarchical DI container manages Singleton, Scoped, and Transient lifetimes and disposal.',
      underTheHood:
        'Each middleware wraps the next RequestDelegate, allowing short-circuiting before controllers run. For DI, middleware constructors run once at startup (effectively Singleton), so Scoped dependencies must be method-injected into InvokeAsync or resolved per unit of work via IServiceScopeFactory to avoid captive dependencies.',
      tradeOff:
        'Singletons reduce GC allocations and share state efficiently, but impose strict thread-safety requirements and cannot directly consume Scoped DbContexts.',
      resumeExample: {
        project: 'Wipro Enterprise REST APIs & CollabBox',
        story:
          'Across Wipro’s secured ASP.NET Core endpoints and CollabBox, we structured global exception middleware outermost with ProblemDetails, kept JWT auth/policy checks ordered before controllers, and isolated EF Core DbContext per request/job scope.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-di-1',
        question: 'Can a Transient service cause a memory leak even if no field references it?',
        interviewerIntent: 'Tests disposal tracking internals of Microsoft.Extensions.DI.',
        winningAnswer:
          'Yes. If a Transient implements IDisposable, the resolving ServiceProvider retains a reference to call Dispose() when that scope ends. If resolved from the root container, it stays rooted until process exit.',
        redFlag: 'Assuming the GC immediately collects every unreferenced Transient instance.',
      },
      {
        id: 'trap-di-2',
        question: 'How do you inject a Scoped service into custom IMiddleware vs convention-based middleware?',
        interviewerIntent: 'Distinguishes constructor vs InvokeAsync injection.',
        winningAnswer:
          'Convention-based middleware is constructed once as a Singleton, so inject Scoped services into InvokeAsync(HttpContext, IScoped). Implementing IMiddleware registers it as Transient/Scoped via IMiddlewareFactory, allowing constructor injection of Scoped services.',
        redFlag: 'Injecting DbContext directly into a convention-based middleware constructor.',
      },
      {
        id: 'trap-di-3',
        question: 'What is the difference between app.Use(), app.Run(), and app.Map()?',
        interviewerIntent: 'Checks pipeline composition fluency.',
        winningAnswer:
          'app.Use() chains middleware and can invoke next(); app.Run() is terminal and always short-circuits; app.Map() branches the pipeline conditionally on request path.',
        redFlag: 'Putting app.Run() before app.MapControllers() and wondering why routes 404.',
      },
    ],
  },
  {
    id: 'ef-core-internals',
    moduleId: 'm1-backend',
    title: 'Entity Framework Core Internals & Query Performance',
    subtitle:
      'ChangeTracker snapshot cost, AsNoTracking, N+1 explosion, Cartesian explosion (AsSplitQuery), compiled queries, and Dapper hybrid.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['ef-core', 'dapper', 'n-plus-1', 'asnotracking', 'sql'],
    theory: {
      summary:
        'EF Core accelerates development by translating LINQ expression trees into SQL and tracking entity state graphs — but default tracking, lazy loading, and huge multi-JOIN includes silently destroy latency and memory at scale.',
      sections: [
        {
          heading: 'ChangeTracker Snapshot Overhead & AsNoTracking()',
          content:
            'By default, EF Core creates a snapshot copy of every materialized entity in the ChangeTracker so SaveChanges() can diff original vs current values and build UPDATE statements.',
          bulletPoints: [
            'For read-only endpoints (80%+ of API traffic), always call `.AsNoTracking()` or project directly with `.Select(...)` — cuts CPU/memory allocations by 30–60%.',
            'Use `.AsNoTrackingWithIdentityResolution()` when you need read-only deduplication across shared graph references without change tracking.',
            'Projection (`.Select(x => new Dto { ... })`) automatically skips tracking AND avoids `SELECT *` column bloat.',
          ],
        },
        {
          heading: 'N+1 Problem & Cartesian Explosion',
          content:
            'Lazy loading fires 1 query for parents + N queries for children. Conversely, eager loading multiple collection `.Include()`s in a single SQL JOIN multiplies rows (M × N Cartesian explosion).',
          bulletPoints: [
            'Fix N+1 with targeted `.Select()` projections or `.Include()` eager loading.',
            'Fix multi-collection Cartesian explosion with `.AsSplitQuery()` (issues separate clean SQL queries per collection — watch out for read consistency unless inside a transaction/RCSI).',
            'For high-RPS hot paths, use `EF.CompileAsyncQuery` to bypass LINQ expression-tree hashing/compilation overhead.',
          ],
        },
        {
          heading: 'EF Core + Dapper Hybrid Architecture',
          content:
            'Pragmatic 25+ LPA .NET teams don’t force religious ORM purity: use EF Core for commands/writes, migrations, and domain aggregates; drop to Dapper or raw parameterized SQL (`FromSqlInterpolated`) for complex reporting, CTEs, window functions, and bulk reads.',
          callout: {
            type: 'insight',
            title: 'EF Core 7/8 Bulk Ops',
            text: 'Use ExecuteUpdateAsync / ExecuteDeleteAsync to run set-based SQL UPDATE/DELETE directly without loading thousands of rows into memory first.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-ef-query-pipeline',
        title: 'EF Core LINQ → SQL Translation & Execution Decision Tree',
        caption: 'Choosing between Projection, AsSplitQuery, Compiled Query, and Dapper for read paths.',
        mermaid: `flowchart TD
  Q["Incoming Read Query"] --> Complex{"Complex CTE / Window / Report?"}
  Complex -->|Yes| Dapper["Dapper / Parameterized Raw SQL"]
  Complex -->|No| Track{"Mutating & Calling SaveChanges?"}
  Track -->|Yes| Tracked["Tracked Query (ChangeTracker ON)"]
  Track -->|No| Proj["Project with .Select(DTO) / AsNoTracking()"]
  Proj --> Multi{"Multiple Collection .Include()s?"}
  Multi -->|Yes| Split["Use .AsSplitQuery() (Avoid MxN Join)"]
  Multi -->|No| Single["Single SQL Query"]
  Single --> Hot{"Ultra-Hot RPS Path?"}
  Hot -->|Yes| Compiled["EF.CompileAsyncQuery"]
  Hot -->|No| Normal["Cached Query Plan"]`,
        keyInsights: [
          'Client-side evaluation (pulling rows before filtering) is the silent killer — inspect generated SQL logs in staging.',
          'Projecting to DTOs beats AsNoTracking() alone because it restricts SQL SELECT columns to only what the API needs.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-ef-nplus1',
        scenario: 'Listing active orders with customer name and line item count',
        junior: {
          title: 'Tracked Load + N+1 Loop + SELECT *',
          language: 'csharp',
          code: `// Fires 1 query for ALL orders + N queries for customer + N for items!
var orders = await _db.Orders.ToListAsync();
var result = new List<OrderDto>();
foreach (var o in orders)
{
    result.Add(new OrderDto(
        o.Id,
        o.Customer.Name,   // Lazy load round-trip #1
        o.Items.Count      // Lazy load round-trip #2
    ));
}`,
          complexityOrImpact: '1 + 2N SQL round-trips · Huge ChangeTracker RAM spike',
          annotations: [
            '100 orders = 201 sequential database round-trips.',
            'Pulls every column (including blobs/audit text) and snapshots every entity.',
          ],
        },
        senior: {
          title: 'Single Projected SQL Query (No Tracking, Exact Columns)',
          language: 'csharp',
          code: `var result = await _db.Orders
    .AsNoTracking()
    .Where(o => o.Status == OrderStatus.Active)
    .OrderByDescending(o => o.CreatedAt)
    .Take(50)
    .Select(o => new OrderDto(
        o.Id,
        o.Customer.Name,
        o.Items.Count))
    .ToListAsync(ct);

// Bonus for bulk updates: zero entity materialization
await _db.Orders
    .Where(o => o.ExpiresAt < DateTime.UtcNow && o.Status == OrderStatus.Pending)
    .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, OrderStatus.Expired), ct);`,
          complexityOrImpact: '1 SQL round-trip · 0 tracker allocations · Paginated',
          annotations: [
            'Translates into a single lean SELECT with correlated COUNT subquery.',
            'ExecuteUpdateAsync emits a direct set-based SQL UPDATE.',
          ],
        },
        keyTakeaway:
          'Default to `.Select()` projections + `.AsNoTracking()` + server-side pagination, disable lazy loading, and reach for Dapper when SQL complexity outgrows LINQ.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'EF Core translates LINQ expression trees to parameterized SQL and tracks object snapshots for writes, so the fastest wins come from disabling tracking on reads, projecting exact columns, eliminating N+1 queries, and pairing EF Core with Dapper for complex SQL.',
      underTheHood:
        'Every tracked query stores an original snapshot in ChangeTracker and runs DetectChanges() on SaveChanges(). Multi-collection .Include() can trigger Cartesian row multiplication across JOINs, which AsSplitQuery() prevents by issuing separate focused queries.',
      tradeOff:
        'AsSplitQuery() eliminates duplicate parent data transfer over the wire but executes multiple SQL statements — under Read Committed without a Snapshot/RCSI transaction, concurrent writes between split queries can yield slight inconsistencies.',
      resumeExample: {
        project: 'Wipro & Saral ERP Backend Optimization',
        story:
          'While tuning slow Wipro/Saral ERP endpoints backed by SQL Server, profiling generated SQL surfaced over-fetching and extra round-trips. Combining targeted projections/AsNoTracking with SQL indexing drove a 20% API response-time reduction without sacrificing maintainability.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-ef-1',
        question: 'Is calling ToList() before Where() ever acceptable, and what does it silently do?',
        interviewerIntent: 'Catches IQueryable vs IEnumerable confusion.',
        winningAnswer:
          'Calling ToList() materializes the entire table into application memory and switches from IQueryable (SQL translation) to IEnumerable (in-memory LINQ-to-Objects), crushing RAM, network bandwidth, and latency. Only acceptable for tiny static lookup tables.',
        redFlag: 'Not recognizing the difference between IQueryable and IEnumerable.',
      },
      {
        id: 'trap-ef-2',
        question: 'Why does EF Core use parameterized queries for normal LINQ variables, and when could you accidentally introduce SQL injection?',
        interviewerIntent: 'Security hygiene inside ORMs.',
        winningAnswer:
          'Closure variables in LINQ become SQL parameters safely. Injection happens when developers concatenate strings inside `FromSqlRaw($"... {userInput}")` instead of using `FromSqlInterpolated($"... {userInput}")` (which converts interpolations to DbParameters).',
        redFlag: 'Assuming every EF Core method is automatically immune to SQL injection.',
      },
      {
        id: 'trap-ef-3',
        question: 'What is the hidden trap of calling SaveChangesAsync() inside a loop of 10,000 inserts?',
        interviewerIntent: 'Batching and ChangeTracker quadratic cost.',
        winningAnswer:
          'Each SaveChangesAsync() opens a transaction round-trip and runs DetectChanges() across all tracked entities — turning inserts into O(N²). Batch inserts, clear ChangeTracker periodically, or use SqlBulkCopy for ingestion.',
        redFlag: 'Thinking SaveChanges inside a loop is safer for memory without clearing the tracker.',
      },
    ],
  },
  {
    id: 'auth-jwt-oauth-rbac',
    moduleId: 'm1-backend',
    title: 'Authentication & Authorization (JWT, Refresh Rotation, OAuth2/OIDC, RBAC)',
    subtitle:
      'Signed JWT internals, stateless vs revocation trade-offs, refresh token rotation with reuse detection, and policy-based auth.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['jwt', 'oauth2', 'oidc', 'rbac', 'security', 'aspnet-core'],
    theory: {
      summary:
        'Authentication proves WHO the caller is (JWT/OIDC); Authorization proves WHAT they may do (RBAC vs Policy/Resource-based). In production, short-lived stateless JWT access tokens pair with stateful, rotating refresh tokens stored in HttpOnly Secure cookies.',
      sections: [
        {
          heading: 'JWT Structure & Signing Security',
          content:
            'A JWT is three Base64URL-encoded segments: `header.payload.signature`. Crucially, Base64URL is ENCODING — NOT encryption! Never place passwords, secrets, or sensitive PII inside JWT claims.',
          bulletPoints: [
            'Header: algorithm (`RS256` asymmetric preferred for microservices so consumers verify with public key only; `HS256` symmetric shares the signing secret everywhere).',
            'Payload: standard claims (`sub`, `iss`, `aud`, `exp`, `iat`, `jti`) + custom roles/scopes.',
            'Always validate `iss`, `aud`, `exp`, and pin allowed algorithms to stop `alg: none` or RS256→HS256 key-confusion attacks.',
          ],
        },
        {
          heading: 'Refresh Token Rotation & Reuse Detection',
          content:
            'Long-lived JWTs cannot be revoked cleanly because verification is stateless. Instead, keep access tokens short (5–15 min) and store opaque hashed refresh tokens in SQL/Redis.',
          bulletPoints: [
            'Every `/refresh` call marks the old refresh token used and issues a brand-new access + refresh token pair in the same token family.',
            'Reuse Detection: if an already-rotated refresh token is replayed, assume token theft and immediately revoke the ENTIRE token family, forcing re-login.',
            'In browsers, deliver refresh tokens via `HttpOnly; Secure; SameSite=Strict` cookies to neutralize XSS theft.',
          ],
        },
        {
          heading: 'RBAC vs Claims/Policy/Resource-Based Authorization',
          content:
            'Simple `[Authorize(Roles = "Admin,HR")]` breaks down when rules combine attributes (e.g., "HR manager can approve payroll only for their own department").',
          bulletPoints: [
            'Policy-based Auth decouples endpoint code from rules using `IAuthorizationRequirement` + `AuthorizationHandler<T>`.',
            'Resource-based Auth (`IAuthorizationService.AuthorizeAsync(User, resource, "CanEdit")`) prevents IDOR/BOLA vulnerabilities (stopping User A from editing User B’s record via URL ID guessing).',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-jwt-refresh-rotation',
        title: 'OAuth2/OIDC + Refresh Token Rotation with Reuse Detection',
        caption: 'Short-lived stateless access JWT paired with rotating, revocable refresh token families.',
        mermaid: `sequenceDiagram
  participant U as Browser (SPA)
  participant API as ASP.NET Core API
  participant DB as Token Store (SQL/Redis)

  U->>API: POST /login (credentials)
  API->>DB: Store hash(RT1), familyId=F1, used=false
  API-->>U: Access JWT (10m) + HttpOnly Cookie RT1
  U->>API: GET /api/orders (Bearer JWT)
  API->>API: Verify RS256 signature, iss, aud, exp
  API-->>U: 200 OK
  Note over U,API: Access JWT expires after 10m
  U->>API: POST /refresh (Cookie RT1)
  API->>DB: Check RT1 (used=false?)
  API->>DB: Mark RT1 used, insert hash(RT2) family=F1
  API-->>U: New JWT + Cookie RT2
  Note over U,DB: If attacker replays RT1 -> used=true -> REVOKE family F1!`,
        keyInsights: [
          'Hash refresh tokens (SHA-256) at rest in DB just like passwords so a DB leak cannot mint sessions.',
          'Always verify resource ownership server-side to defeat BOLA/IDOR even when JWT signature is valid.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-auth-policy',
        scenario: 'Protecting a Wipro-style document approval endpoint against privilege & IDOR bugs',
        junior: {
          title: 'Insecure HS256 Defaults & Missing Ownership Check',
          language: 'csharp',
          code: `// Weak validation, accepts any issuer/audience
o.TokenValidationParameters = new TokenValidationParameters
{
    ValidateIssuer = false,
    ValidateAudience = false,
    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("secret123"))
};

[Authorize(Roles = "User,Admin")]
[HttpPut("requests/{id}")]
public async Task<IActionResult> UpdateRequest(int id, UpdateDto dto)
{
    // BUG (IDOR/BOLA): Any authenticated User can modify ANY request id!
    var req = await _db.Requests.FindAsync(id);
    req!.Status = dto.Status;
    await _db.SaveChangesAsync();
    return Ok();
}`,
          complexityOrImpact: 'Cross-tenant token acceptance · Critical IDOR vulnerability',
          annotations: [
            'Disabling issuer/audience lets tokens from other apps authenticate.',
            'Role check alone never verifies the caller owns request {id}.',
          ],
        },
        senior: {
          title: 'Strict JWT Validation + Resource-Based Policy Handler',
          language: 'csharp',
          code: `o.TokenValidationParameters = new TokenValidationParameters
{
    ValidateIssuer = true,
    ValidateAudience = true,
    ValidateLifetime = true,
    ValidateIssuerSigningKey = true,
    ClockSkew = TimeSpan.FromSeconds(30),
    ValidAlgorithms = [SecurityAlgorithms.RsaSha256]
};

[Authorize]
[HttpPut("requests/{id}")]
public async Task<IActionResult> UpdateRequest(
    int id, UpdateDto dto, [FromServices] IAuthorizationService authz, CancellationToken ct)
{
    var req = await _db.Requests.FindAsync([id], ct);
    if (req is null) return NotFound();

    var allowed = await authz.AuthorizeAsync(User, req, "CanModifyRequest");
    if (!allowed.Succeeded) return Forbid();

    req.Status = dto.Status;
    await _db.SaveChangesAsync(ct);
    return NoContent();
}`,
          complexityOrImpact: 'Zero algorithm confusion · BOLA/IDOR eliminated · Reusable policy',
          annotations: [
            'Pins RSA-SHA256 and tight ClockSkew (default 5 min is overly generous).',
            'Centralizes owner + department + Admin policy in one testable AuthorizationHandler.',
          ],
        },
        keyTakeaway:
          'Validate iss/aud/exp/alg explicitly, rotate hashed refresh tokens with reuse detection, and enforce resource-based policies to stop IDOR.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'Use short-lived RS256-signed JWTs for stateless API authentication, paired with hashed rotating refresh tokens in HttpOnly cookies for revocation — and enforce policy/resource-based authorization instead of brittle role strings.',
      underTheHood:
        'A JWT is Base64URL-encoded (signed, NOT encrypted), so API services verify authenticity locally using the issuer’s public JWKS key without hitting an auth DB on every call. Because access tokens can’t be revoked mid-flight without a denylist, we cap expiry at 5–15 minutes and use single-use refresh token families with reuse detection.',
      tradeOff:
        'Stateless JWTs cut auth DB latency to zero across microservices, at the cost of a small revocation window (mitigated by short TTLs or a Redis JTI denylist for high-risk actions like logout/password reset).',
      resumeExample: {
        project: 'Wipro — 10+ Secured Enterprise Endpoints',
        story:
          'At Wipro, I designed and secured 10+ ASP.NET Core endpoints using JWT Bearer authentication and role/policy-based authorization, enforcing strict claim validation, centralized 401/403 error responses, and ownership checks before mutating sensitive enterprise records.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-auth-1',
        question: 'If a user clicks "Logout" or gets fired immediately, how do you invalidate their still-valid JWT?',
        interviewerIntent: 'Exposes the stateless revocation trade-off.',
        winningAnswer:
          'Delete/revoke the refresh token family immediately so they cannot renew, keep access token TTL short (5–15 min), and for immediate hard revocation maintain a Redis denylist of revoked `jti` (or user `token_version` / security stamp) checked with TTL matching the remaining JWT lifetime.',
        redFlag: 'Saying "Just delete the JWT from localStorage" (stolen copies still work!).',
      },
      {
        id: 'trap-auth-2',
        question: 'Why prefer Authorization Code Flow + PKCE over Implicit Flow in SPAs?',
        interviewerIntent: 'Modern OAuth 2.1 security fluency.',
        winningAnswer:
          'Implicit Flow exposes access tokens directly in the browser URL fragment (leaking via history, Referer headers, and browser extensions). Auth Code + PKCE exchanges a one-time code bound to a dynamic `code_verifier` hash, preventing interception attacks.',
        redFlag: 'Recommending Implicit Flow for React apps.',
      },
      {
        id: 'trap-auth-3',
        question: 'How does storing JWTs in localStorage vs HttpOnly cookies change your attack surface?',
        interviewerIntent: 'XSS vs CSRF trade-off reasoning.',
        winningAnswer:
          'localStorage is vulnerable to XSS (any injected script can exfiltrate the token) while immune to classic CSRF. HttpOnly Secure SameSite cookies block JS exfiltration (neutralizing XSS theft) and mitigate CSRF when paired with SameSite=Lax/Strict and anti-forgery tokens.',
        redFlag: 'Saying "HttpOnly cookies are 100% immune to all web attacks."',
      },
    ],
  },
];
