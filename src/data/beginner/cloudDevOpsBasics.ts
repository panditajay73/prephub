import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const CLOUD_DEVOPS_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'linux-terminal-basics',
    moduleId: 'm6-cloud',
    title: 'Linux & Terminal Basics (Shell, Permissions, Env Vars & `curl`)',
    subtitle:
      'Navigate servers confidently using `ls`, `cd`, `grep`, `cat`, `tail`, `curl`, file permissions, pipes, and environment variables.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['linux', 'bash', 'terminal', 'grep', 'curl', 'permissions'],
    tldr: {
      metric: 'Pipe `|` chains tiny tools cleanly',
      useCase: 'Debugging containers, logs, CI runners & servers',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Almost every Docker container, CI/CD runner, and cloud VM runs Linux. A handful of CLI commands let you inspect files (`ls`, `cat`, `tail`), search logs (`grep`), test APIs (`curl`), manage permissions (`chmod`), and configure secrets (`env`).',
      whyItMatters:
        'Production debugging happens inside SSH terminals and container logs—not GUI file explorers. Comfortable CLI fluency makes you dramatically faster during outages and interviews.',
      keyTakeaway:
        'Compose small commands with pipes (`|`) and redirection (`>`), inspect live logs with `tail -f`, and never run app processes as `root`.',
    },
    stepFlow: {
      title: 'First 4 Commands During Any Production Incident',
      steps: [
        { step: 'Step 1', title: 'Locate & Check', detail: '`ls -la` & `pwd` confirm where you are and who owns config files.' },
        { step: 'Step 2', title: 'Search Logs', detail: '`grep -i "error" app.log | tail -n 50` finds recent failures fast.' },
        { step: 'Step 3', title: 'Probe Health', detail: '`curl -i http://localhost:5000/health` checks HTTP status directly.' },
        { step: 'Step 4', title: 'Inspect Env/Ports', detail: '`env | grep APP_` and `ss -tulpn` confirm config & listening ports.' },
      ],
    },
    comparison: {
      title: 'Common Linux Permission Modes (`chmod`)',
      optionALabel: '755 / 644 (Standard Safe)',
      optionBLabel: '777 (Dangerous Anti-Pattern)',
      rows: [
        { criterion: 'Meaning (r=4, w=2, x=1)', optionA: '`755`: Owner rwx, group/others r-x. `644`: Owner rw-, others r--.', optionB: 'Everyone on the machine can read, edit, and execute!' },
        { criterion: 'Best For', optionA: '`644` for config/text files; `755` for scripts & dirs.', optionB: 'Never use in production—fails security audits immediately.' },
        { criterion: 'SSH Keys', optionA: '`600` on `~/.ssh/id_ed25519` (strict owner only).', optionB: 'SSH refuses to use keys with loose permissions.' },
        { criterion: 'Env Secrets', optionA: 'Inject at runtime via secret manager / env vars.', optionB: 'Never hardcode secrets in scripts or Dockerfiles.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of Unix pipes (`|`) like a conveyor belt: the output printed by command 1 flows straight into the input of command 2 (`cat log | grep ERROR | wc -l`).',
      coreSyntax: 'grep -rn "timeout" ./logs | tail -n 20',
      commonMistake:
        'Fixing a permission denied error by blindly running `chmod -R 777 .` instead of setting the right owner (`chown`) or minimal mode (`755`/`644`).',
    },
    theory: {
      summary:
        'Mastering 10 core commands covers 90% of day-to-day Linux work: `pwd`, `ls -la`, `cd`, `cat`/`less`, `tail -f`, `grep`, `find`, `chmod`, `curl`, and `ps`/`ss`.',
      sections: [
        {
          heading: 'Understanding `stdout`, `stderr`, and Exit Codes',
          content: 'Every Linux command finishes with an integer exit code: **`0` = success**, non-zero (`1`, `127`, `137`) = failure. CI/CD pipelines fail a step the instant a command returns non-zero.',
          bulletPoints: [
            '`>` overwrites a file; `>>` appends; `2>&1` merges stderr into stdout.',
            '`&&` runs the next command **only if** the previous succeeded.',
          ],
        },
        {
          heading: 'Environment Variables & Configuration',
          content: 'Follow the 12-Factor App rule: store config that differs between Dev/Staging/Prod (DB URLs, API keys, feature flags) in environment variables, read via `export KEY=value` locally or secret stores in the cloud.',
        },
      ],
    },
    diagrams: [
      {
        id: 'linux-pipe-diagram',
        title: 'Unix Pipe Data Flow',
        caption: 'Chain small single-purpose tools to analyze gigabytes of logs without opening an editor.',
        mermaid: `flowchart LR
  LOG["app.log (2 GB)"] -->|"stream"| G["grep '500 Internal'"]
  G -->|"matching lines"| C["wc -l (count)"]
  C --> OUT["Result: 42 errors"]`,
        keyInsights: [
          'Avoid loading giant log files into `cat` directly—use `less`, `tail -n`, or `grep`.',
          'Exit code `137` in Docker/K8s almost always means **OOMKilled** (ran out of memory).',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Reading `-rwxr-xr--` in `ls -la`',
      analogy: 'Three 3-letter slots: **You** (owner) · **Your team** (group) · **Everyone else** (others).',
      steps: [
        'First char `-` = regular file (`d` = directory).',
        'Chars 2–4 `rwx` = owner can Read (4) + Write (2) + Execute (1) = **7**.',
        'Chars 5–7 `r-x` = group can Read (4) + Execute (1) = **5**.',
        'Chars 8–10 `r--` = others can Read (4) = **4** → numeric mode is **`754`**.',
      ],
    },
    codeComparisons: [
      {
        id: 'linux-log-debug',
        scenario: 'Finding recent HTTP 500 errors and verifying an API endpoint',
        junior: {
          title: 'Junior / Opens Huge File & Uses chmod 777',
          language: 'bash',
          complexityOrImpact: 'Slow · Security violation',
          code: `cat huge-production.log   # floods terminal with millions of lines
chmod 777 deploy.sh       # gives everyone write access!`,
          annotations: [
            '`cat` on gigabyte files hangs SSH terminals.',
            '`chmod 777` exposes executable scripts to tampering.',
          ],
        },
        senior: {
          title: 'Senior / Filtered Pipe, Safe Mode & Curl Status Check',
          language: 'bash',
          complexityOrImpact: 'Instant answer · Least-privilege safe',
          code: `# Last 25 errors with line numbers, case-insensitive
grep -inE "500|exception" app.log | tail -n 25

# Check endpoint headers + status code cleanly
curl -fsS -o /dev/null -w "%{http_code}\n" http://localhost:5000/health

# Minimal executable permission for owner & group read/exec
chmod 755 deploy.sh`,
          annotations: [
            '`curl -f` returns non-zero on HTTP 4xx/5xx—great for Docker health checks.',
            '`grep | tail` isolates the exact issue in milliseconds.',
          ],
        },
        keyTakeaway: 'Use `grep | tail` for fast log triage, `curl -fsS` for health checks, and least-privilege `755`/`644` permissions.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Linux fundamentals boil down to navigating files, composing small tools via pipes (`grep`, `tail`, `wc`), testing HTTP with `curl`, honoring least-privilege permissions (`644`/`755`), and injecting config via environment variables.',
      underTheHood:
        'Each process inherits `stdin`, `stdout`, `stderr`, and its environment map from its parent. Pipes connect one process’s `stdout` directly to the next’s `stdin` via an in-memory kernel buffer.',
      tradeOff:
        'Shell one-liners are unbeatable for fast triage on live containers; once logic exceeds ~30 lines with complex branching, move it to Python for readability and tests.',
      resumeExample: {
        project: 'Containerized Backend Operations',
        story:
          'Standardized container startup scripts to run as non-root with `644`/`755` permissions and added `curl -f` readiness checks wired to CI/CD smoke tests.',
      },
    },
    trapQuestions: [
      {
        id: 'linux-trap-1',
        question: 'Your Docker container suddenly exited with code `137`—what does that almost always mean?',
        interviewerIntent: 'Classic Linux/K8s ops question.',
        winningAnswer:
          'Exit code `137` = `128 + 9 (SIGKILL)`. In Docker/Kubernetes, the kernel OOM Killer sends `SIGKILL` when a container exceeds its memory limit—so inspect memory usage and heap limits first.',
        redFlag: 'Assuming `137` is a syntax error in the app.',
      },
      {
        id: 'linux-trap-2',
        question: 'Why does `chmod 777` raise a security flag in code reviews?',
        interviewerIntent: 'Checks security hygiene.',
        winningAnswer:
          'It lets **any** user or compromised process on the host read, modify, and execute the file—allowing privilege escalation or tampering. Grant only minimal permissions (`644` files, `755` scripts, `600` private keys).',
        redFlag: 'Treating `chmod 777` as a normal fix for permission errors.',
      },
    ],
    videoResources: [
      { title: 'Linux Command Line Full Course', channel: 'freeCodeCamp / NetworkChuck', url: yt('freeCodeCamp Linux command line beginners'), duration: '1h 30m', popularityRank: 1, viewsEstimate: '2.8M+ views', level: 'Beginner' },
      { title: 'grep, Pipes & Log Debugging Essentials', channel: 'Fireship / LearnLinuxTV', url: yt('Linux grep pipe tail curl tutorial'), duration: '14 min', popularityRank: 2, viewsEstimate: '700K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'git-fundamentals',
    moduleId: 'm6-cloud',
    title: 'Git Fundamentals (4 Areas, Branch, Merge vs Rebase)',
    subtitle:
      'Visualize Working Tree → Staging → Local Repo → Remote Repo, and master `clone`, `branch`, `commit`, `merge`, and `rebase`.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['git', 'github', 'branching', 'merge', 'rebase', 'version-control'],
    tldr: {
      metric: '4 areas: Working → Stage → Local → Remote',
      useCase: 'Safe collaboration, PRs & clean history',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Git tracks snapshots (commits) across four zones: your **Working Tree** (edited files), **Staging Area** (`git add`), **Local Repo** (`git commit`), and **Remote Repo** like GitHub (`git push` / `git pull`).',
      whyItMatters:
        'Every engineering team uses Git daily; knowing `merge` vs `rebase` and how to avoid pushing secrets or `node_modules/` prevents real team disasters.',
      keyTakeaway:
        'Never rewrite (rebase/force-push) **shared** branches like `main`; merge cleanly or rebase only your own private feature branch.',
    },
    stepFlow: {
      title: 'The 4-Area Git Lifecycle',
      steps: [
        { step: 'Area 1', title: 'Working Tree', detail: 'Files you edit on disk right now (`git status` / `git diff`).' },
        { step: 'Area 2', title: 'Staging (Index)', detail: '`git add <file>` selects exact changes for the next snapshot.' },
        { step: 'Area 3', title: 'Local Repo', detail: '`git commit -m "..."` saves an immutable commit hash locally.' },
        { step: 'Area 4', title: 'Remote (GitHub)', detail: '`git push origin <branch>` publishes commits for PR review.' },
      ],
    },
    comparison: {
      title: '`git merge` vs `git rebase`',
      optionALabel: 'git merge',
      optionBLabel: 'git rebase',
      rows: [
        { criterion: 'History Shape', optionA: 'Preserves full branching timeline with a merge commit.', optionB: 'Linear history — replays your commits on top of target.' },
        { criterion: 'Rewrites Hashes?', optionA: 'No — existing commit SHAs stay untouched.', optionB: 'YES — creates brand-new commit SHAs!' },
        { criterion: 'Safe on `main`?', optionA: 'YES — safe for shared/protected branches.', optionB: 'NO — never rebase shared branches (breaks teammates).' },
        { criterion: 'Golden Rule', optionA: 'Use when integrating PRs or syncing shared branches.', optionB: 'Use only to tidy your local feature branch before PR.' },
      ],
    },
    foundations: {
      mentalModel:
        'Working Tree is your desk, Staging (`git add`) is putting photos into a box before taping it shut, Commit is sealing and labeling the box, and Push is shipping it to GitHub’s warehouse.',
      coreSyntax: 'git switch -c feat/login && git add -p && git commit -m "feat: add login" && git push -u origin feat/login',
      commonMistake:
        'Committing `node_modules/`, `dist/`, or `.env` because `.gitignore` was created *after* the first `git add -A`!',
    },
    theory: {
      summary:
        'Commits in Git are linked immutable snapshots pointing to their parent commit(s). Branches are tiny movable pointers (`41`-byte text files containing a SHA hash)—which is why creating branches is instant.',
      sections: [
        {
          heading: 'Essential Everyday Workflow',
          content: 'Keep commits focused, descriptive, and small so PR reviews and `git bisect` stay painless.',
          bulletPoints: [
            '`git clone <url>` — download repo + history.',
            '`git switch -c feat/xyz` — create & switch to a feature branch.',
            '`git pull` = `git fetch` (safe download) + `git merge` (integrate).',
            '`git revert <sha>` — safely undo a **pushed** commit by creating a new inverse commit.',
          ],
        },
        {
          heading: 'Adding `.gitignore` First',
          content: 'Always create `.gitignore` before your initial commit. If something slipped in already, run `git rm -r --cached node_modules` to untrack it without deleting local files.',
        },
      ],
    },
    diagrams: [
      {
        id: 'git-four-areas-flow',
        title: 'Git Commands Across the 4 Areas',
        caption: 'Know which command moves snapshots forward and how `fetch` safely previews remote changes.',
        mermaid: `flowchart LR
  WT["Working Tree"] -->|"git add"| ST["Staging Area"]
  ST -->|"git commit"| LR["Local Repo (.git)"]
  LR -->|"git push"| RR["Remote Repo (GitHub)"]
  RR -->|"git fetch"| LR
  RR -->|"git pull (fetch + merge)"| WT`,
        keyInsights: [
          '`git fetch` updates remote-tracking branches (`origin/main`) without touching your working files.',
          'Always check `git status` and `git diff --cached` before committing.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why Rebase on a Shared Branch Breaks Teammates',
      analogy: 'Renumbering pages of a book while someone else is already citing page 42.',
      steps: [
        'You and a teammate both pull commit `A → B`.',
        'You rebase and force-push rewritten `A → B\'` (new SHA hash!).',
        'Your teammate still has `B`, so their next `git pull` duplicates commits and causes painful merge conflicts.',
        'Rule: rebase only unshared local branches; use `git revert` on `main`.',
      ],
    },
    codeComparisons: [
      {
        id: 'git-undo-safe',
        scenario: 'Undoing a bad commit already pushed to shared `main`',
        junior: {
          title: 'Junior / Destructive Force-Push on main',
          language: 'bash',
          complexityOrImpact: 'Breaks teammates’ history · Risks data loss',
          code: `git reset --hard HEAD~1
git push --force origin main  # DANGEROUS on shared branch!`,
          annotations: [
            'Erases shared history and forces every teammate to repair their local repo.',
          ],
        },
        senior: {
          title: 'Senior / Non-Destructive `git revert`',
          language: 'bash',
          complexityOrImpact: 'Safe · Auditable · Zero force push',
          code: `# Check commit hash first
git log -n 3 --oneline

# Create a clean inverse commit and push normally
git revert <bad-commit-sha>
git push origin main`,
          annotations: [
            'Preserves full audit history and lets teammates simply `git pull`.',
          ],
        },
        keyTakeaway: 'Use `git revert` for pushed/shared mistakes; reserve `reset`/`rebase` for local unpushed commits.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Git moves snapshots from Working Tree → Staging (`add`) → Local Repo (`commit`) → Remote (`push`). I work on short-lived feature branches, use `rebase` only to tidy local unpushed history, and use `merge`/`revert` on shared branches like `main`.',
      underTheHood:
        'Commits are immutable content-addressed snapshots linked by SHA-1 hashes, and branches are just lightweight pointers to a commit—so branching is instant and `rebase` works by creating brand-new commit objects.',
      tradeOff:
        '`rebase` yields a clean linear history for easier reading and `bisect`, while `merge` preserves exact branching context without rewriting commit hashes.',
      resumeExample: {
        project: 'Team Git & PR Workflow',
        story:
          'Added `.gitignore` hygiene checks and switched the team from risky direct commits on `main` to protected feature branches with PR review and `git revert` rollbacks.',
      },
    },
    trapQuestions: [
      {
        id: 'git-trap-1',
        question: 'What is the difference between `git fetch` and `git pull`?',
        interviewerIntent: 'Core daily workflow check.',
        winningAnswer:
          '`git fetch` downloads new remote commits into `origin/<branch>` **without** changing your working tree or current branch. `git pull` runs `git fetch` followed by `git merge` (or `rebase`) into your current branch.',
        redFlag: 'Thinking `fetch` and `pull` do the exact same thing.',
      },
      {
        id: 'git-trap-2',
        question: 'If you accidentally committed an API key and then deleted it in a second commit, is the secret safe?',
        interviewerIntent: 'Critical security question.',
        winningAnswer:
          'NO! The key still lives permanently inside the earlier commit in Git history. First **rotate/revoke the key immediately**, then purge it from history if needed.',
        redFlag: 'Assuming deleting the file in a new commit erases it from Git.',
      },
    ],
    videoResources: [
      { title: 'Git and GitHub for Beginners (Crash Course)', channel: 'freeCodeCamp', url: yt('freeCodeCamp Git and GitHub crash course'), duration: '1h', popularityRank: 1, viewsEstimate: '4.6M+ views', level: 'Beginner' },
      { title: 'Git Merge vs Rebase Explained Visually', channel: 'ByteByteGo / Fireship', url: yt('git merge vs rebase explained visually'), duration: '10 min', popularityRank: 2, viewsEstimate: '1.3M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'cloud-regions-vms-containers-cicd',
    moduleId: 'm6-cloud',
    title: 'Cloud Regions, VMs, Containers & CI/CD Explained',
    subtitle:
      'Plain-English comparison of Regions vs Availability Zones, VMs vs Docker containers, and automated CI/CD pipelines.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['cloud', 'regions', 'vm', 'docker', 'containers', 'cicd'],
    tldr: {
      metric: 'Container boots in <1s vs VM ~30–60s',
      useCase: 'Reliable cloud deployments & zero-effort releases',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'Cloud providers group data centers into **Regions** containing isolated **Availability Zones (AZs)**. **VMs** virtualize entire operating systems, **Containers (Docker)** package only your app + runtime sharing the host OS kernel, and **CI/CD** automates build → test → deploy on every push.',
      whyItMatters:
        'Every cloud and DevOps round asks you to pick VMs vs containers, explain why multi-AZ matters for uptime, and sketch a CI/CD pipeline.',
      keyTakeaway:
        'Deploy across 2+ AZs for fault tolerance, ship identical Docker images from dev → prod to end "works on my machine," and automate tests/deploys via CI/CD.',
    },
    stepFlow: {
      title: 'Standard CI/CD Pipeline on Every Push to `main`',
      steps: [
        { step: 'Step 1', title: 'Commit / PR', detail: 'Developer pushes code to GitHub triggering GitHub Actions.' },
        { step: 'Step 2', title: 'CI: Build & Test', detail: 'Installs deps (`npm ci`), type-checks, runs unit tests & lint.' },
        { step: 'Step 3', title: 'Package Artifact', detail: 'Builds immutable Docker image (or static `./dist` bundle).' },
        { step: 'Step 4', title: 'CD: Deploy & Probe', detail: 'Rolls out to Staging/Prod and verifies `/health` before shifting traffic.' },
      ],
    },
    comparison: {
      title: 'Virtual Machines (VMs) vs Containers (Docker)',
      optionALabel: 'Virtual Machine (VM)',
      optionBLabel: 'Container (Docker)',
      rows: [
        { criterion: 'Virtualizes', optionA: 'Hardware via Hypervisor + **full Guest OS** per VM.', optionB: 'OS user-space (app + deps); shares **Host OS kernel**.' },
        { criterion: 'Size & Startup', optionA: 'Gigabytes · ~30–90 seconds to boot.', optionB: 'Tens–hundreds of MB · <1 second to start.' },
        { criterion: 'Isolation', optionA: 'Strongest (separate kernel per tenant).', optionB: 'Lightweight namespace/cgroup isolation.' },
        { criterion: 'When to Use', optionA: 'Legacy OS workloads, strict kernel isolation, running databases/K8s nodes.', optionB: 'Microservices, stateless APIs, CI runners, fast autoscaling.' },
      ],
    },
    foundations: {
      mentalModel:
        'A **VM** is a standalone house (own roof, plumbing, kitchen). A **Container** is an apartment in one building (shares the building’s foundation/kernel, but each unit is isolated and cheap to spin up).',
      coreSyntax: 'docker build -t myapp:1.0 . && docker run -p 8080:8080 myapp:1.0',
      commonMistake:
        'Confusing **Regions** (different cities/countries, e.g. Mumbai vs Singapore) with **Availability Zones** (separate power/cooling buildings inside the *same* region).',
    },
    theory: {
      summary:
        'Modern cloud systems combine three simple pillars: **geographic redundancy** (Regions & AZs), **portable packaging** (Docker containers), and **repeatable automation** (CI/CD pipelines).',
      sections: [
        {
          heading: 'Regions vs Availability Zones (AZs)',
          content: 'Pick the Region closest to your users for low latency and data residency compliance.',
          bulletPoints: [
            '**AZs** sit miles apart inside one Region with ultra-low latency (<2ms) — survive a single data-center power/fire outage.',
            '**Regions** sit in separate cities/countries — survive a regional disaster and serve global users faster.',
          ],
        },
        {
          heading: 'CI vs CD Distinction',
          content: '**CI (Continuous Integration)** automatically builds and tests every PR to catch regressions early. **CD (Continuous Delivery/Deployment)** automates releasing passing artifacts to staging or production.',
        },
      ],
    },
    diagrams: [
      {
        id: 'cloud-region-az-docker',
        title: 'Multi-AZ Region Hosting Containers',
        caption: 'Spreading stateless containers across AZ-1 and AZ-2 keeps the app online if one building loses power.',
        mermaid: `flowchart TD
  R["Cloud Region (e.g., Central India)"] --> LB["Managed Load Balancer"]
  LB --> AZ1["AZ 1: Container A + Primary DB"]
  LB --> AZ2["AZ 2: Container B + Standby DB"]
  AZ1 -.->|"Sync replication"| AZ2`,
        keyInsights: [
          'Multi-AZ protects against data-center failures with <2ms latency overhead.',
          'Multi-Region adds DR protection and lower global latency, but increases cost & replication complexity.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'How One Docker Image Ends "Works on My Machine"',
      analogy: 'Shipping a sealed meal kit with the exact ingredients, pan, and recipe instead of emailing instructions to a different kitchen.',
      steps: [
        'CI builds an immutable image containing Node/Python/.NET runtime + exact locked packages + compiled app.',
        'The same image tag (`myapp:sha-a1b2c3`) runs in Staging and Production.',
        'Zero drift in OS libraries, runtime patch versions, or missing tools between laptop and cloud.',
      ],
    },
    codeComparisons: [
      {
        id: 'cicd-yaml-basics',
        scenario: 'Automating build + deploy instead of manual FTP/laptop uploads',
        junior: {
          title: 'Junior / Manual Laptop Build & Untested Upload',
          language: 'yaml',
          complexityOrImpact: 'Error-prone · No tests · Depends on one laptop',
          code: `# Manual process:
# 1. Run "npm run build" on developer laptop
# 2. Hope TypeScript has no errors
# 3. Zip dist/ and upload manually to server`,
          annotations: [
            'Easy to forget tests, accidentally deploy local uncommitted files, or break prod.',
          ],
        },
        senior: {
          title: 'Senior / Repeatable CI/CD Workflow (GitHub Actions)',
          language: 'yaml',
          complexityOrImpact: 'Reproducible · Tested · Auto-deployed on push',
          code: `name: Build and Deploy
on:
  push:
    branches: ["main"]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v6
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci && npm run build`,
          annotations: [
            '`npm ci` guarantees exact locked dependency versions on a clean runner.',
            'Failing build blocks deployment automatically.',
          ],
        },
        keyTakeaway: 'Build once in a clean CI runner using locked dependencies, verify tests/health, then promote the artifact.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Cloud Regions contain isolated Availability Zones for fault tolerance. VMs emulate full hardware and guest OSes, while containers share the host OS kernel so they start in under a second. CI/CD automates build, test, packaging, and deployment on every push.',
      underTheHood:
        'Docker uses Linux **namespaces** (isolating processes, network, filesystem) and **cgroups** (limiting CPU/RAM) rather than booting a second kernel via hypervisor.',
      tradeOff:
        'Containers shine for stateless microservices and rapid autoscaling; VMs remain ideal when strict kernel-level isolation or legacy OS requirements apply.',
      resumeExample: {
        project: 'GitHub Pages & Container CI/CD',
        story:
          'Automated clean dependency installs (`npm ci`), TypeScript type-checking, production bundling, and deployment via GitHub Actions so every push to `main` deploys reproducibly.',
      },
    },
    trapQuestions: [
      {
        id: 'cloud-trap-1',
        question: 'If you deploy 2 containers on the **same VM** inside 1 AZ, is your service highly available?',
        interviewerIntent: 'Tests real fault-domain thinking.',
        winningAnswer:
          'No! It survives a single app crash, NOT a VM reboot or power outage. True HA spreads replicas across **multiple VMs/nodes in at least 2 Availability Zones**.',
        redFlag: 'Thinking "2 containers = HA."',
      },
      {
        id: 'cloud-trap-2',
        question: 'Why run `npm ci` instead of `npm install` inside CI/CD pipelines?',
        interviewerIntent: 'Checks reproducible build knowledge.',
        winningAnswer:
          '`npm ci` deletes `node_modules` and installs strictly what is locked in `package-lock.json` (failing if out of sync), making CI builds faster, deterministic, and safer.',
        redFlag: 'Thinking they are identical.',
      },
    ],
    videoResources: [
      { title: 'Docker Explained in 100 Seconds / Crash Course', channel: 'Fireship / TechWorld with Nana', url: yt('TechWorld with Nana Docker tutorial beginners'), duration: '1h', popularityRank: 1, viewsEstimate: '3.1M+ views', level: 'Beginner' },
      { title: 'CI/CD Pipeline Explained Simply', channel: 'TechWorld with Nana / ByteByteGo', url: yt('CI CD pipeline explained beginners'), duration: '14 min', popularityRank: 2, viewsEstimate: '1.8M+ views', level: 'Beginner' },
      { title: 'Cloud Regions vs Availability Zones', channel: 'AWS / ByteByteGo', url: yt('cloud regions vs availability zones explained'), duration: '9 min', popularityRank: 3, viewsEstimate: '650K+ views', level: 'Beginner' },
    ],
  },
];
