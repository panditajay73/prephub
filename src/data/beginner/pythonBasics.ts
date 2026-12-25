import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const PYTHON_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'python-fundamentals',
    moduleId: 'm9-python',
    title: 'Python Fundamentals (Types, Collections, Comprehensions & Functions)',
    subtitle:
      'Dynamic typing, lists/tuples/dicts/sets, list comprehensions, functions, and `*args/**kwargs` from scratch.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['python', 'basics', 'collections', 'comprehensions', 'args-kwargs'],
    tldr: {
      metric: 'O(1) dict/set · O(n) list search',
      useCase: 'Scripting, DSA, FastAPI backends & AI pipelines',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Python is a clean, dynamically typed (yet **strongly** typed) language with four built-in power collections (`list`, `tuple`, `dict`, `set`), expressive comprehensions, and flexible functions supporting defaults, type hints, and `*args/**kwargs`.',
      whyItMatters:
        'Python is the #1 language for AI/LLM systems, automation, and DSA interviews—knowing mutable vs immutable pitfalls (like mutable default arguments!) prevents instant interview rejections.',
      keyTakeaway:
        'Never use `def f(items=[])` as a default argument, use `set`/`dict` for O(1) lookups, and add type hints (`list[str]`) to keep code readable at scale.',
    },
    stepFlow: {
      title: 'Choosing the Right Python Collection',
      steps: [
        { step: 'list', title: 'Ordered & Mutable', detail: '`[1, 2, 3]` — dynamic array, O(1) append, O(n) `in` check.' },
        { step: 'tuple', title: 'Ordered & Immutable', detail: '`(1, 2)` — fixed records, hashable, safe as dict keys.' },
        { step: 'dict', title: 'Key → Value Map', detail: '`{"id": 1}` — O(1) lookup, preserves insertion order (3.7+).' },
        { step: 'set', title: 'Unique Unordered', detail: '`{1, 2, 3}` — O(1) membership test & instant deduplication.' },
      ],
    },
    comparison: {
      title: 'List vs Tuple (and *args vs **kwargs)',
      optionALabel: 'list / *args',
      optionBLabel: 'tuple / **kwargs',
      rows: [
        { criterion: 'Mutability', optionA: '`list`: Mutable (`append`, `pop`, sort in place).', optionB: '`tuple`: Immutable (cannot add/reassign items).' },
        { criterion: 'Hashable?', optionA: 'No — cannot be used as a `dict` key.', optionB: 'Yes (if elements are hashable) — great for DP memo keys!' },
        { criterion: 'Function Packing', optionA: '`*args`: Collects extra positional args into a **tuple**.', optionB: '`**kwargs`: Collects extra keyword args into a **dict**.' },
        { criterion: 'Memory/Speed', optionA: 'Over-allocates space for future appends.', optionB: 'Slightly smaller memory footprint and faster creation.' },
      ],
    },
    foundations: {
      mentalModel:
        'Dynamic typing means variables are **name tags stuck onto objects** (not fixed boxes); reassigning `x` just moves the sticky note to a new object.',
      coreSyntax: 'squares = {n: n * n for n in range(10) if n % 2 == 0}',
      commonMistake:
        'Writing `def add_item(x, bucket=[]):`—that list is created **once** at function definition time and shared across every call!',
    },
    theory: {
      summary:
        'Python emphasizes clarity and speed of iteration. Master its core data structures, comprehensions, slicing (`arr[::-1]`), unpacking (`a, *rest = items`), and parameter rules (`def fn(a, b=1, *args, **kwargs)`).',
      sections: [
        {
          heading: 'Comprehensions & Generator Expressions',
          content: 'Comprehensions replace boilerplate loops cleanly; switch `[]` to `()` when iterating large datasets lazily.',
          bulletPoints: [
            'List: `[u["email"] for u in users if u["active"]]` (eager, stored in RAM).',
            'Generator: `sum(x * x for x in range(1_000_000))` (lazy, O(1) memory!).',
            'Dict/Set: `{u.id: u.name for u in users}` and `{u.role for u in users}`.',
          ],
        },
        {
          heading: 'The Mutable Default Argument Trap',
          content: 'Default parameter expressions execute **once** when `def` runs—not on every call. Always default to `None` and instantiate inside the function body.',
        },
      ],
    },
    diagrams: [
      {
        id: 'python-name-binding',
        title: 'Python Variable Binding & Mutable Default Trap',
        caption: 'Two calls sharing `bucket=[]` mutate the exact same list object on the heap.',
        mermaid: `flowchart LR
  DEF["def f(x, bucket=[])"] --> LIST["Single Heap List Object []"]
  C1["Call 1: f('a')"] --> LIST
  C2["Call 2: f('b')"] --> LIST
  LIST --> OUT["Result after Call 2: ['a', 'b'] (BUG!)"]`,
        keyInsights: [
          'Always write `bucket: list[str] | None = None` and `bucket = [] if bucket is None else bucket`.',
          'Use `is None` / `is not None` for identity checks against `None`.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Unpacking `*args` and `**kwargs`',
      analogy: 'Think of `*args` as a shopping bag for unnamed items and `**kwargs` as labeled gift tags.',
      steps: [
        'Call `log("login", "ok", user_id=42, ip="1.2.3.4")`.',
        '`args` receives the tuple `("login", "ok")`.',
        '`kwargs` receives the dict `{"user_id": 42, "ip": "1.2.3.4"}`.',
        'Inside decorators or wrappers, forward them unchanged via `fn(*args, **kwargs)`.',
      ],
    },
    codeComparisons: [
      {
        id: 'py-basics-clean',
        scenario: 'Collecting unique active user emails safely across calls',
        junior: {
          title: 'Junior / Mutable Default Bug & O(n²) List Scan',
          language: 'python',
          complexityOrImpact: 'Shared state bug · O(n²) dedupe',
          code: `def collect_emails(users, out=[]):  # BUG: shared across calls!
    for u in users:
        if u["active"] == True:
            if u["email"] not in out:  # O(n) linear scan every time
                out.append(u["email"])
    return out`,
          annotations: [
            '`out=[]` persists across calls, leaking previous users into new requests.',
            '`not in out` scans the whole list on every iteration.',
          ],
        },
        senior: {
          title: 'Senior / Type Hints, Safe Default & O(n) Comprehension',
          language: 'python',
          complexityOrImpact: 'Isolated state · O(n) time',
          code: `from typing import Any

def collect_emails(
    users: list[dict[str, Any]],
    existing: set[str] | None = None,
) -> set[str]:
    seen = set(existing) if existing is not None else set()
    active = {u["email"] for u in users if u.get("active")}
    return seen | active`,
          annotations: [
            '`existing: set[str] | None = None` guarantees fresh state per call.',
            'Set comprehension + `.get()` avoids `KeyError` and runs in O(n).',
          ],
        },
        keyTakeaway: 'Avoid mutable defaults, prefer `dict`/`set` for O(1) lookups, and use comprehensions for crisp transforms.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Python is dynamically yet strongly typed. I choose `list` for ordered mutable sequences, `tuple` for immutable hashable records, and `dict`/`set` for O(1) lookups—paired with comprehensions, generators for large streams, and type hints for clarity.',
      underTheHood:
        'Variables store references to heap objects. Because default function arguments are evaluated once at definition time, mutable defaults like `[]` or `{}` persist state across calls.',
      tradeOff:
        'Dynamic typing speeds prototyping and scripts, while type hints + tools like `mypy`/Pydantic bring compile-time-like confidence to larger production services.',
      resumeExample: {
        project: 'Python Automation Pipeline',
        story:
          'Replaced nested list scans and eager list builds with `set` lookups and generator expressions, reducing batch memory usage and speeding up data cleaning.',
      },
    },
    trapQuestions: [
      {
        id: 'py-basic-trap-1',
        question: 'Is Python weakly typed or strongly typed?',
        interviewerIntent: 'Very common misconception check.',
        winningAnswer:
          'Python is **dynamically typed** (types checked at runtime) AND **strongly typed** (it refuses implicit nonsense like `"5" + 3`, raising `TypeError` instead of coercing to `"53"` like JS).',
        redFlag: 'Saying dynamic typing means weakly typed.',
      },
      {
        id: 'py-basic-trap-2',
        question: 'What is the difference between `is` and `==` in Python?',
        interviewerIntent: 'Tests identity vs equality.',
        winningAnswer:
          '`==` compares **values** (`[1,2] == [1,2]` is `True`). `is` compares **object identity** (`id(a) == id(b)`), so `[1,2] is [1,2]` is `False`. Use `is` for singletons like `None`.',
        redFlag: 'Using `is` to compare strings or integers.',
      },
    ],
    videoResources: [
      { title: 'Python Full Course for Beginners', channel: 'Programming with Mosh', url: yt('Programming with Mosh Python full course'), duration: '6h', popularityRank: 1, viewsEstimate: '38M+ views', level: 'Beginner' },
      { title: 'Python Crash Course (Comprehensions & Dicts)', channel: 'Corey Schafer', url: yt('Corey Schafer Python tutorials lists dicts'), duration: '30 min', popularityRank: 2, viewsEstimate: '2.1M+ views', level: 'Beginner' },
      { title: '*args and **kwargs Explained Simply', channel: 'Corey Schafer', url: yt('Corey Schafer args kwargs python'), duration: '12 min', popularityRank: 3, viewsEstimate: '650K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'python-files-venv-exceptions',
    moduleId: 'm9-python',
    title: 'File Handling, Virtual Environments (`venv`), `pip` & Exceptions',
    subtitle:
      'Isolate dependencies cleanly, read/write files safely with context managers, and handle errors without swallowing bugs.',
    frequency: 'High',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['python', 'venv', 'pip', 'exceptions', 'files'],
    tldr: {
      metric: 'Always use `with open()` + isolated venv',
      useCase: 'Reproducible scripts, data ingestion & CLI tools',
      frequency: 'High',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'A virtual environment (`python -m venv .venv`) gives every project its own isolated Python packages managed by `pip`. Context managers (`with`) guarantee files close cleanly, and `try/except/else/finally` controls failure recovery.',
      whyItMatters:
        'Unisolated global `pip install` breaks projects with conflicting library versions, unclosed file handles leak OS descriptors, and bare `except:` blocks hide real production crashes.',
      keyTakeaway:
        'One project = one `.venv` + pinned `requirements.txt`, always open files with `with open(..., encoding="utf-8")`, and catch specific exceptions only.',
    },
    stepFlow: {
      title: 'Clean Python Project Setup Workflow',
      steps: [
        { step: 'Step 1', title: 'Create venv', detail: '`python -m venv .venv` isolates packages inside the project folder.' },
        { step: 'Step 2', title: 'Activate & Install', detail: 'Activate `.venv`, then `pip install httpx pydantic`.' },
        { step: 'Step 3', title: 'Pin Dependencies', detail: 'Save versions in `requirements.txt` (or `pyproject.toml` / `uv.lock`).' },
        { step: 'Step 4', title: 'Ignore `.venv`', detail: 'Commit lockfiles, NEVER commit the `.venv/` folder to Git.' },
      ],
    },
    comparison: {
      title: '`except Exception` (Broad) vs Specific Exceptions',
      optionALabel: 'Bare `except:` (Anti-pattern)',
      optionBLabel: 'Specific `except FileNotFoundError`',
      rows: [
        { criterion: 'Catches SystemExit / Ctrl+C?', optionA: 'YES — makes scripts impossible to stop cleanly!', optionB: 'NO — only catches the exact error you know how to handle.' },
        { criterion: 'Debugging', optionA: 'Swallows typos (`NameError`) silently.', optionB: 'Lets real bugs surface immediately with clear tracebacks.' },
        { criterion: 'Control Flow', optionA: 'Cannot differentiate missing file vs bad JSON.', optionB: 'Can retry network errors while failing fast on bad data.' },
        { criterion: 'Best Practice', optionA: 'Avoid everywhere.', optionB: 'Use `else` for success path, `finally` for cleanup.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of `.venv` like separate toolboxes for plumbing vs carpentry—upgrading a wrench for one job won’t break the other job.',
      coreSyntax: 'with open("data.json", "r", encoding="utf-8") as f: payload = json.load(f)',
      commonMistake:
        'Forgetting `encoding="utf-8"` on Windows (where Python defaults to `cp1252` and crashes on emojis or curly quotes!).',
    },
    theory: {
      summary:
        'Safe Python scripts rely on three habits: isolated virtual environments (`venv` + `pip`), deterministic resource cleanup (`with`), and explicit exception handling (`try/except/else/finally`).',
      sections: [
        {
          heading: 'How `try / except / else / finally` Flows',
          content: 'Keep the `try` block as small as possible so you don’t accidentally catch unrelated errors.',
          bulletPoints: [
            '`try`: Runs only the operation that might fail (e.g., `open` + `json.load`).',
            '`except (OSError, json.JSONDecodeError) as e`: Recovers or logs with context.',
            '`else`: Runs ONLY when `try` raised no exception.',
            '`finally`: Always runs (cleanup, closing connections, metrics).',
          ],
        },
        {
          heading: 'Use `pathlib.Path` Over String Paths',
          content: '`Path("data") / "input.json"` works identically on Windows, macOS, and Linux without fragile slash concatenation.',
        },
      ],
    },
    diagrams: [
      {
        id: 'python-try-except-flow',
        title: 'Python Exception Flow',
        caption: 'Using `else` keeps happy-path processing outside the `try` guard.',
        mermaid: `flowchart TD
  T["try: open & parse file"] -->|Error| EX["except SpecificError: log / recover"]
  T -->|No error| EL["else: process parsed data"]
  EX --> FI["finally: always runs cleanup"]
  EL --> FI`,
        keyInsights: [
          'Catching only specific exceptions preserves real bug visibility.',
          'Context managers (`with`) call `__exit__` automatically even when an exception occurs.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why `with open()` Beats Manual `f.close()`',
      analogy: 'An automatic door closer—even if you drop your groceries and run out (exception), the door still shuts.',
      steps: [
        'Enter `with open(path, encoding="utf-8") as f:`.',
        'JSON parsing raises `ValueError` halfway through.',
        'Python immediately calls `f.__exit__()`, closing the OS file handle cleanly.',
        'Zero leaked file descriptors even in long-running servers.',
      ],
    },
    codeComparisons: [
      {
        id: 'py-file-exception',
        scenario: 'Safely loading a JSON config file with proper cleanup',
        junior: {
          title: 'Junior / No Context Manager, No Encoding & Bare Except',
          language: 'python',
          complexityOrImpact: 'File leak risk · Hides real bugs',
          code: `import json

def read_config(path):
    try:
        f = open(path, "r")
        data = json.load(f)
        f.close()  # skipped if json.load throws!
        return data
    except:  # swallows KeyboardInterrupt, typos, everything!
        return {}`,
          annotations: [
            'If `json.load` fails, `f.close()` never runs.',
            'Bare `except:` silently returns `{}` even for `NameError` or missing paths.',
          ],
        },
        senior: {
          title: 'Senior / `pathlib`, `with`, UTF-8 & Specific Exceptions',
          language: 'python',
          complexityOrImpact: 'Guaranteed cleanup · Clear errors',
          code: `import json
from pathlib import Path

def read_config(path: str | Path) -> dict[str, object]:
    file_path = Path(path)
    try:
        with file_path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON in {file_path}: {exc}") from exc`,
          annotations: [
            '`with` guarantees close even on failure; `encoding="utf-8"` prevents Windows errors.',
            '`raise ... from exc` preserves the original traceback cause.',
          ],
        },
        keyTakeaway: 'Always pair `pathlib.Path` + `with open(..., encoding="utf-8")` with specific exception handling.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'I isolate every project with a virtual environment (`venv` or `uv`) and pinned dependencies, open files through `pathlib` + `with` context managers using explicit UTF-8 encoding, and catch only specific expected exceptions.',
      underTheHood:
        'A `with` block invokes the context manager protocol (`__enter__` / `__exit__`), guaranteeing cleanup even if an exception unwinds the stack. `venv` simply overrides `PATH` and `sys.prefix` to load packages locally.',
      tradeOff:
        'Per-project virtual environments use a bit more disk space, but completely eliminate "works on my machine" dependency conflicts.',
      resumeExample: {
        project: 'CLI Document Ingestion Script',
        story:
          'Standardized the ingestion script on `venv` + pinned `requirements.txt`, UTF-8 `with` reads, and chained JSON error handling so malformed files logged exact line errors instead of crashing silently.',
      },
    },
    trapQuestions: [
      {
        id: 'py-env-trap-1',
        question: 'Why should you avoid bare `except:` in Python?',
        interviewerIntent: 'Checks exception hierarchy knowledge.',
        winningAnswer:
          'Bare `except:` catches `BaseException`—including `KeyboardInterrupt` and `SystemExit`—preventing Ctrl+C and masking real programming errors. Catch specific exceptions (or at minimum `Exception` at a top-level boundary).',
        redFlag: 'Saying bare `except:` is fine for keeping apps from crashing.',
      },
      {
        id: 'py-env-trap-2',
        question: 'Should you commit the `.venv/` folder to Git?',
        interviewerIntent: 'Basic engineering hygiene check.',
        winningAnswer:
          'Never—`.venv/` contains thousands of OS-specific binaries and packages. Ignore it in `.gitignore` and commit `requirements.txt` / `pyproject.toml` + lockfile so teammates recreate it cleanly.',
        redFlag: 'Committing virtual environments into source control.',
      },
    ],
    videoResources: [
      { title: 'Python Virtual Environments (venv) Explained', channel: 'Corey Schafer', url: yt('Corey Schafer python venv pip'), duration: '20 min', popularityRank: 1, viewsEstimate: '1.2M+ views', level: 'Beginner' },
      { title: 'Python File Objects & Context Managers', channel: 'Corey Schafer', url: yt('Corey Schafer python reading writing files'), duration: '24 min', popularityRank: 2, viewsEstimate: '1.5M+ views', level: 'Beginner' },
      { title: 'Try / Except Blocks for Error Handling', channel: 'Corey Schafer', url: yt('Corey Schafer python try except'), duration: '15 min', popularityRank: 3, viewsEstimate: '1.1M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'python-rest-apis-json',
    moduleId: 'm9-python',
    title: 'Calling REST APIs & Parsing JSON in Python (`requests` / `httpx`)',
    subtitle:
      'Make reliable HTTP calls with timeouts, sessions, JSON parsing, error status checks, and async support via `httpx`.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['python', 'requests', 'httpx', 'rest', 'json'],
    tldr: {
      metric: 'Always set timeout + reuse Client/Session',
      useCase: 'Calling external APIs, LLM endpoints & microservices',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        '`requests` (sync) and `httpx` (sync + async) are Python’s go-to HTTP clients for sending `GET`/`POST` requests, passing headers/query params, checking status codes, and decoding JSON responses directly into Python dicts/lists.',
      whyItMatters:
        'Almost every Python automation or AI workflow calls external APIs—forgetting `timeout=...` can hang a worker forever, and skipping `raise_for_status()` causes silent `KeyError` crashes.',
      keyTakeaway:
        'Always reuse a `Session`/`httpx.Client` (connection pooling), set an explicit `timeout`, and call `response.raise_for_status()` before `.json()`.',
    },
    stepFlow: {
      title: 'Safe Outbound API Call Pipeline',
      steps: [
        { step: 'Step 1', title: 'Configure Client', detail: 'Set `base_url`, `timeout=10.0`, and bearer auth header from env vars.' },
        { step: 'Step 2', title: 'Send Request', detail: 'Use `params={...}` (auto URL-encoded) and `json={...}` (auto-serialized).' },
        { step: 'Step 3', title: 'Validate Status', detail: 'Call `res.raise_for_status()` to fail cleanly on `4xx`/`5xx`.' },
        { step: 'Step 4', title: 'Parse & Map', detail: 'Decode `res.json()` and validate required keys or Pydantic model.' },
      ],
    },
    comparison: {
      title: '`requests` vs `httpx`',
      optionALabel: 'requests',
      optionBLabel: 'httpx',
      rows: [
        { criterion: 'Sync / Async', optionA: 'Synchronous only.', optionB: 'Both sync (`Client`) AND async (`AsyncClient`).' },
        { criterion: 'HTTP/2 Support', optionA: 'HTTP/1.1 only.', optionB: 'Supports HTTP/1.1 and HTTP/2.' },
        { criterion: 'API Style', optionA: 'Battle-tested, ubiquitous classic API.', optionB: 'Almost identical API to `requests`—easy migration.' },
        { criterion: 'When to Use', optionA: 'Simple sync scripts & quick prototypes.', optionB: 'FastAPI services, concurrent LLM/API calls, modern backends.' },
      ],
    },
    foundations: {
      mentalModel:
        'Calling an API with `httpx.Client` is like keeping a phone line open to the office instead of redialing and hanging up for every single sentence (connection pooling!).',
      coreSyntax: 'res = client.get("/users", params={"page": 1}); res.raise_for_status(); data = res.json()',
      commonMistake:
        'Calling `requests.get(url)` with **no timeout**—by default `requests` waits **forever** if a remote server stalls!',
    },
    theory: {
      summary:
        'Moving from toy API snippets to reliable Python integrations comes down to four defaults: pooled client reuse, explicit timeouts, status verification (`raise_for_status()`), and reading API keys from environment variables (never hardcoded!).',
      sections: [
        {
          heading: 'Why Secrets Belong in Environment Variables',
          content: 'Always load tokens via `os.environ["API_KEY"]` (or `.env` locally with `.gitignore`) so secrets never end up in Git history.',
        },
        {
          heading: 'Handling JSON Safely',
          content: '`res.json()` converts JSON objects → `dict`, arrays → `list`, `true/false` → `True/False`, and `null` → `None`. Always guard missing optional keys using `.get()`.',
        },
      ],
    },
    diagrams: [
      {
        id: 'python-httpx-pool',
        title: 'Pooled Client vs One-Off Calls',
        caption: 'Reusing `httpx.Client` or `requests.Session` skips repeated TCP + TLS handshakes.',
        mermaid: `flowchart LR
  S["httpx.Client (connection pool)"] -->|"Reuses TLS socket"| API["REST / LLM API"]
  API -->|"JSON 200 OK"| P["raise_for_status() → .json()"]
  P --> M["Typed dict / Pydantic Model"]`,
        keyInsights: [
          'Connection pooling routinely saves 50–150ms per outbound request.',
          'Always specify `timeout` (connect + read) to prevent hung jobs.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why No Timeout Freezes a Script Forever',
      analogy: 'Waiting on hold without ever hanging up—one stalled upstream API consumes your entire worker pool.',
      steps: [
        'Script calls `requests.get("https://slow.api/data")` with default `timeout=None`.',
        'Remote server accepts TCP connection but never finishes sending bytes.',
        'Worker thread sits frozen indefinitely (hours or days).',
        'Adding `timeout=5.0` raises `TimeoutException` after 5s so your script logs, retries with backoff, or degrades gracefully.',
      ],
    },
    codeComparisons: [
      {
        id: 'py-rest-client',
        scenario: 'Fetching paginated JSON data from a bearer-authenticated API',
        junior: {
          title: 'Junior / Hardcoded Token, No Timeout & No Status Check',
          language: 'python',
          complexityOrImpact: 'Leaks secret · Can hang forever · Cryptic KeyError',
          code: `import requests

def get_items(page):
    url = f"https://api.example.com/items?page={page}"
    r = requests.get(url, headers={"Authorization": "Bearer sk-hardcoded"})
    return r.json()["items"]  # hangs on stall, crashes on 401/500!`,
          annotations: [
            'Hardcoded API token committed to Git.',
            'No timeout, no connection reuse, and ignores HTTP errors.',
          ],
        },
        senior: {
          title: 'Senior / Pooled httpx Client, Env Auth, Timeout & Safe Parse',
          language: 'python',
          complexityOrImpact: 'Fast pooling · Safe failures · Clean retries',
          code: `import os
import httpx

def fetch_items(client: httpx.Client, page: int = 1) -> list[dict[str, object]]:
    response = client.get("/items", params={"page": page})
    response.raise_for_status()
    payload = response.json()
    return payload.get("items", [])

if __name__ == "__main__":
    token = os.environ["API_TOKEN"]
    with httpx.Client(
        base_url="https://api.example.com",
        headers={"Authorization": f"Bearer {token}"},
        timeout=10.0,
    ) as client:
        items = fetch_items(client, page=1)`,
          annotations: [
            'Token loaded from environment variable; `params=` safely encodes query string.',
            '`timeout=10.0` + `raise_for_status()` + pooled `httpx.Client`.',
          ],
        },
        keyTakeaway: 'Never call `requests.get` without a timeout or status check; prefer pooled `httpx.Client` for production.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'I use `requests` for quick sync scripts and `httpx` for modern sync/async services. Every integration reuses a pooled client/session, loads secrets from env vars, enforces an explicit timeout, calls `raise_for_status()`, and validates the decoded JSON.',
      underTheHood:
        'A persistent `Session`/`Client` maintains TCP keep-alive connections and reuses negotiated TLS sessions, avoiding full 3-way TCP + TLS handshakes on every request.',
      tradeOff:
        '`httpx` supports `async/await` and HTTP/2 seamlessly alongside sync code, making it ideal when fanning out to multiple APIs or LLM calls concurrently.',
      resumeExample: {
        project: 'External API Integration Worker',
        story:
          'Migrated per-call `requests.get` calls to a pooled `httpx.AsyncClient` with 10s timeouts and status checks, speeding up batch sync jobs and preventing worker hangs.',
      },
    },
    trapQuestions: [
      {
        id: 'py-api-trap-1',
        question: 'What happens if you pass `timeout=None` (or omit `timeout`) in Python `requests`?',
        interviewerIntent: 'Tests real-world production debugging experience.',
        winningAnswer:
          '`requests` has **no default timeout**—it can wait indefinitely if the server stalls. Always pass an explicit timeout like `timeout=(3.0, 10.0)` (connect, read).',
        redFlag: 'Assuming Python defaults to 30 or 60 seconds.',
      },
      {
        id: 'py-api-trap-2',
        question: 'Why pass `json=payload` instead of `data=json.dumps(payload)`?',
        interviewerIntent: 'Checks practical HTTP library fluency.',
        winningAnswer:
          '`json=payload` both serializes the dict to JSON AND automatically sets the `Content-Type: application/json` header. `data=` sends form/plain data unless you set the header manually.',
        redFlag: 'Forgetting `Content-Type: application/json`.',
      },
    ],
    videoResources: [
      { title: 'Python Requests Tutorial (REST APIs)', channel: 'Corey Schafer', url: yt('Corey Schafer python requests library'), duration: '28 min', popularityRank: 1, viewsEstimate: '1.6M+ views', level: 'Beginner' },
      { title: 'Working With JSON Data in Python', channel: 'Corey Schafer', url: yt('Corey Schafer python JSON module'), duration: '20 min', popularityRank: 2, viewsEstimate: '1.4M+ views', level: 'Beginner' },
      { title: 'Python httpx: Modern Replacement for requests', channel: 'ArjanCodes / mCoding', url: yt('python httpx vs requests async'), duration: '15 min', popularityRank: 3, viewsEstimate: '320K+ views', level: 'Beginner' },
    ],
  },
];
