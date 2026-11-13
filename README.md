# web

React test client for the `chat` service, styled after the real app's Figma redesign
(`../../toponelogic/figma-overview.md`, screenshots in `../../figma-shots/`). This is **not**
the production app — `toponelogic.com`/`app.toponelogic.com` is a separate, much larger
codebase behind login that this repo has no access to. The goal here is only: drive the
chat API we built (`api/chat/openapi.yaml`) through a UI that looks like the real thing,
instead of curl or Swagger.

## What it ported from the design

- Wordmark, top nav, orange brand color (`#ea580c`) and the orange→pink gradient CTA
- Sidebar (AI Copilot history + a decorative tool list)
- The "while it works" step checklist (✓ / spinner / ✕) with a chip for the tool name and
  its arguments, matching `figma-shots/F1-AI-Copilot/002_AI-Copilot-answering.png`
- The home state's "Ask about any stock or the market" prompt + suggestion chips
- Light/dark theme toggle (footer had a "Light" control in the Figma; here it actually
  switches `:root[data-theme]`, persisted in `localStorage`)

Scoped down from the full product to what this chat service's two tools actually do
(daily candles + coverage) — no charts, portfolio, screener, etc.

## Structure

```
src/
  lib/
    types.ts        types mirroring api/chat/openapi.yaml (hand-written; no generator wired up)
    api.ts           fetch helpers + sendMessage(), an async generator over the SSE stream
    groupMessages.ts regroups the flat message log into per-turn {user, toolCalls, answer}
    useChat.ts       the one stateful hook: models, conversations, active turn, send/stop
  components/
    Logo, TopNav, Sidebar, ModelPicker, Composer   chrome
    ToolTimeline      the step checklist (click a row to see the raw tool result)
    TurnView          one question + its answer; same component for history and a live turn
    EmptyState
  App.tsx
```

`useChat` is the only piece of state management; components are otherwise presentational.
A live turn and a finished one render through the same `TurnView`/`ToolTimeline`, so the UI
doesn't visibly change the moment a stream finishes — `useChat` just re-fetches the
conversation from the server once `done`/`error` arrives, to pick up exactly what got stored.

## Run

Needs the `chat` service reachable and CORS-enabled for this origin (see below).

```bash
cp .env.example .env.local   # VITE_CHAT_API_URL, default http://localhost:8082
npm install
npm run dev                  # http://localhost:5173
```

Build: `npm run build` (runs `tsc -b` first). Lint: `npm run lint` (oxlint).

### CORS

`chat` didn't allow cross-origin browser requests before this client existed. It now has
`internal/adapter/in/http/middleware/cors.go`, controlled by `chat`'s `CORS_ORIGINS` env var
(comma-separated origins, `*` for any — there are no cookies/credentials involved, so a
wildcard leaks nothing). For local dev:

```bash
# in chat/.env
CORS_ORIGINS=http://localhost:5173
```

### Trying it without an LLM key

`chat` has `LLM_PROVIDER=fake`, which runs a scripted/heuristic LLM instead of calling out
(see `chat/internal/adapter/out/llm/fake`). It always calls the first tool with empty
arguments then summarizes whatever comes back — enough to exercise the whole UI (streaming,
the tool checklist, error rendering) without a FreeLLMAPI key or burning quota.

```bash
LLM_PROVIDER=fake make chat   # from the top1logic/ workspace
```

## Not done

- No generated API client (api/chat has no `oapigen/client`, unlike `api/market`); types in
  `lib/types.ts` are hand-written and will drift silently if the contract changes.
- No tests. This is a throwaway test harness, not a second real consumer.
- No routing — everything lives on `/`.
