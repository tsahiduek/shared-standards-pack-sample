# Shared Standards Pack — AGENTS.md

This repository is a **platform-owned Shared Standards Pack** for Grok Build. It is the canonical **shared** source of Rules, agent prompt templates, and indexing guidance. Developers each run a **personal** Grok Bot that loads **this pack** while operating on **other** monorepos (for example Medusa)—product teams do not need to fork the pack.

**Primary:** Cursor-**hosted** personal bot with **trusted Cursor account identity** and channel OAuth. Bootstrap via the starter prompt in `docs/bootstrap-dev-bot.md`. Do **not** ask for `CURSOR_API_KEY`, `agent-sdk login`, or a local Node install on that path.

**Optional:** local Agent SDK / self-host from `standards-bot/` (`login` or API key) only when the developer deliberately self-hosts.

## Intent

- One standards source for many consumer repos (the pack is shared).
- Keep adoption cheap: consumers add a thin `standards-ref.yaml` with `pack_ref: main` (preferred) or selectively copy files; avoid full forks.
- Each developer may use their own hosted bot (or optional local template instance) for PR review, routine tasks, and continuity; there is no shared org bot service.
- Stay demo-friendly with a small service slice under `examples/sample-service/`.

## Model guidance

For complex design, multi-file refactors, triage across unclear requirements, or standards reviews that need judgment, prefer **Grok 4.7**. Use a lighter/faster model only for narrow, well-scoped edits where the Rules already constrain the outcome.

## How agents should use codebase context

1. **Read this pack first** — `AGENTS.md`, `rules/`, and any ADR that touches the change area. When a bot injected `standards/`, read that tree.
2. **Know the work target** — consumer monorepo code (PR diff or checkout) is separate from the pack; do not invent consumer-local Rules that contradict the pack.
3. **Index before editing** — search the relevant service slice so you do not invent APIs or paths that already exist.
4. **Prefer pack Rules over improvisation** — if a Rule forbids casual edits under `legacy/` or `generated/`, stop and ask; do not “just fix” generated output.
5. **Keep changes local** — touch only what the task requires; leave unrelated services and generated artifacts alone.
6. **Cite evidence** — when triaging or reviewing, point at concrete files, symbols, and Rule names from this pack.
7. **Hosted-first onboarding** — when bootstrapping a developer’s bot from this pack, follow the **hosted** checklist in `docs/bootstrap-dev-bot.md` unless they explicitly asked for local self-host.

## Pack layout

| Path | Role |
|------|------|
| `rules/` | Team Rules (logging/errors, protected paths, Crowdin translations, …) |
| `agents/` | Cloud Agent prompt templates |
| `standards-bot/` | **Per-developer** Agent SDK template (hosted deploy or optional local; includes `memoryHook` + GitHub `standards/` adapter) |
| `packages/create-standards-bot/` | Optional local `npx` scaffold (self-host) |
| `docs/create-your-bot.md` | Create paths: hosted primary, local optional |
| `docs/bootstrap-dev-bot.md` | Hosted starter-prompt checklist for an *existing* bot |
| `docs/following-pack-main.md` | How main-follow / pack refresh works |
| `templates/` | Copyable `AGENTS.md`, instance config, `standards-ref.yaml` |
| `docs/consumer-adoption.md` | How consumers point at this pack (`pack_ref: main`) |
| `examples/sample-service/` | Tiny monorepo slice to exercise Rules/bots |
| `adrs/` | Architecture Decision Records |

## Continuity

- **Pack** — shared org Rules and templates on `main`.
- **Personal Grok Bot** — each developer’s hosted instance (primary) or local self-host (optional); credentials and session continuity are personal. Never a substitute for pack Rules; never a single shared org bot.

## Adopting elsewhere

Prefer a remote reference on **`main`**: copy `templates/standards-ref.yaml` into the consumer root (`pack_ref: main`). Point the personal **hosted** bot at pack `main` (mount / injection / `STANDARDS_PACK_ROOT` as the host provides). Bootstrap with `docs/bootstrap-dev-bot.md`. Optional local create: `packages/create-standards-bot`. See `docs/following-pack-main.md`, `docs/create-your-bot.md`, `docs/consumer-adoption.md`, and the root `README.md`. Selective copy of `rules/` + `agents/` remains valid when no personal bot is in use yet.
