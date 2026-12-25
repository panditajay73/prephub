import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const BACKEND_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'cs-syntax-essentials',
    moduleId: 'm1-backend',
    title: 'C# Syntax Essentials (Types, Classes, Collections & LINQ)',
    subtitle:
      'Build rock-solid C# fluency before tackling CLR internals, async state machines, and ASP.NET Core architecture.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['csharp', 'basics', 'oop', 'linq', 'collections'],
    tldr: {
      metric: 'O(1) Dict/List index · O(n) LINQ scan',
      useCase: 'Typed backend business logic, DTOs & data shaping',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'C# is a statically typed, garbage-collected, object-oriented language running on the .NET CLR. You declare explicit types (or `var` with compile-time inference), model data with classes/records, store items in generic collections, and query them declaratively with LINQ.',
      whyItMatters:
        'Every .NET interview starts by checking whether you know value vs reference types, safe null handling, `List<T>` vs `Dictionary<K,V>`, and deferred execution in LINQ—weak fundamentals here break every downstream topic.',
      keyTakeaway:
        'Use `record` for immutable DTOs, `Dictionary<K,V>` for fast lookups, and always watch for multiple enumeration of `IEnumerable<T>`.',
    },
    stepFlow: {
      title: 'How C# Code Runs From Source to Execution',
      steps: [
        { step: 'Step 1', title: 'Write .cs Source', detail: 'Classes, records, methods, and LINQ queries are type-checked.' },
        { step: 'Step 2', title: 'Roslyn Compiler', detail: 'Compiles C# into platform-neutral Intermediate Language (IL) inside `.dll`.' },
        { step: 'Step 3', title: 'JIT Compilation', detail: 'The CLR JIT compiles IL methods into native CPU instructions on first call.' },
        { step: 'Step 4', title: 'GC & Execution', detail: 'CPU runs native code while the Garbage Collector reclaims unused heap objects.' },
      ],
    },
    comparison: {
      title: 'class vs record vs struct (Quick Guide)',
      optionALabel: 'class / record (Reference Type)',
      optionBLabel: 'struct (Value Type)',
      rows: [
        { criterion: 'Memory Location', optionA: 'Allocated on the managed Heap (reference on Stack).', optionB: 'Stored inline (Stack or inside parent object).' },
        { criterion: 'Copy Behavior', optionA: 'Copies reference — two variables share the same instance.', optionB: 'Copies the entire value — mutations stay isolated.' },
        { criterion: 'When to Use', optionA: 'Entities, services (`class`), immutable DTOs/API models (`record`).', optionB: 'Tiny, immutable values (e.g., `Point`, `Money`, <= 16 bytes).' },
        { criterion: 'Performance', optionA: 'Low copy cost for large objects; managed by GC.', optionB: 'Zero GC pressure; avoid boxing or huge structs.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of a `class` as a house blueprint, an object as a built house, `List<T>` as a numbered shelf, `Dictionary<K,V>` as a labeled cabinet, and LINQ as SQL for in-memory objects.',
      coreSyntax: 'var activeEmails = users.Where(u => u.IsActive).Select(u => u.Email).ToList();',
      commonMistake:
        'Calling `.Count()` and then looping over the same `IEnumerable<T>` query twice instead of materializing once with `.ToList()`.',
    },
    theory: {
      summary:
        'Modern C# combines strong static typing with concise syntax: nullable reference types (`string?`), primary constructors, `record` types for DTOs, generic collections (`List<T>`, `Dictionary<TKey, TValue>`, `HashSet<T>`), and composable LINQ pipelines (`Where`, `Select`, `GroupBy`, `Any`).',
      sections: [
        {
          heading: 'Value Types, Reference Types & Nullable Safety',
          content:
            'Built-in primitives (`int`, `bool`, `double`, `DateTime`, `Guid`) are value types. `string`, arrays, and classes are reference types. Enable nullable reference types (`<Nullable>enable</Nullable>`) so the compiler warns before a `NullReferenceException` ships to production.',
          bulletPoints: [
            '`int x = 10;` copies value; `var b = listA;` copies pointer.',
            '`string? nickname = null;` explicitly marks optional values.',
            'Use `??` (null-coalescing) and `?.` (null-conditional) for concise guards.',
          ],
        },
        {
          heading: 'Choosing the Right Generic Collection',
          content:
            'Picking the wrong collection silently turns an O(n) API endpoint into O(n²). Know the exact lookup cost before choosing.',
          bulletPoints: [
            '`List<T>`: O(1) index access, O(1) amortized `Add`, O(n) `Contains`.',
            '`Dictionary<K, V>`: O(1) average lookup by key via hashing.',
            '`HashSet<T>`: O(1) membership test (`Contains`) and automatic deduplication.',
          ],
        },
        {
          heading: 'LINQ Deferred Execution',
          content:
            'Operators like `Where` and `Select` do NOT run when defined — they build a lazy iterator pipeline that executes only when enumerated (`foreach`, `.ToList()`, `.FirstOrDefault()`, `.Count()`).',
          callout: {
            type: 'warning',
            title: 'Watch Out for Double Execution',
            text: 'If you pass an unmaterialized `IEnumerable<T>` into two loops or check `.Any()` then iterate it, the filter/projection runs twice. Materialize once with `.ToList()` when reusing results.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'cs-collections-linq-flow',
        title: 'LINQ Deferred Execution Pipeline',
        caption: 'Filtering and projection stay lazy until a terminal operator materializes the result.',
        mermaid: `flowchart LR
  SRC["List<Order> (1000 rows)"] --> W["Where(o => o.Total > 500) [Lazy]"]
  W --> S["Select(o => o.Id) [Lazy]"]
  S --> T["ToList() [Executes Now]"]
  T --> OUT["List<int> (materialized once)"]`,
        keyInsights: [
          'Chaining `Where` + `Select` allocates almost nothing until enumeration.',
          'Terminal operators (`ToList`, `ToArray`, `First`, `Count`, `Sum`) trigger the loop.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Deduplicating Emails With HashSet vs List',
      analogy: 'Checking a paper sign-in sheet line by line (`List.Contains`) vs jumping straight to the alphabetized tab (`HashSet.Contains`).',
      steps: [
        'Receive 10,000 raw user emails from an import file.',
        'With `List<string>.Contains()`, each new email scans up to 10,000 existing items (~50M comparisons).',
        'With `HashSet<string>(StringComparer.OrdinalIgnoreCase)`, each email hashes in O(1) (~10,000 operations).',
        'Finish deduplication in ~1ms instead of hundreds of milliseconds.',
      ],
    },
    codeComparisons: [
      {
        id: 'cs-basics-lookup',
        scenario: 'Filtering active users and matching them against blocked IDs',
        junior: {
          title: 'Junior / Slow O(n × m) Lookup & Loose Types',
          language: 'csharp',
          complexityOrImpact: 'O(n × m) time · Double enumeration',
          code: `using System.Collections;

public class UserHelper
{
    public List<string> GetAllowedEmails(List<User> users, List<int> blockedIds)
    {
        var query = users.Where(u => u.IsActive && !blockedIds.Contains(u.Id));
        if (query.Count() == 0)
            return new List<string>();

        var result = new List<string>();
        foreach (var u in query) // enumerates a second time
        {
            result.Add(u.Email);
        }
        return result;
    }
}`,
          annotations: [
            '`blockedIds.Contains()` scans the whole list for every user.',
            '`query.Count()` + `foreach` executes the `Where` filter twice.',
          ],
        },
        senior: {
          title: 'Senior / Clean O(n + m) With HashSet, Record & LINQ',
          language: 'csharp',
          complexityOrImpact: 'O(n + m) time · Single pass',
          code: `public sealed record UserDto(int Id, string Email, bool IsActive);

public static class UserFilter
{
    public static IReadOnlyList<string> GetAllowedEmails(
        IReadOnlyCollection<UserDto> users,
        IEnumerable<int> blockedIds)
    {
        var blockedSet = blockedIds.ToHashSet();

        return users
            .Where(u => u.IsActive && !blockedSet.Contains(u.Id))
            .Select(u => u.Email)
            .ToList();
    }
}`,
          annotations: [
            '`ToHashSet()` turns membership checks from O(m) into O(1).',
            '`record` gives clean value equality, immutability, and concise syntax.',
            'Single `.ToList()` materializes once with no wasted enumeration.',
          ],
        },
        keyTakeaway: 'Combining `HashSet<T>` with a single materialized LINQ query eliminates both O(n²) scans and multiple enumerations.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45–60 sec',
      directAnswer:
        'C# is a strongly typed, compiled-to-IL language managed by the .NET CLR. In day-to-day backend code I rely on immutable `record` DTOs, nullable reference safety, the right generic collection (`List`, `Dictionary`, `HashSet`), and lazy LINQ pipelines materialized once.',
      underTheHood:
        'Value types like `int` and `struct` store data directly with no heap allocation unless boxed, while classes/records live on the heap and are reclaimed by the generational GC. LINQ compiles into iterator state machines that execute only on terminal enumeration.',
      tradeOff:
        'LINQ improves readability dramatically, but chaining many operators on hot loops adds delegate/enumerator allocations—for tight high-frequency code, a plain `for` loop or `Span<T>` is faster.',
      resumeExample: {
        project: 'Enterprise Order API',
        story:
          'Refactored a CSV import validator from repeated `List.Contains` checks and double-enumerated LINQ into a `HashSet` lookup + single `.ToList()`, cutting batch processing from ~1.8s down to ~12ms.',
      },
    },
    trapQuestions: [
      {
        id: 'cs-trap-1',
        question: 'Is `string` a value type or a reference type, and why does it behave like a value type when compared?',
        interviewerIntent: 'Checks whether you understand immutability and overridden equality operators.',
        winningAnswer:
          '`string` is a reference type stored on the managed heap, but it is immutable and overrides `==` and `Equals()` to compare character contents rather than memory references.',
        redFlag: 'Saying `string` is a value type stored on the stack.',
      },
      {
        id: 'cs-trap-2',
        question: 'What is the difference between `IEnumerable<T>` and `IQueryable<T>`?',
        interviewerIntent: 'Tests whether you know in-memory LINQ vs SQL query translation.',
        winningAnswer:
          '`IEnumerable<T>` uses delegates and filters data in application memory (after fetching rows). `IQueryable<T>` builds an expression tree that providers like EF Core translate into SQL so filtering runs on the database server.',
        redFlag: 'Saying they are interchangeable or casting `DbSet` to `IEnumerable` before calling `.Where()`.',
      },
    ],
    videoResources: [
      { title: 'C# Full Course for Beginners (4+ hrs)', channel: 'freeCodeCamp', url: yt('freeCodeCamp C# tutorial for beginners'), duration: '4h 30m', popularityRank: 1, viewsEstimate: '6.5M+ views', level: 'Beginner' },
      { title: 'LINQ in C# Explained Simply', channel: 'IAmTimCorey', url: yt('IAmTimCorey LINQ in C#'), duration: '35 min', popularityRank: 2, viewsEstimate: '900K+ views', level: 'Beginner' },
      { title: 'Records vs Classes vs Structs in C#', channel: 'Nick Chapsas', url: yt('Nick Chapsas record vs class vs struct'), duration: '15 min', popularityRank: 3, viewsEstimate: '480K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'http-rest-json-basics',
    moduleId: 'm1-backend',
    title: 'How HTTP, REST APIs & JSON Actually Work',
    subtitle:
      'Master the request/response lifecycle, HTTP verbs, idempotency, JSON payloads, and status codes (200/201/400/401/403/404/500).',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['http', 'rest', 'json', 'status-codes', 'api'],
    tldr: {
      metric: 'Stateless req/res · 1 RTT (+ TLS)',
      useCase: 'Client-to-server communication for web & mobile apps',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'HTTP is a stateless text/binary protocol where a client sends a Request (Method + URL + Headers + optional JSON Body) and a server sends back a Response (Status Code + Headers + Body). REST organizes URLs around resources (nouns) manipulated with standard HTTP verbs.',
      whyItMatters:
        'Almost every backend and full-stack interview probes status-code precision (`401` vs `403`, `400` vs `422`), `PUT` vs `PATCH`, and idempotency—getting these right signals real API engineering maturity.',
      keyTakeaway:
        'Resources are nouns (`/api/orders/42`), verbs are HTTP methods (`GET/POST/PUT/PATCH/DELETE`), and `401` means unauthenticated while `403` means forbidden.',
    },
    stepFlow: {
      title: 'HTTP Request → Response Lifecycle',
      steps: [
        { step: 'Step 1', title: 'Client Builds Request', detail: 'Method (`POST`), URL (`/api/orders`), headers (`Authorization`, `Content-Type: application/json`), JSON body.' },
        { step: 'Step 2', title: 'DNS + TCP + TLS', detail: 'Resolves hostname to IP and establishes an encrypted HTTPS tunnel.' },
        { step: 'Step 3', title: 'Server Processes', detail: 'Middleware checks auth, validates JSON, runs business logic, queries database.' },
        { step: 'Step 4', title: 'JSON Response Returned', detail: 'Sends numeric status code (`201 Created`), headers (`Location`), and JSON body.' },
      ],
    },
    comparison: {
      title: 'Key HTTP Semantics: 401 vs 403 & PUT vs PATCH',
      optionALabel: '401 Unauthorized / PUT (Full Replace)',
      optionBLabel: '403 Forbidden / PATCH (Partial Update)',
      rows: [
        { criterion: 'Auth Meaning', optionA: '401: "Who are you?" — missing, invalid, or expired token.', optionB: '403: "I know who you are, but you lack permission."' },
        { criterion: 'Update Scope', optionA: 'PUT replaces the entire resource representation.', optionB: 'PATCH modifies only the fields sent in the request.' },
        { criterion: 'Idempotency', optionA: 'PUT is idempotent (repeating it yields the same state).', optionB: 'PATCH can be idempotent if using set semantics (not increments).' },
        { criterion: 'Common Mistake', optionA: 'Returning `200 OK` with `{ "error": "..." }` inside body.', optionB: 'Using `POST` for reads or `GET` with side effects.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of HTTP like ordering at a restaurant counter: you hand over a structured slip (Request), and the kitchen hands back a numbered tray tag (Status Code: `200` ok, `201` created, `400` bad order, `404` not on menu, `500` kitchen broke) plus food (JSON).',
      coreSyntax: 'POST /api/orders  →  201 Created  { "id": 42, "status": "Pending" }',
      commonMistake:
        'Returning HTTP `200 OK` for every response and hiding errors inside `{ "success": false }`—which breaks caches, monitoring alerts, and HTTP client error handling.',
    },
    theory: {
      summary:
        'REST APIs expose domain entities over HTTP using standard methods and meaningful status codes. Mastering the 7 core status codes—`200`, `201`, `400`, `401`, `403`, `404`, and `500`—covers 95% of real-world endpoints.',
      sections: [
        {
          heading: 'Core HTTP Status Codes Every Engineer Memorizes',
          content: 'Status codes group cleanly by their first digit: `2xx` success, `4xx` client mistake, `5xx` server crash.',
          bulletPoints: [
            '`200 OK` — Standard success (`GET`, `PUT`, `PATCH`).',
            '`201 Created` — New resource created (`POST`); include `Location` header.',
            '`204 No Content` — Success with empty body (`DELETE`).',
            '`400 Bad Request` — Invalid JSON or failed validation rules.',
            '`401 Unauthorized` — Missing or invalid authentication credentials.',
            '`403 Forbidden` — Authenticated user lacks required role/permission.',
            '`404 Not Found` — Resource ID does not exist.',
            '`500 Internal Server Error` — Unhandled server exception (never leak stack traces!).',
          ],
        },
        {
          heading: 'Safe & Idempotent Methods',
          content:
            'Understanding idempotency lets proxies, browsers, and retry policies safely retry failed requests without double-charging users.',
          bulletPoints: [
            'Safe (no side effects): `GET`, `HEAD`.',
            'Idempotent (repeat N times = same state): `GET`, `PUT`, `DELETE`.',
            'Non-idempotent: `POST` (creates duplicates unless protected by an `Idempotency-Key` header).',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'http-status-decision',
        title: 'API Status Code Decision Flow',
        caption: 'Follow this checklist in ASP.NET Core / Express / FastAPI so every endpoint returns exact HTTP semantics.',
        mermaid: `flowchart TD
  REQ["Incoming Request"] --> AUTH{"Valid token?"}
  AUTH -->|No| S401["401 Unauthorized"]
  AUTH -->|Yes| PERM{"Allowed role/scope?"}
  PERM -->|No| S403["403 Forbidden"]
  PERM -->|Yes| VAL{"Valid JSON & rules?"}
  VAL -->|No| S400["400 Bad Request"]
  VAL -->|Yes| FOUND{"Resource exists?"}
  FOUND -->|No| S404["404 Not Found"]
  FOUND -->|Yes| OK["200 OK / 201 Created / 204 No Content"]`,
        keyInsights: [
          'Check authentication (`401`) before authorization (`403`) and validation (`400`).',
          'Never expose raw SQL/exception details in `500` responses—return a correlation ID + generic message.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Inspecting a Raw HTTP Exchange',
      analogy: 'An HTTP message is just an addressed envelope (headers + URL) holding a neatly formatted receipt (JSON body).',
      steps: [
        'Client sends: `POST /api/users HTTP/1.1` with `Content-Type: application/json` and `{"name":"Alex","email":"alex@example.com"}`.',
        'Server validates fields; email format is valid and unique.',
        'Server saves row in DB (new ID `105`).',
        'Server returns `HTTP/1.1 201 Created`, header `Location: /api/users/105`, and body `{"id":105,"name":"Alex"}`.',
      ],
    },
    codeComparisons: [
      {
        id: 'http-rest-design',
        scenario: 'Designing a REST endpoint response and URL naming',
        junior: {
          title: 'Junior / RPC-style URL & Always 200 OK',
          language: 'json',
          complexityOrImpact: 'Breaks HTTP caching, retries & alerts',
          code: `// Bad: Verb in URL + 200 OK for errors
POST /api/createNewUser?password=secret

HTTP/1.1 200 OK
{
  "success": false,
  "error": "NullReferenceException at UserService.cs:42"
}`,
          annotations: [
            'Secrets in query strings leak into server & proxy logs.',
            'Returning `200` hides real failures from dashboards and clients.',
          ],
        },
        senior: {
          title: 'Senior / RESTful Nouns, Proper Status & ProblemDetails',
          language: 'json',
          complexityOrImpact: 'RFC 7807 compliant · Cache & monitor friendly',
          code: `// Good: Noun resource, HTTPS body, exact status code
POST /api/v1/users
Content-Type: application/json

HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
{
  "title": "Validation failed",
  "status": 400,
  "errors": { "email": ["Email is already registered."] },
  "traceId": "00-4bf92f3577b34da6-00f067aa0ba902b7-00"
}`,
          annotations: [
            'No secrets in URL; versioned noun path `/api/v1/users`.',
            'Standard `ProblemDetails` JSON makes client error parsing predictable.',
          ],
        },
        keyTakeaway: 'Use accurate HTTP status codes and RFC 7807 `ProblemDetails` instead of wrapping errors in `200 OK`.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'HTTP is a stateless request/response protocol over TCP/TLS. REST applies a clean contract on top: noun-based URLs, HTTP verbs for actions (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), JSON payloads, and semantic status codes (`200/201/204/400/401/403/404/500`).',
      underTheHood:
        'Because HTTP is stateless, every request carries all context needed—such as an `Authorization: Bearer <jwt>` header—so any server behind a load balancer can process it without sticky sessions.',
      tradeOff:
        'REST over JSON is universally readable and debuggable, though verbose compared to gRPC/Protobuf for high-throughput internal microservice calls.',
      resumeExample: {
        project: 'Multi-Service REST Platform',
        story:
          'Standardized all error responses on ASP.NET Core `ProblemDetails` with accurate `400/401/403/404` codes and trace IDs, cutting frontend debugging time and fixing false-green 2xx monitoring alerts.',
      },
    },
    trapQuestions: [
      {
        id: 'http-trap-1',
        question: 'If a client retries a timed-out `POST /payments` request, how do you prevent charging the card twice?',
        interviewerIntent: 'Connects REST non-idempotency to real production safety.',
        winningAnswer:
          'Require an `Idempotency-Key` header (UUID generated by the client per checkout attempt). Store the key + result in Redis/SQL with a unique constraint so retries return the original response instead of charging again.',
        redFlag: 'Saying "Just disable the submit button in React" (network retries happen outside the UI).',
      },
      {
        id: 'http-trap-2',
        question: 'What is the exact difference between `401 Unauthorized` and `403 Forbidden`?',
        interviewerIntent: 'Tests fundamental auth terminology.',
        winningAnswer:
          'Despite the name, `401` means **unauthenticated** (missing or invalid token). `403` means **authenticated but not authorized** (valid user trying to hit an admin-only endpoint).',
        redFlag: 'Reversing them or returning `401` when a logged-in non-admin lacks a role.',
      },
    ],
    videoResources: [
      { title: 'HTTP Crash Course & Exploration', channel: 'Traversy Media', url: yt('Traversy Media HTTP crash course'), duration: '35 min', popularityRank: 1, viewsEstimate: '2.1M+ views', level: 'Beginner' },
      { title: 'REST API Concepts and Examples', channel: 'WebConcepts / ByteByteGo', url: yt('ByteByteGo REST API explained'), duration: '12 min', popularityRank: 2, viewsEstimate: '1.6M+ views', level: 'Beginner' },
      { title: 'HTTP Status Codes in 10 Minutes', channel: 'Web Dev Simplified', url: yt('HTTP status codes explained Web Dev Simplified'), duration: '10 min', popularityRank: 3, viewsEstimate: '900K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'aspnet-controllers-crud',
    moduleId: 'm1-backend',
    title: 'Intro to Controllers, Routing & Basic CRUD in ASP.NET Core',
    subtitle:
      'Build your first clean REST controller with attribute routing, model validation, DTOs, and async CRUD actions.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['aspnet-core', 'controllers', 'routing', 'crud', 'dotnet'],
    tldr: {
      metric: '5 standard CRUD routes · Async I/O',
      useCase: 'Building backend REST APIs in .NET',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'A Controller is a C# class inheriting `ControllerBase` decorated with `[ApiController]` and `[Route("api/[controller]")]`. Attribute routes map HTTP verbs + URL templates directly to C# action methods returning `ActionResult<T>`.',
      whyItMatters:
        'Understanding how routing, model binding, automatic `400` validation, and DTO separation work is the bedrock before writing clean production ASP.NET Core APIs.',
      keyTakeaway:
        'Never expose EF Core database entities directly in controllers—always accept Create/Update DTOs and return Response DTOs with `async Task<ActionResult<T>>`.',
    },
    stepFlow: {
      title: 'How ASP.NET Core Handles a Controller Action',
      steps: [
        { step: 'Step 1', title: 'Route Match', detail: 'Maps `GET /api/products/5` to `ProductsController.GetById(5)`.' },
        { step: 'Step 2', title: 'Model Binding', detail: 'Extracts `id` from route, filters from query string, DTO from JSON body.' },
        { step: 'Step 3', title: 'Validation', detail: '`[ApiController]` auto-returns `400 ProblemDetails` if data annotations fail.' },
        { step: 'Step 4', title: 'Action Execution', detail: 'Runs async service/DB call and returns `Ok()`, `CreatedAtAction()`, or `NotFound()`.' },
      ],
    },
    comparison: {
      title: 'Controllers vs Minimal APIs',
      optionALabel: 'MVC Controllers (`ControllerBase`)',
      optionBLabel: 'Minimal APIs (`app.MapGet`)',
      rows: [
        { criterion: 'Best For', optionA: 'Large enterprise APIs with many grouped endpoints & filters.', optionB: 'Lightweight microservices, serverless functions, fast prototypes.' },
        { criterion: 'Structure', optionA: 'Class-based grouping with `[ApiController]` attributes.', optionB: 'Concise lambda endpoints mapped directly in `Program.cs`.' },
        { criterion: 'Overhead', optionA: 'Slightly higher reflection/filter pipeline overhead.', optionB: 'Marginally faster startup and lower memory footprint.' },
        { criterion: 'Features', optionA: 'Built-in ModelState, action filters, conventions out of the box.', optionB: 'Cleaner OpenAPI trimming & AOT support in modern .NET.' },
      ],
    },
    foundations: {
      mentalModel:
        'A controller is a receptionist at the API front desk: it receives the caller’s form (DTO), checks it’s filled out properly, hands it to the right department (Service/DB), and replies with the right HTTP receipt (`200`, `201`, `404`).',
      coreSyntax: '[HttpGet("{id:int}")] public async Task<ActionResult<ProductDto>> GetById(int id, CancellationToken ct)',
      commonMistake:
        'Binding request bodies directly to EF Core entity classes (mass-assignment bug allowing callers to overwrite `IsAdmin` or `Price`).',
    },
    theory: {
      summary:
        'A well-structured CRUD controller maps the five standard actions (`GET` list, `GET` by id, `POST` create, `PUT/PATCH` update, `DELETE` remove), applies route constraints (`{id:int}`), validates input DTOs, forwards `CancellationToken`, and returns explicit `ActionResult<T>` status codes.',
      sections: [
        {
          heading: 'The 5 Standard REST CRUD Routes',
          content: 'Keep controller endpoints predictable so any developer or client SDK can consume them intuitively.',
          bulletPoints: [
            '`GET /api/tasks` → `200 OK` with list (paginated for large tables).',
            '`GET /api/tasks/{id:int}` → `200 OK` or `404 Not Found`.',
            '`POST /api/tasks` → `201 Created` via `CreatedAtAction(nameof(GetById), ...)`.',
            '`PUT /api/tasks/{id:int}` → `204 No Content` or `200 OK`.',
            '`DELETE /api/tasks/{id:int}` → `204 No Content` or `404 Not Found`.',
          ],
        },
        {
          heading: 'What `[ApiController]` Gives You Automatically',
          content:
            'Always add `[ApiController]` to REST controllers—it enables three essential defaults automatically.',
          bulletPoints: [
            'Automatic HTTP `400` responses when model validation fails.',
            'Automatic source inference (`[FromBody]` for complex DTOs, `[FromRoute]` / `[FromQuery]` for primitives).',
            'RFC 7807 `ProblemDetails` formatting for client errors.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'aspnet-controller-crud-diagram',
        title: 'Clean Controller → Service → Database Boundary',
        caption: 'Controllers handle HTTP concerns only; business rules live in services and persistence in EF Core.',
        mermaid: `flowchart LR
  C["HTTP Client"] --> CTRL["TasksController (HTTP, DTOs, Status Codes)"]
  CTRL --> SVC["ITaskService (Business Rules)"]
  SVC --> DB["AppDbContext / SQL Server"]
  DB --> SVC
  SVC --> CTRL
  CTRL -->|"201 Created + DTO"| C`,
        keyInsights: [
          'Thin controllers stay easy to read, test, and maintain as features grow.',
          'Separating DTOs from Entities prevents accidental over-posting vulnerabilities.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Tracing `POST /api/tasks` Step by Step',
      analogy: 'Dropping off a job ticket at a service desk and getting back a claim slip pointing to `/api/tasks/12`.',
      steps: [
        'Client sends `POST /api/tasks` with `{"title":"Learn B+ Trees"}`.',
        '`[ApiController]` deserializes JSON to `CreateTaskDto` and validates `[Required]` + `[MaxLength(120)]`.',
        'Controller awaits `_service.CreateAsync(dto, ct)`.',
        'Controller returns `CreatedAtAction(nameof(GetById), new { id = created.Id }, created)` → HTTP `201` with `Location` header.',
      ],
    },
    codeComparisons: [
      {
        id: 'aspnet-crud-controller',
        scenario: 'Implementing Create and Read endpoints in ASP.NET Core',
        junior: {
          title: 'Junior / Entity Exposed, Sync DB Call & Wrong Status',
          language: 'csharp',
          complexityOrImpact: 'Over-posting risk · Blocks threads · Wrong HTTP status',
          code: `[Route("api/tasks")]
public class TasksController : Controller
{
    private readonly AppDbContext _db;
    public TasksController(AppDbContext db) => _db = db;

    [HttpPost("create")]
    public TaskItem Create(TaskItem entity) // Exposes DB entity!
    {
        _db.Tasks.Add(entity);
        _db.SaveChanges(); // Synchronous blocking call!
        return entity; // Returns 200 instead of 201
    }
}`,
          annotations: [
            'Accepting `TaskItem` lets attackers send `"isOwner": true` or fake IDs.',
            'Missing `[ApiController]`, `async/await`, validation, and `201 Created`.',
          ],
        },
        senior: {
          title: 'Senior / Thin Async Controller With DTOs & Exact Status Codes',
          language: 'csharp',
          complexityOrImpact: 'Safe binding · Non-blocking · RESTful contract',
          code: `[ApiController]
[Route("api/v1/[controller]")]
public sealed class TasksController(ITaskService service) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskDto>> GetById(int id, CancellationToken ct)
    {
        var task = await service.GetByIdAsync(id, ct);
        return task is null ? NotFound() : Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult<TaskDto>> Create(
        CreateTaskDto dto,
        CancellationToken ct)
    {
        var created = await service.CreateAsync(dto, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }
}

public sealed record CreateTaskDto([Required, MaxLength(120)] string Title);
public sealed record TaskDto(int Id, string Title, bool IsDone);`,
          annotations: [
            'Uses `ControllerBase` (no unneeded MVC View overhead) + `[ApiController]`.',
            'Passes `CancellationToken` so aborted client requests cancel DB queries.',
            'Returns `CreatedAtAction` (`201`) with a standard `Location` header.',
          ],
        },
        keyTakeaway: 'Keep controllers thin, async, typed with DTOs, and returning exact `ActionResult<T>` codes (`Ok`, `NotFound`, `CreatedAtAction`).',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'In ASP.NET Core, controllers decorated with `[ApiController]` and `[Route]` map HTTP verbs and routes to async action methods. I keep controllers thin—handling only HTTP binding, validation, and status codes—while delegating logic to services and using separate DTOs.',
      underTheHood:
        'Endpoint routing matches the route table in middleware, binds route/query/body values using formatters (`System.Text.Json`), validates attributes into `ModelState`, and short-circuits with `400 ProblemDetails` if invalid.',
      tradeOff:
        'Controllers give great structure and conventions for medium-to-large APIs, whereas Minimal APIs shine for small, ultra-lean microservices.',
      resumeExample: {
        project: 'REST API Backend Service',
        story:
          'Split direct EF Core entity binding in legacy controllers into explicit `Create/Update/Response` records and added `CancellationToken` forwarding across all endpoints, eliminating over-posting risks.',
      },
    },
    trapQuestions: [
      {
        id: 'crud-trap-1',
        question: 'Why inherit from `ControllerBase` instead of `Controller` for a Web API?',
        interviewerIntent: 'Checks whether you understand MVC vs API base classes.',
        winningAnswer:
          '`Controller` extends `ControllerBase` by adding Razor View support (`View()`, `ViewBag`, `TempData`), which REST JSON APIs don’t need. `ControllerBase` provides only API helpers like `Ok()`, `NotFound()`, and `CreatedAtAction()`.',
        redFlag: 'Saying they are identical.',
      },
      {
        id: 'crud-trap-2',
        question: 'Why pass `CancellationToken ct` into controller actions?',
        interviewerIntent: 'Tests production awareness of wasted server work.',
        winningAnswer:
          'If a user closes their tab or hits a timeout, ASP.NET Core signals `ct`. Forwarding it to EF Core and `HttpClient` cancels the in-flight DB query and frees thread/connection resources immediately.',
        redFlag: 'Thinking `CancellationToken` is only for background timers.',
      },
    ],
    videoResources: [
      { title: 'ASP.NET Core Web API Crash Course', channel: 'Nick Chapsas / Teddy Smith', url: yt('ASP.NET Core Web API CRUD tutorial beginners'), duration: '1h 15m', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Beginner' },
      { title: 'Controllers vs Minimal APIs in .NET', channel: 'Nick Chapsas', url: yt('Nick Chapsas minimal APIs vs controllers'), duration: '14 min', popularityRank: 2, viewsEstimate: '420K+ views', level: 'Beginner' },
      { title: 'REST API Routing & DTOs in ASP.NET Core', channel: 'Milan Jovanović', url: yt('Milan Jovanovic ASP.NET Core DTOs routing'), duration: '18 min', popularityRank: 3, viewsEstimate: '310K+ views', level: 'Beginner' },
    ],
  },
];
