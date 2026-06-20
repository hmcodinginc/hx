# HX

**HX** is HM Coding's personal AI Operating System — a persistent executive assistant with memory, projects, tasks, knowledge, and local AI inference.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Supabase (auth + Postgres)
- Ollama (local Qwen)
- Vercel (deployment)

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Add your Supabase URL and anon key.

### 3. Apply database schema

Run the migration in `supabase/migrations/001_initial_schema.sql` against your Supabase project (SQL Editor or Supabase CLI).

### 4. Start Ollama

```bash
ollama pull qwen2.5
ollama serve
```

Enable CORS for browser access:

```bash
# Windows (PowerShell)
$env:OLLAMA_ORIGINS="*"
ollama serve
```

### 5. Run dev server

```bash
npm run dev
```

## Architecture additions (approved)

### Activity Log

`activity_logs` table tracks important changes (project updates, task completion, decision supersession, relationship changes) for future timeline views.

### Memory Pins

`pinned` boolean on constraints, founder priorities, decisions, knowledge items, projects, and organizations. Pinned memories always receive ranking priority.

### Memory Provenance

`source` field (`manual` | `chat` | `import` | `system`) on major memory records so HX can explain where information originated.

## Project structure

```
src/
├── app/           # Router, layout, providers
├── features/      # Feature modules (vertical slices)
├── lib/           # Supabase, Ollama, memory, relationships
├── components/    # Shared UI
├── hooks/         # Cross-feature hooks
└── types/         # Domain TypeScript types
```

## Roadmap

| Phase | Focus |
|-------|-------|
| 0 | Foundation (this scaffold) |
| 1 | Founder context + constraints |
| 2 | Projects, tasks, people, knowledge, relationships |
| 3 | Ollama chat + memory context builder |
| 4 | Polish + deploy |
| 5 | Voice, semantic search, auto-extraction |

## Build

```bash
npm run build
```

## Single user

HX MVP is designed for one founder. Disable public signup in Supabase and create the founder account manually.
