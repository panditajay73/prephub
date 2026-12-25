import type { Topic } from '../types/study';

export const CLOUD_DEVOPS_TOPICS: Topic[] = [
  {
    id: 'docker-containerization-internals',
    moduleId: 'm6-cloud',
    title: 'Docker & Containerization Internals (Multi-Stage Builds, Layers & Networking)',
    subtitle:
      'Containers vs VMs (namespaces & cgroups), union filesystem layer caching, lean .NET/React Dockerfiles, volumes, and bridge networking.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['docker', 'containers', 'multi-stage', 'cgroups', 'namespaces', 'devops'],
    theory: {
      summary:
        'A container is NOT a lightweight VM — it is an ordinary Linux process isolated via kernel **namespaces** (what it can see) and constrained by **cgroups** (CPU/RAM it can use), sharing the host OS kernel directly for millisecond startups.',
      sections: [
        {
          heading: 'Containers vs VMs Under the Hood',
          content:
            'VMs emulate hardware via a Hypervisor and boot a full Guest OS (GBs RAM, 30–60s boot). Containers share the host kernel directly (MBs RAM, <1s boot).',
          bulletPoints: [
            '**Namespaces**: isolate PID tree, mount filesystem, network stack (`eth0`/ports), IPC, hostname, and users.',
            '**cgroups (Control Groups)**: enforce hard CPU quotas and RAM caps (exceeding RAM triggers kernel **OOMKilled / Exit Code 137**!).',
            'Security note: containers have a larger shared-kernel attack surface than VMs — always run as a **non-root user** (`USER app`).',
          ],
        },
        {
          heading: 'Image Layers, Cache Order & Multi-Stage Builds',
          content:
            'Every `RUN`, `COPY`, `ADD` instruction creates an immutable read-only layer cached by hash. When a layer changes, ALL subsequent layers invalidate!',
          bulletPoints: [
            'Copy `*.csproj` / `package.json` and run `dotnet restore` / `npm ci` **BEFORE** copying source code — code edits skip slow package downloads!',
            'Multi-stage builds compile inside a bulky SDK image (~800 MB) and copy ONLY compiled binaries into a tiny runtime/chiseled image (~90–200 MB) or `nginx:alpine` (~40 MB) for React — slashing CVE attack surface and pull times.',
            'Ephemeral writable layer dies when a container restarts — persist stateful data with named Volumes or cloud DBs.',
          ],
        },
        {
          heading: 'Docker Networking',
          content:
            'On a user-defined `bridge` network, containers discover each other by **service name** via Docker’s embedded DNS (`http://api:8080`). Default bridge lacks DNS name resolution.',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-docker-multistage',
        title: 'Multi-Stage Build & Container Kernel Isolation',
        caption: 'SDK tooling stays in discarded Stage 1; tiny non-root runtime ships to production.',
        mermaid: `flowchart LR
  subgraph Build["Stage 1: Build (Discarded, ~850 MB)"]
    S1["dotnet/sdk:8.0"] --> R["COPY *.csproj -> dotnet restore (Cached!)"]
    R --> P["COPY src/ -> dotnet publish -c Release"]
  end
  subgraph Prod["Stage 2: Runtime (~110 MB)"]
    S2["dotnet/aspnet:8.0-chiseled"] --> U["Non-root USER app + Minimal OS"]
  end
  P -->|"COPY --from=build /app/out"| S2
  S2 --> K["Host Linux Kernel (Namespaces + cgroups)"]`,
        keyInsights: [
          'Always include a `.dockerignore` excluding `bin/`, `obj/`, `node_modules/`, `.git/`, and `.env` secrets!',
          'Exit Code 137 almost always means cgroup memory limit hit (`OOMKilled`).',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-docker-dotnet',
        scenario: 'Containerizing an ASP.NET Core 8 API for Azure Container Apps / AKS',
        junior: {
          title: 'Single-Stage Root SDK Image (Slow & Bloated)',
          language: 'bash',
          code: `FROM mcr.microsoft.com/dotnet/sdk:8.0
WORKDIR /app
COPY . .                    # Invalidates cache on ANY readme edit!
RUN dotnet publish -o out   # Ships entire SDK + source + compilers (~900MB)!
ENTRYPOINT ["dotnet", "out/Api.dll"] # Runs as ROOT!`,
          complexityOrImpact: '~900 MB image · Slow CI · Root container escape risk',
          annotations: ['Contains curl, bash, git, and build tools attackers love.'],
        },
        senior: {
          title: 'Multi-Stage Layer-Cached Non-Root Image',
          language: 'bash',
          code: `FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["src/Api/Api.csproj", "src/Api/"]
RUN dotnet restore "src/Api/Api.csproj"   # Cached until csproj changes!
COPY . .
RUN dotnet publish "src/Api/Api.csproj" -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0-noble-chiseled AS final
WORKDIR /app
USER $APP_UID                              # Least-privilege non-root user
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Api.dll"]`,
          complexityOrImpact: '~110 MB image · Fast layer cache · Minimal CVEs · Non-root',
          annotations: ['Same pattern for React: build in `node:20-alpine`, copy `dist/` into `nginx:alpine`.'],
        },
        keyTakeaway:
          'Restore dependencies before copying source, ship multi-stage non-root runtime images, and add `.dockerignore` to keep secrets and `node_modules` out.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'Containers isolate regular Linux processes using kernel namespaces and cgroups instead of emulating a full Guest OS like VMs — and in production I use multi-stage, dependency-cached, non-root Dockerfiles.',
      underTheHood:
        'Namespaces isolate PID, network, and filesystem views while cgroups cap CPU and RAM (triggering OOMKilled exit 137 on overrun). Separating restore layers from source layers maximizes build cache reuse, and copying only publish artifacts into a chiseled/alpine runtime slashes image size and CVE surface.',
      tradeOff:
        'Distroless/chiseled images dramatically shrink attack surface and pull speed, at the cost of having no shell (`sh`/`bash`) for ad-hoc live debugging — solved with ephemeral debug containers and good OpenTelemetry observability.',
      resumeExample: {
        project: 'Azure AZ-900 → Production Containerization',
        story:
          'Containerizing both the ASP.NET Core backend and React Vite frontend with multi-stage Dockerfiles eliminates "works on my machine" drift across local dev, CI, and Azure Container Apps / AKS.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-dk-1',
        question: 'If you delete a 500 MB secret/file in a later `RUN rm` layer, does your Docker image shrink?',
        interviewerIntent: 'Union filesystem immutability.',
        winningAnswer:
          'No! Each layer is immutable — `rm` only adds a whiteout tombstone in the top layer; the 500 MB (and any secret!) remains permanently inside the earlier layer. Delete temp files inside the **same** `RUN` command or use BuildKit `--mount=type=secret`.',
        redFlag: 'Thinking `RUN rm -rf secret.key` removes it from the final image.',
      },
      {
        id: 'trap-dk-2',
        question: 'Why does a Dockerized app hit `Exit Code 137` under traffic spike?',
        interviewerIntent: 'Basic production container triage.',
        winningAnswer:
          '137 = 128 + 9 (SIGKILL), almost always Linux OOM Killer terminating the process for exceeding its cgroup memory limit. Check GC Server heaps (`DOTNET_GCHeapHardLimitPercent`) or memory leaks.',
        redFlag: 'Blaming Docker daemon bugs blindly.',
      },
      {
        id: 'trap-dk-3',
        question: 'Why should you NEVER bake `ENV API_KEY=...` inside a Dockerfile?',
        interviewerIntent: 'Secrets hygiene.',
        winningAnswer:
          'It stays permanently readable in `docker history` / image layers. Inject secrets at runtime from Azure Key Vault / Kubernetes Secrets / managed identity.',
        redFlag: 'Hardcoding credentials in Dockerfiles or docker-compose committed to git.',
      },
    ],
  },
  {
    id: 'k8s-probes-docker',
    moduleId: 'm6-cloud',
    title: 'Kubernetes Fundamentals (Pods, Services, Ingress, HPA & Health Probes)',
    subtitle:
      'Control-plane reconciliation, ClusterIP vs NodePort vs LoadBalancer, HPA scaling, and preventing restart storms with Liveness vs Readiness.',
    frequency: 'High',
    estimatedMinutes: 30,
    tags: ['kubernetes', 'k8s', 'probes', 'hpa', 'ingress', 'azure-aks'],
    theory: {
      summary:
        'Kubernetes is a declarative reconciliation engine: you submit desired state (YAML), and controllers continuously converge cluster reality. The #1 production outage interview question in K8s is mixing up **Liveness** vs **Readiness** probes.',
      sections: [
        {
          heading: 'Core Workload & Networking Primitives',
          content:
            'Understand how external user traffic reaches ephemeral Pods whose IPs change on every restart:',
          bulletPoints: [
            '**Pod**: smallest deployable unit (1 app container + optional sidecars sharing network/storage). Ephemeral — never manage directly in prod.',
            '**Deployment / ReplicaSet**: manages rolling updates, replica counts, and instant rollbacks.',
            '**Service**: stable virtual IP + DNS over dynamic Pods via label selectors. `ClusterIP` (internal only, default), `NodePort` (opens high port on every node), `LoadBalancer` (provisions cloud L4 LB).',
            '**Ingress**: L7 HTTP/HTTPS router providing TLS termination, host/path routing (`/api` → API Service, `/` → React Service) behind one public LB.',
            '**HPA (Horizontal Pod Autoscaler)**: scales Deployment replicas on CPU/RAM or custom metrics (e.g., Kafka lag / RPS) — requires `resources.requests` set!',
          ],
        },
        {
          heading: 'Startup vs Readiness vs Liveness Probes',
          content:
            'Configuring these wrong turns a 5-second SQL hiccup into a full cluster meltdown:',
          bulletPoints: [
            '**Startup Probe**: disables liveness/readiness until slow apps finish warming up (prevents kill loops during boot).',
            '**Readiness Probe**: "Can this pod serve traffic RIGHT NOW?" On failure, removes Pod IP from Service endpoints (NO restart!). Safe to check critical dependencies like SQL/Redis.',
            '**Liveness Probe**: "Is the process deadlocked?" On failure, kubelet **kills and restarts** the container. **NEVER check external DBs/APIs in liveness** — a DB blip would cascade-restart EVERY healthy pod!',
          ],
          callout: {
            type: 'warning',
            title: 'Graceful Shutdown (SIGTERM)',
            text: 'When scaling down or rolling out, K8s removes the pod from Service endpoints AND sends `SIGTERM` in parallel. Add a small `preStop` sleep (e.g., 5s) + handle `SIGTERM` in ASP.NET Core so in-flight requests don’t return HTTP 502!',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-k8s-traffic-probes',
        title: 'Kubernetes Ingress → Service → Deployment Flow & Probe Actions',
        caption: 'Readiness gates Service traffic cleanly; Liveness triggers container restarts only on true process deadlock.',
        mermaid: `flowchart LR
  U["Client HTTPS"] --> ING["Ingress Controller (TLS + Path Routing)"]
  ING -->|"/api/*"| SVC["ClusterIP Service (Stable DNS)"]
  SVC --> P1["Pod 1 (Ready ✅)"]
  SVC -.->|"Removed on Readiness Fail"| P2["Pod 2 (Warming / DB blip)"]
  HPA["HPA (CPU > 70%)"] -.->|"Scale Replicas"| SVC
  L["Liveness Fail"] -->|"kubelet SIGKILL"| RS["Restart Container"]`,
        keyInsights: [
          'Always define BOTH `requests` (used by scheduler + HPA math) and `limits` (enforced by cgroups).',
          'PodDisruptionBudget (PDB) guarantees minimum available pods during AKS node upgrades.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-k8s-probe',
        scenario: 'Writing production-safe ASP.NET Core Kubernetes Deployment probes & resources',
        junior: {
          title: 'Deep DB Check in Liveness + Missing Resource Requests',
          language: 'yaml',
          code: `containers:
  - name: api
    image: myacr.azurecr.io/api:latest   # BUG 1: mutable :latest tag!
    livenessProbe:
      httpGet:
        path: /health/check-sql-and-redis # BUG 2: DB blip restarts ALL pods!
        port: 8080
    # BUG 3: No requests/limits -> HPA cannot calculate % CPU, noisy neighbor risk!`,
          complexityOrImpact: 'Cascading restart storm · Unreproducible deploys · Broken HPA',
          annotations: ['Never deploy `:latest` — pin immutable SHA/semver tags.'],
        },
        senior: {
          title: 'Separated Probes + Explicit Requests/Limits + Graceful preStop',
          language: 'yaml',
          code: `containers:
  - name: api
    image: myacr.azurecr.io/api:sha-9f3c2a1
    ports: [{ containerPort: 8080 }]
    resources:
      requests: { cpu: "250m", memory: "256Mi" }
      limits:   { cpu: "1000m", memory: "512Mi" }
    startupProbe:
      httpGet: { path: /health/live, port: 8080 }
      failureThreshold: 12
      periodSeconds: 5
    readinessProbe:
      httpGet: { path: /health/ready, port: 8080 } # Checks SQL/Redis pool
      periodSeconds: 10
    livenessProbe:
      httpGet: { path: /health/live, port: 8080 }  # Shallow process check ONLY
      periodSeconds: 15
    lifecycle:
      preStop:
        exec: { command: ["/bin/sh", "-c", "sleep 5"] }`,
          complexityOrImpact: 'Zero restart storms · Clean HPA math · Zero-502 rolling updates',
          annotations: ['Pair with `terminationGracePeriodSeconds: 30` for in-flight HTTP drains.'],
        },
        keyTakeaway:
          'Pin immutable image tags, keep liveness shallow (never depend on SQL), put dependency checks in readiness, and always configure resource requests + graceful shutdown.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'Kubernetes routes external traffic through Ingress → stable ClusterIP Service → ephemeral Pods managed by Deployments, using HPA for autoscaling and distinct Startup, Readiness, and Liveness probes to keep rollouts and failures safe.',
      underTheHood:
        'Readiness failure simply drops the Pod IP from Service endpoints without restarting; Liveness failure kills and restarts the container. Setting `resources.requests` lets both the scheduler pack nodes properly and HPA compute utilization percentages.',
      tradeOff:
        'Setting CPU `limits` too aggressively causes CFS throttling spikes that hurt p99 tail latency — many high-performance teams set accurate CPU `requests` with generous/omitted CPU limits while ALWAYS keeping strict Memory `limits`.',
      resumeExample: {
        project: 'Azure AZ-900 to AKS / Container Apps Readiness',
        story:
          'Understanding AKS workloads, Ingress routing, Key Vault secret injection, and probe isolation bridges foundational Azure knowledge straight into production platform ownership.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-k8s-1',
        question: 'A 3-second SQL Server failover caused EVERY healthy API pod in Kubernetes to restart simultaneously — why?',
        interviewerIntent: 'The #1 real-world K8s outage diagnosis.',
        winningAnswer:
          'The Liveness probe hit a deep `/health` endpoint that checked SQL. When SQL blinked, every pod failed liveness and kubelet killed them all — creating a self-inflicted restart storm during recovery. Move DB checks exclusively to Readiness.',
        redFlag: 'Increasing replica count or blaming SQL failover alone.',
      },
      {
        id: 'trap-k8s-2',
        question: 'Why does HPA sometimes show `<unknown>/70%` and refuse to scale?',
        interviewerIntent: 'Operational K8s fluency.',
        winningAnswer:
          'Either `metrics-server` isn’t running OR the Deployment containers omit `resources.requests.cpu`, so HPA has no denominator to compute percentage utilization.',
        redFlag: 'Thinking HPA scales based on `limits` instead of `requests`.',
      },
      {
        id: 'trap-k8s-3',
        question: 'Why did users see brief HTTP 502 errors during every normal rolling deployment?',
        interviewerIntent: 'Endpoint propagation race condition.',
        winningAnswer:
          'EndpointSlice removal across kube-proxy/Ingress runs asynchronously in parallel with `SIGTERM`. Adding a short `preStop` sleep (~5s) lets traffic drain off the pod before Kestrel stops listening.',
        redFlag: 'Assuming zero-downtime happens automatically without shutdown hooks.',
      },
    ],
  },
  {
    id: 'observability-production-debugging',
    moduleId: 'm6-cloud',
    title: 'Observability & Production Debugging (Logs, Metrics, Traces, OTel & Serilog)',
    subtitle:
      'OpenTelemetry context propagation, structured JSON logging, RED/USE metrics, and systematic triage of CPU spikes & memory leaks.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['observability', 'opentelemetry', 'serilog', 'metrics', 'debugging'],
    theory: {
      summary:
        'When an API suddenly slows to 4s p99 at 2 AM, `Console.WriteLine("Error happened")` is useless. Production systems instrument all **3 Pillars of Observability** correlated by a single W3C `traceparent` ID via **OpenTelemetry**.',
      sections: [
        {
          heading: 'The 3 Pillars (Correlated Together)',
          content:
            'Each pillar answers a different question during incident triage:',
          bulletPoints: [
            '**Metrics** (*Is something broken right now?*): cheap aggregated time-series (Prometheus/Azure Monitor). Track **RED** for APIs (**R**ate, **E**rrors, **D**uration p50/p95/p99) and **USE** for infra (**U**tilization, **S**aturation, **E**rrors).',
            '**Traces** (*WHERE is it slow?*): waterfall spans across API Gateway → .NET API → Redis → SQL → LLM API propagated automatically via W3C `traceparent` header.',
            '**Structured Logs** (*WHY did this specific request fail?*): machine-parseable JSON (Serilog) carrying `TraceId`, `SpanId`, `TenantId`, `UserId`, `LatencyMs` — **never** interpolated unstructured strings or PII/tokens!',
          ],
        },
        {
          heading: 'Production High-CPU & Memory Leak Triage Playbook',
          content:
            'Have a crisp diagnostic checklist ready for senior debugging questions:',
          bulletPoints: [
            '**High CPU**: capture a live profiler flamegraph (`dotnet-trace collect` / `dotnet-counters`) — look for runaway regex backtracking, tight loops, JSON serialization of huge graphs, or excessive Gen 2 GC.',
            '**Low CPU + High Latency**: suspect **ThreadPool starvation** (watch `ThreadPool Queue Length`), DB lock blocking, or downstream HTTP timeouts.',
            '**Monotonic Memory Growth (Leak)**: grab two heap dumps 10 minutes apart (`dotnet-dump collect` / `gcdump`), diff surviving object counts — common culprits: static event handlers, unbounded dictionaries/caches, captive DI Disposables.',
          ],
          callout: {
            type: 'warning',
            title: 'High-Cardinality Metric Explosion',
            text: 'NEVER put `userId`, `requestId`, or raw URL IDs (`/orders/12345`) as Prometheus metric **labels**! Each unique value spawns a new time-series blowing up monitoring RAM. High-cardinality IDs belong in **Logs & Traces**, route templates (`/orders/{id}`) in **Metrics**.',
          },
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-otel-pillars',
        title: 'OpenTelemetry Unified Pipeline (W3C Trace Context Correlation)',
        caption: 'One TraceId joins Metrics alerts, waterfall Spans, and Serilog JSON error records instantaneously.',
        mermaid: `flowchart LR
  C["Client Request"] --> API["ASP.NET Core API (OTel SDK + Serilog)"]
  API -->|"W3C traceparent header"| DB[("SQL Server")]
  API -->|"W3C traceparent header"| AI["LLM / External Service"]
  API -->|"OTLP"| COL["OpenTelemetry Collector"]
  COL --> M["Metrics (Prometheus / Azure Monitor)"]
  COL --> T["Traces (Jaeger / Tempo / App Insights)"]
  COL --> L["Logs (Seq / Elastic / Loki)"]`,
        keyInsights: [
          'Tail-based sampling in OTel Collector keeps 100% of error/slow traces (>1s) while sampling only 5% of healthy 200 OK traffic to control cost.',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-serilog-otel',
        scenario: 'Logging and tracing a failed order request across services',
        junior: {
          title: 'Unstructured String Interpolation + PII Leak',
          language: 'csharp',
          code: `// BUG 1: Loses structured properties (impossible to filter by OrderId/Amount!)
// BUG 2: Leaks bearer token into log storage!
// BUG 3: No correlation TraceId across downstream calls
Console.WriteLine($"Error paying order {orderId} for user {token}: {ex.Message}");`,
          complexityOrImpact: 'Unsearchable logs · Compliance breach · Zero cross-service visibility',
          annotations: ['String interpolation bypasses log level checks (allocates even when disabled).'],
        },
        senior: {
          title: 'Structured Serilog Template + Activity TraceId + Redacted Context',
          language: 'csharp',
          code: `// Message template preserves typed JSON fields + automatic TraceId from OTel!
using (_logger.BeginScope(new Dictionary<string, object>
{
    ["OrderId"] = orderId,
    ["TenantId"] = tenantId,
    ["TraceId"] = Activity.Current?.TraceId.ToString() ?? "none"
}))
{
    _logger.LogError(ex,
        "Payment attempt failed for {OrderId} after {ElapsedMs}ms (GatewayCode: {Code})",
        orderId, sw.ElapsedMilliseconds, gatewayCode);
}
// OpenTelemetry instruments HTTP/ASP.NET/SQL automatically:
// builder.Services.AddOpenTelemetry().WithTracing(t => t
//   .AddAspNetCoreInstrumentation().AddHttpClientInstrumentation()
//   .AddSqlClientInstrumentation().AddOtlpExporter());`,
          complexityOrImpact: 'Instant TraceId jump · PII-safe · Queryable JSON telemetry',
          annotations: ['Prefer `[LoggerMessage]` source generator on ultra-hot paths for zero allocations.'],
        },
        keyTakeaway:
          'Correlate Logs (why), Metrics (alerts/RED), and Traces (where) via OpenTelemetry `TraceId`, scrub PII, and keep metric labels strictly low-cardinality.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'I treat observability as three correlated pillars via OpenTelemetry: RED/USE metrics to detect issues, distributed traces to isolate the slow hop, and structured JSON logs (Serilog) sharing the same `TraceId` to explain root cause.',
      underTheHood:
        'W3C `traceparent` headers propagate automatically across `HttpClient` and message broker headers so every span links into one waterfall. For live .NET debugging without restarts, `dotnet-counters` checks ThreadPool queue length and GC pause %, while `dotnet-trace`/`gcdump` isolate CPU or leak roots.',
      tradeOff:
        '100% trace ingestion gets prohibitively expensive at high RPS; use head/tail sampling so 100% of 5xx and slow requests are captured while sampling routine healthy traffic.',
      resumeExample: {
        project: 'Wipro & Production Readiness',
        story:
          'Moving beyond ad-hoc log hunting to structured Serilog fields + OpenTelemetry trace IDs cuts mean-time-to-resolution (MTTR) from hours of guessing to minutes.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-obs-1',
        question: 'Why did adding `user_id` as a Prometheus metric label crash the monitoring server?',
        interviewerIntent: 'Cardinality awareness.',
        winningAnswer:
          'Time-series databases store a separate index series per unique label combination. Millions of `user_id`s explode memory and kill query speed. Keep metric labels bounded (method, route template, status class) and put `user_id` only in logs/traces.',
        redFlag: 'Confusing metrics with log indexing.',
      },
      {
        id: 'trap-obs-2',
        question: 'An API has average latency of 60ms, yet customers complain it feels broken — what metric did you miss?',
        interviewerIntent: 'Percentiles vs averages.',
        winningAnswer:
          'Averages hide severe outliers! Track **p95 and p99** tail latency (and error rate by endpoint) — 95% fast 20ms responses plus 5% hanging 8-second timeouts averages out to a deceptive ~420ms or worse under burst.',
        redFlag: 'Monitoring only mean latency.',
      },
      {
        id: 'trap-obs-3',
        question: 'How do you differentiate a genuine memory leak from normal .NET Server GC growth?',
        interviewerIntent: 'Avoids false-alarm leak hunts.',
        winningAnswer:
          'Server GC intentionally lets memory climb until its configured high-water mark before running full collections. Trigger/observe memory across multiple Gen 2 GCs: healthy apps sawtooth back to a flat baseline; true leaks ratchet monotonically upward across every Gen 2 cycle.',
        redFlag: 'Panicking every time container RSS sits at 55% steady state.',
      },
    ],
  },
  {
    id: 'cicd-zero-downtime-deployments',
    moduleId: 'm6-cloud',
    title: 'CI/CD & Zero-Downtime Deployments (Rolling, Blue-Green, Canary & Expand-Contract)',
    subtitle:
      'Azure DevOps / GitHub Actions gates, rollout strategies, instant rollbacks, and backwards-compatible database migrations.',
    frequency: 'High',
    estimatedMinutes: 25,
    tags: ['cicd', 'blue-green', 'canary', 'rolling', 'migrations', 'azure-devops'],
    theory: {
      summary:
        'Shipping code safely matters as much as writing it. Zero-downtime releases pair **deployment strategies** (Rolling, Blue-Green, Canary) with **Expand-Contract database migrations** so old and new pods can coexist peacefully during rollout.',
      sections: [
        {
          heading: 'Rolling vs Blue-Green vs Canary',
          content:
            'Pick the strategy balancing cost, blast radius, and rollback speed:',
          bulletPoints: [
            '**Rolling Update** (K8s default): gradually replaces old pods with new ones (e.g., 25% surge/unavailable). Lowest infra cost; slower rollback; old & new versions run simultaneously.',
            '**Blue-Green**: deploy full duplicate **Green** environment alongside live **Blue**, smoke-test Green, flip LB/Ingress switch instantly. Sub-second rollback (flip back to Blue!) at **2× temporary compute cost**.',
            '**Canary**: route 1% → 5% → 25% → 100% of real traffic to new version, gating promotion on automated p99/5xx SLO checks (Argo Rollouts / Azure Front Door). Smallest real-user blast radius!',
          ],
        },
        {
          heading: 'The #1 Zero-Downtime Killer: Breaking DB Migrations',
          content:
            'During Rolling or Canary releases, **both v1 and v2 pods hit the same database simultaneously**. Running `ALTER TABLE DROP COLUMN` or renaming a column breaks every v1 pod instantly!',
          bulletPoints: [
            'Use **Expand-and-Contract (Parallel Change)**:',
            '1. **Expand**: add nullable `full_name` column (v1 keeps using `name`).',
            '2. **Dual-Write & Backfill**: deploy v2 writing both columns; backfill old rows in batches.',
            '3. **Switch Reads**: deploy v3 reading exclusively from `full_name`.',
            '4. **Contract**: only after zero traffic uses `name`, drop it in a final release.',
          ],
        },
        {
          heading: 'Feature Flags Decouple Deploy from Release',
          content:
            'Ship dark code to production continuously behind feature flags — turn on per tenant/percentage without redeploying, and kill broken features in <1 second without rolling back containers.',
        },
      ],
    },
    diagrams: [
      {
        id: 'diag-cicd-canary',
        title: 'CI/CD Pipeline + Automated Canary Rollout & Expand-Contract DB Pattern',
        caption: 'Automated quality gates build once (immutable image), roll out progressively, and auto-abort if error SLO trips.',
        mermaid: `flowchart LR
  PR["PR Merge"] --> CI["CI: Build + Unit/Int Tests + SAST + Docker Push (SHA)"]
  CI --> STG["Staging + Smoke Tests"]
  STG --> DB["Expand DB Migration (Additive Only)"]
  DB --> C5["Canary 5% Traffic (10m SLO Watch)"]
  C5 -->|"5xx < 0.1% & p99 OK"| C50["50% -> 100% Rollout"]
  C5 -.->|"SLO Breach"| RB["Auto Rollback -> vPrev"]`,
        keyInsights: [
          'Build your artifact ONCE in CI and promote the exact immutable image digest from Staging → Production (never rebuild per environment!).',
        ],
      },
    ],
    codeComparisons: [
      {
        id: 'cc-cicd-migration',
        scenario: 'Renaming SQL column `Name` → `FullName` with zero downtime',
        junior: {
          title: 'Destructive Single-Step Rename Migration',
          language: 'sql',
          code: `-- Runs automatically on app startup during Rolling Update!
-- Every still-running v1 pod IMMEDIATELY crashes with "Invalid column name 'Name'"!
EXEC sp_rename 'Users.Name', 'FullName', 'COLUMN';`,
          complexityOrImpact: 'Immediate HTTP 500 outage during deployment · Hard rollback',
          annotations: ['Never run destructive migrations inside app startup `Database.Migrate()`.'],
        },
        senior: {
          title: 'Phase 1 Expand Migration (Backward Compatible with v1 & v2)',
          language: 'sql',
          code: `-- Release 1 (Expand): pure additive nullable column — v1 keeps working!
ALTER TABLE Users ADD FullName NVARCHAR(200) NULL;

-- Release 2 (Code): dual-write Name + FullName; run batched background backfill:
-- UPDATE TOP (5000) Users SET FullName = Name WHERE FullName IS NULL;

-- Release 3 (Code): read solely from FullName
-- Release 4 (Contract): drop old column ONLY after v1/v2 are fully retired`,
          complexityOrImpact: 'Zero downtime · Safe instant rollback at every phase',
          annotations: ['Run migrations as a dedicated CI/CD step before flipping traffic, never on pod boot race.'],
        },
        keyTakeaway:
          'Never rebuild images per env, never run breaking schema changes on pod boot, and use Expand-Contract + Feature Flags for fearless rollbacks.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '75 sec',
      directAnswer:
        'For zero-downtime CI/CD in Azure DevOps or GitHub Actions, I build one immutable SHA-tagged image, gate deploys on tests and scans, roll out via Canary/Blue-Green with automated SLO rollbacks, and keep DB migrations additive using Expand-Contract.',
      underTheHood:
        'Because v1 and v2 pods share the same DB during Rolling or Canary transitions, destructive renames/drops break live traffic immediately. Splitting changes into Expand → Dual-Write/Backfill → Switch Reads → Contract keeps every step independently reversible.',
      tradeOff:
        'Blue-Green gives instant rollback simplicity at 2× temporary compute cost; Canary minimizes real-user blast radius with extra traffic-splitting observability; Expand-Contract takes multiple releases for safety instead of one quick alter.',
      resumeExample: {
        project: 'Enterprise CI/CD & Production Releases',
        story:
          'Pairing automated PR checks, immutable container tags, and backward-compatible SQL scripts eliminates stressful late-night maintenance windows and lets teams deploy multiple times a day safely.',
      },
    },
    trapQuestions: [
      {
        id: 'trap-cicd-1',
        question: 'Why is calling `dbContext.Database.Migrate()` inside `Program.cs` startup dangerous in Kubernetes?',
        interviewerIntent: 'Multi-pod startup race diagnosis.',
        winningAnswer:
          'When 6 pods start simultaneously, all 6 race to acquire migration locks and apply DDL — causing startup timeouts, deadlocks, or breaking old v1 pods mid-rollout. Run migrations as an isolated CI/CD job or pre-deploy init step instead.',
        redFlag: 'Thinking EF Core auto-migration on boot is production best practice.',
      },
      {
        id: 'trap-cicd-2',
        question: 'If you roll back a Blue-Green switch after 20 minutes of Green taking orders, what subtle problem remains?',
        interviewerIntent: 'Stateful rollback thinking.',
        winningAnswer:
          'Stateless code rolled back cleanly, BUT data written by Green into the shared database stays there (possibly in new schema formats). Blue must understand any data written by Green — another reason additive migrations and feature flags matter.',
        redFlag: 'Assuming flipping a load balancer undoes database writes.',
      },
      {
        id: 'trap-cicd-3',
        question: 'What is the single best reason to adopt Feature Flags alongside Canary deployments?',
        interviewerIntent: 'Decoupling deploy vs release.',
        winningAnswer:
          'Canary validates overall service health; Feature Flags let you instantly disable ONE broken business feature (or enable it only for internal beta users) in seconds without redeploying the entire service.',
        redFlag: 'Treating git branches as long-lived feature toggles.',
      },
    ],
  },
];
