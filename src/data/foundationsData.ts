import type { Topic } from '../types/study';

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const FOUNDATIONS_TOPICS: Topic[] = [
  {
    id: 'foundations-programming-basics',
    moduleId: 'm0-foundations',
    title: 'Programming Basics (Variables, Loops, Functions & Recursion)',
    subtitle: 'Variables, control flow, reusable functions, basic recursion call stacks, and standard I/O from absolute zero.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['beginner', 'variables', 'loops', 'functions', 'recursion'],
    foundations: {
      mentalModel: 'A program is a recipe executed top-to-bottom: variables are labeled boxes holding values, conditionals pick a branch, loops repeat work, and functions package steps so you never copy-paste.',
      coreSyntax: 'def greet(name: str) -> str: return f"Hi {name}"',
      commonMistake: 'Writing a recursive function without a clear base case — causing an infinite StackOverflow crash.',
    },
    theory: {
      summary: 'Before tackling async pipelines or Dynamic Programming, make sure variables, branches, loops, pure functions, and base-case recursion are completely automatic.',
      sections: [
        {
          heading: 'Core Building Blocks',
          content: 'Every language (C#, Python, JavaScript) shares the exact same five control primitives:',
          bulletPoints: [
            '**Variables & Types**: named memory slots (`int`, `float`, `str`, `bool`). Prefer clear names (`retryCount` over `x`).',
            '**Conditionals**: `if / elif / else` choose execution paths; keep nesting shallow via early returns.',
            '**Loops**: `for` (known range/collection) and `while` (until condition flips).',
            '**Functions**: take inputs, compute a result, return output. Pure functions (same input → same output, no hidden mutation) are effortless to test.',
            '**Recursion**: a function calling itself on a *smaller* subproblem until hitting a **base case** that stops the call stack.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-foundations-recursion',
        title: 'Recursion Call Stack Trace: factorial(3)',
        caption: 'Frames push until base case (n == 1), then unwind multiplying values back up.',
        mermaid: `flowchart LR
  C3["Call factorial(3)"] --> C2["Call factorial(2)"]
  C2 --> C1["Base Case factorial(1) -> 1"]
  C1 --> U2["Unwind: 2 * 1 = 2"]
  U2 --> U3["Unwind: 3 * 2 = 6"]`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fnd-basics',
        scenario: 'Summing positive numbers cleanly with early guard returns',
        junior: {
          title: 'Deep Nesting & Missing Base Case',
          language: 'python',
          code: `def factorial(n):
    return n * factorial(n - 1)  # BUG: Infinite recursion -> RecursionError!`,
          complexityOrImpact: 'Crashes immediately on call stack overflow',
        },
        senior: {
          title: 'Clean Base Case & Explicit Input Guard',
          language: 'python',
          code: `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))  # 120`,
          complexityOrImpact: 'Safe O(n) time · Handles edge cases cleanly',
        },
        keyTakeaway: 'Always guard invalid inputs first and write the recursion base case before the recursive call.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer: 'Variables hold typed values, loops/conditionals control flow, functions package reusable logic, and recursion solves smaller self-similar subproblems down to a base case.',
      underTheHood: 'Each function call pushes a stack frame storing local variables and the return address; forgetting a recursion base case exhausts stack memory.',
      tradeOff: 'Iteration uses O(1) stack space; recursion is cleaner for trees/graphs but risks stack overflow on huge linear depths.',
      resumeExample: { project: 'Foundations (0 → 1)', story: 'Mastering clean base cases and early returns prevents bugs across every C# and Python codebase.' },
    },
    trapQuestions: [
      {
        id: 'trap-fnd-prog-1',
        question: 'Why does naive recursion fail on `n = 100_000` in Python even with a correct base case?',
        interviewerIntent: 'Call stack depth awareness.',
        winningAnswer: 'CPython caps recursion depth (default 1,000 frames) to avoid C stack crashes. Convert deep linear recursion into a loop.',
        redFlag: 'Thinking base cases prevent stack overflow for arbitrarily large inputs.',
      },
    ],
    videoResources: [
      { title: 'Python Full Course for Beginners', channel: 'Programming with Mosh', url: yt('Programming with Mosh Python full course beginners'), duration: '6 hr', popularityRank: 1, viewsEstimate: '38M+ views', level: 'Beginner' },
      { title: 'Learn Programming Basics in 100 Seconds & Crash Course', channel: 'freeCodeCamp', url: yt('freeCodeCamp programming basics computer science'), duration: '2 hr', popularityRank: 2, viewsEstimate: '8M+ views', level: 'Beginner' },
      { title: 'Recursion Visualized Simply', channel: 'Fireship / CS Dojo', url: yt('CS Dojo recursion explained simply'), duration: '12 min', popularityRank: 3, viewsEstimate: '1.9M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'foundations-oop-scratch',
    moduleId: 'm0-foundations',
    title: 'OOP from Scratch (4 Pillars Before SOLID & DI)',
    subtitle: 'Classes vs objects, encapsulation, inheritance, polymorphism, and abstraction using real-world analogies.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['beginner', 'oop', 'classes', 'polymorphism', 'encapsulation'],
    foundations: {
      mentalModel: 'A class is a blueprint (like an architectural drawing for a Car); an object is a real instance built from that blueprint with its own state (color="Red", speed=60).',
      coreSyntax: 'public class BankAccount { private decimal _balance; public void Deposit(decimal amt) { ... } }',
      commonMistake: 'Exposing public fields (`account.Balance = -999`) instead of enforcing invariants through methods.',
    },
    theory: {
      summary: 'Object-Oriented Programming organizes code around real-world nouns and responsibilities using four pillars that directly unlock SOLID principles and Dependency Injection later.',
      sections: [
        {
          heading: 'The 4 Pillars in Plain English',
          content: 'Memorize one crystal-clear real-world analogy per pillar:',
          bulletPoints: [
            '**Encapsulation** (ATM machine): hide internal data (`_balance`) and expose safe actions (`Withdraw(amount)`) that check rules first.',
            '**Abstraction** (Car steering wheel): expose *what* something does (`Drive()`), hide *how* the engine injects fuel.',
            '**Inheritance** (`IS-A` relationship): `SavingAccount` reuses common logic from `Account` (prefer composition over deep inheritance!).',
            '**Polymorphism** (Same button, different behavior): calling `payment.Charge()` works identically whether the object is `CardPayment` or `UpiPayment`.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-oop-pillars',
        title: 'Polymorphism Through a Shared Interface',
        caption: 'Callers talk only to the abstraction (IPayment); runtime dispatches the concrete class.',
        mermaid: `classDiagram
  class IPayment {
    <<interface>>
    +Charge(amount) bool
  }
  class CardPayment { +Charge(amount) bool }
  class UpiPayment { +Charge(amount) bool }
  IPayment <|.. CardPayment
  IPayment <|.. UpiPayment`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fnd-oop',
        scenario: 'Protecting BankAccount balance invariants in C#',
        junior: {
          title: 'Public Mutable Field (Broken Encapsulation)',
          language: 'csharp',
          code: `public class BankAccount
{
    public decimal Balance; // Anyone can set Balance = -50000!
}`,
          complexityOrImpact: 'Invalid negative state allowed anywhere in codebase',
        },
        senior: {
          title: 'Encapsulated State + Validated Behavior',
          language: 'csharp',
          code: `public sealed class BankAccount
{
    public decimal Balance { get; private set; }

    public void Withdraw(decimal amount)
    {
        if (amount <= 0 || amount > Balance)
            throw new InvalidOperationException("Invalid withdrawal");
        Balance -= amount;
    }
}`,
          complexityOrImpact: 'Invariants enforced in one single place',
        },
        keyTakeaway: 'Encapsulate fields behind methods that guard business rules — never let callers corrupt internal state directly.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer: 'OOP rests on 4 pillars: Encapsulation protects state, Abstraction hides complexity, Inheritance shares structure, and Polymorphism lets different types honor one contract.',
      underTheHood: 'Interfaces and virtual dispatch allow callers to depend on abstract contracts resolved to concrete implementations at runtime.',
      tradeOff: 'Deep inheritance hierarchies become rigid fast; prefer small interfaces + composition (`has-a`) over multi-level `extends`.',
      resumeExample: { project: 'Foundations → Module 5 LLD', story: 'Polymorphism is the exact foundation behind C# Dependency Injection and Strategy patterns.' },
    },
    trapQuestions: [
      {
        id: 'trap-fnd-oop-1',
        question: 'Difference between Abstraction and Encapsulation?',
        interviewerIntent: 'Most-asked junior/mid OOP distinction.',
        winningAnswer: 'Abstraction hides *complexity* by exposing only essential contracts (design level). Encapsulation hides *internal data* and protects invariants via access modifiers (implementation level).',
        redFlag: 'Treating them as synonyms.',
      },
    ],
    videoResources: [
      { title: 'Object-Oriented Programming in 7 Minutes', channel: 'Programming with Mosh', url: yt('Programming with Mosh OOP in 7 minutes'), duration: '7 min', popularityRank: 1, viewsEstimate: '5.5M+ views', level: 'Beginner' },
      { title: 'OOP in C# Full Beginner Guide', channel: 'freeCodeCamp', url: yt('freeCodeCamp C# OOP tutorial'), duration: '4 hr', popularityRank: 2, viewsEstimate: '3.2M+ views', level: 'Beginner' },
      { title: 'Composition Over Inheritance Explained', channel: 'Fireship / Fun Fun Function', url: yt('composition over inheritance OOP explained'), duration: '14 min', popularityRank: 3, viewsEstimate: '1.1M+ views', level: 'Intermediate' },
    ],
  },
  {
    id: 'foundations-big-o-ds',
    moduleId: 'm0-foundations',
    title: 'Big-O Complexity & Basic Data Structures (0 → 1)',
    subtitle: 'Arrays, Linked Lists, Stacks, Queues, Hash Maps, Trees, and counting O(1), O(log n), O(n), O(n log n), O(n²).',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['beginner', 'big-o', 'data-structures', 'arrays', 'hashmap'],
    foundations: {
      mentalModel: 'Big-O measures how *fast* runtime or memory grows as input size `n` explodes (10 → 1,000,000) — ignoring tiny constant factors.',
      coreSyntax: 'lookup = hash_map.get(key)  # O(1) vs linear scan O(n)',
      commonMistake: 'Calling `if x in list` inside a `for` loop — hiding an O(n²) blowup inside 2 innocent lines of code!',
    },
    theory: {
      summary: 'Every DSA pattern in Module 8 simply combines these 6 core structures with the right Big-O trade-off.',
      sections: [
        {
          heading: 'The 6 Must-Know Structures',
          content: 'Know the superpower of each structure:',
          bulletPoints: [
            '**Array**: contiguous memory, instant `O(1)` index lookup, slow `O(n)` middle insert/delete.',
            '**Linked List**: pointer-linked nodes, `O(1)` insert/delete at head, `O(n)` random access.',
            '**Stack (LIFO)**: last-in, first-out (undo history, bracket matching, DFS).',
            '**Queue (FIFO)**: first-in, first-out (job queues, BFS level order).',
            '**Hash Map / Dictionary**: key → bucket hash for average **`O(1)`** lookup/insert (your #1 optimization tool!).',
            '**Tree / Graph**: hierarchical (DOM, B+Tree DB indexes) or general network relationships.',
          ],
        },
        {
          heading: 'Big-O Growth Ladder (Fastest → Slowest)',
          content: 'Spot nested loops and halving immediately:',
          bulletPoints: [
            '`O(1)`: hash map lookup, array indexing.',
            '`O(log n)`: binary search (halving search space each step — 1M items takes only ~20 steps!).',
            '`O(n)`: single loop over input.',
            '`O(n log n)`: efficient sorting (MergeSort / TimSort / QuickSort avg).',
            '`O(n²)`: nested loops over the same array (times out around `n >= 10,000`!).',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-bigo-pick',
        title: 'Quick Data Structure Picker (0 → 1)',
        caption: 'Pick the container matching your most frequent operation.',
        mermaid: `flowchart LR
  Need["What do you need?"] --> K["Fast Key Lookup -> HashMap O(1)"]
  Need --> I["Index Access -> Array O(1)"]
  Need --> L["LIFO / Undo -> Stack"]
  Need --> Q["FIFO / Levels -> Queue"]
  Need --> S["Sorted Range -> Binary Tree / B+Tree O(log n)"]`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fnd-bigo',
        scenario: 'Checking whether an array contains duplicates',
        junior: {
          title: 'Nested Loop Scan — O(n²)',
          language: 'python',
          code: `def has_dup(nums: list[int]) -> bool:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False`,
          complexityOrImpact: 'O(n²) Time · 100K items = 5 billion checks (timeout!)',
        },
        senior: {
          title: 'Hash Set Lookup — O(n)',
          language: 'python',
          code: `def has_dup(nums: list[int]) -> bool:
    seen = set()
    for x in nums:
        if x in seen:  # O(1) avg lookup!
            return True
        seen.add(x)
    return False`,
          complexityOrImpact: 'O(n) Time · O(n) Space · 100K items in ~10ms',
        },
        keyTakeaway: 'Trading O(n) memory for a Hash Set collapses quadratic O(n²) loops down to linear O(n).',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer: 'Big-O characterizes worst-case growth rate as input size scales, guiding whether to pick an O(1) Hash Map, O(log n) Binary Search/Tree, or sequential O(n) array scan.',
      underTheHood: 'Dropping constants and lower-order terms isolates the dominant bottleneck when `n` reaches hundreds of thousands of records.',
      tradeOff: 'Hash Maps deliver O(1) average lookup at the cost of extra memory and lost sorted ordering.',
      resumeExample: { project: 'Foundations → Module 8 DSA', story: 'Every coding round starts by spotting the brute-force Big-O and targeting the bottleneck with the right data structure.' },
    },
    trapQuestions: [
      {
        id: 'trap-fnd-bigo-1',
        question: 'If an algorithm runs in `O(1)` vs `O(n)`, is `O(1)` always faster for `n = 5`?',
        interviewerIntent: 'Constants vs asymptotic scaling.',
        winningAnswer: 'Not necessarily — Big-O ignores constant overhead (like hashing or allocating). For tiny `n = 5`, a simple linear array scan can beat a HashMap in CPU cache locality.',
        redFlag: 'Assuming Big-O measures wall-clock nanoseconds directly.',
      },
    ],
    videoResources: [
      { title: 'Big O Notation in 100 Seconds / Full Guide', channel: 'Fireship / freeCodeCamp', url: yt('Big O notation full course freeCodeCamp'), duration: '15 min', popularityRank: 1, viewsEstimate: '4.1M+ views', level: 'Beginner' },
      { title: 'Data Structures Easy to Advanced', channel: 'freeCodeCamp (William Fiset)', url: yt('freeCodeCamp data structures easy to advanced'), duration: '8 hr', popularityRank: 2, viewsEstimate: '6.8M+ views', level: 'Beginner' },
      { title: 'Hash Maps & Arrays Visualized', channel: 'NeetCode', url: yt('NeetCode data structures basics arrays hashmap'), duration: '18 min', popularityRank: 3, viewsEstimate: '900K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'foundations-sql-web',
    moduleId: 'm0-foundations',
    title: 'SQL & Web Fundamentals (JOINs, Keys, HTTP Methods, Status Codes & JSON)',
    subtitle: 'Essential SELECT/WHERE/JOIN/GROUP BY, Primary vs Foreign keys, REST verbs, status codes, and JSON payloads.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['beginner', 'sql', 'http', 'rest', 'json'],
    foundations: {
      mentalModel: 'Every web app is just a client sending an HTTP envelope (verb + URL + headers + JSON body) to a server that queries relational tables linked by Primary/Foreign keys and replies with a status code + JSON.',
      coreSyntax: 'SELECT u.Name, COUNT(o.Id) FROM Users u JOIN Orders o ON o.UserId = u.Id GROUP BY u.Name;',
      commonMistake: 'Returning HTTP 200 OK with `{ "error": "Not found" }` instead of using real HTTP status codes like `404` or `400`.',
    },
    theory: {
      summary: 'Before debugging B+Tree plans or building JWT-secured APIs, lock down relational keys, SQL logical query order, and REST HTTP semantics.',
      sections: [
        {
          heading: 'SQL Essentials & Logical Execution Order',
          content: 'SQL evaluates clauses in a different order than you write them:',
          bulletPoints: [
            '`FROM / JOIN` → `WHERE` (filter rows) → `GROUP BY` → `HAVING` (filter groups) → `SELECT` → `ORDER BY` → `TOP/LIMIT`.',
            '**Primary Key (PK)**: unique row identifier. **Foreign Key (FK)**: links child rows to a parent PK enforcing referential integrity.',
            '`INNER JOIN` returns matches only; `LEFT JOIN` keeps all left rows (filling NULLs when right misses).',
          ],
        },
        {
          heading: 'HTTP Verbs & Status Codes',
          content: 'Speak REST fluently:',
          bulletPoints: [
            '`GET` (read, safe/idempotent), `POST` (create), `PUT` (full replace, idempotent), `PATCH` (partial update), `DELETE` (remove, idempotent).',
            '`200 OK`, `201 Created`, `204 No Content` | `400 Bad Request`, `401 Unauthorized` (not logged in!), `403 Forbidden` (logged in, wrong role!), `404 Not Found`, `409 Conflict`, `429 Rate Limited` | `500 Server Error`, `503 Unavailable`.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-http-sql',
        title: 'Full-Stack Web Request Round-Trip (JSON + REST + SQL)',
        caption: 'Browser speaks JSON over HTTP; API translates to relational SQL JOINs.',
        mermaid: `sequenceDiagram
  participant B as Browser (React)
  participant API as REST API (.NET / FastAPI)
  participant DB as SQL Database
  B->>API: GET /api/users/7/orders (JSON)
  API->>DB: SELECT ... FROM Orders WHERE UserId = 7
  DB-->>API: Matching rows
  API-->>B: 200 OK + JSON array`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fnd-sql-where-having',
        scenario: 'Finding customers with more than 3 paid orders',
        junior: {
          title: 'Aggregate Inside WHERE (Syntax Error!)',
          language: 'sql',
          code: `SELECT UserId, COUNT(*) FROM Orders
WHERE Status = 'Paid' AND COUNT(*) > 3  -- ERROR: WHERE runs before GROUP BY!
GROUP BY UserId;`,
          complexityOrImpact: 'SQL syntax failure — aggregates disallowed in WHERE',
        },
        senior: {
          title: 'Row Filter in WHERE, Group Filter in HAVING',
          language: 'sql',
          code: `SELECT UserId, COUNT(*) AS PaidOrders
FROM Orders
WHERE Status = 'Paid'          -- Filters individual rows first
GROUP BY UserId
HAVING COUNT(*) > 3            -- Filters aggregated groups
ORDER BY PaidOrders DESC;`,
          complexityOrImpact: 'Valid, readable, filters rows early before grouping',
        },
        keyTakeaway: 'Filter rows with `WHERE` before grouping, and filter aggregates with `HAVING` after `GROUP BY`.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer: 'SQL connects tables via PK/FK relationships and processes FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY, while REST maps CRUD actions to HTTP verbs and explicit 2xx/4xx/5xx status codes over JSON.',
      underTheHood: 'Remembering `401` means unauthenticated ("who are you?") and `403` means forbidden ("I know who you are, no access") is tested in almost every backend screen.',
      tradeOff: 'PUT requires sending the full resource representation (simpler idempotency), whereas PATCH sends only changed fields (smaller payload).',
      resumeExample: { project: 'Foundations → Modules 1 & 3', story: 'Clean REST semantics and SQL clause order underpin every API built at Wipro and Saral ERP.' },
    },
    trapQuestions: [
      {
        id: 'trap-fnd-http-1',
        question: 'What is the exact difference between HTTP `401 Unauthorized` and `403 Forbidden`?',
        interviewerIntent: 'Classic API fundamentals check.',
        winningAnswer: '`401` means missing/invalid authentication credentials (user must log in). `403` means the server KNOWS who you are, yet your role/permissions forbid the action.',
        redFlag: 'Swapping 401 and 403.',
      },
    ],
    videoResources: [
      { title: 'SQL Tutorial for Beginners (Full Course)', channel: 'Programming with Mosh / freeCodeCamp', url: yt('Programming with Mosh SQL tutorial beginners'), duration: '3 hr', popularityRank: 1, viewsEstimate: '12M+ views', level: 'Beginner' },
      { title: 'HTTP & REST APIs Crash Course', channel: 'ByteByteGo / Traversy Media', url: yt('ByteByteGo HTTP REST API status codes explained'), duration: '15 min', popularityRank: 2, viewsEstimate: '2.1M+ views', level: 'Beginner' },
      { title: 'SQL Joins Explained Visually', channel: 'Fireship / Alex The Analyst', url: yt('SQL INNER JOIN LEFT JOIN explained visually'), duration: '10 min', popularityRank: 3, viewsEstimate: '1.6M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'foundations-git-debugging',
    moduleId: 'm0-foundations',
    title: 'Git & Debugging Basics (Branches, PRs, Stack Traces & Breakpoints)',
    subtitle: 'Daily Git workflow (clone, status, add, commit, push, branch), reading stack traces bottom-up, and VS Code breakpoints.',
    frequency: 'High',
    level: 'Beginner',
    estimatedMinutes: 15,
    tags: ['beginner', 'git', 'debugging', 'vscode', 'stack-trace'],
    foundations: {
      mentalModel: 'Git is a save-game timeline of snapshots: Working Tree (desk) → Staging Area (packing box) → Commit (sealed snapshot) → Remote Push (cloud backup).',
      coreSyntax: 'git checkout -b feat/login && git add -p && git commit -m "feat: add jwt" && git push -u origin feat/login',
      commonMistake: 'Committing secrets (`.env`, API keys) or running `git push --force` blindly on `main`!',
    },
    theory: {
      summary: 'Calm debugging beats frantic guessing: read stack traces carefully, step through variables with breakpoints, and keep Git commits small and reversible.',
      sections: [
        {
          heading: 'Core Git Commands & Reading Stack Traces',
          content: 'Master these habits before your first PR review:',
          bulletPoints: [
            'Daily loop: `git status` → `git diff` → `git add` → `git commit -m "..."` → `git push`.',
            'Always develop on a feature branch (`git switch -c feat/my-change`), never straight on `main`.',
            'Reading a Stack Trace: locate the **exception type & message**, then find the **FIRST line inside YOUR code** (ignore framework internals beneath it).',
            'VS Code Breakpoints: pause execution live, inspect Call Stack + Watch expressions, and use Step Over (`F10`) / Step Into (`F11`) instead of scattering 20 `console.log`s!',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-git-lifecycle',
        title: 'Git Three-Area Snapshot Workflow',
        caption: 'Working directory changes move to staging via git add, then lock permanently into history via git commit.',
        mermaid: `flowchart LR
  WD["Working Directory (Edited Files)"] -->|"git add"| ST["Staging Area (Index)"]
  ST -->|"git commit"| LR["Local Repository (.git)"]
  LR -->|"git push"| RM["Remote Repo (GitHub / Azure DevOps)"]
  RM -->|"git pull / clone"| WD`,
      },
    ],
    codeComparisons: [
      {
        id: 'cc-fnd-git',
        scenario: 'Shipping a bugfix cleanly on a shared team repository',
        junior: {
          title: 'Direct Push to Main & Vague Commit',
          language: 'bash',
          code: `git add .               # Accidentally stages .env secret & bin/!
git commit -m "fix"     # Useless git history message
git push origin main    # Breaks team build immediately`,
          complexityOrImpact: 'Leaked secrets · Unreviewable commit · Broken main branch',
        },
        senior: {
          title: 'Branch, Inspect Diff, Atomic Commit & PR',
          language: 'bash',
          code: `git switch -c fix/null-order-guard
git status && git diff
git add src/OrdersService.cs tests/OrdersTests.cs
git commit -m "fix(orders): guard null customer on summary endpoint"
git push -u origin fix/null-order-guard`,
          complexityOrImpact: 'Clean PR review · Easy rollback via git revert · Safe secrets',
        },
        keyTakeaway: 'Never commit straight to `main`, inspect `git diff` before staging, and learn to step through code with debugger breakpoints.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer: 'I work on short-lived feature branches with atomic commits and PR checks, and debug methodically using stack traces, minimal repro tests, and IDE breakpoints instead of guesswork.',
      underTheHood: 'Git stores content-addressed commit snapshots forming a DAG; `git revert` safely adds an inverse commit on shared branches whereas `git reset --hard` rewrites history.',
      tradeOff: '`rebase` produces a crisp linear history for local branches, while `merge` preserves exact parallel history safely on shared branches.',
      resumeExample: { project: 'Team Engineering Hygiene', story: 'Small reviewable PRs and clean `.gitignore` habits prevent production outages on day one.' },
    },
    trapQuestions: [
      {
        id: 'trap-fnd-git-1',
        question: 'A bad commit was already pushed to `main`. Should you use `git reset --hard` or `git revert`?',
        interviewerIntent: 'Shared-branch safety.',
        winningAnswer: 'Use `git revert <sha>` — it creates a safe new commit undoing the change without rewriting shared team history.',
        redFlag: 'Running `git reset --hard` + `git push --force` on `main`.',
      },
    ],
    videoResources: [
      { title: 'Git and GitHub for Beginners - Crash Course', channel: 'freeCodeCamp', url: yt('freeCodeCamp Git and GitHub crash course beginners'), duration: '1 hr', popularityRank: 1, viewsEstimate: '5.2M+ views', level: 'Beginner' },
      { title: 'Git Explained in 100 Seconds & Full Tutorial', channel: 'Programming with Mosh', url: yt('Programming with Mosh Git tutorial beginners'), duration: '1 hr', popularityRank: 2, viewsEstimate: '4.4M+ views', level: 'Beginner' },
      { title: 'Mastering VS Code Debugging & Breakpoints', channel: 'Fireship / Corey Schafer', url: yt('VS Code debugging breakpoints tutorial'), duration: '15 min', popularityRank: 3, viewsEstimate: '850K+ views', level: 'Beginner' },
    ],
  },
];
