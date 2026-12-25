import type { Topic } from '../types/study';

export const DATABASE_TOPICS: Topic[] = [
  {
    id: 'sql-btree-indexing',
    moduleId: 'm3-database',
    title: 'Indexing Internals (B+ Trees, Covering, Composite Rule & Fragmentation)',
    subtitle:
      'Clustered vs non-clustered pages, Key Lookup elimination with INCLUDE, Equality-first composite ordering, and fill factor tuning.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['sql-server', 'btree', 'indexing', 'covering-index', 'fragmentation'],
    theory: {
      summary:
        'SQL Server stores data and indexes in 8 KB pages organized as balanced B+Trees. Most 100ms → 8ms query wins come from turning expensive random Key Lookups and full scans into 3–4 logical reads on a covering non-clustered index.',
      sections: [
        {
          heading: 'Clustered vs Non-Clustered Index Leaf Pages',
          content:
            'A table can have only ONE clustered index because its leaf pages ARE the actual data rows sorted physically by the clustering key. Every non-clustered index stores only key columns + a row locator (the clustered key, or a RID if the table is a heap).',
          bulletPoints: [
            'Good clustered key: narrow (4–8B), unique, static, ever-increasing (e.g., INT/BIGINT IDENTITY or sequential GUID) to avoid page splits and bloated secondary indexes.',
            'Bad clustered key: random GUID (`NEWID()`) scatters inserts across random 8 KB leaf pages, causing severe fragmentation, extra write I/O, and bloating every non-clustered index.',
            'Every non-clustered index copies the clustered key into its leaf pages — so a 16-byte GUID inflates every single secondary index on the table.',
          ],
        },
        {
          heading: 'Covering Indexes (INCLUDE) & Key Lookup Cost',
          content:
            'When a non-clustered seek finds matching rows but the query SELECTs columns missing from that index, SQL Server performs a random Key Lookup back into the clustered B+Tree per row.',
          bulletPoints: [
            'Add read-only projected columns using `INCLUDE (ColA, ColB)` so they sit only at the LEAF level (keeping root/intermediate pages tiny and tree depth shallow).',
            'If a query hits too many rows, random Key Lookups exceed sequential scan cost — the optimizer flips past the "tipping point" and chooses a Clustered Index Scan instead!',
          ],
        },
        {
          heading: 'Composite Index Column Rule: Equality → Sort → Range',
          content:
            'B+Trees sort strictly left-to-right (lexicographically). A query can only seek on columns starting from the leftmost prefix until it hits the first range predicate (`>`, `<`, `BETWEEN`).',
          bulletPoints: [
            'Rule (ESR): put Equality columns first (`TenantId = @t AND Status = @s`), then Sort/Range columns (`CreatedAt >= @from`).',
            'Reversing `(CreatedAt, Status)` forces SQL Server to scan a huge date slice just to filter matching Status rows.',
          ],
          callout: {
            type: 'insight',
            title: 'Fragmentation Maintenance',
            text: 'Logical fragmentation (>30%) hurts range scans; `REORGANIZE` (online, light) between 5–30%, `REBUILD` (>30%). Set FillFactor (e.g., 85–90%) only on hot random-write indexes — lowering it blindly wastes buffer pool RAM.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-btree-covering',
        title: 'B+Tree Index Seek: Covering Index vs Expensive Key Lookup',
        caption: 'INCLUDE columns satisfy the SELECT at leaf level (3–4 page reads) instead of random lookups per matching row.',
        mermaid: `flowchart TD
  Q["SELECT OrderTotal, Status FROM Orders WHERE TenantId=7 AND CreatedAt>'2026-01-01'"] --> Root["NC Index Root Page"]
  Root --> Inter["Intermediate Page"]
  Inter --> Leaf["Leaf Page: (TenantId, CreatedAt) INCLUDE (OrderTotal, Status)"]
  Leaf -->|"All columns present"| Done["Covering Seek: ~3-4 Logical Reads"]
  Leaf -.->|"If OrderTotal missing"| KL["Random Key Lookup -> Clustered B+Tree"]
  KL -.-> Slow["N extra random I/O reads (or optimizer drops to Full Scan!)"]`,
        keyInsights: [
          'INCLUDE columns live ONLY on leaf pages, avoiding bloat in B+Tree navigation nodes.',
          'Always design composite indexes left-to-right: Equality columns first, Range/Sort columns last.',
        ],
      },
    ],
    tradeOffChart: {
      title: 'Impact of Covering Index vs Unindexed Scan (1M Orders Table)',
      description: 'Read latency drops sharply, while excessive indexes slightly raise INSERT/UPDATE cost.',
      data: [
        { label: 'Table Scan', latencyMs: 420, throughputRps: 45 },
        { label: 'NC + Key Lookup', latencyMs: 68, throughputRps: 290 },
        { label: 'Covering Seek', latencyMs: 9, throughputRps: 1450 },
        { label: 'Filtered Covering', latencyMs: 6, throughputRps: 1720 },
      ],
    },
    codeComparisons: [
      {
        id: 'cc-sql-covering',
        scenario: 'Optimizing a high-frequency tenant dashboard query on Orders',
        junior: {
          title: 'Range-First Index & Random GUID Clustered Key',
          language: 'sql',
          code: `-- Random GUID causes constant 8KB page splits
CREATE TABLE Orders (
    Id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY CLUSTERED,
    TenantId INT NOT NULL,
    Status VARCHAR(20) NOT NULL,
    CreatedAt DATETIME2 NOT NULL,
    OrderTotal DECIMAL(12,2) NOT NULL
);

-- BUG: Range column (CreatedAt) placed BEFORE equality (TenantId, Status)
CREATE INDEX IX_Orders_Bad ON Orders (CreatedAt, TenantId, Status);

SELECT * FROM Orders
WHERE TenantId = 7 AND Status = 'Paid' AND CreatedAt >= '2026-01-01';`,
          complexityOrImpact: 'High logical reads · Page splits · Key Lookups due to SELECT *',
          annotations: [
            'SELECT * prevents the non-clustered index from ever covering the query.',
            'Leading with CreatedAt breaks seek selectivity for TenantId + Status.',
          ],
        },
        senior: {
          title: 'Sequential Key + ESR Covering Index + Lean Projection',
          language: 'sql',
          code: `CREATE TABLE Orders (
    Id BIGINT IDENTITY(1,1) PRIMARY KEY CLUSTERED,
    TenantId INT NOT NULL,
    Status VARCHAR(20) NOT NULL,
    CreatedAt DATETIME2 NOT NULL,
    OrderTotal DECIMAL(12,2) NOT NULL
);

-- Equality first (TenantId, Status), Range last (CreatedAt), INCLUDE payload
CREATE INDEX IX_Orders_Tenant_Status_Created
ON Orders (TenantId, Status, CreatedAt)
INCLUDE (OrderTotal)
WHERE Status IN ('Pending', 'Paid'); -- Filtered index keeps tree compact!

SELECT Id, OrderTotal, CreatedAt
FROM Orders
WHERE TenantId = 7 AND Status = 'Paid' AND CreatedAt >= '2026-01-01';`,
          complexityOrImpact: '3–4 logical reads · Zero Key Lookups · Minimal write amplification',
          annotations: [
            'Id (clustering key) is automatically present in the non-clustered leaf row.',
            'Filtered index excludes archived historical rows from memory.',
          ],
        },
        keyTakeaway:
          'Keep clustered keys narrow & monotonic, order composite keys Equality → Range, and INCLUDE only columns needed by hot queries.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'A B+Tree clustered index organizes the actual table rows, while a non-clustered index stores sorted pointers plus optional INCLUDE columns to satisfy reads directly from leaf pages without expensive Key Lookups.',
      underTheHood:
        'SQL Server walks 8 KB pages root → intermediate → leaf using left-to-right ordering. Putting equality predicates before range predicates narrows the leaf scan to a tiny contiguous range, and INCLUDE columns sit solely on leaf nodes so upper tree levels stay small and cached in the buffer pool.',
      tradeOff:
        'Every added index accelerates reads while imposing write amplification (INSERT/UPDATE/DELETE must update every index B+Tree), extra storage, and buffer pool contention — so consolidate overlapping indexes rather than indexing every column.',
      resumeExample: {
        project: 'Wipro — 20% API Response Time Optimization',
        story:
          'At Wipro, several SQL Server-backed endpoints suffered high logical reads under reporting load. By analyzing actual execution plans, reordering composite indexes to Equality-first, adding targeted INCLUDE covering columns, and eliminating SELECT *, we cut API response times by ~20% while keeping write overhead minimal.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-sql-idx-1',
        question: 'If an index exists on Email, why did SQL Server still run a Clustered Index Scan?',
        interviewerIntent: 'Selectivity and tipping point awareness.',
        winningAnswer:
          'Either the predicate wasn’t SARGable (e.g., `LOWER(Email) = ...`), there was an implicit type conversion (`VARCHAR` column vs `NVARCHAR` parameter), OR selectivity was low so random Key Lookups past the tipping point cost more than scanning sequentially.',
        redFlag: 'Saying "SQL Server ignores indexes on large tables."',
      },
      {
        id: 'trap-sql-idx-2',
        question: 'Why does adding a column to `INCLUDE (...)` beat putting it in the index key list?',
        interviewerIntent: 'Understands internal B+Tree node anatomy.',
        winningAnswer:
          'Key columns live in ALL B+Tree levels (root, intermediate, leaf) and must be kept sorted — inflating page count and hitting the 1700-byte key limit. INCLUDE columns live ONLY in leaf pages, keep tree height shallow, and can even include wider types.',
        redFlag: 'Thinking INCLUDE is just syntactic sugar with identical storage.',
      },
      {
        id: 'trap-sql-idx-3',
        question: 'If `IX (A, B, C)` exists, can a query filtering ONLY on `B = 5` seek efficiently?',
        interviewerIntent: 'Leftmost prefix rule.',
        winningAnswer:
          'No. The tree is sorted primarily by A, so values of B are scattered throughout the leaves. SQL Server can only do an Index Scan (still smaller than table scan if covering), not a true B+Tree seek.',
        redFlag: 'Assuming any subset of columns in a composite index can seek.',
      },
    ],
  },
  {
    id: 'sql-execution-plans',
    moduleId: 'm3-database',
    title: 'Query Execution Plans, SARGability & Parameter Sniffing',
    subtitle:
      'Seek vs Scan diagnostics, implicit conversion traps, stale statistics, cardinality estimation, and fixing parameter sniffing.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['execution-plan', 'sargable', 'parameter-sniffing', 'statistics', 'sql-server'],
    theory: {
      summary:
        'SQL Server’s Cost-Based Optimizer compiles queries into reusable execution plans using column histograms (statistics). Knowing how to read Actual vs Estimated Row Counts exposes 90% of mysterious production slowdowns.',
      sections: [
        {
          heading: 'Scan vs Seek & SARGability',
          content:
            'SARGable (Search ARGument ABLE) predicates let the optimizer navigate the B+Tree directly with an Index Seek. Wrapping indexed columns in functions or triggering implicit conversions forces a full Scan.',
          bulletPoints: [
            'Non-SARGable traps: `YEAR(CreatedAt) = 2026`, `ISNULL(Status, \'Open\') = \'Open\'`, `LIKE \'%term\'`, `col + 1 = 10`.',
            'Silent killer — Implicit Conversion: comparing a `VARCHAR` column against a C# `string` parameter (EF Core defaults to `NVARCHAR`!) emits `CONVERT_IMPLICIT`, disabling Index Seek! Mark columns or parameters with explicit `IsUnicode(false)` / `VARCHAR`.',
          ],
        },
        {
          heading: 'Statistics, Cardinality Estimator & Parameter Sniffing',
          content:
            'When a stored proc or parameterized query compiles for the FIRST time, SQL Server "sniffs" the exact parameter value and builds a plan tailored to that value’s histogram density.',
          bulletPoints: [
            'Skewed data trap: Tenant A has 5 rows (plan picks Nested Loops + Key Lookup). Later Tenant B has 500,000 rows — SQL Server reuses Tenant A’s cached plan, doing 500K random lookups and timing out!',
            'Mitigations: `OPTION (OPTIMIZE FOR UNKNOWN)` (average selectivity), `OPTION (RECOMPILE)` (compile per call for rare heavy reports), or dynamic SQL/separate procs for giant vs small tenants.',
            'Always compare **Estimated Rows** vs **Actual Rows** in the Actual Execution Plan — a 100× mismatch signals stale statistics or skewed sniffing.',
          ],
          callout: {
            type: 'warning',
            title: 'Avoid Blind OPTION (RECOMPILE)',
            text: 'Use OPTION (RECOMPILE) on low-frequency analytical queries, NOT on 2,000 RPS OLTP endpoints — CPU burns recompiling identical plans.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-param-sniffing',
        title: 'Parameter Sniffing Failure & Diagnosis Flow',
        caption: 'First skewed execution poisons the plan cache for every subsequent large tenant.',
        mermaid: `flowchart LR
  T1["1st Call: @TenantId=1 (5 rows)"] --> Comp["Optimizer Sniffs Value=1"]
  Comp --> Plan["Caches Plan: Nested Loops + Key Lookup"]
  Plan --> Fast["Fast for Tenant 1 (2ms)"]
  T2["Next Call: @TenantId=99 (500K rows)"] --> Reuse["Reuses Cached Plan!"]
  Reuse --> Boom["500K Random Lookups -> Timeout (18s)"]
  Boom --> Fix{"Remediation"}
  Fix --> U["OPTIMIZE FOR UNKNOWN"]
  Fix --> R["OPTION (RECOMPILE) (Low RPS)"]
  Fix --> S["Query Store Plan Forcing / Split Proc"]`,
        keyInsights: [
          'Parameter sniffing is normally a GOOD optimization — it only hurts when data distribution is heavily skewed.',
          'Enable Query Store in SQL Server / Azure SQL to spot plan regressions instantly with runtime telemetry.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-sql-sargable',
        scenario: 'Filtering recent records and handling optional parameters safely',
        junior: {
          title: 'Non-SARGable Functions & Catch-All WHERE',
          language: 'sql',
          code: `-- BUG 1: YEAR() disables Index Seek on CreatedAt
-- BUG 2: Leading wildcard cannot use B+Tree order
-- BUG 3: (@Status IS NULL OR ...) poisons cached plan selectivity
SELECT Id, Email, Total
FROM Invoices
WHERE YEAR(CreatedAt) = 2026
  AND Email LIKE '%@acme.com'
  AND (@Status IS NULL OR Status = @Status);`,
          complexityOrImpact: 'Guaranteed Index/Table Scan · Severe CPU & I/O spikes',
          annotations: [
            'Every row must run YEAR() before SQL Server can evaluate equality.',
            'Catch-all OR pattern forces a single suboptimal plan for all parameter combinations.',
          ],
        },
        senior: {
          title: 'SARGable Range Predicate + Recompile / Filtered Plan',
          language: 'sql',
          code: `DECLARE @Start DATETIME2 = '2026-01-01';
DECLARE @End   DATETIME2 = '2027-01-01';

-- SARGable half-open range enables Index Seek on CreatedAt
SELECT Id, Email, Total
FROM Invoices
WHERE CreatedAt >= @Start
  AND CreatedAt <  @End
  AND (@Status IS NULL OR Status = @Status)
OPTION (RECOMPILE); -- Appropriate for infrequent filtered search screens

-- For exact domain lookups: store reversed email domain in persisted computed column
-- and index EmailDomainReversed so LIKE 'moc.emca@%' becomes an Index Seek!`,
          complexityOrImpact: 'Index Seek on date range · Clean cardinality estimate per search',
          annotations: [
            'Half-open [start, end) handles DATETIME2 fractional seconds accurately.',
            'OPTION (RECOMPILE) lets optimizer prune @Status IS NULL when unused.',
          ],
        },
        keyTakeaway:
          'Keep indexed columns bare on the left side of predicates, match VARCHAR/NVARCHAR types, and inspect Estimated vs Actual rows in plans.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'To optimize a slow SQL query, I start with the Actual Execution Plan and `SET STATISTICS IO, TIME ON`, looking for logical read hotspots, Table/Index Scans, Key Lookups, implicit conversions, and huge Estimated-vs-Actual row mismatches.',
      underTheHood:
        'The optimizer relies on column histograms (statistics) and parameter sniffing to choose physical operators (Nested Loops vs Hash Match vs Merge Join). Wrapping an indexed column in a function or mismatched NVARCHAR/VARCHAR breaks SARGability, while skewed first-run parameters poison the plan cache.',
      tradeOff:
        '`OPTION (RECOMPILE)` cures parameter sniffing completely for complex search queries, at the cost of extra CPU compilation time — so never attach it blindly to high-RPS OLTP hot paths.',
      resumeExample: {
        project: 'Wipro / Saral ERP Query Tuning',
        story:
          'Whenever an ERP report endpoint spiked in latency, we captured the generated EF Core SQL and ran it with Actual Execution Plan enabled to check for scans, implicit conversions, and missing covering indexes — guiding targeted schema and query fixes.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-plan-1',
        question: 'Why does EF Core sending a string parameter against a VARCHAR(50) column kill an Index Seek?',
        interviewerIntent: 'Real-world .NET + SQL Server gotcha.',
        winningAnswer:
          'EF Core defaults string parameters to NVARCHAR (higher type precedence in SQL Server). SQL Server implicitly converts every VARCHAR column row to NVARCHAR (`CONVERT_IMPLICIT`), making the predicate non-SARGable and turning a Seek into a Scan. Fix with `.IsUnicode(false)` in Fluent API.',
        redFlag: 'Thinking VARCHAR and NVARCHAR compare identically with zero cost.',
      },
      {
        id: 'trap-plan-2',
        question: 'A stored procedure is fast on Mondays and times out on Fridays with identical code — what is your first hypothesis?',
        interviewerIntent: 'Classic parameter sniffing / stats drift scenario.',
        winningAnswer:
          'Parameter sniffing: a low-volume parameter compiled a Nested Loops plan cached after a maintenance/redeploy window, and later a high-volume parameter got stuck with it (or stats went stale after batch imports). Check Query Store for plan changes.',
        redFlag: 'Immediately suggesting "Restart the SQL Server every Friday."',
      },
      {
        id: 'trap-plan-3',
        question: 'When does Hash Match outperform Nested Loops?',
        interviewerIntent: 'Physical join operator literacy.',
        winningAnswer:
          'Nested Loops shines when the outer input is tiny and the inner input has a covering seek index. Hash Match wins on large, unsorted inputs by hashing the smaller build input in memory (watch for tempdb spills if memory grant is underestimated).',
        redFlag: 'Assuming Nested Loops is always the fastest join.',
      },
    ],
  },
  {
    id: 'sql-acid-isolation-locks',
    moduleId: 'm3-database',
    title: 'Transactions, ACID, Isolation Levels & Deadlocks',
    subtitle:
      'Dirty/Non-Repeatable/Phantom reads, Read Committed vs RCSI/Snapshot, optimistic rowversion concurrency, and deadlock graphs.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['acid', 'isolation-levels', 'rcsi', 'optimistic-locking', 'deadlocks'],
    theory: {
      summary:
        'SQL Server balances consistency against concurrency through isolation levels. Default locking Read Committed blocks readers behind writers — whereas Read Committed Snapshot Isolation (RCSI) uses tempdb row versioning so readers never block writers.',
      sections: [
        {
          heading: 'Concurrency Anomalies vs Isolation Levels',
          content:
            'Know the exact matrix every database interviewer tests:',
          bulletPoints: [
            'Read Uncommitted (`NOLOCK`): allows Dirty Reads (reading uncommitted rolled-back data), skips rows during page splits — NEVER use for financial/inventory data!',
            'Read Committed (SQL Server default): prevents Dirty Reads via shared locks (or row versions under RCSI), still allows Non-Repeatable Reads & Phantom Reads.',
            'Repeatable Read: holds shared locks until transaction commit (stops Non-Repeatable Reads), still allows Phantom inserts unless range-locked.',
            'Serializable: acquires key-range locks preventing Phantoms — guarantees serial equivalence but spikes lock contention and deadlocks.',
            'Snapshot / RCSI (MVCC): readers read a committed version from tempdb version store; zero shared-lock blocking! (Azure SQL enables RCSI by default.)',
          ],
        },
        {
          heading: 'Optimistic vs Pessimistic Locking',
          content:
            'Never hold database locks across user think-time (e.g., while a user fills a checkout form).',
          bulletPoints: [
            'Optimistic Concurrency: add a `ROWVERSION` / `TIMESTAMP` column (`[Timestamp]` in EF Core). Updates include `WHERE Id = @id AND RowVersion = @orig`; 0 rows affected throws `DbUpdateConcurrencyException` so caller retries/merges.',
            'Pessimistic Concurrency: `WITH (UPDLOCK, HOLDLOCK)` or `SELECT ... FOR UPDATE` inside short, single-round-trip transactions (e.g., wallet debit where contention is extremely high and retries are expensive).',
          ],
        },
        {
          heading: 'Deadlocks: Causes & Deterministic Prevention',
          content:
            'A deadlock occurs when Tx A holds Lock 1 waiting for Lock 2 while Tx B holds Lock 2 waiting for Lock 1. SQL Server’s Lock Monitor kills the least expensive-to-rollback victim (Error 1205).',
          bulletPoints: [
            'Access tables and rows in a consistent canonical order across all code paths (e.g., always lock smaller AccountId before larger AccountId).',
            'Keep transactions tiny: zero external HTTP calls, zero email sends inside `BEGIN TRAN`.',
            'Add covering indexes to reduce lock duration and prevent escalation from row → page → table locks.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-deadlock-cycle',
        title: 'Classic Deadlock Cycle vs Canonical Lock Ordering',
        caption: 'Sorting lock acquisition order mathematically breaks the circular wait condition.',
        mermaid: `flowchart LR
  subgraph Bad["Circular Wait (Deadlock 1205)"]
    A1["Tx A: Locks Row 10"] -->|"Waits for Row 20"| B1["Tx B: Locks Row 20"]
    B1 -->|"Waits for Row 10"| A1
  end
  subgraph Good["Canonical Ordering (Deadlock-Free)"]
    A2["Tx A: Locks min(10,20)=10"] --> A3["Then locks 20 -> Commit"]
    B2["Tx B: Waits on 10 FIRST"] --> A3
  end`,
        keyInsights: [
          'RCSI eliminates reader-writer deadlocks completely by serving readers from tempdb row versions.',
          'Always wrap critical wallet/inventory transactions in retry logic for transient SQL Error 1205.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-sql-concurrency',
        scenario: 'Preventing double-spending / lost updates on inventory stock decrement',
        junior: {
          title: 'Read-Modify-Write Race Condition (Lost Update)',
          language: 'csharp',
          code: `// Two concurrent buyers BOTH read Stock = 1!
var product = await _db.Products.FindAsync(productId);
if (product!.Stock < qty) throw new InvalidOperationException("Out of stock");

product.Stock -= qty; // Both write Stock = 0 -> oversold!
await _db.SaveChangesAsync();`,
          complexityOrImpact: 'Silent overselling under concurrent requests',
          annotations: [
            'Read Committed releases the shared lock right after SELECT, before UPDATE.',
            'No atomic guard or RowVersion check protects the decrement.',
          ],
        },
        senior: {
          title: 'Atomic Conditional UPDATE (or RowVersion Optimistic Check)',
          language: 'csharp',
          code: `// Single atomic statement in SQL Server (also works cleanly with ExecuteUpdateAsync):
int affected = await _db.Database.ExecuteSqlInterpolatedAsync(
    $"""
    UPDATE Products
    SET Stock = Stock - {qty}
    WHERE Id = {productId} AND Stock >= {qty}
    """, ct);

if (affected == 0)
    throw new InvalidOperationException("Insufficient stock or missing product");`,
          complexityOrImpact: '1 round-trip · Zero lost updates · Minimal exclusive lock window',
          annotations: [
            'Database acquires an exclusive row lock only for the instant of the atomic predicate check + update.',
            'For multi-field edits across forms, pair EF Core [Timestamp] RowVersion with 409 Conflict responses.',
          ],
        },
        keyTakeaway:
          'Stop read-modify-write races with atomic conditional UPDATEs, RowVersion optimistic concurrency, or short ordered UPDLOCK transactions.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'Isolation levels trade locking overhead for consistency guarantees; in modern SQL Server I prefer RCSI to eliminate reader-writer blocking, paired with atomic updates or RowVersion optimistic concurrency to stop lost updates.',
      underTheHood:
        'Locking Read Committed holds shared locks during reads and releases them immediately, allowing Non-Repeatable Reads and reader-writer deadlocks. RCSI implements MVCC using a tempdb version store so readers see a transactionally consistent snapshot without blocking writers. Deadlocks arise from circular waits and are resolved when Lock Monitor kills the lowest-rollback-cost victim (Error 1205).',
      tradeOff:
        'RCSI increases tempdb I/O and version-store RAM during heavy bulk writes, and Snapshot Isolation can raise write-conflict Error 3960 when two writers modify the same row — requiring explicit retry handling.',
      resumeExample: {
        project: 'Saral ERP & Inventory/Billing Workflows',
        story:
          'In Saral ERP business modules where concurrent updates could corrupt balances or leave stale statuses, transactions were kept short around pure SQL operations (never spanning external API calls) with optimistic validation and atomic updates on counters.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-acid-1',
        question: 'Why is `WITH (NOLOCK)` dangerous even for "approximate" dashboard counts?',
        interviewerIntent: 'Exposes real page-split corruption myths.',
        winningAnswer:
          'Beyond reading uncommitted rolled-back data (Dirty Read), NOLOCK scans can read the same row TWICE or skip existing rows entirely during B+Tree page splits, or even throw Error 601 ("Could not continue scan due to data movement"). Prefer RCSI instead.',
        redFlag: 'Saying "NOLOCK just sometimes shows slightly stale numbers."',
      },
      {
        id: 'trap-acid-2',
        question: 'What is the subtle difference between RCSI and explicit `SNAPSHOT` isolation?',
        interviewerIntent: 'Tests deep SQL Server MVCC mastery.',
        winningAnswer:
          'RCSI creates a consistent snapshot per **STATEMENT** (zero conflict error 3960). Explicit SNAPSHOT isolation creates a consistent snapshot for the entire **TRANSACTION** and detects write-write conflicts with Error 3960.',
        redFlag: 'Claiming RCSI and SNAPSHOT are identical.',
      },
      {
        id: 'trap-acid-3',
        question: 'Can Serializable eliminate every possible deadlock?',
        interviewerIntent: 'Counter-intuitive concurrency truth.',
        winningAnswer:
          'No — it actually INCREASES deadlock frequency! Serializable holds wide key-range shared locks across reads, making conversion deadlocks (two transactions upgrading S-locks to X-locks on the same range) much more common.',
        redFlag: 'Thinking "stronger isolation = fewer deadlocks."',
      },
    ],
  },
  {
    id: 'mongodb-vs-sql-server',
    moduleId: 'm3-database',
    title: 'MongoDB vs SQL Server (Modeling, Embedding vs Referencing, Sharding)',
    subtitle:
      'Choosing document vs relational stores, bounded arrays, 16 MB BSON limit, shard key hotspots, and replica set write concerns.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['mongodb', 'sql-server', 'nosql', 'sharding', 'replication'],
    theory: {
      summary:
        'Choose SQL Server when data is highly relational, financial, or queried across ad-hoc join paths. Choose MongoDB when aggregates are read/written together as self-contained documents, schemas evolve rapidly per tenant/type, or horizontal write sharding is required.',
      sections: [
        {
          heading: 'Embedding vs Referencing (Data Access Drives Schema)',
          content:
            'In SQL, you normalize first (3NF) and join later. In MongoDB, you model around your read/write access patterns: "data that is accessed together should be stored together."',
          bulletPoints: [
            'Embed for 1:1 or bounded 1:Few relationships read together (e.g., Order → 5 LineItems, User → 3 ShippingAddresses). Single-document writes are strictly atomic without multi-doc transactions!',
            'Reference for 1:Many / Unbounded arrays (e.g., a Product’s 500,000 Reviews or Chat Room’s infinite Messages). Unbounded arrays blow past the **16 MB BSON document limit** and cause constant document relocations/index churn.',
          ],
        },
        {
          heading: 'Sharding Keys & Replication Semantics',
          content:
            'MongoDB scales reads via Replica Sets (1 Primary + N Secondaries) and scales writes horizontally via Sharding.',
          bulletPoints: [
            'Bad shard key: monotonic `ObjectId` or timestamp routes 100% of new writes to ONE hot shard (zero write scaling!).',
            'Good shard key: high cardinality + even write distribution + query isolation (e.g., hashed `{ tenantId: "hashed" }` or compound `{ tenantId: 1, bucketId: 1 }`).',
            'Write Concern `w: "majority"` + Read Concern `"majority"` prevents acknowledged writes from silently rolling back during a primary failover.',
          ],
          callout: {
            type: 'mental-model',
            title: 'Multi-Document Transactions in MongoDB',
            text: 'MongoDB supports ACID multi-doc transactions since 4.0, but they carry significant coordination overhead across shards. If 60% of your endpoints need cross-collection transactions, you chose the wrong DB — use SQL Server / PostgreSQL.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-mongo-vs-sql',
        title: 'MongoDB Replica Set + Shard Routing Architecture',
        caption: 'mongos routes queries using the shard key; w:"majority" commits across quorum before ack.',
        mermaid: `flowchart LR
  App["API Service"] --> MS["mongos Router"]
  MS -->|"Query has shard key"| S1["Shard 1 Replica Set (P + 2S)"]
  MS -->|"Query has shard key"| S2["Shard 2 Replica Set (P + 2S)"]
  MS -.->|"Missing shard key = Scatter-Gather!"| S1
  MS -.-> S2
  CFG["Config Servers (Chunk Metadata)"] --> MS`,
        keyInsights: [
          'Queries missing the shard key force scatter-gather broadcasts to EVERY shard — ruining tail latency.',
          'Always prefer w: "majority" for critical writes so primary failover cannot drop acknowledged records.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-mongo-unbounded',
        scenario: 'Designing a CollabBox / activity-feed comment model in MongoDB',
        junior: {
          title: 'Unbounded Embedded Array (16 MB Bomb)',
          language: 'json',
          code: `{
  "_id": "doc_901",
  "title": "Q4 Architecture Spec",
  "comments": [
    { "user": "alex", "text": "LGTM", "ts": "2026-01-01" }
    // ... grows to 200,000 comments -> hits 16 MB BSON limit!
    // Every $push rewrites growing doc & stalls RAM/replica sync
  ]
}`,
          complexityOrImpact: 'Hard crash at 16 MB · Severe WiredTiger cache churn',
          annotations: [
            'Even before 16 MB, pulling the document transfers megabytes of old comments.',
          ],
        },
        senior: {
          title: 'Bucket / Referenced Collection + Summary Count',
          language: 'json',
          code: `// Collection: documents (lean, cached)
{
  "_id": "doc_901",
  "tenantId": "t_42",
  "title": "Q4 Architecture Spec",
  "commentCount": 14820,
  "recentComments": [ /* capped last 3 preview items */ ]
}

// Collection: document_comments (paginated by index { docId: 1, createdAt: -1 })
{
  "_id": "cmt_88412",
  "docId": "doc_901",
  "tenantId": "t_42",
  "author": "alex",
  "text": "LGTM",
  "createdAt": "2026-12-25T10:15:00Z"
}`,
          complexityOrImpact: 'O(1) bounded doc size · Fast cursor pagination · Shard-friendly',
          annotations: [
            'Extended Reference pattern keeps the feed preview instant without unbounded growth.',
            'Compound index supports instant keyset pagination.',
          ],
        },
        keyTakeaway:
          'Embed bounded 1:Few data read together; reference unbounded 1:Many collections and avoid monotonic shard keys.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'SQL Server excels at strongly typed relational joins and multi-table ACID transactions; MongoDB excels at self-contained document aggregates, evolving schemas, and horizontal sharding — provided you avoid unbounded embedded arrays and bad shard keys.',
      underTheHood:
        'MongoDB guarantees atomic single-document writes in WiredTiger, caps documents at 16 MB BSON, and relies on Replica Set quorums (`w: "majority"`) for durability across failover. Horizontal writes scale via `mongos` routing on a high-cardinality, evenly distributed shard key.',
      tradeOff:
        'Denormalizing in MongoDB eliminates read-time JOINs at the cost of updating duplicated summaries when source fields change (write amplification + eventual consistency).',
      resumeExample: {
        project: 'Saral ERP / IntelliApply Data Modeling',
        story:
          'When deciding between relational SQL Server tables and flexible document payloads (like AI-parsed resume JSON in IntelliApply or form metadata), we keep core transactional/billing state normalized in SQL Server and store variable nested payloads as documents or JSON columns.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-mongo-1',
        question: 'Can a MongoDB primary lose a write that already returned HTTP 200 OK to the client?',
        interviewerIntent: 'Replica set write concern mastery.',
        winningAnswer:
          'Yes, if `writeConcern` was `w: 1` (ack after writing only to primary). If the primary crashes before replicating to a secondary, the newly elected primary rolls back that write. Use `w: "majority"` for durable writes.',
        redFlag: 'Assuming every acknowledged MongoDB write survives failover automatically.',
      },
      {
        id: 'trap-mongo-2',
        question: 'Why is `createdAt` a terrible shard key for an append-heavy events collection?',
        interviewerIntent: 'Range-sharding hotspot diagnosis.',
        winningAnswer:
          'Every incoming insert has the highest timestamp, so `mongos` routes 100% of writes to the single shard owning the upper range — leaving all other shards idle during spikes.',
        redFlag: 'Picking timestamp thinking "it keeps recent data sorted together."',
      },
      {
        id: 'trap-mongo-3',
        question: 'When is a PostgreSQL/SQL Server `JSONB`/`NVARCHAR(MAX)` JSON column better than adding MongoDB?',
        interviewerIntent: 'Pragmatic anti-overengineering judgment.',
        winningAnswer:
          'When 80%+ of your data is relational and you only have a few dynamic metadata fields. Adding MongoDB introduces dual-DB operational burden, split backups, and cross-store consistency bugs.',
        redFlag: 'Adding a second database for every semi-structured field.',
      },
    ],
  },
];
