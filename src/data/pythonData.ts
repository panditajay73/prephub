import type { Topic } from '../types/study';

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const PYTHON_TOPICS: Topic[] = [
  {
    id: 'cpython-internals-memory',
    moduleId: 'm9-python',
    title: 'CPython Internals & Memory Management (Refcount, Cyclic GC & Mutability)',
    subtitle:
      'PyObject reference counting, cyclic garbage collector, small integer caching (-5..256), string interning, and the mutable default trap.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['python', 'cpython', 'memory', 'gc', 'mutability'],
    theory: {
      summary:
        'In CPython, everything is a heap-allocated `PyObject` holding a reference count (`ob_refcnt`) and a type pointer. Memory frees instantaneously when refcount drops to 0 — backed by a generational cyclic GC exclusively to break reference cycles.',
      sections: [
        {
          heading: 'Reference Counting + Cyclic Garbage Collector',
          content:
            'CPython uses a two-layer reclamation strategy instead of pure tracing GC like .NET/Java:',
          bulletPoints: [
            '**Reference Counting (Primary)**: every assignment or container insertion increments `ob_refcnt`; going out of scope or `del` decrements it. At `0`, memory is freed deterministically right away!',
            '**Cyclic GC (Generations 0/1/2)**: reference counting alone NEVER frees `a.next = b; b.next = a`. CPython’s cyclic detector periodically scans container objects to find and break unreachable reference islands.',
            '**Small Integer Cache & Interning**: CPython pre-allocates ints `-5` through `256` and interns identifier-like strings (`is` may appear True accidentally — ALWAYS use `==` for value equality, `is` only for `None`!).',
          ],
        },
        {
          heading: 'Mutable vs Immutable & The Default Argument Trap',
          content:
            'Function default argument objects are evaluated **EXACTLY ONCE at `def` definition time** — NOT on every function call.',
          bulletPoints: [
            'If you write `def add_item(x, bucket=[])`, EVERY caller shares the exact same list object in memory — leaking state across requests in FastAPI/Flask!',
            'Always default to immutable `None` sentinel and instantiate inside the function body.',
          ],
          callout: {
            type: 'warning',
            title: 'Production Data-Leak Bug',
            text: 'In multi-user web APIs (FastAPI/IntelliApply), a mutable default `tags=[]` or `ctx={}` can literally leak User A’s resume keywords into User B’s payload!',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-cpython-refcount',
        title: 'CPython Object Reclamation: Reference Counting vs Cyclic GC',
        caption: 'Normal acyclic objects drop immediately at refcount=0; reference cycles rely on Gen 0/1/2 cyclic detector.',
        mermaid: `flowchart LR
  Obj["PyObject (ob_refcnt, ob_type)"] --> Inc["Ref Assigned -> ob_refcnt++"]
  Inc --> Dec["Out of scope / del -> ob_refcnt--"]
  Dec --> Z{"ob_refcnt == 0?"}
  Z -->|Yes| Free["Immediate Free (Deterministic)"]
  Z -->|No| Cyc{"Self/Mutual Cycle (A <-> B)?"}
  Cyc -->|Yes| GC["Cyclic GC Scan (Gen 0 -> 1 -> 2)"]
  GC --> Free`,
        keyInsights: [
          'Use `slots` (`__slots__`) on millions of tiny data objects to skip per-instance `__dict__` hash maps and cut RAM by 40–60%.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Why Mutable Default Arguments Leak State',
      analogy: 'Think of `def fn(cart=[])` as leaving ONE shared shopping basket permanently bolted beside the store door instead of handing each customer a fresh basket.',
      steps: [
        'At import time: Python builds function object `add_skill` and allocates ONE list `L1 = []` attached to `add_skill.__defaults__`.',
        'Call 1 (`add_skill("C#")`): mutates `L1` -> `["C#"]`.',
        'Call 2 (`add_skill("Python")`): does NOT create a new list — mutates the SAME `L1` -> `["C#", "Python"]`!',
        'Fix (`def add_skill(skill, skills=None)`): checks `if skills is None: skills = []`, guaranteeing every caller gets a fresh isolated list.',
      ],
    },
    videoResources: [
      {
        title: 'CPython Memory Management & Reference Counting Explained',
        channel: 'Corey Schafer / ArjanCodes',
        url: yt('CPython memory management reference counting garbage collection'),
        duration: '18 min',
      },
      {
        title: 'Python Mutable Default Arguments & Object Model',
        channel: 'Corey Schafer',
        url: yt('Corey Schafer Python mutable default arguments'),
        duration: '12 min',
      },
    ],
    codeComparisons: [
      {
        id: 'cc-py-mutable-default',
        scenario: 'Collecting extracted resume skills per request safely',
        junior: {
          title: 'Mutable Default + Equality Bug (`is`)',
          language: 'python',
          code: `def collect_skills(raw: str, bucket: list[str] = [], limit: int = 256) -> list[str]:
    # BUG 1: bucket persists across ALL callers forever!
    bucket.extend(s.strip() for s in raw.split(","))
    # BUG 2: Using 'is' for value check breaks above 256!
    if len(bucket) is limit:
        print("Hit limit")
    return bucket`,
          complexityOrImpact: 'Cross-user state leak · Subtle bug for ints > 256',
          annotations: ['`257 is 257` evaluates False across separate runtime allocations.'],
        },
        senior: {
          title: 'None Sentinel + Value Equality (`==`) + __slots__ Data Class',
          language: 'python',
          code: `from dataclasses import dataclass

@dataclass(slots=True, frozen=True)
class ParsedSkill:
    name: str
    confidence: float

def collect_skills(raw: str, bucket: list[str] | None = None, limit: int = 256) -> list[str]:
    target = [] if bucket is None else list(bucket)
    target.extend(s.strip() for s in raw.split(",") if s.strip())
    if len(target) == limit:
        print("Hit limit")
    return target`,
          complexityOrImpact: 'Isolated per call · Immutable value safety · Lower RAM with slots',
          annotations: ['`slots=True` eliminates per-object `__dict__` overhead in large ingestion jobs.'],
        },
        keyTakeaway:
          'Never use mutable defaults (`[]`, `{}`), reserve `is` strictly for `None`, and leverage `dataclass(slots=True)` for memory-heavy pipelines.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'CPython manages memory primarily via deterministic reference counting (`ob_refcnt`), supplemented by a generational cyclic garbage collector to reclaim reference cycles.',
      underTheHood:
        'Every variable is a name pointing to a heap `PyObject`. Because default argument objects evaluate once when `def` executes, mutable defaults share state across calls. Small ints (-5..256) are cached, which is why value comparisons must always use `==`.',
      tradeOff:
        'Reference counting frees memory immediately with no GC pause surprises for acyclic data, yet increments/decrements counters on every read/write — which also historically motivated the GIL to avoid costly atomic refcount locks.',
      resumeExample: {
        project: 'IntelliApply & Wipro Python Automation',
        story:
          'Avoiding mutable defaults and using slotted/immutable Pydantic models keeps concurrent FastAPI resume-parsing requests cleanly isolated with predictable memory.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-py-mem-1',
        question: 'If `x = 256; y = 256; x is y` is True, why can `x = 257; y = 257; x is y` be False?',
        interviewerIntent: 'CPython small integer caching.',
        winningAnswer:
          'CPython interns integers `-5` through `256` as singleton objects at startup. Larger ints allocate fresh objects at runtime (unless folded in the same compiled code block). Always compare values with `==`.',
        redFlag: 'Using `is` for integer/string comparisons.',
      },
      {
        id: 'trap-py-mem-2',
        question: 'If you have a circular reference `a.self = a; del a`, does refcount hit 0?',
        interviewerIntent: 'Cyclic GC necessity.',
        winningAnswer:
          'No — `ob_refcnt` remains 1 because `a` references itself. Only CPython’s cyclic Garbage Collector (or `weakref`) eventually detects and frees the unreachable cycle.',
        redFlag: 'Saying Python uses pure reference counting with no GC.',
      },
      {
        id: 'trap-py-mem-3',
        question: 'Why does `tuple_with_list = ([1, 2], 3); tuple_with_list[0].append(3)` succeed if tuples are immutable?',
        interviewerIntent: 'Shallow immutability distinction.',
        winningAnswer:
          'A tuple’s slots (object pointers) cannot be reassigned, so the reference stays fixed — yet a mutable list object referenced inside it can still mutate internally.',
        redFlag: 'Assuming a tuple guarantees deep immutability of nested items.',
      },
    ],
  },
  {
    id: 'python-gil-concurrency',
    moduleId: 'm9-python',
    title: 'GIL (Global Interpreter Lock) & Python Concurrency Models',
    subtitle:
      'Threading (I/O-bound) vs Multiprocessing (CPU-bound) vs asyncio Event Loop — plus why blocking calls freeze async FastAPI.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['python', 'gil', 'asyncio', 'threading', 'multiprocessing'],
    theory: {
      summary:
        'The CPython GIL is a mutex allowing **only one thread to execute Python bytecode at a time** per process. Pick **asyncio** for massive concurrent I/O (HTTP/LLM/DB calls), **threads** for blocking C-backed I/O libraries, and **multiprocessing** for true multi-core CPU parallelism.',
      sections: [
        {
          heading: 'Choosing the Right Model: I/O-Bound vs CPU-Bound',
          content:
            'Know exact workload mapping cold — senior Python interviewers test this every single time:',
          bulletPoints: [
            '**`asyncio` (Single Thread, Event Loop)**: best for 1,000+ concurrent I/O waits (OpenAI API calls, httpx, asyncpg). Tiny memory footprint (~KB per coroutine vs MB per OS thread), zero GIL contention between tasks.',
            '**`threading` / `ThreadPoolExecutor`**: good for blocking sync I/O SDKs (boto3, legacy DB drivers). The GIL IS **released** during OS I/O waits and inside heavy C extensions (`numpy`, `pandas`).',
            '**`multiprocessing` / `ProcessPoolExecutor`**: bypasses the GIL completely by spawning separate OS processes (separate Python interpreter + memory space) for true multi-core CPU work (PDF OCR, image resizing, embeddings).',
            '*(2025/2026 note: Python 3.13/3.14 introduced experimental free-threaded `--disable-gil` builds, though GIL-enabled CPython remains the production default.)*',
          ],
          callout: {
            type: 'warning',
            title: 'The #1 FastAPI Production Bug',
            text: 'Calling synchronous `time.sleep(5)` or `requests.get()` inside an `async def` FastAPI endpoint **blocks the entire asyncio event loop thread**, stalling EVERY other concurrent user until it finishes!',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-gil-comparison',
        title: 'Concurrency Comparison: Threading vs Multiprocessing vs asyncio',
        caption: 'Only Multiprocessing runs Python bytecode simultaneously across CPU cores; asyncio multiplexes I/O on one thread.',
        mermaid: `sequenceDiagram
  participant Ev as asyncio (1 Thread)
  participant Th as Threading (GIL Mutex)
  participant MP as Multiprocessing (N Cores)

  Ev->>Ev: Task A awaits OpenAI -> yields instantly
  Ev->>Ev: Task B runs concurrently on SAME thread
  Th->>Th: Thread 1 holds GIL (blocks T2 CPU bytecode)
  Th->>Th: Thread 1 releases GIL during socket I/O
  MP->>MP: Core 1 (PID 101) & Core 2 (PID 102) run CPU in TRUE parallel!`,
        keyInsights: [
          'Asyncio is **cooperative multitasking**: tasks switch ONLY at `await` boundaries.',
          'Never spin up `ProcessPoolExecutor` per HTTP request — fork cost is huge; reuse a bounded pool.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Real-World Analogy: The Single-Chef Kitchen',
      analogy: 'GIL = 1 knife (only 1 chef chops at a time).',
      steps: [
        'CPU-bound (chopping 100 onions): 4 chefs sharing 1 knife (threading) is NO faster — you need **4 kitchens** (multiprocessing).',
        'I/O-bound (baking 10 pizzas in ovens): 1 chef puts Pizza 1 in oven, immediately preps Pizza 2 while Pizza 1 bakes (**asyncio**!).',
        'Blocking `requests.get()` inside `async def`: the chef stares silently at the oven door for 5 seconds while the whole restaurant waits.',
      ],
    },
    videoResources: [
      {
        title: 'Python GIL, Threading, Multiprocessing & Asyncio Deep Dive',
        channel: 'Corey Schafer / mCoding',
        url: yt('mCoding Python GIL asyncio multiprocessing explained'),
        duration: '20 min',
      },
      {
        title: 'FastAPI Async vs Sync Concurrency Pitfalls',
        channel: 'ByteByteGo / ArjanCodes',
        url: yt('ArjanCodes FastAPI asyncio blocking event loop'),
        duration: '15 min',
      },
    ],
    codeComparisons: [
      {
        id: 'cc-py-asyncio',
        scenario: 'Calling 10 external LLM/HTTP scoring endpoints concurrently inside FastAPI',
        junior: {
          title: 'Blocking requests.post() Inside async def',
          language: 'python',
          code: `import requests

async def score_resumes(urls: list[str]):
    results = []
    for url in urls:
        # BUG: Sync requests FREEZES the entire asyncio event loop!
        results.append(requests.post(url, timeout=10).json())
    return results  # 10 calls x 1s = 10s AND stalls other users!`,
          complexityOrImpact: '10s latency · Freezes entire FastAPI worker process',
          annotations: ['Never mix blocking `requests`/`time.sleep` inside `async def`.'],
        },
        senior: {
          title: 'Bounded httpx.AsyncClient + asyncio.gather + Semaphore',
          language: 'python',
          code: `import asyncio, httpx

async def score_resumes(urls: list[str]) -> list[dict]:
    sem = asyncio.Semaphore(5)  # Respect downstream rate limits!
    async with httpx.AsyncClient(timeout=10.0) as client:
        async def fetch(url: str) -> dict:
            async with sem:
                resp = await client.post(url)
                resp.raise_for_status()
                return resp.json()
        return await asyncio.gather(*(fetch(u) for u in urls))`,
          complexityOrImpact: '~2s total latency (5x faster) · Zero blocked event loop',
          annotations: ['Reuse a shared `httpx.AsyncClient` on app lifespan in prod for TCP connection pooling.'],
        },
        keyTakeaway:
          'Use `asyncio` + `httpx` + `Semaphore` for concurrent I/O, offload sync libs with `asyncio.to_thread`, and use `ProcessPoolExecutor` for CPU-bound Python work.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'CPython’s GIL allows only one thread to execute Python bytecode at once, so I use `asyncio` for high-concurrency I/O (LLM/DB calls), `ThreadPoolExecutor` for legacy blocking I/O, and `ProcessPoolExecutor` for true multi-core CPU tasks.',
      underTheHood:
        'The GIL protects CPython’s non-atomic reference counting from race conditions; it IS released during OS socket I/O and C extensions like NumPy. Asyncio sidesteps thread overhead via a single-threaded cooperative event loop yielding at every `await`.',
      tradeOff:
        'Multiprocessing breaks past the GIL with full RAM duplication per process and IPC serialization (pickle) overhead; asyncio uses tiny memory per task but breaks catastrophically if any coroutine executes blocking sync code.',
      resumeExample: {
        project: 'IntelliApply AI Microservice',
        story:
          'Running concurrent OpenAI embedding/LLM calls via `asyncio.gather` + `Semaphore` cut batch JD analysis latency dramatically while keeping FastAPI responsive under concurrent users.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-gil-1',
        question: 'In FastAPI, what is the difference between defining an endpoint as `def` vs `async def`?',
        interviewerIntent: 'Real FastAPI runtime mechanic.',
        winningAnswer:
          'FastAPI automatically dispatches plain `def` endpoints into an external **AnyIO ThreadPool** so blocking sync calls don’t freeze the loop. `async def` runs directly ON the main event loop — so any accidental blocking call inside `async def` stalls every request on that worker!',
        redFlag: 'Thinking `async def` is always safer even when calling sync `psycopg2`/`requests`.',
      },
      {
        id: 'trap-gil-2',
        question: 'Does NumPy matrix multiplication get bottlenecked by the Python GIL?',
        interviewerIntent: 'C-extension GIL release.',
        winningAnswer:
          'No — NumPy/SciPy/PyTorch execute heavy vector math in C/C++/CUDA and explicitly **release the GIL** during compute, allowing multithreaded parallelism inside numeric code.',
        redFlag: 'Saying "Python threads can NEVER use multiple CPU cores for anything."',
      },
      {
        id: 'trap-gil-3',
        question: 'How do you safely call a blocking CPU/PDF library from inside an `async def` route?',
        interviewerIntent: 'Bridging sync/async cleanly.',
        winningAnswer:
          'For blocking sync I/O use `await asyncio.to_thread(fn)`. For heavy CPU parsing use `await loop.run_in_executor(process_pool, fn)` or push the job onto Celery/RQ/Kafka background workers.',
        redFlag: 'Calling it straight inside `async def` because "it usually takes only 300ms".',
      },
    ],
  },
  {
    id: 'python-decorators-generators-ctx',
    moduleId: 'm9-python',
    title: 'Decorators, Generators (`yield`) & Context Managers',
    subtitle:
      'Writing production @retry/@timer decorators with functools.wraps, constant-memory streaming generators, and __enter__/__exit__.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['python', 'decorators', 'generators', 'yield', 'context-managers'],
    theory: {
      summary:
        'Three Pythonic primitives turn brittle glue scripts into clean, streaming production pipelines: **Decorators** (cross-cutting retry/timing), **Generators (`yield`)** (O(1) RAM streaming of giant CSVs or LLM tokens), and **Context Managers (`with` / `async with`)** (guaranteed cleanup).',
      sections: [
        {
          heading: 'Generators (`yield`) for O(1) Memory Streaming',
          content:
            'A normal function builds the entire list in RAM before returning. A generator suspends its frame at `yield`, returning one item at a time — identical to C# `IEnumerable<T>` / `IAsyncEnumerable<T>`!',
          bulletPoints: [
            'Critical for streaming 10 GB logs, paginated SQL batches, or Server-Sent Event (SSE) LLM token streams.',
            'Remember: generators are **single-pass iterators** — iterating a second time yields nothing.',
          ],
        },
        {
          heading: 'Decorators & `@functools.wraps`',
          content:
            'Decorators wrap functions to attach reusable logging, latency timers, auth checks, or exponential-backoff retries. **Always** decorate the inner wrapper with `@functools.wraps(func)` so `__name__`, `__doc__`, and FastAPI/pytest inspection aren’t erased!',
        },
        {
          heading: 'Context Managers (`__enter__`/`__exit__` & `@contextmanager`)',
          content:
            'Guarantees teardown (closing sockets, releasing locks, rolling back DB transactions) even when exceptions fire. Returning `True` from `__exit__` suppresses the exception (rarely desired!).',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-py-generator',
        title: 'List Return (O(n) RAM) vs Lazy Generator Pipeline (O(1) RAM)',
        caption: 'Chained generators pull one record end-to-end through the pipeline without buffering millions of rows.',
        mermaid: `flowchart LR
  SRC["10 GB Log File"] --> G1["read_lines() [yield]"]
  G1 --> G2["parse_json() [yield]"]
  G2 --> G3["filter_5xx() [yield]"]
  G3 --> OUT["Stream to Alert / SSE"]`,
        keyInsights: [
          'Peak RAM stays near constant (~KB) regardless of whether the file has 100 rows or 100 million rows.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Streaming LLM Tokens Without Buffering',
      analogy: 'List = waiting for a waiter to cook all 50 plates before serving table 1. Generator = serving each plate the instant it leaves the pan.',
      steps: [
        'Client hits `/api/tailor/stream` expecting instant feedback.',
        'Backend calls OpenAI stream inside `async def token_gen()` using `yield chunk`.',
        'FastAPI `StreamingResponse(token_gen(), media_type="text/event-stream")` flushes first token at ~350ms.',
        'Peak backend RAM holds ONE tiny token string instead of accumulating thousands of full essays concurrently.',
      ],
    },
    videoResources: [
      {
        title: 'Python Decorators, Generators & Context Managers Masterclass',
        channel: 'Corey Schafer',
        url: yt('Corey Schafer Python decorators generators context managers'),
        duration: '25 min',
      },
    ],
    codeComparisons: [
      {
        id: 'cc-py-gen-decorator',
        scenario: 'Streaming a 5 GB CSV & retrying flaky external API calls',
        junior: {
          title: 'Loads Full File into RAM + Loses Function Metadata',
          language: 'python',
          code: `def read_errors(path: str) -> list[str]:
    # BUG: OOMKill on 5 GB file — readlines() loads EVERYTHING into RAM!
    f = open(path)
    return [line for line in f.readlines() if "ERROR" in line]

def timer(fn):
    def wrapper(*args, **kwargs):  # Missing @wraps(fn) -> breaks introspection!
        return fn(*args, **kwargs)
    return wrapper`,
          complexityOrImpact: 'O(n) RAM crash · Leaked file descriptor · Lost metadata',
          annotations: ['Never call `open()` without `with`.'],
        },
        senior: {
          title: 'Lazy Generator + Context Manager + @functools.wraps Retry/Timer',
          language: 'python',
          code: `import functools, time
from collections.abc import Iterator
from typing import Callable, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")

def timed(fn: Callable[P, R]) -> Callable[P, R]:
    @functools.wraps(fn)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        t0 = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} took {(time.perf_counter()-t0)*1000:.1f}ms")
    return wrapper

def stream_errors(path: str) -> Iterator[str]:
    with open(path, encoding="utf-8") as f:
        for line in f:
            if "ERROR" in line:
                yield line.rstrip()`,
          complexityOrImpact: 'O(1) RAM · Guaranteed close · Full typing + metadata kept',
          annotations: ['`ParamSpec` preserves exact parameter types for mypy/IDE autocomplete.'],
        },
        keyTakeaway:
          'Reach for `yield` generators on large files/SSE streams, `with` context managers for resources, and `@functools.wraps` on every decorator.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer:
        'Generators stream large datasets and LLM responses in O(1) memory using lazy `yield` suspension; decorators compose cross-cutting concerns cleanly via `@functools.wraps`; and context managers guarantee exception-safe resource cleanup.',
      underTheHood:
        'A generator compiles into a resumable frame object holding instruction pointer and locals between `next()` calls. `__exit__` executes unconditionally when leaving a `with` block, even after exceptions or early `return`.',
      tradeOff:
        'Generators can only be traversed once and don’t support random indexing (`gen[5]`), so materialize to a list when you truly need multi-pass scanning or `len()`.',
      resumeExample: {
        project: 'IntelliApply Streaming & Wipro Scripts',
        story:
          'Streaming CSV/log audits in O(1) memory with generators and wrapping flaky external API calls in jittered retry decorators made Wipro automation scripts resilient without crashing containers on large inputs.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-py-gen-1',
        question: 'If you forget `@functools.wraps(fn)` in a decorator on a FastAPI endpoint, what breaks?',
        interviewerIntent: 'Real framework reflection knowledge.',
        winningAnswer:
          'The wrapper replaces `__name__`, `__doc__`, and type-hint `__signature__` — breaking OpenAPI schema generation, dependency injection introspection, and pytest/trace logs (every route shows up as `wrapper`).',
        redFlag: 'Thinking `@wraps` is purely cosmetic.',
      },
      {
        id: 'trap-py-gen-2',
        question: 'What does `return True` inside `__exit__` do?',
        interviewerIntent: 'Context manager exception protocol.',
        winningAnswer:
          'It silently **swallows/suppresses** any exception raised inside the `with` block! Always return `False`/`None` unless you explicitly intend to suppress a specific expected error.',
        redFlag: 'Not knowing return values from `__exit__` affect exception propagation.',
      },
    ],
  },
  {
    id: 'fastapi-production-apis',
    moduleId: 'm9-python',
    title: 'FastAPI Production APIs & ASP.NET Core Microservice Integration',
    subtitle:
      'Pydantic v2 validation, Depends() DI, lifespan connection pooling, BackgroundTasks vs Celery, and .NET ↔ Python architecture.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['fastapi', 'pydantic', 'microservices', 'dotnet-integration', 'python'],
    theory: {
      summary:
        'FastAPI shines as a focused AI/ML microservice (IntelliApply RAG, embeddings, LangGraph) sitting behind an **ASP.NET Core** primary backend gateway that owns auth, billing, SQL Server transactions, and rate limiting.',
      sections: [
        {
          heading: 'FastAPI Production Essentials',
          content:
            'FastAPI uses Starlette + Pydantic v2 (Rust-powered validation) + type hints to deliver high-speed OpenAPI-documented services:',
          bulletPoints: [
            '**`lifespan` context manager**: initialize `httpx.AsyncClient`, DB pools, and embedding clients once at startup and close cleanly on shutdown (replaces deprecated `@app.on_event`).',
            '**`Depends()` DI**: cleanly inject DB sessions, auth claims, and config — trivially overridable via `app.dependency_overrides` inside `pytest`!',
            '**`BackgroundTasks` vs Task Queues**: `BackgroundTasks` runs in-process AFTER sending HTTP 200 — great for tiny fire-and-forget logs, **unsafe** for durable resume jobs (pod crash = lost job!). Use Redis Queue / Celery / Kafka for durable work.',
          ],
        },
        {
          heading: 'Integrating ASP.NET Core (.NET 8) ↔ Python FastAPI',
          content:
            'Keep clear ownership boundaries instead of duplicating business logic in both languages:',
          bulletPoints: [
            '.NET API Gateway handles JWT auth, tenant ACLs, SQL Server state, rate limits, and forwards internal requests with `traceparent` + internal service-to-service token/mTLS.',
            'Python FastAPI handles pure AI orchestration (RAG retrieval, LangGraph, Pydantic structured outputs, streaming SSE back through .NET or direct presigned stream).',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-dotnet-fastapi',
        title: 'Hybrid Architecture: React → ASP.NET Core Gateway → Python FastAPI AI Service',
        caption: 'Each runtime owns its superpower: .NET for enterprise transactional APIs, Python for GenAI/LangGraph.',
        mermaid: `flowchart LR
  UI["React SPA"] -->|"JWT Auth + HTTPS"| NET["ASP.NET Core API (Auth, RBAC, Billing, SQL)"]
  NET -->|"Internal HTTP/SSE + W3C traceparent"| PY["FastAPI AI Service (RAG, LangGraph, Pydantic)"]
  NET --> SQL[("SQL Server")]
  PY --> VDB[("Vector DB / Redis")]
  PY --> LLM["OpenAI / LLM Provider"]`,
        keyInsights: [
          'Enforce timeouts + Polly circuit breaker on the .NET `HttpClient` calling FastAPI so an LLM outage never exhausts .NET threads!',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Sample Request Through .NET ↔ FastAPI (IntelliApply)',
      analogy: '.NET is the bank teller (checks ID, balance, ledger); FastAPI is the specialist advisor inside the back office.',
      steps: [
        'User clicks "Tailor Resume" in React with Bearer JWT.',
        'ASP.NET Core validates JWT, checks tenant quota/rate limit, fetches user resume JSON from SQL Server.',
        '.NET forwards typed request + `traceparent` header to private FastAPI `/internal/tailor`.',
        'FastAPI validates payload with Pydantic v2, executes LangGraph RAG workflow, and streams SSE deltas back with strict groundedness verdict.',
      ],
    },
    videoResources: [
      {
        title: 'FastAPI Production Architecture & Pydantic v2 Deep Dive',
        channel: 'ArjanCodes / freeCodeCamp',
        url: yt('FastAPI production best practices Pydantic v2 lifespan'),
        duration: '22 min',
      },
      {
        title: 'Calling Python Microservices from ASP.NET Core (.NET HttpClient)',
        channel: 'Nick Chapsas / Milan Jovanović',
        url: yt('Milan Jovanovic ASP.NET Core HttpClient Polly resilience'),
        duration: '16 min',
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fastapi-prod',
        scenario: 'Setting up a FastAPI AI service endpoint with validation & pooled HTTP client',
        junior: {
          title: 'Untyped dict Payload + New Client Per Request',
          language: 'python',
          code: `@app.post("/tailor")
async def tailor(body: dict):  # BUG: Zero schema validation, weak OpenAPI
    async with httpx.AsyncClient() as client:  # New TLS handshake every call!
        r = await client.post(LLM_URL, json=body)
        return r.json()`,
          complexityOrImpact: 'Silent KeyError 500s · TLS latency overhead · Hard to test',
          annotations: ['Never accept raw `dict` when Pydantic gives free Rust-speed validation.'],
        },
        senior: {
          title: 'Lifespan Client Pool + Pydantic v2 + Depends() DI',
          language: 'python',
          code: `from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Request
from pydantic import BaseModel, Field

class TailorRequest(BaseModel):
    user_id: str = Field(min_length=1, max_length=64)
    jd_text: str = Field(min_length=20, max_length=15_000)

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=15.0)
    yield
    await app.state.http.aclose()

app = FastAPI(lifespan=lifespan)

def get_http(request: Request) -> httpx.AsyncClient:
    return request.app.state.http

@app.post("/internal/tailor")
async def tailor(
    payload: TailorRequest,
    http: httpx.AsyncClient = Depends(get_http),
):
    return {"status": "queued", "user": payload.user_id, "pooled": bool(http)}`,
          complexityOrImpact: 'Connection pooling · Strict input bounds · Clean DI test overrides',
          annotations: ['`max_length=15_000` stops token-exhaustion DoS right at the API boundary.'],
        },
        keyTakeaway:
          'Always initialize shared clients in FastAPI `lifespan`, validate payloads strictly with Pydantic v2, and shield .NET → Python calls with timeouts & circuit breakers.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'I run FastAPI as a lean, typed AI microservice paired with an ASP.NET Core primary API — keeping auth, billing, and SQL transactions in .NET while Python focuses on Pydantic-validated RAG and LangGraph orchestration.',
      underTheHood:
        'FastAPI’s `lifespan` pools HTTP/DB connections across requests, `Depends()` decouples services for trivial pytest overrides, and `Polly` timeouts/circuit breakers protect .NET callers when upstream LLM latency spikes.',
      tradeOff:
        'Splitting into two services adds network hop latency and deployment complexity — justified here because the Python AI ecosystem (LangGraph, PyTorch, Pydantic) is vastly stronger than forcing everything into one runtime.',
      resumeExample: {
        project: 'IntelliApply Architecture',
        story:
          'Keeping transactional core APIs in C#/ASP.NET Core while isolating LLM/RAG pipelines in FastAPI cleanly separates enterprise reliability from fast-moving AI experimentation.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-fapi-1',
        question: 'When should you NOT use FastAPI `BackgroundTasks` for a resume tailoring job?',
        interviewerIntent: 'Durability under container restarts.',
        winningAnswer:
          'Whenever losing the job on a pod crash/redeploy is unacceptable, or when it runs heavy CPU/long LLM retries. `BackgroundTasks` lives purely in-process memory; use a durable queue (Redis/Celery/Kafka/Azure Service Bus) with retries and DLQ.',
        redFlag: 'Using `BackgroundTasks` for critical payment/email/long AI jobs.',
      },
      {
        id: 'trap-fapi-2',
        question: 'Why run Uvicorn behind Gunicorn (or multiple K8s pods with 1 Uvicorn worker each)?',
        interviewerIntent: 'Multi-core deployment sizing.',
        winningAnswer:
          'One Uvicorn process runs one Python GIL event loop on one CPU core. In Kubernetes, prefer 1 Uvicorn worker per smaller pod (cleaner HPA scaling + memory limits); on VMs use Gunicorn with N `UvicornWorker` processes (~1–2× cores).',
        redFlag: 'Deploying single-worker Uvicorn on an 8-core VM leaving 7 cores idle.',
      },
    ],
  },
  {
    id: 'python-typing-pytest-mocking',
    moduleId: 'm9-python',
    title: 'Python Typing (`Protocol`), `pytest` Fixtures & Mocking LLM APIs',
    subtitle:
      'Structural duck-typing with Protocol, deterministic pytest fixtures, monkeypatch/AsyncMock, and testing OpenAI/LangGraph without spending tokens.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['python', 'typing', 'protocol', 'pytest', 'mocking', 'testing'],
    theory: {
      summary:
        'Un-mocked LLM tests are slow, flaky, and burn real API credits on every CI run. Combine **structural `typing.Protocol` interfaces** with **`pytest` fixtures + `AsyncMock`** so AI services test deterministically in milliseconds.',
      sections: [
        {
          heading: 'Structural Typing with `Protocol` (Python’s Interface)',
          content:
            'Unlike `abc.ABC`, a class does NOT need to inherit from `Protocol` — if it implements the required method signatures, mypy/pyright accept it! (Just like TypeScript interfaces or Go interfaces.)',
        },
        {
          heading: 'Deterministic `pytest` Fixtures & Mocking LLM Calls',
          content:
            'Keep tests fast, isolated, and zero-cost in CI:',
          bulletPoints: [
            'Use `@pytest.fixture` with `yield` for setup + guaranteed teardown (e.g., temporary DB rows, `app.dependency_overrides`).',
            'Mock external OpenAI/HTTP clients with `unittest.mock.AsyncMock` or `respx` (for `httpx`), returning realistic canned structured Pydantic responses + simulating 429/504 retry paths!',
            'Use `@pytest.mark.parametrize` to test edge cases (empty JD, huge prompt truncation, malformed JSON) cleanly without copy-pasting test functions.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-pytest-mocking',
        title: 'Dependency Inversion for Zero-Cost Deterministic LLM Unit Tests',
        caption: 'Protocol abstracts the LLM client so pytest injects a fast fake/AsyncMock with zero network calls.',
        mermaid: `flowchart LR
  Svc["ResumeTailorService"] --> Proto["<<Protocol>> LlmClient"]
  Proto -.->|"Prod DI"| Real["OpenAiClient ($$$, Slow)"]
  Proto -.->|"pytest Fixture"| Fake["FakeLlmClient (0.5ms, Deterministic, Tests 429/Timeout)"]`,
        keyInsights: [
          'Save live LLM calls strictly for scheduled/offline **eval suites** (RAG Triad / golden dataset), never inside PR unit tests.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Testing Strategy Pyramid for GenAI Services',
      analogy: 'Unit tests check the engine wiring in the garage; evals test driving the car on real roads.',
      steps: [
        'Fast Unit Tests (CI, every PR, <2s): mock LLM via `Protocol`/`AsyncMock`, assert retry counts, truncation, Pydantic validation, and prompt assembly.',
        'Integration Tests (CI): test FastAPI routes with `TestClient` + `dependency_overrides` + real Redis/SQL testcontainer.',
        'Offline LLM Evals (Nightly / Pre-prompt-change): run golden 50-resume dataset against real model scoring Recall@K & Faithfulness.',
      ],
    },
    videoResources: [
      {
        title: 'Python Typing Protocol & Advanced Type Hints',
        channel: 'ArjanCodes / mCoding',
        url: yt('ArjanCodes Python Protocol typing tutorial'),
        duration: '16 min',
      },
      {
        title: 'Pytest Fixtures, Parametrize & Mocking API Calls',
        channel: 'Corey Schafer / Tech With Tim',
        url: yt('pytest fixtures AsyncMock mocking API calls tutorial'),
        duration: '20 min',
      },
    ],
    codeComparisons: [
      {
        id: 'cc-pytest-llm',
        scenario: 'Testing a LangGraph/FastAPI resume scoring helper in CI',
        junior: {
          title: 'Hits Live OpenAI Key in Every Unit Test',
          language: 'python',
          code: `def test_score_resume():
    # BUG: Slow (3s), burns API money, flaky if OpenAI rate-limits or wording shifts!
    result = score_resume_with_openai("Backend Engineer C#", "Senior .NET")
    assert "good" in result.lower()`,
          complexityOrImpact: 'Flaky CI · Exposed API key · Costs $ on every commit',
          annotations: ['Never assert fuzzy substrings against live non-deterministic LLMs in unit tests.'],
        },
        senior: {
          title: 'Protocol Injection + pytest Parametrize + AsyncMock Failure Test',
          language: 'python',
          code: `from typing import Protocol
from unittest.mock import AsyncMock
import pytest

class LlmClient(Protocol):
    async def extract_skills(self, text: str) -> list[str]: ...

@pytest.mark.asyncio
@pytest.mark.parametrize("raw,expected", [
    ("Built C# APIs", ["C#"]),
    ("", []),
])
async def test_extract_skills_deterministic(raw: str, expected: list[str]):
    mock_llm = AsyncMock(spec=LlmClient)
    mock_llm.extract_skills.return_value = expected

    result = await analyze_jd(raw, llm=mock_llm)
    assert result == expected
    if raw:
        mock_llm.extract_skills.assert_awaited_once()`,
          complexityOrImpact: '0.5ms runtime · $0 cost · Verifies exact contract & call count',
          annotations: ['`spec=LlmClient` catches typos in mocked method names immediately.'],
        },
        keyTakeaway:
          'Decouple LLM calls behind `Protocol` interfaces, test logic & retry edge cases deterministically with `AsyncMock` + `parametrize`, and run live evals separately.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer:
        'I separate deterministic unit testing from stochastic LLM evaluation: abstract model clients behind `typing.Protocol`, test FastAPI/agent edge cases in milliseconds with `pytest` fixtures and `AsyncMock`, and reserve real API calls for offline eval suites.',
      underTheHood:
        '`Protocol` enables structural typing checked statically by mypy/pyright without forcing brittle base-class inheritance. Using `spec=` on `AsyncMock` ensures mocks drift-check against real signatures.',
      tradeOff:
        'Mocked unit tests cannot catch model quality regressions when a provider silently updates weights — which is why pairing fast mocked CI tests with periodic golden-dataset evals is essential.',
      resumeExample: {
        project: 'IntelliApply Reliability',
        story:
          'Mocking OpenAI responses in pytest let us verify Pydantic rejection paths, empty-JD handling, and loop-iteration caps reliably in CI before promoting prompt versions to staging evals.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-py-test-1',
        question: 'Why does `MagicMock` silently hide bugs that `AsyncMock(spec=LlmClient)` catches?',
        interviewerIntent: 'Test-double rigor.',
        winningAnswer:
          'A bare `MagicMock` invents ANY misspelled attribute/method silently (`mock.exract_skills()` passes!). Adding `spec=` raises `AttributeError` immediately if the mocked method name doesn’t exist on the real class/Protocol.',
        redFlag: 'Using bare un-specced `MagicMock()` everywhere.',
      },
      {
        id: 'trap-py-test-2',
        question: 'What is the difference between Python `Protocol` and `abc.ABC`?',
        interviewerIntent: 'Idiomatic Python design.',
        winningAnswer:
          '`ABC` requires explicit nominal inheritance and enforces abstract methods at instantiation runtime. `Protocol` provides structural (duck) typing checked statically — ideal for typing third-party SDKs you don’t own.',
        redFlag: 'Saying `Protocol` enforces rules automatically at runtime without `@runtime_checkable`.',
      },
    ],
  },
];
