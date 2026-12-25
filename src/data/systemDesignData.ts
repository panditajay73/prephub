import type { Topic } from '../types/study';

export const SYSTEM_DESIGN_TOPICS: Topic[] = [
  {
    id: 'hld-blueprint-estimation',
    moduleId: 'm5-system-design',
    title: 'HLD 4-Step Interview Blueprint & Back-of-the-Envelope Math',
    subtitle:
      'Structuring 45-minute System Design rounds: FR/NFR framing, QPS/storage/bandwidth math, high-level boxes, and bottleneck deep-dives.',
    frequency: 'Must-Know',
    estimatedMinutes: 25,
    tags: ['hld', 'estimation', 'qps', 'system-design', 'framework'],
    theory: {
      summary:
        'Great 25+ LPA system design interviews aren’t won by memorizing buzzwords — they are won by driving a calm, structured 4-step conversation anchored in back-of-the-envelope numbers and explicit trade-offs.',
      sections: [
        {
          heading: 'The 4-Step 45-Minute Timebox',
          content:
            'Never jump straight into drawing Kafka or Kubernetes at minute 2. Drive the scope first so you solve the interviewer’s actual problem.',
          bulletPoints: [
            '**Minutes 0–6 — Step 1: Requirements (FR & NFR)**: Clarify 3–4 core Functional Requirements (MVP only), then lock NFRs: Read:Write ratio, target latency (p99 < 200ms), consistency vs availability, DAU, retention window.',
            '**Minutes 6–12 — Step 2: Back-of-the-Envelope Estimation**: Compute Average & Peak QPS (Peak ≈ 3–5× Avg), 5-year storage, and ingress/egress bandwidth. Let the numbers dictate caching/sharding!',
            '**Minutes 12–25 — Step 3: High-Level Design & API/Schema**: Draw Client → CDN/LB → Stateless API → Cache → DB → Async Queue. Define 2–3 key REST/WS contracts and partition keys.',
            '**Minutes 25–45 — Step 4: Deep Dive & Bottlenecks**: Pick the 2 riskiest components (hot keys, split-brain, failover, data consistency, backpressure) and proactively call out trade-offs.',
          ],
        },
        {
          heading: 'Quick Mental Math Cheat Sheet',
          content:
            'Memorize these rounded constants so calculations stay effortless under interview pressure:',
          bulletPoints: [
            '1 day = 86,400 sec ≈ **10^5 seconds** (so 10M requests/day ≈ 100 RPS average, ~300–500 RPS peak).',
            '1 month ≈ 2.5 × 10^6 sec; 1 year ≈ 3 × 10^7 sec.',
            'Storage per row: UUID = 16 B, Timestamp = 8 B, Short text metadata ≈ 500 B–1 KB; Image ≈ 300 KB; 1 min HD video ≈ 50–100 MB.',
            'Latency hierarchy: L1 cache ~1 ns | RAM ~100 ns | Redis RTT ~0.5–1 ms | NVMe SSD read ~0.1 ms | Same-AZ DB query ~2–5 ms | Cross-region RTT ~60–150 ms.',
          ],
          callout: {
            type: 'mental-model',
            title: 'Numbers Drive Architecture',
            text: 'If Peak QPS = 200 RPS and total 5-year data = 20 GB, a single primary PostgreSQL/SQL Server + read replica handles it effortlessly. Mentioning sharding/Kafka here loses senior points for overengineering!',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-hld-4step',
        title: '45-Minute HLD Execution Flow',
        caption: 'Anchor every box in the diagram back to an NFR or capacity calculation.',
        mermaid: `flowchart LR
  S1["1. FR & NFR (6m): Scale, Latency, Consistency"] --> S2["2. Math (6m): Avg/Peak QPS, Storage, BW"]
  S2 --> S3["3. Core HLD (13m): API, DB Schema, Boxes"]
  S3 --> S4["4. Deep Dive (20m): Bottlenecks, Failure Modes, Trade-offs"]`,
        keyInsights: [
          'Always distinguish Peak QPS from Average QPS (flash sales & morning login bursts routinely hit 5–10× average).',
          'Close the loop at minute 42 with Observability, Security, and Failure Recovery.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-hld-capacity',
        scenario: 'Evaluating whether a URL / Task Tracker needs sharding at 10M writes/day',
        junior: {
          title: 'Buzzword-First Guessing',
          language: 'bash',
          code: `# "10 million writes sounds huge!
# Let's immediately deploy 12 Mongo shards, Kafka, Flink,
# and multi-region active-active CockroachDB!"`,
          complexityOrImpact: '10x cost & ops complexity · Failed senior calibration',
          annotations: ['Never divided by 86,400 seconds before choosing infrastructure.'],
        },
        senior: {
          title: 'Derived Capacity Justification',
          language: 'bash',
          code: `# 10M writes / day ÷ 86,400s ≈ 116 writes/sec avg (~500 WPS peak)
# Read:Write = 10:1 -> 1,160 RPS avg (~5,000 RPS peak)
# Row size ≈ 500 B -> 5 GB/day -> 1.8 TB/year (~9 TB over 5 years)
# Decision:
#   - Writes (500 WPS): 1 Primary SQL/PG easily handles this (no sharding yet!)
#   - Reads (5K RPS): Redis Cache-Aside (80% hit rate) drops DB to ~1K RPS + 1 Replica
#   - Growth trigger: Partition/shard once single node exceeds ~70% IOPS or 4 TB`,
          complexityOrImpact: 'Right-sized · Clear scale-up trigger · Principal-level signal',
          annotations: ['Always state the exact metric that triggers the next architectural step.'],
        },
        keyTakeaway:
          'Divide by 10^5 seconds/day, let real QPS & TB numbers justify each box, and explicitly state your future scaling trigger.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer:
        'I run system design in 4 steps: clarify functional & non-functional requirements, estimate QPS/storage/bandwidth, sketch the simplest end-to-end architecture that satisfies those numbers, and then deep-dive the hardest bottlenecks and failure modes.',
      underTheHood:
        'Using `10^5 s/day` converts daily active usage directly into RPS. Caching, read replicas, queues, and sharding are only introduced when computed QPS, p99 latency, or storage exceeds a single well-indexed node.',
      tradeOff:
        'Over-designing early slows delivery and multiplies failure modes; under-designing ignores clear scale triggers. Naming the exact threshold to evolve keeps both simplicity and scalability sharp.',
      resumeExample: {
        project: 'CollabBox & Saral ERP Framing',
        story:
          'Starting interviews with explicit scale estimates lets me compare what I built for CollabBox/Saral ERP MVP versus the exact modifications (Redis backplane, Outbox, partitioning) needed at 100× load.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-hld-bp-1',
        question: 'If reads are 100:1 vs writes, what 3 levers give the biggest latency drop per dollar?',
        interviewerIntent: 'Prioritization instinct.',
        winningAnswer:
          '(1) CDN/HTTP caching for static/public reads, (2) Redis Cache-Aside for hot objects with stampede protection, (3) SQL covering indexes + Read Replicas. Avoid prematurely sharding writes.',
        redFlag: 'Jumping straight to microservices or Kafka for a read-heavy bottleneck.',
      },
      {
        id: 'trap-hld-bp-2',
        question: 'What is the difference between latency and throughput, and can throughput go up while p99 worsens?',
        interviewerIntent: 'Little’s Law intuition.',
        winningAnswer:
          'Latency is time for one request; throughput is requests/sec. Yes — batching or excessive queuing increases throughput while inflating tail p99 latency once utilization approaches 100%.',
        redFlag: 'Treating low average latency as healthy p99 latency.',
      },
      {
        id: 'trap-hld-bp-3',
        question: 'How do you pick the "right" Consistency vs Availability requirement for an HLD prompt?',
        interviewerIntent: 'Domain-driven engineering judgment.',
        winningAnswer:
          'Match the business cost of stale/inconsistent state: financial ledgers, seat booking, and inventory demand Strong Consistency (CP); social feeds, likes, and presence cursors prefer High Availability / Eventual Consistency (AP).',
        redFlag: 'Demanding global strong consistency for every endpoint.',
      },
    ],
  },
  {
    id: 'hld-case-collabbox',
    moduleId: 'm5-system-design',
    title: 'HLD Case Study 1: Design CollabBox at Scale (Real-Time Collaboration)',
    subtitle:
      'Stateful WebSockets/SignalR across horizontal pods, Redis Pub/Sub backplane, CRDT vs OT conflict resolution, and presence.',
    frequency: 'Must-Know',
    estimatedMinutes: 35,
    tags: ['hld', 'collabbox', 'websockets', 'signalr', 'crdt', 'redis-pubsub'],
    theory: {
      summary:
        'Scaling a real-time collaborative workspace like **CollabBox** (docs, boards, live cursors) breaks normal stateless REST assumptions: WebSockets/SignalR pin persistent TCP connections to specific servers, requiring a distributed backplane (Redis Pub/Sub) and conflict-free state merging (OT or CRDTs).',
      sections: [
        {
          heading: 'Scaling Stateful WebSockets / SignalR Horizontally',
          content:
            'If Alice connects to Pod A and Bob connects to Pod B editing `doc_42`, Pod A writing only to its local socket memory won’t reach Bob!',
          bulletPoints: [
            'Attach a **Redis Pub/Sub Backplane** (or Azure SignalR Service): Pod A publishes mutations to channel `doc:42`; Pod B (subscribed to `doc:42`) fans out to Bob’s live socket.',
            'Enable **Sticky Sessions** ONLY for initial negotiate handshake (or use pure WebSockets skip-negotiation with JWT in query/subprotocol) so reconnects work cleanly.',
            'Presence (online avatars / typing cursors): store ephemeral heartbeats in Redis with 30s TTL — NEVER hammer SQL Server on every cursor move!',
          ],
        },
        {
          heading: 'Conflict Resolution: Last-Write-Wins vs OT vs CRDTs',
          content:
            'Two users typing concurrently in the same document require deterministic convergence so everyone sees the exact same text.',
          bulletPoints: [
            'Last-Write-Wins (LWW): fine for coarse metadata (title rename), terrible for concurrent text (silently wipes one user’s paragraph!).',
            'Operational Transformation (OT — Google Docs): central server transforms incoming operation indices sequentially before broadcasting. Low payload overhead, complex server transform engine.',
            'CRDTs (Yjs / Automerge): mathematically commutative/associative data structures (each char has unique logical ID + Lamport clock). Any order of delivery merges cleanly — works offline-first & P2P with slightly higher metadata memory.',
          ],
        },
        {
          heading: 'Persistence Path (Hot vs Cold Storage)',
          content:
            'Don’t write every single keystroke synchronously to SQL Server! Append fast binary op logs into Redis/Kafka, broadcast immediately (<50ms), and debounce/snapshot compacted document state to Object Storage (Blob/S3) + SQL metadata every few seconds or idle timeout.',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-hld-collabbox',
        title: 'CollabBox Multi-Pod Real-Time Architecture (SignalR / WS + Redis Backplane)',
        caption: 'Redis Pub/Sub bridges cross-pod fan-out while durable async snapshots keep SQL off the keystroke hot path.',
        mermaid: `flowchart LR
  A["Alice Browser (Yjs CRDT)"] <-->|"WSS"| LB["L7 Load Balancer"]
  B["Bob Browser (Yjs CRDT)"] <-->|"WSS"| LB
  LB --> P1["SignalR / WS Pod A"]
  LB --> P2["SignalR / WS Pod B"]
  P1 <-->|"Pub/Sub channel doc:42"| R[("Redis Cluster Backplane + Presence TTL")]
  P2 <-->|"Pub/Sub channel doc:42"| R
  P1 -->|"Async Op Delta"| K["Kafka / Event Log"]
  K --> W["Snapshot Worker"]
  W --> S3[("Blob Storage (Doc Snapshots)")]
  W --> SQL[("SQL Server (ACLs, Metadata, Versions)")]`,
        keyInsights: [
          'Separate ephemeral high-frequency updates (cursors: drop if stale) from durable ops (text edits: ordered + persisted).',
          'At 100K concurrent sockets (~10K/pod), memory/FD limits (`ulimit`) dictate pod count — not CPU!',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-collabbox-scale',
        scenario: 'Broadcasting concurrent document updates across multiple ASP.NET Core SignalR pods',
        junior: {
          title: 'In-Memory Hub + SQL Save Per Keystroke',
          language: 'csharp',
          code: `public class DocHub : Hub
{
    public async Task SendEdit(string docId, string fullText)
    {
        // BUG 1: Overwrites entire doc (Last-Write-Wins destroys teammate edits!)
        // BUG 2: Writes SQL on EVERY keystroke -> DB CPU explodes
        // BUG 3: Only reaches users connected to THIS single pod!
        await _db.Docs.Where(d => d.Id == docId)
            .ExecuteUpdateAsync(s => s.SetProperty(d => d.Content, fullText));
        await Clients.Group(docId).SendAsync("DocUpdated", fullText);
    }
}`,
          complexityOrImpact: 'Silent data loss · Broken multi-pod sync · SQL melt at 500 users',
          annotations: ['Sending fullText wastes bandwidth on huge docs.'],
        },
        senior: {
          title: 'Redis SignalR Backplane + Incremental Delta + AuthZ Check',
          language: 'csharp',
          code: `// Program.cs: builder.Services.AddSignalR().AddStackExchangeRedis(redisConn);
[Authorize]
public sealed class DocHub(IDocAuthz authz, IOpLogPublisher opLog) : Hub
{
    public async Task SendDelta(string docId, byte[] crdtDelta, long clientSeq)
    {
        if (!await authz.CanEditAsync(Context.User!, docId))
            throw new HubException("Forbidden");

        // 1. Fan-out tiny binary CRDT delta across ALL pods via Redis backplane
        await Clients.OthersInGroup(docId)
            .SendAsync("DeltaReceived", docId, crdtDelta, clientSeq);

        // 2. Append durable delta asynchronously for snapshot worker (off hot DB path)
        await opLog.PublishAsync(docId, Context.UserIdentifier!, crdtDelta, clientSeq);
    }
}`,
          complexityOrImpact: 'Sub-50ms cross-pod sync · Conflict-free merge · Durable async log',
          annotations: ['Clients.OthersInGroup avoids echoing sender’s own optimistic edit.'],
        },
        keyTakeaway:
          'Scale collaborative apps with a WS/SignalR Redis backplane, delta-based CRDT/OT syncing, TTL-backed presence, and async snapshot persistence.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'To scale CollabBox beyond one server, I decouple live fan-out from durable storage: stateless WS/SignalR pods linked by a Redis Pub/Sub backplane exchange compact CRDT/OT deltas in real time, while an async worker compacts snapshots to Blob Storage and SQL metadata.',
      underTheHood:
        'Because WebSockets are stateful TCP connections, cross-pod broadcasting routes through Redis channels (`doc:{id}`). Presence uses expiring Redis TTL keys to auto-clean crashed tabs, and CRDT deltas guarantee commutative convergence even during brief offline reconnects.',
      tradeOff:
        'Redis Pub/Sub is fire-and-forget (at-most-once) — if a pod briefly disconnects, it misses live messages. That’s acceptable for cursor updates, while actual document edits rely on sequence numbers / CRDT state-vector sync from the durable op log on reconnect.',
      resumeExample: {
        project: 'CollabBox (Flagship Resume Project)',
        story:
          'In CollabBox I built the core collaborative flows and secured backend APIs; framing the horizontal scaling evolution (Redis backplane, CRDT delta logs, reconnect catch-up) shows interviewers I think far past single-server MVP code.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-cb-1',
        question: 'If Redis Pub/Sub drops a message during a brief pod restart, how does a reconnecting client avoid missing text?',
        interviewerIntent: 'Separates ephemeral broadcast from durable recovery.',
        winningAnswer:
          'On reconnect, the client sends its last acknowledged CRDT state vector / sequence ID; the server fetches missing deltas from the durable op log (or latest snapshot + delta tail) so state converges deterministically.',
        redFlag: 'Saying "Redis Pub/Sub guarantees durable delivery."',
      },
      {
        id: 'trap-cb-2',
        question: 'Why does a classic Load Balancer drop idle WebSockets after 60 seconds, and how do you fix it?',
        interviewerIntent: 'Real cloud networking experience.',
        winningAnswer:
          'Idle TCP/HTTP timeouts close silent sockets. Send periodic application ping/pong heartbeats (e.g., every 15–30s), configure LB idle timeouts, and implement exponential backoff reconnect with jitter on the client.',
        redFlag: 'Blaming client browsers for random disconnects.',
      },
      {
        id: 'trap-cb-3',
        question: 'One viral doc has 50,000 live viewers (mostly read-only). How do you stop one Redis channel from bottlenecking?',
        interviewerIntent: 'Hot-room / fan-out optimization.',
        winningAnswer:
          'Separate editors from read-only viewers: batch/coalesce updates every 200–500ms for viewers, shard viewer connections behind dedicated fan-out edge nodes/SSE, and cap presence avatar broadcasts (show top N active editors).',
        redFlag: 'Broadcasting 50,000 cursor moves per second to every viewer.',
      },
    ],
  },
  {
    id: 'hld-case-rate-limiter',
    moduleId: 'm5-system-design',
    title: 'HLD Case Study 2: Design a Distributed Rate Limiter',
    subtitle:
      'Token Bucket vs Leaky Bucket vs Sliding Window Log/Counter, atomic Redis Lua scripts, and fail-open vs fail-closed trade-offs.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['hld', 'rate-limiter', 'token-bucket', 'redis', 'lua'],
    theory: {
      summary:
        'A distributed rate limiter protects APIs and expensive LLM endpoints from abuse, noisy tenants, and cascading outages. The classic senior trap is **non-atomic read-then-write race conditions** across pods — solved with Redis Lua scripts executing atomically on Redis’s single command thread.',
      sections: [
        {
          heading: '4 Core Algorithms Compared',
          content:
            'Know the exact burstiness, memory, and boundary behavior of each:',
          bulletPoints: [
            '**Token Bucket** (AWS/Stripe favorite): bucket holds `C` tokens, refills at `R/sec`. Allows controlled bursts up to `C` while capping sustained rate at `R`. Only 2 numbers stored per key (`tokens`, `lastRefillTs`).',
            '**Leaky Bucket**: FIFO queue drains at constant fixed rate `R`. Smooths outbound traffic sharply (great for downstream DB/payment partners), drops burst overflow.',
            '**Fixed Window Counter**: counts requests per minute bucket (`key:minute`). Tiny memory, BUT allows **2× boundary burst** (100 req at 00:59 + 100 req at 01:00 = 200 in 2 seconds!).',
            '**Sliding Window Counter** (Cloudflare favorite): weighted average of previous + current fixed window counters (`prevCount * overlapRatio + currCount`). Near-exact accuracy with just 2 integers per key (beats Sliding Window Log’s huge timestamp list!).',
          ],
        },
        {
          heading: 'Why Redis Lua Scripts Are Mandatory',
          content:
            'If Pod A and Pod B both run `GET` (see `99/100`), both approve, and both run `INCR`, you leak quota! A Lua script runs `GET + refill math + check + SET` atomically inside Redis in one RTT with zero race conditions.',
          callout: {
            type: 'warning',
            title: 'Redis Down: Fail-Open vs Fail-Closed?',
            text: 'For general consumer read APIs, **fail-open** (log alert, allow traffic) prevents a Redis hiccup from causing a total outage. For login/OTP/LLM billing endpoints, **fail-closed** (or fall back to local in-memory limiter) protects security and wallet.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-rate-limiter',
        title: 'API Gateway Distributed Rate Limiter (Atomic Redis Token Bucket)',
        caption: 'Lua executes read-refill-check-decrement in a single atomic step with HTTP 429 + Retry-After headers.',
        mermaid: `sequenceDiagram
  participant C as Client
  participant GW as API Gateway / Middleware
  participant RL as Redis Cluster (Lua Script)
  participant API as Backend Service

  C->>GW: GET /api/search (TenantKey)
  GW->>RL: EVALSHA token_bucket.lua (key, cap=100, rate=10/s, now)
  Note over RL: Atomic single-threaded execution:<br/>1. Refill tokens from elapsed ms<br/>2. If >= 1 decrement & allow<br/>3. Else deny + calc retryAfter
  RL-->>GW: allowed=true, remaining=42
  alt Allowed
    GW->>API: Forward request
    API-->>C: 200 OK (X-RateLimit-Remaining: 42)
  else Limited
    GW-->>C: 429 Too Many Requests (Retry-After: 1)
  end`,
        keyInsights: [
          'Return standard headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After`.',
          'Use `now` passed from Redis `TIME` inside Lua (not app server clocks) to prevent clock-skew bugs across pods!',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-rate-limiter-lua',
        scenario: 'Enforcing 100 req/min per tenant across 10 ASP.NET Core pods',
        junior: {
          title: 'Non-Atomic GET + INCR Race (and Local Memory Trap)',
          language: 'csharp',
          code: `// BUG 1: Local dictionary only limits per pod -> 10 pods = 1,000 req/min!
// BUG 2: Even with Redis, separate GET + SET races across concurrent pods!
var count = (int)await _redis.StringGetAsync($"rl:{tenantId}");
if (count >= 100) return StatusCode(429);
await _redis.StringIncrementAsync($"rl:{tenantId}");`,
          complexityOrImpact: 'Quota bypassed under concurrency · No TTL leak if crash before expire',
          annotations: ['Always set expiry atomically inside the same script/command.'],
        },
        senior: {
          title: 'Atomic Redis Token Bucket Lua Script',
          language: 'csharp',
          code: `private const string TokenBucketLua = """
    local key = KEYS[1]
    local cap = tonumber(ARGV[1])
    local refill_per_sec = tonumber(ARGV[2])
    local t = redis.call('TIME')
    local now = tonumber(t[1]) + tonumber(t[2]) / 1000000

    local data = redis.call('HMGET', key, 'tokens', 'ts')
    local tokens = tonumber(data[1]) or cap
    local last_ts = tonumber(data[2]) or now

    local delta = math.max(0, now - last_ts)
    tokens = math.min(cap, tokens + delta * refill_per_sec)

    if tokens < 1 then
      return {0, math.floor(tokens)}
    end
    tokens = tokens - 1
    redis.call('HMSET', key, 'tokens', tokens, 'ts', now)
    redis.call('EXPIRE', key, math.ceil(cap / refill_per_sec) * 2)
    return {1, math.floor(tokens)}
    """;

var res = (RedisResult[]?)await _redis.ScriptEvaluateAsync(
    TokenBucketLua, [$"rl:{tenantId}"], [100, 100.0 / 60.0]);
if ((int)res![0] == 0) return StatusCode(429);`,
          complexityOrImpact: 'Strictly atomic · O(1) memory · Zero clock skew · Auto TTL cleanup',
          annotations: ['Uses Redis server TIME so skewed pod clocks cannot grant free tokens.'],
        },
        keyTakeaway:
          'Prefer Token Bucket or Sliding Window Counter backed by an atomic Redis Lua script using Redis `TIME`, and consciously pick fail-open vs fail-closed.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'I place a Token Bucket or Sliding Window Counter limiter at the API Gateway backed by an atomic Redis Lua script, returning `429 Too Many Requests` with `Retry-After` headers.',
      underTheHood:
        'Separate GET and INCR calls race across pods. Executing the refill-and-decrement math inside a Lua script using Redis’s own `TIME` command guarantees atomicity in one round-trip with O(1) memory per key and automatic TTL eviction.',
      tradeOff:
        'Centralized Redis adds ~1ms per request; for extreme 500K RPS gateways, pods batch/sync quota chunks locally (eventual accuracy within ±2%) to eliminate a hot Redis shard.',
      resumeExample: {
        project: 'IntelliApply & Secured API Protection',
        story:
          'LLM endpoints like IntelliApply have both per-user rate limits and token cost budgets — pairing ASP.NET Core / gateway Token Bucket limits with tenant cost quotas protects against abuse and runaway API spend.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-rl-1',
        question: 'Why does a Fixed Window limiter allow double the allowed traffic?',
        interviewerIntent: 'Boundary burst test.',
        winningAnswer:
          'If limit = 100/min, a caller can send 100 requests at 12:00:59 and 100 more at 12:01:00 — 200 requests inside 2 seconds while obeying both minute buckets. Sliding Window Counter or Token Bucket solves this.',
        redFlag: 'Not spotting the boundary edge case.',
      },
      {
        id: 'trap-rl-2',
        question: 'How would you handle one hot tenant hammering 100K RPS onto a single Redis hash slot?',
        interviewerIntent: 'Cluster hotspot handling.',
        winningAnswer:
          'Enable short-window local caching inside gateway pods (reject immediately if already blocked for 1s) or shard the counter key across N sub-buckets (`tenant:{id}:{0..7}`) giving each sub-bucket `limit/N` quota.',
        redFlag: 'Thinking Redis Cluster automatically splits a single hot key across nodes.',
      },
      {
        id: 'trap-rl-3',
        question: 'Why is rate-limiting solely by client IP broken for Indian corporate/mobile users?',
        interviewerIntent: 'Real-world NAT / CGNAT awareness.',
        winningAnswer:
          'Thousands of users behind one office NAT or carrier-grade NAT (Jio/Airtel) share a single public IPv4 — IP-only limits lock out legitimate users. Key authenticated APIs by `tenantId`/`userId` or API key, reserving IP limits for unauthenticated login/signup.',
        redFlag: 'Using IP address as the sole rate-limit key everywhere.',
      },
    ],
  },
  {
    id: 'transactional-outbox',
    moduleId: 'm5-system-design',
    title: 'HLD Case Study 3: Distributed Notification / Payment System (Outbox & Idempotency)',
    subtitle:
      'Defeating dual-writes, Transactional Outbox + CDC relay, idempotency keys, webhook exponential backoff + jitter, and DLQs.',
    frequency: 'Must-Know',
    estimatedMinutes: 35,
    tags: ['distributed-systems', 'outbox', 'idempotency', 'dlq', 'payments', 'hld'],
    theory: {
      summary:
        'Whenever a payment, payroll run, or notification workflow must update a SQL database AND publish an event or call an external webhook, **dual-writing directly fails silently under partial crashes**. Combine **Transactional Outbox + Idempotency Keys + Exponential Backoff with Jitter + Dead Letter Queues (DLQ)**.',
      sections: [
        {
          heading: 'Why Dual-Writes Fail & How Outbox Solves It',
          content:
            'Saving `Orders` to SQL and then calling `kafka.Produce()` has a fatal failure window: if the pod dies or network drops between them, the order exists forever with zero downstream notification or payment ledger event!',
          bulletPoints: [
            'Transactional Outbox commits the domain row (`Payments`) AND an `OutboxMessages` row inside ONE local ACID transaction.',
            'A Relay worker (polling `WITH (READPAST, UPDLOCK)` or CDC via Debezium reading the WAL/binlog) publishes rows to Kafka/Service Bus and marks them dispatched.',
            'Delivers **At-Least-Once** semantics — so consumers MUST be idempotent!',
          ],
        },
        {
          heading: 'Idempotency Keys (Effectively-Once Processing)',
          content:
            'Networks drop ACKs, clients double-click "Pay Now", and brokers redeliver. Every mutating payment/notification API requires a client-generated `Idempotency-Key` header.',
          bulletPoints: [
            'Persist `UNIQUE (IdempotencyKey)` in a `ProcessedRequests` table INSIDE the exact same DB transaction as the balance/payment mutation.',
            'If a duplicate arrives: catch unique constraint violation (or return stored status/response payload) instead of charging twice!',
          ],
        },
        {
          heading: 'Webhook Retries, Exponential Backoff + Jitter & DLQ',
          content:
            'When a downstream SMTP/SMS/webhook partner returns 503, naive tight retries create a **retry storm** knocking it dead.',
          bulletPoints: [
            'Retry transient faults (5xx, timeouts) with capped Exponential Backoff + **Full Jitter**: `sleep = random(0, min(cap, base * 2^attempt))`.',
            'Fail fast on non-retryable 4xx errors (e.g., invalid email/card declined) — straight to alert/audit or DLQ.',
            'After max attempts (e.g., 5), route poisoned messages to a **Dead Letter Queue (DLQ)** with alert metrics and a replay runbook so healthy messages never stall.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-hld-payment-outbox',
        title: 'Reliable Payment & Notification Pipeline (Outbox + Idempotency + DLQ)',
        caption: 'One ACID transaction captures state + event; async workers handle retries with jitter and isolate poison messages in DLQ.',
        mermaid: `flowchart LR
  C["Client (Idempotency-Key)"] --> API["Payment / ERP API"]
  API --> TX[("SQL ACID Tx: Payments + Outbox + IdemKey")]
  TX --> REL["CDC / Polling Relay"]
  REL --> BUS["Kafka / Service Bus"]
  BUS --> W["Idempotent Worker (Dedupe by EventId)"]
  W --> EXT["Webhook / SMS / Email Provider"]
  EXT -.->|"5xx / Timeout"| RT["Retry Queue (Exp Backoff + Jitter)"]
  RT --> W
  RT -.->|"Max Retries Exhausted"| DLQ["Dead Letter Queue + Alert + Replay"]`,
        keyInsights: [
          'Unique constraint on `IdempotencyKey` at DB level is stronger than an application-level `if (!exists)` check (which races!).',
          'Never retry non-idempotent external calls unless the partner accepts an idempotency key too.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-outbox-idempotency',
        scenario: 'Processing a Saral ERP invoice payment + firing customer webhook reliably',
        junior: {
          title: 'Unsafe Dual Write & Missing Idempotency',
          language: 'csharp',
          code: `[HttpPost("payments")]
public async Task<IActionResult> Pay(PaymentDto dto)
{
    var p = new Payment { InvoiceId = dto.InvoiceId, Amount = dto.Amount };
    _db.Payments.Add(p);
    await _db.SaveChangesAsync();

    // BUG 1: Double-click charges invoice TWICE (no idempotency key!)
    // BUG 2: Pod crash right here loses notification event forever!
    await _bus.PublishAsync(new PaymentSucceeded(p.Id));
    return Ok(p.Id);
}`,
          complexityOrImpact: 'Double charges · Silent lost events · No retry/DLQ recovery',
          annotations: ['DB commit and broker publish cannot be atomic without Outbox or 2PC.'],
        },
        senior: {
          title: 'Atomic Outbox + Unique Idempotency Key in One Transaction',
          language: 'csharp',
          code: `[HttpPost("payments")]
public async Task<IActionResult> Pay(
    PaymentDto dto,
    [FromHeader(Name = "Idempotency-Key")] string idemKey,
    CancellationToken ct)
{
    if (string.IsNullOrWhiteSpace(idemKey)) return BadRequest("Missing Idempotency-Key");

    await using var tx = await _db.Database.BeginTransactionAsync(ct);

    // Return cached result if already processed
    var existing = await _db.IdempotencyKeys.AsNoTracking()
        .FirstOrDefaultAsync(x => x.Key == idemKey, ct);
    if (existing is not null) return Ok(new { paymentId = existing.ResponseId });

    var p = new Payment { InvoiceId = dto.InvoiceId, Amount = dto.Amount };
    _db.Payments.Add(p);
    _db.IdempotencyKeys.Add(new IdempotencyKey { Key = idemKey, ResponseId = p.Id });
    _db.OutboxMessages.Add(OutboxMessage.Create(new PaymentSucceeded(p.Id, dto.InvoiceId)));

    await _db.SaveChangesAsync(ct); // UNIQUE index guards concurrent duplicate race
    await tx.CommitAsync(ct);
    return Accepted(new { paymentId = p.Id });
}`,
          complexityOrImpact: 'Zero lost events · Zero double charges · Clean async decoupling',
          annotations: ['Relay worker publishes OutboxMessages with READPAST/UPDLOCK or Debezium CDC.'],
        },
        keyTakeaway:
          'Commit business state + idempotency record + outbox event in one local ACID transaction; let relays and jittered workers deliver at-least-once safely.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'To build reliable payment or notification pipelines without brittle distributed 2PC transactions, I combine the Transactional Outbox pattern, DB-enforced Idempotency Keys, jittered exponential backoff retries, and a Dead Letter Queue.',
      underTheHood:
        'Writing business data, unique idempotency key, and the event payload inside a single local SQL transaction guarantees zero lost events even if the broker is down. A relay worker publishes at-least-once, and consumers deduplicate on `event_id` so retries yield effectively-once side effects.',
      tradeOff:
        'Outbox introduces tiny eventual consistency lag (tens of milliseconds with CDC, 1–5s with polling) and requires periodic pruning/archiving of dispatched outbox rows so the table stays lean.',
      resumeExample: {
        project: 'Saral ERP Billing & Notifications',
        story:
          'In Saral ERP business workflows, decoupling slow notification/email delivery from core SQL mutations using reliable persistence + retry semantics keeps checkout/approval APIs fast and resilient when downstream gateways hiccup.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-outbox-1',
        question: 'The relay publishes an event to Kafka and crashes BEFORE marking the Outbox row `Sent`. What happens next?',
        interviewerIntent: 'At-least-once contract test.',
        winningAnswer:
          'On restart the relay publishes the same event again — by design! Consumers must be idempotent (deduplicating on unique `event_id` inside their own DB tx or Redis TTL set), turning at-least-once delivery into effectively-once processing.',
        redFlag: 'Claiming Outbox provides exactly-once delivery over TCP.',
      },
      {
        id: 'trap-outbox-2',
        question: 'Why add random **jitter** to exponential backoff?',
        interviewerIntent: 'Thundering herd awareness.',
        winningAnswer:
          'Without jitter, 10,000 failed clients all retry simultaneously at `t=2s`, `t=4s`, `t=8s` — hammering the recovering downstream server back to death in synchronized waves. Jitter spreads retries smoothly across time.',
        redFlag: 'Saying exponential backoff alone always prevents retry storms.',
      },
      {
        id: 'trap-outbox-3',
        question: 'What happens if you handle an outbox polling table with 5 worker replicas and plain `SELECT TOP 100`?',
        interviewerIntent: 'Concurrent relay contention.',
        winningAnswer:
          'All 5 replicas grab the exact same 100 rows and duplicate-publish everything! Use `WITH (UPDLOCK, READPAST, ROWLOCK)` (or `FOR UPDATE SKIP LOCKED` in Postgres) so each worker claims a disjoint batch atomically.',
        redFlag: 'Polling without row-skipping locks across multiple pods.',
      },
    ],
  },
  {
    id: 'distributed-systems-core',
    moduleId: 'm5-system-design',
    title: 'Distributed Systems Core (CAP/PACELC, Consistent Hashing, Caching, Kafka vs RabbitMQ)',
    subtitle:
      'Real CP vs AP trade-offs, virtual-node rings, Cache Stampede prevention, and log-based streaming vs smart broker queues.',
    frequency: 'Must-Know',
    estimatedMinutes: 35,
    tags: ['cap', 'pacelc', 'consistent-hashing', 'caching', 'stampede', 'kafka', 'rabbitmq'],
    theory: {
      summary:
        'Four concepts recur in almost every 25+ LPA system design round: picking consistency vs latency under **CAP/PACELC**, minimizing reshuffling with **Consistent Hashing**, surviving **Cache Stampedes**, and picking **Kafka vs RabbitMQ** accurately.',
      sections: [
        {
          heading: 'CAP Theorem & PACELC (The Real-World Extension)',
          content:
            'Network partitions (`P`) WILL happen in distributed systems — so you never "drop P". During a partition, pick **CP** (reject writes/reads to prevent divergence, e.g., etcd, ZooKeeper, banking ledgers) or **AP** (serve potentially stale data, e.g., DynamoDB, Cassandra, DNS).',
          bulletPoints: [
            '**PACELC** completes the picture: *if Partition → A vs C; **Else** (normal operation!) → **Latency** vs **Consistency**.* E.g., DynamoDB is PA/EL (favors low latency even without partitions); Spanner is PC/EC.',
          ],
        },
        {
          heading: 'Consistent Hashing & Virtual Nodes',
          content:
            'Modulo hashing (`hash(key) % N`) remaps ~`100%` of keys whenever a cache node dies or scales from N to N+1 — causing a massive cache miss tsunami.',
          bulletPoints: [
            'Place nodes and keys on a circular `0..2^32-1` hash ring; each key maps clockwise to the next node. Adding/removing 1 node remaps only `~K/N` keys!',
            '**Virtual Nodes (vnodes)**: map each physical server to 100–200 ring points to prevent skewed hotspots and balance load proportionally across mixed hardware sizes.',
          ],
        },
        {
          heading: 'Caching Strategies & Cache Stampede (Thundering Herd)',
          content:
            'Know the 3 write topologies and how to survive simultaneous key expiry:',
          bulletPoints: [
            '**Cache-Aside (Lazy Loading)**: app reads cache → miss → reads DB → populates cache. Resilient to cache failure; risk of brief stale data.',
            '**Write-Through**: app writes cache + DB synchronously. Strong consistency, slower writes, caches cold unread data.',
            '**Write-Back (Write-Behind)**: app writes cache & returns immediately; async flush to DB. Blazing write speed, risks data loss if cache crashes before flush.',
            '**Cache Stampede Fix**: when a viral key expires at `t=0` and 5,000 RPS hit the DB simultaneously, mitigate via (1) **Distributed Mutex / Singleflight** (1 request recomputes, others wait/read stale), (2) **Probabilistic Early Expiration (XFetch)**, and (3) **TTL Jitter** (`base + random(0..60s)`).',
          ],
        },
        {
          heading: 'RabbitMQ (Message Queue) vs Kafka (Event Streaming Log)',
          content:
            'Stop saying "Kafka is faster RabbitMQ" — their data structures and consumer models differ fundamentally.',
          bulletPoints: [
            '**RabbitMQ (Smart Broker, Dumb Consumer)**: pushes messages via exchanges/routing keys and **deletes** them upon ACK. Great for task queues, complex per-message routing, priority queues, RPC.',
            '**Kafka (Dumb Broker, Smart Consumer)**: append-only partitioned commit log retained for days/weeks. Consumers pull & track offsets; **multiple independent Consumer Groups** replay history freely! Ordering guaranteed strictly **within a single Partition**.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-consistent-hashing',
        title: 'Consistent Hashing Ring & Kafka Consumer Group Ordering',
        caption: 'Adding Node D moves only keys between Node C and D — leaving all other shards untouched.',
        mermaid: `flowchart LR
  subgraph Ring["Consistent Hash Ring (Virtual Nodes)"]
    NA["Node A (v1..v100)"] --> NB["Node B"]
    NB --> NC["Node C"]
    NC --> ND["Node D (NEW: steals only C->D arc)"]
    ND --> NA
  end
  subgraph Kafka["Kafka Topic (3 Partitions)"]
    P0["Partition 0 (Ordered)"] --> C1["Consumer 1"]
    P1["Partition 1 (Ordered)"] --> C2["Consumer 2"]
    P2["Partition 2 (Ordered)"] --> C3["Consumer 3"]
  end`,
        keyInsights: [
          'In Kafka, max useful consumers in ONE group = number of partitions! Extra consumers sit completely idle.',
          'Always pass `orderId` or `tenantId` as the Kafka partition key when per-entity event ordering matters.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-cache-stampede',
        scenario: 'Loading a hot catalog config key in Redis without DB stampede meltdown',
        junior: {
          title: 'Naive Cache-Aside (Stampede + Fixed TTL)',
          language: 'csharp',
          code: `var cached = await _redis.StringGetAsync("catalog:home");
if (cached.HasValue) return Deserialize(cached!);

// BUG: When key expires, 2,000 concurrent requests ALL hit SQL at once!
var fresh = await _db.LoadHomeCatalogAsync(ct);
await _redis.StringSetAsync("catalog:home", Serialize(fresh), TimeSpan.FromMinutes(10));
return fresh;`,
          complexityOrImpact: 'Simultaneous DB CPU spike (Thundering Herd) on every expiry',
          annotations: ['Batch-loaded keys sharing exact 10m TTL expire synchronously.'],
        },
        senior: {
          title: 'TTL Jitter + Singleflight Distributed Lock + Stale Fallback',
          language: 'csharp',
          code: `var cached = await _redis.StringGetAsync(key);
if (cached.HasValue) return Deserialize(cached!);

// Only ONE caller across cluster recomputes; others retry briefly or read stale
bool gotLock = await _redis.StringSetAsync(
    $"lock:{key}", podId, TimeSpan.FromSeconds(5), When.NotExists);

if (!gotLock)
{
    await Task.Delay(50, ct);
    var retry = await _redis.StringGetAsync(key);
    return retry.HasValue ? Deserialize(retry!) : await _db.LoadHomeCatalogAsync(ct);
}

try
{
    var fresh = await _db.LoadHomeCatalogAsync(ct);
    var jitter = TimeSpan.FromSeconds(Random.Shared.Next(0, 90));
    await _redis.StringSetAsync(key, Serialize(fresh), TimeSpan.FromMinutes(10) + jitter);
    return fresh;
}
finally
{
    await ReleaseLockIfOwnedAsync($"lock:{key}", podId); // Lua check-and-delete!
}`,
          complexityOrImpact: '1 DB query per expiry instead of 2,000 · Staggered key expirations',
          annotations: ['Always delete distributed locks with a Lua owner-check so slow holders never delete another pod’s lock!'],
        },
        keyTakeaway:
          'Prevent Cache Stampedes with TTL jitter + singleflight locking + Lua owner-checked lock release, and choose Kafka vs RabbitMQ by replay/ordering vs routing needs.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '90 sec',
      directAnswer:
        'Distributed systems balance four recurring levers: CAP/PACELC for consistency vs latency, consistent hashing with virtual nodes for elastic sharding, jitter + singleflight locking to defeat cache stampedes, and Kafka vs RabbitMQ matched to log replay vs task routing.',
      underTheHood:
        'In Kafka, immutability + sequential disk I/O + OS page cache enable huge throughput, while per-partition ordering caps parallelism per group at partition count. Consistent hashing keeps key reshuffling to `K/N` instead of near-100% during node churn.',
      tradeOff:
        'Write-Back caching maximizes write throughput but risks losing un-flushed data on node crash; Cache-Aside stays safer and simpler for the vast majority of read-heavy enterprise APIs.',
      resumeExample: {
        project: 'Distributed Architecture Readiness',
        story:
          'When scaling high-traffic APIs beyond SQL + EF Core, I pair Redis Cache-Aside with stampede guards for hot reads and explicitly separate task queues (RabbitMQ/Service Bus) from replayable domain event streams (Kafka).',
      },
    },
    trapQuestions: [
      {
        id: 'trap-dist-1',
        question: 'If a Kafka topic has 4 partitions and you scale its Consumer Group to 8 pods, how fast does processing get?',
        interviewerIntent: 'Classic Kafka parallelism myth.',
        winningAnswer:
          'Zero faster! One partition can only be owned by ONE consumer inside a single group to preserve ordering — 4 consumers will work and 4 pods will sit completely idle. Increase partitions (carefully, since key hashing changes) or decouple slow work into async pools.',
        redFlag: 'Saying "8 consumers split the 4 partitions evenly."',
      },
      {
        id: 'trap-dist-2',
        question: 'Why must you NEVER release a Redis distributed lock with plain `DEL lock:key`?',
        interviewerIntent: 'Distributed locking hazard (Martin Kleppmann classic).',
        winningAnswer:
          'If Pod A pauses past the 5s TTL (e.g., GC pause), Redis expires the lock and grants it to Pod B. When Pod A wakes up, a blind `DEL` wipes **Pod B’s** active lock, allowing Pod C in! Compare unique owner token via atomic Lua before deleting.',
        redFlag: 'Writing `finally { await redis.KeyDeleteAsync(lockKey); }`.',
      },
      {
        id: 'trap-dist-3',
        question: 'Does consistent hashing eliminate hot keys (e.g., Taylor Swift’s profile)?',
        interviewerIntent: 'Distinguishes key distribution from skewed traffic.',
        winningAnswer:
          'No! Consistent hashing distributes distinct **keys** evenly across nodes, but if 80% of traffic requests ONE key, the node owning it still melts. Mitigate with local L1 memory cache, read replicas, or salting key copies.',
        redFlag: 'Claiming virtual nodes fix hot-key skew.',
      },
    ],
  },
  {
    id: 'lld-solid-patterns-concurrency',
    moduleId: 'm5-system-design',
    title: 'Low-Level Design (SOLID, Core Patterns & Thread-Safe Concurrency)',
    subtitle:
      'Practical C# SOLID refactors, Strategy/Factory/Decorator/Observer/UoW, double-checked Singleton, SemaphoreSlim, and RowVersion.',
    frequency: 'Must-Know',
    estimatedMinutes: 30,
    tags: ['lld', 'solid', 'design-patterns', 'concurrency', 'semaphoreslim', 'csharp'],
    theory: {
      summary:
        'Machine coding and LLD rounds test whether your code stays clean, extensible, and thread-safe when requirements change mid-interview ("now add UPI refunds and rate-limit SMS providers").',
      sections: [
        {
          heading: 'SOLID Principles (Practical, Not Textbook)',
          content:
            'Be ready to name the exact refactor triggered by each principle:',
          bulletPoints: [
            '**S (Single Responsibility)**: a class has one reason to change (separate `InvoiceCalculator` from `PdfExporter` and `EmailSender`).',
            '**O (Open/Closed)**: add a new payment gateway by adding a class implementing `IPaymentStrategy`, NOT editing a 400-line `if/else` switch.',
            '**L (Liskov Substitution)**: subtypes honor parent contracts (don’t make `ReadOnlyRepo` throw `NotImplementedException` on `Delete()`!).',
            '**I (Interface Segregation)**: split fat `IWorker` into focused `IReportable` / `ISchedulable` interfaces.',
            '**D (Dependency Inversion)**: high-level services depend on abstractions (`INotifier`), injected via DI container.',
          ],
        },
        {
          heading: '5 Essential Interview Patterns',
          content:
            'You rarely need all 23 GoF patterns — master these 5 cold:',
          bulletPoints: [
            '**Strategy**: swap algorithms at runtime (discount rules, payment gateways, sorting/eviction policies).',
            '**Factory**: centralize object creation from config/type enum (`PaymentStrategyFactory`).',
            '**Decorator**: wrap cross-cutting behavior cleanly without subclass explosion (logging → retry → caching around `IRepository`).',
            '**Observer**: decouple event producers from multiple subscribers (domain events / webhooks / SignalR push).',
            '**Repository + Unit of Work**: group domain writes atomically under one DB transaction (note: EF Core’s `DbContext` + `DbSet` already implement UoW + Repo — avoid pointless pass-through wrappers!).',
          ],
        },
        {
          heading: 'Concurrency Primitives in C# LLD',
          content:
            'Never use C# `lock (obj)` around an `await` statement — it fails to compile because thread affinity breaks across async continuations!',
          bulletPoints: [
            '`Lazy<T>` (default `ExecutionAndPublication`): cleanest thread-safe Singleton in C# without manual double-checked lock bugs.',
            '`SemaphoreSlim(maxConcurrency)`: async-compatible throttling gate (`await _gate.WaitAsync(ct)` + `Release()` in `finally`).',
            '`ConcurrentDictionary<K, V>`: lock-striped thread-safe dictionary (watch out: `GetOrAdd` value factory can run twice under race — wrap heavy init in `Lazy<Task<V>>`!).',
            'Cross-pod DB concurrency: SQL `ROWVERSION` optimistic concurrency token (`[Timestamp]` in EF Core) instead of in-memory locks.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-lld-strategy-decorator',
        title: 'Clean Extensible Payment Pipeline (Factory + Strategy + Decorator)',
        caption: 'Adding a new UPI provider requires zero edits to existing orchestrator, retry, or logging code.',
        mermaid: `classDiagram
  class IPaymentProcessor {
    <<interface>>
    +ChargeAsync(PaymentRequest, CancellationToken) Task~PaymentResult~
  }
  class PaymentFactory {
    +Resolve(PaymentMethod) IPaymentProcessor
  }
  class LoggingRetryDecorator {
    -IPaymentProcessor _inner
    +ChargeAsync()
  }
  class StripeStrategy {
    +ChargeAsync()
  }
  class RazorpayUpiStrategy {
    +ChargeAsync()
  }
  IPaymentProcessor <|.. LoggingRetryDecorator
  IPaymentProcessor <|.. StripeStrategy
  IPaymentProcessor <|.. RazorpayUpiStrategy
  LoggingRetryDecorator o-- IPaymentProcessor
  PaymentFactory --> IPaymentProcessor`,
        keyInsights: [
          'Decorator stacks behaviors dynamically (Retry → Metrics → Provider) without exponential inheritance hierarchies.',
          'Never wrap EF Core DbSet in a dumb generic IRepository<T> that hides IQueryable projections — keep domain-specific repos or CQRS handlers.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-lld-solid-async',
        scenario: 'Refactoring a rigid notification sender into Strategy + async SemaphoreSlim throttling',
        junior: {
          title: 'God Class Violation + Unsafe Sync Lock',
          language: 'csharp',
          code: `public class NotificationService
{
    private static NotificationService? _instance;
    // BUG 1: Not thread-safe lazy Singleton!
    public static NotificationService Instance => _instance ??= new();

    public void Send(string channel, string to, string msg)
    {
        // BUG 2: Violates OCP — edit this switch for every new channel!
        if (channel == "email") { /* SMTP code inline */ }
        else if (channel == "sms") { /* Twilio code inline */ }
        else if (channel == "whatsapp") { /* Meta code inline */ }
    }
}`,
          complexityOrImpact: 'Race in Singleton · Brittle switch edits · Untestable hardcoded clients',
          annotations: ['Hard to unit test without mocking real SMTP/Twilio servers.'],
        },
        senior: {
          title: 'OCP Strategy Registry + DI + Async SemaphoreSlim Gate',
          language: 'csharp',
          code: `public interface INotificationChannel
{
    string Key { get; }
    Task SendAsync(string to, string msg, CancellationToken ct);
}

public sealed class NotificationDispatcher(IEnumerable<INotificationChannel> channels)
{
    private readonly IReadOnlyDictionary<string, INotificationChannel> _map =
        channels.ToDictionary(c => c.Key, StringComparer.OrdinalIgnoreCase);

    // Caps concurrent outbound calls cleanly without blocking ThreadPool!
    private readonly SemaphoreSlim _gate = new(initialCount: 16, maxCount: 16);

    public async Task DispatchAsync(string channelKey, string to, string msg, CancellationToken ct)
    {
        if (!_map.TryGetValue(channelKey, out var channel))
            throw new NotSupportedException($"Unknown channel: {channelKey}");

        await _gate.WaitAsync(ct);
        try { await channel.SendAsync(to, msg, ct); }
        finally { _gate.Release(); }
    }
}

// Thread-safe Singleton when needed outside DI:
public sealed class ConfigCache
{
    private static readonly Lazy<ConfigCache> _lazy = new(() => new ConfigCache());
    public static ConfigCache Instance => _lazy.Value;
    private ConfigCache() { }
}`,
          complexityOrImpact: 'OCP extensible · Async-safe throttling · Trivial unit testing',
          annotations: ['Registering a new channel in DI automatically enables it with zero dispatcher edits.'],
        },
        keyTakeaway:
          'Favor Strategy + DI composition over giant `if/else` chains, use `Lazy<T>` for Singletons, and throttle async sections with `SemaphoreSlim` (never `lock` across `await`).',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'I design LLD around small cohesive interfaces (SOLID), favor composition via Strategy/Factory/Decorator over deep inheritance, and use `SemaphoreSlim` / `Lazy<T>` / SQL `RowVersion` for safe single-node and multi-node concurrency.',
      underTheHood:
        'In C#, `lock` ties ownership to one managed thread — which breaks across `await` continuations. `SemaphoreSlim.WaitAsync` tracks permits asynchronously without pinning ThreadPool threads. Across multiple pods, in-memory locks don’t coordinate, so optimistic `RowVersion` tokens guard shared database state.',
      tradeOff:
        'Design patterns add indirection files; introducing Strategy for two trivial branches hurts readability. Apply abstractions where variation is real and recurring.',
      resumeExample: {
        project: 'Wipro & Saral ERP Modularity',
        story:
          'Structuring ASP.NET Core services around injected strategy interfaces (e.g., export formatters, auth handlers, notification channels) kept business rules unit-testable and isolated from external SDK changes.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-lld-1',
        question: 'Does `ConcurrentDictionary.GetOrAdd(key, factory)` guarantee `factory` executes only once?',
        interviewerIntent: 'Subtle .NET concurrency trivia.',
        winningAnswer:
          'No! Under concurrent misses for the same key, two threads can BOTH execute `factory` (only one winner’s value gets stored). Wrap expensive initialization inside `Lazy<T>` (`GetOrAdd(key, k => new Lazy<T>(() => Compute(k))).Value`).',
        redFlag: 'Assuming `GetOrAdd` holds a global lock across the value factory.',
      },
      {
        id: 'trap-lld-2',
        question: 'You have an in-memory `lock` protecting coupon redemption inside your ASP.NET Core service — why did prod still oversell?',
        interviewerIntent: 'Single-process vs distributed concurrency.',
        winningAnswer:
          'An in-memory `lock` only synchronizes threads inside ONE container/pod! Running 4 replicas in Kubernetes means 4 independent locks racing against SQL Server. Enforce uniqueness/atomic conditional UPDATE or `RowVersion` inside the database.',
        redFlag: 'Making the lock object `static` thinking it works across pods.',
      },
      {
        id: 'trap-lld-3',
        question: 'Why does EF Core already make a generic `IRepository<T>` + `UnitOfWork` wrapper often redundant?',
        interviewerIntent: 'Pragmatism vs cargo-cult boilerplate.',
        winningAnswer:
          '`DbContext` IS a Unit of Work and `DbSet<T>` IS a Repository. Wrapping them in a generic layer often blocks `.Select()` projections, `AsNoTracking()`, and `ExecuteUpdateAsync()` — leaking abstractions. Use focused query/command handlers instead.',
        redFlag: 'Insisting every EF Core project must add generic `IRepository<T>` by dogma.',
      },
    ],
  },
];
