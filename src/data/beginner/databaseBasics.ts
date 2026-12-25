import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const DATABASE_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'relational-db-fundamentals',
    moduleId: 'm3-database',
    title: 'Relational DB Fundamentals (Tables, Keys & Relationships)',
    subtitle:
      'Understand tables, rows, columns, Primary/Foreign keys, constraints, and 1:1 / 1:N / M:N relationships from first principles.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['sql', 'rdbms', 'schema', 'keys', 'relationships'],
    tldr: {
      metric: 'ACID integrity · FK constraints',
      useCase: 'Structured business data (users, orders, payments)',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'A relational database stores structured data in tables (rows = records, columns = attributes). Every row is uniquely identified by a **Primary Key (PK)**, and tables link cleanly using **Foreign Keys (FK)**.',
      whyItMatters:
        'If your schema relationships (`1:1`, `1:N`, `M:N`) are wrong, every query, index, and migration becomes painful—interviewers test schema modeling in almost every backend round.',
      keyTakeaway:
        'Put the FK on the "Many" side for `1:N`, and always introduce a **junction (join) table** for `M:N` relationships.',
    },
    stepFlow: {
      title: 'How to Model a Real-World Schema',
      steps: [
        { step: 'Step 1', title: 'Identify Entities', detail: 'Turn nouns into tables (`Users`, `Orders`, `Products`).' },
        { step: 'Step 2', title: 'Pick Primary Keys', detail: 'Assign unique non-null IDs (`INT IDENTITY` / `BIGINT` / `UUIDv7`).' },
        { step: 'Step 3', title: 'Map Relationships', detail: 'Add FKs for `1:N` (`Orders.UserId`) and join tables for `M:N` (`OrderItems`).' },
        { step: 'Step 4', title: 'Enforce Constraints', detail: 'Add `NOT NULL`, `UNIQUE`, `CHECK`, and FK indexes for speed & integrity.' },
      ],
    },
    comparison: {
      title: 'Primary Key vs Foreign Key (Quick Reference)',
      optionALabel: 'Primary Key (PK)',
      optionBLabel: 'Foreign Key (FK)',
      rows: [
        { criterion: 'Purpose', optionA: 'Uniquely identifies each row inside its own table.', optionB: 'Links a row to a valid PK/Unique row in another table.' },
        { criterion: 'Nulls & Duplicates', optionA: 'NEVER `NULL`, always `UNIQUE`.', optionB: 'Can have duplicates (and `NULL` if optional).' },
        { criterion: 'Auto Index?', optionA: 'Usually auto-indexed (clustered index in SQL Server/MySQL InnoDB).', optionB: 'SQL Server does NOT auto-index FKs—always index FKs manually!' },
        { criterion: 'Count per Table', optionA: 'Exactly one PK (can be composite of 2+ columns).', optionB: 'Zero, one, or many FKs referencing parent tables.' },
      ],
    },
    foundations: {
      mentalModel:
        'Picture spreadsheets that enforce rules: `Users` is sheet 1 with a unique badge ID (`PK`), and `Orders` is sheet 2 storing that badge ID (`FK`) so you can never record an order for a nonexistent user.',
      coreSyntax: 'OrderItems (OrderId INT FK, ProductId INT FK, Qty INT, PRIMARY KEY (OrderId, ProductId))',
      commonMistake:
        'Storing comma-separated IDs like `"1,4,9"` inside a single column instead of creating a proper `OrderItems` junction table.',
    },
    theory: {
      summary:
        'RDBMS engines like SQL Server and PostgreSQL protect data correctness through schema contracts: types, Primary Keys, Foreign Keys, `UNIQUE`, and `CHECK` constraints.',
      sections: [
        {
          heading: 'The Three Cardinalities: 1:1, 1:N, M:N',
          content: 'Every real-world relationship fits into one of three shapes.',
          bulletPoints: [
            '**1:1** (`Users` ↔ `UserProfiles`): One row matches at most one row; add `UNIQUE` on the FK.',
            '**1:N** (`Users` → `Orders`): One user has many orders; put `UserId` FK on `Orders`.',
            '**M:N** (`Orders` ↔ `Products`): One order has many products & vice versa; create `OrderItems(OrderId, ProductId, Qty, UnitPrice)`.',
          ],
        },
        {
          heading: 'Always Index Foreign Keys',
          content: 'In SQL Server, adding a `FOREIGN KEY` constraint does NOT automatically create an index on the FK column. Without it, `JOIN`s and parent `DELETE`s trigger slow full-table scans.',
        },
      ],
    },
    diagrams: [
      {
        id: 'rdbms-er-diagram',
        title: 'Classic E-Commerce ER Diagram (1:N + M:N)',
        caption: '`OrderItems` resolves the M:N link between `Orders` and `Products` and snapshots `UnitPrice`.',
        mermaid: `erDiagram
  USERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : referenced_in
  USERS {
    int id PK
    string email UK
  }
  ORDERS {
    int id PK
    int user_id FK
    string status
  }
  ORDER_ITEMS {
    int order_id PK,FK
    int product_id PK,FK
    int qty
    decimal unit_price
  }
  PRODUCTS {
    int id PK
    string name
    decimal price
  }`,
        keyInsights: [
          'Store `unit_price` on `ORDER_ITEMS` so future product price changes never rewrite past invoices.',
          'Add an index on `ORDERS(user_id)` so "Get my orders" stays O(log n).',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why Foreign Keys Prevent Orphan Records',
      analogy: 'Like a library checkout desk refusing to lend a book to a library card number that isn’t registered.',
      steps: [
        'Insert into `Orders (UserId = 999)` when user `999` does not exist.',
        'Database checks the FK constraint against `Users(Id)`.',
        'No match → rejects the write immediately with a clear constraint error.',
        'Result: your analytics and JOINs never silently lose "ghost" orders.',
      ],
    },
    codeComparisons: [
      {
        id: 'rdbms-schema-design',
        scenario: 'Modeling orders and purchased products',
        junior: {
          title: 'Junior / Comma-Separated IDs & No Constraints',
          language: 'sql',
          complexityOrImpact: 'Cannot JOIN · Allows bad data · Slow LIKE scans',
          code: `CREATE TABLE Orders (
  Id INT,
  UserEmail VARCHAR(255),
  ProductIds VARCHAR(500), -- "12,18,42" (anti-pattern!)
  Total DECIMAL(10,2)
);`,
          annotations: [
            'No PK, no FK, no NOT NULL—duplicate/invalid orders slip in freely.',
            'Impossible to enforce stock/price history or query "who bought product 18?" cleanly.',
          ],
        },
        senior: {
          title: 'Senior / Proper Keys, Join Table & Indexed FK',
          language: 'sql',
          complexityOrImpact: 'ACID integrity · Fast JOINs · Accurate history',
          code: `CREATE TABLE Orders (
  Id INT IDENTITY(1,1) PRIMARY KEY,
  UserId INT NOT NULL REFERENCES Users(Id),
  Status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
CREATE INDEX IX_Orders_UserId ON Orders(UserId);

CREATE TABLE OrderItems (
  OrderId INT NOT NULL REFERENCES Orders(Id) ON DELETE CASCADE,
  ProductId INT NOT NULL REFERENCES Products(Id),
  Qty INT NOT NULL CHECK (Qty > 0),
  UnitPrice DECIMAL(10,2) NOT NULL CHECK (UnitPrice >= 0),
  PRIMARY KEY (OrderId, ProductId)
);`,
          annotations: [
            'Explicit PK, FKs, `NOT NULL`, and `CHECK` constraints protect data at rest.',
            '`IX_Orders_UserId` keeps user order history lookups fast.',
          ],
        },
        keyTakeaway: 'Model `M:N` relations with a junction table, enforce constraints at the DB layer, and index your Foreign Keys.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Relational databases organize structured entities into normalized tables linked by Primary Keys and Foreign Keys. `1:N` places the FK on the child table, while `M:N` uses a junction table holding both FKs plus any edge attributes like quantity or unit price.',
      underTheHood:
        'Constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`) are enforced atomically by the database engine inside transactions, preventing race conditions and orphan rows even when multiple app servers write concurrently.',
      tradeOff:
        'Strict FKs guarantee integrity, though at massive write scale or across sharded databases you may drop cross-shard FKs and enforce consistency in the application layer.',
      resumeExample: {
        project: 'E-Commerce Order Schema',
        story:
          'Modeled `Orders`, `OrderItems`, and `Products` with snapshot `UnitPrice` and indexed foreign keys, preventing invoice drift when catalog prices changed.',
      },
    },
    trapQuestions: [
      {
        id: 'rdbms-trap-1',
        question: 'In SQL Server, does creating a `FOREIGN KEY` automatically create an index on that column?',
        interviewerIntent: 'Classic practical database gotcha.',
        winningAnswer:
          'No! SQL Server auto-indexes `PRIMARY KEY` and `UNIQUE` constraints, NOT `FOREIGN KEY` columns. Missing FK indexes cause slow joins and lock escalation on parent deletes.',
        redFlag: 'Assuming every FK is automatically indexed.',
      },
      {
        id: 'rdbms-trap-2',
        question: 'When would you use `ON DELETE CASCADE` vs soft deletes (`IsDeleted` / `DeletedAt`)?',
        interviewerIntent: 'Tests real-world audit & safety thinking.',
        winningAnswer:
          'Use `ON DELETE CASCADE` only for strictly owned ephemeral child rows (like session tokens). For financial or user records, prefer soft deletes or `RESTRICT` so accidental parent deletes never wipe audit history.',
        redFlag: 'Putting `ON DELETE CASCADE` on `Users → Orders`.',
      },
    ],
    videoResources: [
      { title: 'SQL & Relational Databases Explained', channel: 'freeCodeCamp', url: yt('freeCodeCamp SQL full course relational database'), duration: '4h 20m', popularityRank: 1, viewsEstimate: '11M+ views', level: 'Beginner' },
      { title: 'Primary Key vs Foreign Key Explained', channel: 'Programming with Mosh', url: yt('primary key foreign key database relationships'), duration: '12 min', popularityRank: 2, viewsEstimate: '1.3M+ views', level: 'Beginner' },
      { title: 'Database Relationships (1:1, 1:N, M:N)', channel: 'Lucidchart', url: yt('Lucidchart ERD relationships one to many'), duration: '8 min', popularityRank: 3, viewsEstimate: '1.5M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'core-sql-queries',
    moduleId: 'm3-database',
    title: 'Core SQL Queries (SELECT, GROUP BY, HAVING & JOINs)',
    subtitle:
      'Master SQL’s real execution order, INNER/LEFT/RIGHT JOINs, aggregations, and why `WHERE` differs from `HAVING`.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['sql', 'joins', 'group-by', 'having', 'queries'],
    tldr: {
      metric: 'Logical order: FROM → WHERE → GROUP → SELECT',
      useCase: 'Filtering, joining & reporting on relational data',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'SQL is a declarative language: you describe **what** rows you want (`SELECT`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`) and the query optimizer decides **how** to fetch them.',
      whyItMatters:
        'Almost every backend interview includes at least one live SQL query involving `LEFT JOIN` (finding rows with zero matches), `GROUP BY` + `HAVING`, or `NULL` pitfalls.',
      keyTakeaway:
        'Filter raw rows with `WHERE` **before** grouping; filter aggregated buckets with `HAVING` **after** grouping.',
    },
    stepFlow: {
      title: 'SQL Logical Execution Order (Not Top-to-Bottom!)',
      steps: [
        { step: 'Step 1', title: 'FROM & JOIN', detail: 'Combines source tables and applies `ON` join predicates.' },
        { step: 'Step 2', title: 'WHERE', detail: 'Discards individual rows before grouping (cannot use `SUM`/`COUNT`!).' },
        { step: 'Step 3', title: 'GROUP BY & HAVING', detail: 'Collapses rows into buckets and filters buckets with aggregates.' },
        { step: 'Step 4', title: 'SELECT & ORDER BY', detail: 'Picks columns/aliases, sorts result, and applies `TOP`/`LIMIT`.' },
      ],
    },
    comparison: {
      title: 'INNER JOIN vs LEFT JOIN (and WHERE vs HAVING)',
      optionALabel: 'INNER JOIN / WHERE',
      optionBLabel: 'LEFT JOIN / HAVING',
      rows: [
        { criterion: 'Join Behavior', optionA: 'Returns only rows matching in **both** tables.', optionB: 'Keeps **all** left-table rows; unmatched right columns become `NULL`.' },
        { criterion: 'Filter Timing', optionA: '`WHERE` filters individual rows before `GROUP BY`.', optionB: '`HAVING` filters grouped rows after aggregates run.' },
        { criterion: 'Classic Question', optionA: 'Users who placed at least 1 order.', optionB: 'Users who placed **0 orders** (`WHERE o.Id IS NULL`).' },
        { criterion: 'Performance Tip', optionA: 'Filter early in `WHERE` so fewer rows get grouped.', optionB: 'Avoid putting non-aggregate predicates in `HAVING`.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of SQL like a factory sorting line: `FROM/JOIN` dumps boxes on the belt, `WHERE` tosses out bad items, `GROUP BY` packs boxes by city, `HAVING` drops small boxes, and `SELECT` labels what ships.',
      coreSyntax: 'SELECT u.Id, COUNT(o.Id) AS cnt FROM Users u LEFT JOIN Orders o ON o.UserId = u.Id GROUP BY u.Id HAVING COUNT(o.Id) = 0;',
      commonMistake:
        'Putting a `WHERE o.Status = "Paid"` filter on the right table of a `LEFT JOIN`, which silently turns it into an `INNER JOIN`!',
    },
    theory: {
      summary:
        'Writing clean SQL starts with memorizing its true execution order (`FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`). Once you see that, aliases in `WHERE` and `LEFT JOIN` traps become immediately obvious.',
      sections: [
        {
          heading: 'Aggregations & NULL Handling',
          content: 'Aggregates like `COUNT(col)`, `SUM`, and `AVG` ignore `NULL` values—only `COUNT(*)` counts every row.',
          bulletPoints: [
            '`COUNT(*)` counts rows; `COUNT(o.Id)` counts non-null joined orders (returns `0` on unmatched `LEFT JOIN`!).',
            'Use `COALESCE(SUM(amount), 0)` to replace `NULL` sums with `0`.',
            'Compare nulls with `IS NULL` / `IS NOT NULL`—never `= NULL`.',
          ],
        },
        {
          heading: 'Explicit Column Lists',
          content: 'Always list exact columns in production queries instead of `SELECT *` to save network bandwidth and allow covering index optimizations.',
        },
      ],
    },
    diagrams: [
      {
        id: 'sql-joins-mental-map',
        title: 'Visualizing JOIN Outputs',
        caption: 'Compare how row sets combine between table A (`Users`) and table B (`Orders`).',
        mermaid: `flowchart LR
  U["Users (A: 1,2,3)"] --> IJ["INNER JOIN (Matches Only: 1,2)"]
  U --> LJ["LEFT JOIN (All A + NULLs: 1,2,3[NULL])"]
  O["Orders (B: 1,2,4)"] --> IJ
  O --> LJ
  O --> RJ["RIGHT JOIN (All B + NULLs: 1,2,4[NULL])"]`,
        keyInsights: [
          'Use `LEFT JOIN ... WHERE b.Id IS NULL` (anti-join) to find "never ordered" users cleanly.',
          'Always count `COUNT(o.Id)` rather than `COUNT(*)` after a `LEFT JOIN` to get accurate zero counts.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'The Classic `LEFT JOIN` Trap',
      analogy: 'Asking for "all employees and their 2026 bonuses" and then crossing out anyone whose bonus row isn’t marked Paid.',
      steps: [
        'User 3 has NO orders (`LEFT JOIN` gives `o.Status = NULL`).',
        'If you write `WHERE o.Status = "Paid"`, `NULL = "Paid"` evaluates to UNKNOWN (dropped!), so User 3 vanishes!',
        'Moving `AND o.Status = "Paid"` into the `ON` clause keeps User 3 with `NULL` order fields.',
      ],
    },
    codeComparisons: [
      {
        id: 'sql-left-join-agg',
        scenario: 'List every customer with their count of paid orders (including customers with 0)',
        junior: {
          title: 'Junior / Broken LEFT JOIN & COUNT(*) Bug',
          language: 'sql',
          complexityOrImpact: 'Drops 0-order users · Wrong counts',
          code: `SELECT *
FROM Users u
LEFT JOIN Orders o ON o.UserId = u.Id
WHERE o.Status = 'Paid' -- kills LEFT JOIN!
GROUP BY u.Id;`,
          annotations: [
            '`WHERE o.Status = ...` discards unmatched rows where `o.Status` is `NULL`.',
            '`SELECT *` with `GROUP BY u.Id` fails in strict SQL Server/Postgres.',
          ],
        },
        senior: {
          title: 'Senior / Correct ON Predicate, COUNT(o.Id) & Explicit Columns',
          language: 'sql',
          complexityOrImpact: 'Exact results · Minimal payload',
          code: `SELECT
  u.Id,
  u.Email,
  COUNT(o.Id) AS PaidOrderCount,
  COALESCE(SUM(o.TotalAmount), 0) AS LifetimeSpend
FROM Users u
LEFT JOIN Orders o
  ON o.UserId = u.Id
 AND o.Status = 'Paid'
GROUP BY u.Id, u.Email
HAVING COUNT(o.Id) >= 0
ORDER BY LifetimeSpend DESC;`,
          annotations: [
            'Filtering `o.Status = \'Paid\'` inside `ON` preserves 0-order customers.',
            '`COUNT(o.Id)` correctly returns `0` instead of `1` for unmatched rows.',
          ],
        },
        keyTakeaway: 'Put optional right-table filters in `ON`, aggregate with `COUNT(right.Id)`, and replace `NULL` sums with `COALESCE`.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'SQL runs logically in `FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY` order. I use `WHERE` to shrink raw rows early, `HAVING` for aggregate filters, `INNER JOIN` for intersections, and `LEFT JOIN` with right-table conditions inside `ON` when zero-match rows matter.',
      underTheHood:
        'Filtering in `WHERE` before `GROUP BY` reduces the number of rows fed into hash/sort aggregation operators, saving both memory grants and tempdb spills.',
      tradeOff:
        'Subqueries and CTEs improve readability for multi-step reporting, while simple flat `JOIN` + `GROUP BY` queries are often easier for optimizers to plan cleanly.',
      resumeExample: {
        project: 'Reporting & Analytics SQL Layer',
        story:
          'Fixed a customer cohort report whose `WHERE` clause was accidentally dropping zero-order signups and moved a date filter out of `HAVING` into `WHERE`, speeding the query up significantly.',
      },
    },
    trapQuestions: [
      {
        id: 'sql-q-trap-1',
        question: 'Why can’t you reference a `SELECT` column alias inside `WHERE`?',
        interviewerIntent: 'Checks SQL logical execution order.',
        winningAnswer:
          'Because `WHERE` executes **before** `SELECT` computes aliases! You can use aliases in `ORDER BY` (which runs after `SELECT`), or wrap the query in a CTE/subquery.',
        redFlag: 'Saying SQL executes top to bottom from `SELECT`.',
      },
      {
        id: 'sql-q-trap-2',
        question: 'What does `COUNT(*)` return vs `COUNT(o.Id)` when a `LEFT JOIN` finds no matching order?',
        interviewerIntent: 'Super common interview bug check.',
        winningAnswer:
          '`COUNT(*)` counts the combined row itself and returns **1**! `COUNT(o.Id)` ignores `NULL` values and accurately returns **0**.',
        redFlag: 'Assuming both return `0`.',
      },
    ],
    videoResources: [
      { title: 'SQL Joins Explained Visually', channel: 'Alex The Analyst', url: yt('Alex The Analyst SQL joins explained'), duration: '18 min', popularityRank: 1, viewsEstimate: '1.6M+ views', level: 'Beginner' },
      { title: 'GROUP BY vs HAVING & Execution Order', channel: 'Kudvenkat / ByteByteGo', url: yt('SQL execution order GROUP BY HAVING'), duration: '14 min', popularityRank: 2, viewsEstimate: '850K+ views', level: 'Beginner' },
      { title: 'SQL Tutorial for Beginners (Full)', channel: 'Programming with Mosh', url: yt('Programming with Mosh SQL full course'), duration: '3h 10m', popularityRank: 3, viewsEstimate: '6.8M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'db-normalization-basics',
    moduleId: 'm3-database',
    title: 'Basic Normalization (1NF, 2NF, 3NF) & When to Denormalize',
    subtitle:
      'Eliminate duplicate data anomalies with 1NF–3NF, and know when strategic denormalization speeds up reads.',
    frequency: 'High',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['normalization', '1nf', '2nf', '3nf', 'denormalization'],
    tldr: {
      metric: '3NF = low write anomalies · Read JOIN cost',
      useCase: 'OLTP schema design vs read-heavy analytics',
      frequency: 'High',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Normalization organizes tables to remove redundant copies of data so every fact lives in **one place** (1NF → atomic values, 2NF → no partial key dependency, 3NF → no transitive dependency).',
      whyItMatters:
        'Interviewers love asking "Normalize this messy table, then tell me when you’d intentionally denormalize it"—showing both sides proves practical engineering judgment.',
      keyTakeaway:
        'Remember 3NF with the classic rule: "Every non-key column depends on **the key** (1NF/2NF), **the whole key** (2NF), and **nothing but the key** (3NF)."',
    },
    stepFlow: {
      title: 'Step-by-Step Normalization Progression',
      steps: [
        { step: '1NF', title: 'Atomic Cells', detail: 'One value per cell; no comma-separated lists or repeating columns (`Phone1, Phone2`).' },
        { step: '2NF', title: 'Full Key Dependency', detail: 'Every non-key column depends on the **entire** composite primary key.' },
        { step: '3NF', title: 'No Transitive Links', detail: 'Non-key columns must NOT depend on other non-key columns (e.g., `City → State`? split!).' },
        { step: 'Trade-off', title: 'Selective Denorm', detail: 'Duplicate hot read fields (e.g., `OrderTotal`, historical `UnitPrice`) intentionally when measured.' },
      ],
    },
    comparison: {
      title: 'Normalized (3NF / OLTP) vs Denormalized (Read-Heavy / OLAP)',
      optionALabel: 'Normalized (3NF)',
      optionBLabel: 'Denormalized',
      rows: [
        { criterion: 'Write Speed & Safety', optionA: 'Fast, clean single-row updates; zero update anomalies.', optionB: 'Slower writes — must update duplicated copies safely.' },
        { criterion: 'Read Queries', optionA: 'Needs multiple `JOIN`s across tables.', optionB: 'Blazing-fast single-table reads / precomputed summaries.' },
        { criterion: 'Storage', optionA: 'Compact; zero redundant text.', optionB: 'Larger disk footprint due to duplicated fields.' },
        { criterion: 'Best For', optionA: 'Core transactional systems (orders, banking, SaaS apps).', optionB: 'Data warehouses, dashboards, invoice snapshots, search docs.' },
      ],
    },
    foundations: {
      mentalModel:
        'If your home address is written in 50 separate notebooks, moving means editing 50 pages and inevitably missing one. Normalization keeps your address in **one** master card that the other pages reference.',
      coreSyntax: '1NF: Atomic | 2NF: Whole PK | 3NF: Nothing but PK',
      commonMistake:
        'Confusing an intentional historical snapshot (like `OrderItems.UnitPrice`) with accidental poor normalization.',
    },
    theory: {
      summary:
        'Normalization prevents three classic bugs—**insert, update, and delete anomalies**—when data is duplicated across rows. Start OLTP schemas at 3NF, then denormalize only when read bottlenecks or immutable historical snapshots justify it.',
      sections: [
        {
          heading: 'The 3 Anomalies Normalization Prevents',
          content: 'Duplicating customer address on every order row causes silent inconsistencies.',
          bulletPoints: [
            '**Update anomaly**: Customer changes city—updating 1 of 20 order rows leaves stale data.',
            '**Insert anomaly**: Can’t register a new product until someone places an order for it.',
            '**Delete anomaly**: Deleting the last order accidentally erases the customer’s info.',
          ],
        },
        {
          heading: 'When Denormalization Is the Right Senior Call',
          content: 'Don’t treat 3NF as dogma—measure read latency and immutable domain rules.',
          bulletPoints: [
            'Historical snapshots (`OrderItems.UnitPrice`, shipping address at purchase time).',
            'Precomputed read counters/totals (`Post.CommentCount`) or materialized views.',
            'Document read models (MongoDB/Elasticsearch) serving dashboard feeds.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'normalization-flow',
        title: 'From Messy Flat Table to 3NF',
        caption: 'Splitting repeating and transitive columns isolates each entity to one authoritative table.',
        mermaid: `flowchart LR
  U["Flat Table: (OrderId, ProdId, ProdName, CustId, CustEmail)"] --> S1["1NF: One product per row"]
  S1 --> S2["2NF: Move ProdName → Products(ProdId, Name)"]
  S2 --> S3["3NF: Move CustEmail → Customers(CustId, Email)"]`,
        keyInsights: [
          'Renaming a product now updates **1 row** in `Products` instead of 100,000 order rows.',
          'Keep `OrderItems.UnitPrice` as a snapshot because past prices must not change.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Spotting a 3NF Violation in 5 Seconds',
      analogy: 'Checking whether a column describes the row’s ID or secretly describes another column in the same row.',
      steps: [
        'Look at table `Employees(EmpId PK, Name, DeptId, DeptBudget)`.',
        '`DeptBudget` depends on `DeptId`, NOT directly on `EmpId` (transitive dependency!).',
        'If you update `DeptBudget` in one employee row and forget another, two employees disagree on the department budget.',
        'Fix: move `DeptBudget` into `Departments(DeptId PK, Budget)`.',
      ],
    },
    codeComparisons: [
      {
        id: 'norm-vs-denorm-sql',
        scenario: 'Fixing a denormalized Employee table into 3NF',
        junior: {
          title: 'Junior / Redundant Flat Table (Update Anomaly)',
          language: 'sql',
          complexityOrImpact: 'Duplicate strings · Risk of conflicting budgets',
          code: `CREATE TABLE EmployeesFlat (
  EmpId INT PRIMARY KEY,
  EmpName NVARCHAR(100),
  Skills VARCHAR(255),       -- Violates 1NF ("C#,SQL,React")
  DeptName NVARCHAR(100),    -- Violates 3NF (depends on DeptId)
  DeptBudget DECIMAL(12,2)   -- Violates 3NF (duplicated per employee!)
);`,
          annotations: [
            'Violates both 1NF (multi-value `Skills`) and 3NF (`DeptBudget` repeats on every row).',
          ],
        },
        senior: {
          title: 'Senior / Clean 3NF Schema (Single Source of Truth)',
          language: 'sql',
          complexityOrImpact: 'Zero anomalies · Fast atomic updates',
          code: `CREATE TABLE Departments (
  DeptId INT PRIMARY KEY,
  DeptName NVARCHAR(100) NOT NULL UNIQUE,
  Budget DECIMAL(12,2) NOT NULL
);

CREATE TABLE Employees (
  EmpId INT PRIMARY KEY,
  EmpName NVARCHAR(100) NOT NULL,
  DeptId INT NOT NULL REFERENCES Departments(DeptId)
);

CREATE TABLE EmployeeSkills (
  EmpId INT NOT NULL REFERENCES Employees(EmpId),
  SkillName NVARCHAR(50) NOT NULL,
  PRIMARY KEY (EmpId, SkillName)
);`,
          annotations: [
            '1NF satisfied via `EmployeeSkills`; 3NF satisfied via `Departments`.',
            'Updating a department budget touches exactly 1 row.',
          ],
        },
        keyTakeaway: 'Design OLTP tables to 3NF first, then selectively denormalize measured hot reads or immutable snapshots.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Normalization (1NF–3NF) removes redundant data so every fact lives in one place: atomic columns (1NF), no partial composite-key dependency (2NF), and no transitive non-key dependency (3NF). I start OLTP schemas in 3NF and selectively denormalize for read performance or historical snapshots.',
      underTheHood:
        'Eliminating redundancy removes insert, update, and delete anomalies by letting the database enforce integrity in a single row update instead of synchronizing duplicates across tables.',
      tradeOff:
        'Over-normalizing read-heavy endpoints creates expensive multi-table `JOIN`s. Read replicas, materialized views, Redis caches, or intentional snapshot columns give you read speed without breaking write safety.',
      resumeExample: {
        project: 'SaaS Billing Database',
        story:
          'Kept customer/plan tables in 3NF for clean updates while intentionally snapshotting `PlanPriceAtCheckout` on `Invoices` so historical billing stayed immutable.',
      },
    },
    trapQuestions: [
      {
        id: 'norm-trap-1',
        question: 'If you copy `ProductPrice` into `OrderItems.UnitPrice`, is that a bad 3NF violation?',
        interviewerIntent: 'Separates textbook memorizers from experienced engineers.',
        winningAnswer:
          'No—it is an intentional **point-in-time snapshot**, not redundant current state. `Products.Price` is today’s catalog price, whereas `OrderItems.UnitPrice` is the immutable price paid at checkout.',
        redFlag: 'Saying you should always JOIN `Products.Price` to calculate historical order totals.',
      },
      {
        id: 'norm-trap-2',
        question: 'What’s a simple real-world example of a 2NF violation?',
        interviewerIntent: 'Tests understanding of partial key dependency.',
        winningAnswer:
          'A table with composite PK `(OrderId, ProductId)` that also stores `ProductName`. `ProductName` depends only on `ProductId` (part of the key), not the full pair.',
        redFlag: 'Confusing 2NF with foreign keys.',
      },
    ],
    videoResources: [
      { title: 'Database Normalization (1NF, 2NF, 3NF)', channel: 'Decomplexify', url: yt('Decomplexify database normalization 1NF 2NF 3NF'), duration: '15 min', popularityRank: 1, viewsEstimate: '1.9M+ views', level: 'Beginner' },
      { title: 'Normalization vs Denormalization', channel: 'ByteByteGo / Hussein Nasser', url: yt('normalization vs denormalization system design'), duration: '12 min', popularityRank: 2, viewsEstimate: '650K+ views', level: 'Beginner' },
    ],
  },
];
