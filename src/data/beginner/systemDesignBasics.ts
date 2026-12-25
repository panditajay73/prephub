import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const SYSTEM_DESIGN_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'client-server-dns-tls',
    moduleId: 'm5-system-design',
    title: 'Client-Server Architecture, DNS, IP, Ports & HTTPS/TLS Basics',
    subtitle:
      'Trace what actually happens from typing a URL in your browser to receiving encrypted bytes back from a server.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['networking', 'dns', 'tcp', 'https', 'tls', 'ports'],
    tldr: {
      metric: 'DNS → TCP → TLS 1.3 (1 RTT) → HTTP',
      useCase: 'First 2 minutes of every System Design round',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'A browser (client) finds a server’s IP address using **DNS**, opens a reliable byte stream to a specific **Port** (`80` HTTP / `443` HTTPS) via **TCP**, encrypts the channel with **TLS**, and exchanges HTTP requests/responses.',
      whyItMatters:
        '"What happens when you type `google.com` and press Enter?" is the single most famous fundamentals question in engineering interviews.',
      keyTakeaway:
        'DNS turns names into IPs, Ports route traffic to the right process on a machine, TCP guarantees delivery order, and TLS guarantees encryption + server identity.',
    },
    stepFlow: {
      title: 'What Happens When You Type `https://example.com`',
      steps: [
        { step: 'Step 1', title: 'DNS Lookup', detail: 'Checks browser/OS cache → resolver → finds IP (e.g., `93.184.216.34`).' },
        { step: 'Step 2', title: 'TCP Handshake', detail: '3-way `SYN → SYN-ACK → ACK` connects to Port `443`.' },
        { step: 'Step 3', title: 'TLS Handshake', detail: 'Verifies SSL cert, agrees on symmetric session key (1 RTT in TLS 1.3).' },
        { step: 'Step 4', title: 'Encrypted HTTP', detail: 'Browser sends `GET /`, server returns HTML/JSON over encrypted tunnel.' },
      ],
    },
    comparison: {
      title: 'HTTP vs HTTPS (and Public IP vs Port)',
      optionALabel: 'HTTP (Port 80)',
      optionBLabel: 'HTTPS (Port 443 · TLS)',
      rows: [
        { criterion: 'Encryption', optionA: 'Plaintext — anyone on Wi-Fi/ISP can read tokens & passwords.', optionB: 'Encrypted end-to-end between client & server.' },
        { criterion: 'Tamper Safety', optionA: 'Middlemen can inject scripts or alter payloads.', optionB: 'Integrity-checked — tampered packets fail.' },
        { criterion: 'Identity Proof', optionA: 'Zero proof you reached the real server.', optionB: 'X.509 Certificate signed by a trusted CA.' },
        { criterion: 'Production Rule', optionA: 'Redirect `80 → 443` immediately.', optionB: 'Mandatory for all APIs, logins, and PWAs!' },
      ],
    },
    foundations: {
      mentalModel:
        'DNS is your phone’s contacts app (name → number), IP address is the building street address, Port is the exact apartment door (`443` = HTTPS, `5432` = Postgres, `6379` = Redis), and TLS is a sealed armored envelope.',
      coreSyntax: 'https://api.example.com:443/v1/orders',
      commonMistake:
        'Thinking DNS routes your actual HTTP traffic—DNS only returns the IP address once (then caches it for TTL seconds).',
    },
    theory: {
      summary:
        'Every distributed system runs on top of IP addressing, DNS resolution, ports, TCP/UDP transport, and TLS encryption. Knowing the round-trip cost of each step explains why keep-alive connections and CDNs matter so much.',
      sections: [
        {
          heading: 'Ports Every Engineer Recognizes',
          content: 'One server machine can run multiple programs safely because each binds to a distinct port.',
          bulletPoints: [
            '`80` HTTP · `443` HTTPS · `22` SSH · `53` DNS',
            '`1433` SQL Server · `5432` PostgreSQL · `3306` MySQL · `27017` MongoDB · `6379` Redis',
          ],
        },
        {
          heading: 'Asymmetric vs Symmetric Encryption in TLS',
          content: 'TLS uses **asymmetric** crypto (public/private key certificate) only during the initial handshake to safely exchange a fast **symmetric** session key for all subsequent HTTP data.',
        },
      ],
    },
    diagrams: [
      {
        id: 'dns-tcp-tls-seq',
        title: 'Browser to Server Sequence (DNS → TCP → TLS → HTTP)',
        caption: 'First cold request pays DNS + TCP + TLS; HTTP/2 keep-alive reuses the connection afterward.',
        mermaid: `sequenceDiagram
  participant B as Browser
  participant D as DNS Resolver
  participant S as Server :443
  B->>D: Resolve api.example.com
  D-->>B: IP 93.184.216.34 (TTL 300s)
  B->>S: TCP SYN
  S-->>B: TCP SYN-ACK
  B->>S: TCP ACK + TLS ClientHello
  S-->>B: Cert + Finished (session key agreed)
  B->>S: Encrypted GET /api/data
  S-->>B: Encrypted 200 OK JSON`,
        keyInsights: [
          'HTTPS hides the URL path, headers, cookies, and JSON body—only the domain name (SNI/DNS) and IP are visible on the wire.',
          'Low DNS TTL speeds failover but increases DNS lookups; high TTL reduces latency but slows IP cutovers.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why HTTPS Uses BOTH Asymmetric and Symmetric Encryption',
      analogy: 'Mailing a locked padlock (asymmetric) so both sides can swap the key to a super-fast combination safe (symmetric).',
      steps: [
        'Asymmetric crypto (RSA/ECDSA) is mathematically great for proving identity without sharing a secret beforehand—but ~100× slower for bulk data.',
        'Symmetric crypto (AES-GCM) is blazingly fast for megabytes of JSON/images.',
        'So TLS does asymmetric once at startup to agree on a temporary symmetric key, then encrypts everything else with AES!',
      ],
    },
    codeComparisons: [
      {
        id: 'tls-security-headers',
        scenario: 'Inspecting DNS/TLS timing and enforcing HTTPS cleanly',
        junior: {
          title: 'Junior / Plain HTTP Endpoint & No Timing Visibility',
          language: 'bash',
          complexityOrImpact: 'Exposes tokens on wire · Blind to latency stage',
          code: `# Plain HTTP exposes Authorization headers in transit
curl http://api.example.com/v1/profile -H "Authorization: Bearer my-token"`,
          annotations: [
            'Anyone on the network path can sniff bearer tokens in plaintext.',
          ],
        },
        senior: {
          title: 'Senior / HTTPS + Timing Breakdown via curl',
          language: 'bash',
          complexityOrImpact: 'Instant diagnosis of DNS vs TCP vs TLS vs TTFB',
          code: `curl -s -o /dev/null -w \\
  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\n" \\
  https://api.example.com/v1/profile`,
          annotations: [
            'Pinpoints whether slowness comes from DNS, TCP handshake, TLS, or backend TTFB.',
          ],
        },
        keyTakeaway: 'Break latency into `DNS → TCP → TLS → TTFB` whenever debugging slow API endpoints.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '60 sec',
      directAnswer:
        'When you enter an HTTPS URL, the browser resolves the domain to an IP via DNS (checking caches first), completes a TCP handshake to port `443`, verifies the server certificate and derives a shared session key via TLS, and then exchanges encrypted HTTP requests.',
      underTheHood:
        'TLS combines asymmetric public-key crypto (for authentication and key exchange) with fast symmetric encryption (AES-GCM/ChaCha20) for actual HTTP payloads.',
      tradeOff:
        'Reusing persistent keep-alive / HTTP/2 connections avoids paying TCP+TLS round trips on every request, while CDNs terminate TLS closer to the user geographically.',
      resumeExample: {
        project: 'Production API Edge Configuration',
        story:
          'Diagnosed slow mobile API startup by profiling DNS/TCP/TLS timings, then enabled HTTP/2 keep-alive and CDN edge TLS termination to cut handshake overhead.',
      },
    },
    trapQuestions: [
      {
        id: 'net-trap-1',
        question: 'If you use HTTPS, can your Wi-Fi router or ISP still see the full URL path like `/api/users/42/secret`?',
        interviewerIntent: 'Checks exact understanding of what TLS encrypts.',
        winningAnswer:
          'No! Path, query params, headers, cookies, and body are all encrypted inside TLS. Network observers only see the destination IP, port, and domain name (via DNS / TLS SNI).',
        redFlag: 'Saying HTTPS hides the domain name completely or saying paths are visible.',
      },
      {
        id: 'net-trap-2',
        question: 'Why does changing a DNS record take minutes or hours to affect all users?',
        interviewerIntent: 'Tests caching awareness.',
        winningAnswer:
          'Resolvers, ISPs, and browsers cache DNS answers for the record’s **TTL** (Time-To-Live). Lowering TTL ahead of a migration lets cutovers propagate rapidly.',
        redFlag: 'Assuming DNS changes apply instantaneously worldwide.',
      },
    ],
    videoResources: [
      { title: 'How the Internet Works (DNS, HTTP, TCP)', channel: 'ByteByteGo', url: yt('ByteByteGo what happens when you type a URL'), duration: '12 min', popularityRank: 1, viewsEstimate: '2.6M+ views', level: 'Beginner' },
      { title: 'How HTTPS Works (TLS Handshake)', channel: 'ByteByteGo / Computerphile', url: yt('ByteByteGo how HTTPS works TLS'), duration: '10 min', popularityRank: 2, viewsEstimate: '1.9M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'scaling-101-lb-nginx',
    moduleId: 'm5-system-design',
    title: 'Scaling 101: Vertical vs Horizontal, Load Balancers & Reverse Proxies',
    subtitle:
      'Learn how systems grow from 1 server to 100 servers using stateless APIs, Nginx reverse proxies, and load-balancing algorithms.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['scaling', 'load-balancer', 'nginx', 'reverse-proxy', 'system-design'],
    tldr: {
      metric: 'Horizontal = linear capacity + zero SPOF',
      useCase: 'Handling traffic spikes & high availability',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        '**Vertical scaling** upgrades one machine with bigger CPU/RAM. **Horizontal scaling** adds more identical servers behind a **Load Balancer / Reverse Proxy** (like Nginx or an AWS/Azure ALB) that spreads traffic and skips unhealthy nodes.',
      whyItMatters:
        'Scaling horizontally is the foundation of high availability—and requires **stateless** APIs (no local user sessions trapped in one server’s RAM!).',
      keyTakeaway:
        'Vertical scaling hits a hardware ceiling and keeps a Single Point of Failure; horizontal scaling removes the ceiling when app servers stay stateless.',
    },
    stepFlow: {
      title: 'How a Reverse Proxy / Load Balancer Handles Requests',
      steps: [
        { step: 'Step 1', title: 'TLS Termination', detail: 'Nginx/ALB decrypts HTTPS once at the edge.' },
        { step: 'Step 2', title: 'Health Checks', detail: 'Continuously probes `/health/ready` and drops crashing servers.' },
        { step: 'Step 3', title: 'Route Traffic', detail: 'Picks a healthy backend (Round Robin or Least Connections).' },
        { step: 'Step 4', title: 'Shared State', detail: 'All servers read sessions/cache from Redis and data from DB.' },
      ],
    },
    comparison: {
      title: 'Vertical Scaling (Scale Up) vs Horizontal Scaling (Scale Out)',
      optionALabel: 'Vertical (Bigger Box)',
      optionBLabel: 'Horizontal (More Boxes)',
      rows: [
        { criterion: 'Simplicity', optionA: 'Very simple — zero code changes.', optionB: 'Needs load balancer + stateless design.' },
        { criterion: 'Single Point of Failure', optionA: 'Yes — if the box dies, site is down.', optionB: 'No — traffic auto-routes to healthy peers.' },
        { criterion: 'Scaling Limit', optionA: 'Hard hardware & cost ceiling.', optionB: 'Near-linear growth by adding nodes.' },
        { criterion: 'Best For', optionA: 'Early MVPs & primary SQL databases.', optionB: 'Stateless web/API tiers, workers, microservices.' },
      ],
    },
    foundations: {
      mentalModel:
        'Vertical scaling is hiring one superhero chef who cooks faster; horizontal scaling is hiring 10 cooks behind a host stand (Load Balancer) that seats customers at whichever station is open.',
      coreSyntax: 'upstream api { server app1:5000; server app2:5000; }',
      commonMistake:
        'Storing user login sessions or uploaded files on a single server’s local RAM/disk, then adding a second server behind a load balancer—half of requests randomly break!',
    },
    theory: {
      summary:
        'A **reverse proxy** sits in front of your backend servers to protect them and centralize TLS, compression, caching, and rate limiting. When it distributes traffic across multiple servers, it acts as a **load balancer**.',
      sections: [
        {
          heading: 'Core Load Balancing Algorithms',
          content: 'Pick the simplest algorithm that fits your request duration profile.',
          bulletPoints: [
            '**Round Robin**: Sends requests sequentially (`A → B → C → A`); great for uniform fast APIs.',
            '**Least Connections**: Sends to the server with the fewest active requests; ideal for variable/slow jobs.',
            '**IP Hash**: Maps client IP to a server (only if stickiness is truly unavoidable).',
          ],
        },
        {
          heading: 'L4 vs L7 Load Balancing',
          content: 'Layer 4 routes purely on TCP IP/Port (ultra fast). Layer 7 inspects HTTP paths/headers/cookies (lets you route `/api` to API pool and `/static` to CDN).',
        },
      ],
    },
    diagrams: [
      {
        id: 'scaling-lb-diagram',
        title: 'Stateless Horizontal Scaling Architecture',
        caption: 'Externalizing state into Redis and SQL lets you add or kill API instances safely anytime.',
        mermaid: `flowchart LR
  U["Users (Mobile / Web)"] --> LB["Load Balancer / Nginx (TLS + /health)"]
  LB --> A1["API Server #1 (Stateless)"]
  LB --> A2["API Server #2 (Stateless)"]
  LB --> A3["API Server #3 (Stateless)"]
  A1 --> R["Shared Redis Cache / Sessions"]
  A2 --> R
  A3 --> R
  A1 --> DB["Primary Database"]
  A2 --> DB
  A3 --> DB`,
        keyInsights: [
          'Never keep sticky local files or in-memory auth sessions on API servers.',
          'Always wire a separate `/health/ready` check so unhealthy servers stop receiving traffic.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why Adding a 2nd Server Breaks In-Memory Sessions',
      analogy: 'Checking your coat at Counter A and trying to claim it from Counter B without a shared ticket board.',
      steps: [
        'User logs in → Load Balancer sends to Server 1 → Server 1 saves session in local RAM.',
        'Next click → Load Balancer sends to Server 2 → Server 2 has empty RAM → user gets logged out (`401`)!',
        'Fix: use stateless JWTs or store sessions centrally in Redis so any server recognizes the user.',
      ],
    },
    codeComparisons: [
      {
        id: 'nginx-lb-config',
        scenario: 'Configuring Nginx as a reverse proxy + load balancer',
        junior: {
          title: 'Junior / Single Backend With No Health Failover',
          language: 'bash',
          complexityOrImpact: 'Single point of failure · Drops real client IP',
          code: `location /api/ {
    proxy_pass http://localhost:5000;
}`,
          annotations: [
            'One server only; backend logs see `127.0.0.1` instead of the real client IP.',
          ],
        },
        senior: {
          title: 'Senior / Multi-Server Upstream, Timeouts & Forwarded Headers',
          language: 'bash',
          complexityOrImpact: 'Balanced · Auto-failover · Preserves client IP/proto',
          code: `upstream backend_pool {
    least_conn;
    server api-1:5000 max_fails=3 fail_timeout=15s;
    server api-2:5000 max_fails=3 fail_timeout=15s;
}

server {
    listen 443 ssl http2;
    location /api/ {
        proxy_pass http://backend_pool;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 15s;
    }
}`,
          annotations: [
            '`least_conn` avoids piling slow requests onto one busy node.',
            'Forwards real client IP/scheme and marks failing servers down automatically.',
          ],
        },
        keyTakeaway: 'Always configure `X-Forwarded-For`, timeouts, and health failover on reverse proxies.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Vertical scaling adds CPU/RAM to one machine, while horizontal scaling runs multiple stateless copies behind a load balancer / reverse proxy (like Nginx or ALB) for elastic capacity and zero single point of failure.',
      underTheHood:
        'The reverse proxy terminates TLS, tracks backend health checks, and distributes requests using Round Robin or Least Connections—while shared state lives externally in Redis or SQL.',
      tradeOff:
        'Start vertically to ship quickly and keep ops simple, then scale the stateless API tier horizontally early; databases typically scale with read replicas and caching before sharding.',
      resumeExample: {
        project: 'Load-Balanced Web API Tier',
        story:
          'Moved session state out of local memory into Redis/JWTs behind a reverse proxy with readiness checks, enabling safe multi-instance scaling and zero-downtime deploys.',
      },
    },
    trapQuestions: [
      {
        id: 'scale-trap-1',
        question: 'What is the difference between a **forward proxy** and a **reverse proxy**?',
        interviewerIntent: 'Classic networking clarity question.',
        winningAnswer:
          'A **forward proxy** sits in front of **clients** (hiding/filtering outbound requests, like a corporate VPN). A **reverse proxy** sits in front of **servers** (handling TLS, load balancing, caching, and hiding internal IPs from users).',
        redFlag: 'Saying they’re just different names for a load balancer.',
      },
      {
        id: 'scale-trap-2',
        question: 'Why shouldn’t the load balancer itself be a single point of failure?',
        interviewerIntent: 'Probes HA awareness.',
        winningAnswer:
          'Cloud managed load balancers (ALB/Azure LB) run redundantly across multiple Availability Zones. In self-hosted setups, pair active/passive LBs with health checks, keepalived/VIP, or DNS failover.',
        redFlag: 'Drawing one Nginx box and calling the system "100% HA."',
      },
    ],
    videoResources: [
      { title: 'Load Balancing Explained Visually', channel: 'ByteByteGo', url: yt('ByteByteGo load balancer algorithms'), duration: '11 min', popularityRank: 1, viewsEstimate: '1.8M+ views', level: 'Beginner' },
      { title: 'Forward Proxy vs Reverse Proxy', channel: 'ByteByteGo', url: yt('ByteByteGo forward proxy vs reverse proxy'), duration: '8 min', popularityRank: 2, viewsEstimate: '1.5M+ views', level: 'Beginner' },
      { title: 'Horizontal vs Vertical Scaling', channel: 'Gaurav Sen / ByteByteGo', url: yt('Gaurav Sen horizontal vs vertical scaling'), duration: '10 min', popularityRank: 3, viewsEstimate: '1.2M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'caching-latency-numbers',
    moduleId: 'm5-system-design',
    title: 'Intro to Caching & Latency Numbers Every Engineer Should Know',
    subtitle:
      'See visually why RAM crushes Disk and cross-region networks—and how simple caching transforms API latency.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['caching', 'latency', 'ram', 'redis', 'ssd', 'performance'],
    tldr: {
      metric: 'RAM ~100ns · SSD ~150µs · Network ~50–150ms',
      useCase: 'Back-of-the-envelope System Design math',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Caching stores copies of slow-to-compute or frequently read data in much faster memory (CPU L1/L2, app RAM, or Redis) so repeated reads skip disk seeks and heavy SQL joins.',
      whyItMatters:
        'Memorizing order-of-magnitude latency gaps (RAM vs SSD vs same-DC network vs cross-continent) lets you estimate bottlenecks instantly in any System Design interview.',
      keyTakeaway:
        'RAM is ~1,000× faster than SSD and ~1,000,000× faster than a cross-continent network hop—move hot reads closer to memory, but always plan **TTL + invalidation**.',
    },
    stepFlow: {
      title: 'Cache-Aside Pattern (Most Common Real-World Cache)',
      steps: [
        { step: 'Step 1', title: 'Check Cache', detail: 'Look up `product:42` in Redis (~0.5ms).' },
        { step: 'Step 2', title: 'Cache Hit?', detail: 'If found, return immediately—DB stays completely idle!' },
        { step: 'Step 3', title: 'Cache Miss', detail: 'Read from SQL Server / Postgres (~5–50ms).' },
        { step: 'Step 4', title: 'Populate + TTL', detail: 'Write to Redis with an expiry (e.g., `EX 300`) and return.' },
      ],
    },
    comparison: {
      title: 'In-Memory Local Cache vs Distributed Cache (Redis)',
      optionALabel: 'Local App RAM Cache',
      optionBLabel: 'Distributed Cache (Redis)',
      rows: [
        { criterion: 'Latency', optionA: 'Nanoseconds to microseconds (zero network hop).', optionB: '~0.5 – 2 ms (same-region network hop).' },
        { criterion: 'Consistency Across Servers', optionA: 'Hard — Server 1 and Server 2 drift out of sync.', optionB: 'Shared single cache — every server sees the same value.' },
        { criterion: 'Memory Capacity', optionA: 'Limited per container/process RAM.', optionB: 'Independently scalable cluster.' },
        { criterion: 'Best For', optionA: 'Tiny immutable config/lookup tables.', optionB: 'Shared hot reads, rate limits, sessions, leaderboards.' },
      ],
    },
    metricChart: {
      title: 'Latency Numbers Every Engineer Should Know (Log Scale, Nanoseconds)',
      subtitle: 'Notice the massive jumps across orders of magnitude: RAM (100 ns) → SSD (150,000 ns) → Cross-Region RTT (150,000,000 ns).',
      type: 'bar',
      logScale: true,
      unit: 'ns',
      series: [{ key: 'ns', label: 'Latency (ns, log scale)', color: '#EDEDEF' }],
      data: [
        { label: 'L1 Cache', ns: 1 },
        { label: 'RAM Read', ns: 100 },
        { label: 'NVMe SSD', ns: 150000 },
        { label: 'Same-DC RTT', ns: 500000 },
        { label: 'Disk Seek', ns: 10000000 },
        { label: 'US→EU RTT', ns: 150000000 },
      ],
    },
    foundations: {
      mentalModel:
        'CPU registers/L1 = grabbing a pen from your hand (1s). RAM = picking a book off your desk (1.5 min). SSD = walking down the street to a shop (2 days). Cross-ocean network = walking around the planet (~4 years)!',
      coreSyntax: 'SET product:42 "{...json...}" EX 300',
      commonMistake:
        'Caching items forever with NO TTL and forgetting to invalidate on writes—serving stale prices or deleted accounts indefinitely.',
    },
    theory: {
      summary:
        'Understanding hardware latency hierarchy explains *why* databases use buffer pools, *why* CDNs cache images near users, and *why* chatty microservice loops across regions kill p99 latency.',
      sections: [
        {
          heading: 'What to Cache (and What NOT to Cache)',
          content: 'Cache only when reads greatly outnumber writes and slight staleness is acceptable.',
          bulletPoints: [
            '**Great candidates**: Product catalog, homepage feeds, feature flags, rendered API aggregates.',
            '**Poor candidates**: Real-time bank balances, rapidly changing one-time inventory counts, giant un-reused queries.',
          ],
        },
        {
          heading: 'Cache Invalidation Basics',
          content: 'Always set a TTL as a safety net, AND explicitly delete the cache key (`DEL product:42`) after updating the database.',
        },
      ],
    },
    diagrams: [
      {
        id: 'cache-aside-flow',
        title: 'Cache-Aside Read & Invalidate-on-Write',
        caption: 'Reads check Redis first; writes update the DB and delete the stale key.',
        mermaid: `flowchart LR
  C["API Request"] --> R{"Redis GET key"}
  R -->|HIT ~0.5ms| RET["Return JSON"]
  R -->|MISS| DB["Query SQL DB ~20ms"]
  DB --> SET["Redis SET key EX 300"]
  SET --> RET`,
        keyInsights: [
          'Always **delete** cache keys on writes instead of overwriting blindly to avoid race conditions.',
          'Always guard against Redis outage—app should fall back gracefully to the DB instead of returning 500.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why 10 Sequential Network Calls Kill Latency',
      analogy: 'Driving to the store 10 times for 10 groceries instead of making one list.',
      steps: [
        'One Redis hit takes ~0.5ms; one cross-region API call takes ~100ms.',
        'Calling a remote service inside a loop of 10 items adds **1,000ms (1 full second!)**.',
        'Batching into 1 request or caching the result brings total latency back under 20ms.',
      ],
    },
    codeComparisons: [
      {
        id: 'cache-aside-code',
        scenario: 'Caching a hot read-heavy product endpoint with safe fallback',
        junior: {
          title: 'Junior / No TTL & Crashes When Redis Restarts',
          language: 'python',
          complexityOrImpact: 'Serves stale data forever · Redis = SPOF',
          code: `def get_product(pid: int) -> dict:
    cached = redis.get(f"product:{pid}")
    if cached:
        return json.loads(cached)
    data = db.fetch_product(pid)
    redis.set(f"product:{pid}", json.dumps(data))  # NO TTL!
    return data`,
          annotations: [
            'Memory fills up forever without TTL; stale data never expires.',
            'If Redis times out, the entire product page throws HTTP 500.',
          ],
        },
        senior: {
          title: 'Senior / Cache-Aside With TTL & Graceful DB Fallback',
          language: 'python',
          complexityOrImpact: 'Resilient · Bounded RAM · ~40× faster reads',
          code: `def get_product(pid: int) -> dict:
    key = f"product:{pid}"
    try:
        cached = redis.get(key)
        if cached is not None:
            return json.loads(cached)
    except Exception:
        pass  # Degrade gracefully to DB if Redis is unavailable

    data = db.fetch_product(pid)
    try:
        redis.setex(key, 300, json.dumps(data))  # 5-min TTL
    except Exception:
        pass
    return data`,
          annotations: [
            'Explicit 300s TTL prevents unbounded RAM growth and eternal staleness.',
            'Graceful fallback keeps the site online even during Redis maintenance.',
          ],
        },
        keyTakeaway: 'Every cache needs three things: a **TTL**, a **write invalidation path**, and a **graceful DB fallback**.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Memory latency drops drastically moving from cross-region networks (~150ms) to same-DC RPC (~0.5ms), SSD (~150µs), and RAM (~100ns). I use Cache-Aside with Redis for hot read-heavy data, always pairing it with a TTL, delete-on-write invalidation, and DB fallback.',
      underTheHood:
        'Databases stay fast on repeated reads for the exact same reason—their buffer pool keeps hot B+Tree pages in RAM so queries avoid disk seeks.',
      tradeOff:
        'Caching cuts read latency and DB load dramatically, at the cost of eventual consistency (brief staleness) and extra operational complexity around stampedes/eviction.',
      resumeExample: {
        project: 'High-Traffic Catalog API',
        story:
          'Added Redis Cache-Aside with 5-minute TTLs and delete-on-write invalidation on top-viewed catalog queries, cutting p95 read latency from tens of milliseconds down to single digits.',
      },
    },
    trapQuestions: [
      {
        id: 'cache-trap-1',
        question: 'On a database update, should you **UPDATE** the cached value in Redis or **DELETE** it?',
        interviewerIntent: 'Classic concurrency trap in caching.',
        winningAnswer:
          'Prefer **DELETE** (after DB commit)! Two concurrent updates can race and write the *older* value into Redis last, leaving stale data until TTL. Deleting forces the next read to reload the latest committed row cleanly.',
        redFlag: 'Always updating Redis blindly on write before DB commit.',
      },
      {
        id: 'cache-trap-2',
        question: 'What happens if a super-popular key expires at the exact second 1,000 users request it?',
        interviewerIntent: 'Introduces cache stampede / thundering herd.',
        winningAnswer:
          'A **cache stampede**—all 1,000 requests miss simultaneously and hammer the DB. Mitigate with request coalescing (singleflight/lock), staggered random jitter on TTLs, or background refresh.',
        redFlag: 'Saying Redis automatically prevents duplicate DB misses.',
      },
    ],
    videoResources: [
      { title: 'Latency Numbers Every Programmer Should Know', channel: 'ByteByteGo', url: yt('ByteByteGo latency numbers every programmer should know'), duration: '9 min', popularityRank: 1, viewsEstimate: '1.1M+ views', level: 'Beginner' },
      { title: 'Caching Strategies Explained Visually', channel: 'ByteByteGo', url: yt('ByteByteGo caching strategies explained'), duration: '12 min', popularityRank: 2, viewsEstimate: '1.7M+ views', level: 'Beginner' },
    ],
  },
];
