# PrepHub — 0 → 25+ LPA Engineering Prep Platform

A self-contained interactive study workspace built with React, TypeScript, and Vite for structured interview preparation—from `0 → 1` foundations up to `25+ LPA` backend, AI/agentic workflows, system design, and DSA patterns.

## What's Inside
- **Difficulty-Tagged Curriculum:** `Beginner`, `Intermediate`, and `Advanced / 25+ LPA` tracks across core engineering topics.
- **DSA Hub:** Dual **Pattern-Wise** and **Topic-Wise** views with visual mental models, practice links (LeetCode / GFG / CodeStudio), and curated video references.
- **Stack & Systems Coverage:**
  - Backend & APIs (C#, ASP.NET Core, EF Core, auth/RBAC, SQL Server indexing)
  - Python internals & automation workflows
  - Frontend (React, TypeScript, state & routing)
  - AI / LLM systems (RAG, LangGraph, agentic loops, evaluation)
  - System design, caching, queues, and cloud fundamentals
- **Interactive Review Tools:** Architecture diagrams, interview answer framing, and project defense notes.

## Local Setup
```bash
npm install
npm run dev
```

Production build check:
```bash
npm run build
npm run preview
```

## Deployment (GitHub Actions + GitHub Pages)
Pushes to `main` trigger `.github/workflows/deploy.yml`, which installs dependencies, runs `npm run build`, uploads `./dist`, and publishes to GitHub Pages.

- **Repository:** https://github.com/panditajay73/prephub
- **Vite Base Path Note:** If hosting under `/prephub/`, configure `base: '/prephub/'` in `vite.config.ts`.

## Credits
Built and maintained by **Ajay Pandey**.
