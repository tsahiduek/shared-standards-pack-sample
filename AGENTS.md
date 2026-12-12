# Shared Standards Pack — AGENTS.md

This repository is a **platform-owned Shared Standards Pack** for Grok Build. It is the canonical **shared** source of Rules, agent prompt templates, and indexing guidance. Developers each instantiate a **personal** Grok Bot from `standards-bot/` (their credentials and continuity) that loads **this pack** while operating on **other** monorepos (for example Medusa)—product teams do not need to fork the pack.

## Intent

- One standards source for many consumer repos (the pack is shared).
- Keep adoption cheap: consumers add a thin `standards-ref.yaml` (preferred) or selectively copy files; avoid full forks.
- Each developer may create their own bot from the template for PR review, routine tasks, and continuity; there is no shared org bot service.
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

## Pack layout

| Path | Role |
|------|------|
| `rules/` | Team Rules (logging/errors, protected paths, …) |
| `agents/` | Cloud Agent prompt templates |
| `standards-bot/` | **Per-developer** Agent SDK template (scaffold/copy → personal bot) |
| `packages/create-standards-bot/` | `npx` scaffold for a personal bot (main-follow default) |
| `docs/create-your-bot.md` | Create paths: npx, bootstrap, manual |
| `docs/bootstrap-dev-bot.md` | Starter-prompt checklist for an *existing* bot |
| `docs/following-pack-main.md` | How main-follow / pack refresh works |
| `templates/` | Copyable `AGENTS.md`, instance config, `standards-ref.yaml` |
| `docs/consumer-adoption.md` | How consumers point at this pack (`pack_ref: main`) |
| `examples/sample-service/` | Tiny monorepo slice to exercise Rules/bots |
| `adrs/` | Architecture Decision Records |

## Continuity

- **Pack** — shared org Rules and templates.
- **Personal Grok Bot** — each developer’s instance from `standards-bot/`; credentials and session continuity are personal. Never a substitute for pack Rules; never a single shared org bot.

## Adopting elsewhere

Prefer a remote reference on **`main`**: copy `templates/standards-ref.yaml` into the consumer root (`pack_ref: main`) and point personal bots at a pack checkout (`STANDARDS_PACK_ROOT`). Create via `packages/create-standards-bot` or bootstrap an existing bot with `docs/bootstrap-dev-bot.md`. See `docs/following-pack-main.md`, `docs/create-your-bot.md`, `docs/consumer-adoption.md`, and the root `README.md`. Selective copy of `rules/` + `agents/` remains valid when no personal bot is in use yet.
