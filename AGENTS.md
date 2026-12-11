# Shared Standards Pack — AGENTS.md

This repository is a **platform-owned Shared Standards Pack** for Grok Build. It is the canonical source of Rules, agent prompt templates, and indexing guidance. A **Shared Standards Bot** (see `standards-bot/`) loads **this pack** while operating on **other** monorepos (for example Medusa)—it does not require each product team to fork the pack.

## Intent

- One standards source for many consumer repos.
- Keep adoption cheap: consumers add a thin `standards-ref.yaml` (preferred) or selectively copy files; avoid full forks.
- Automate PR standards review and routine tasks via the platform bot; keep personal Grok Bots optional for continuity.
- Stay demo-friendly with a small service slice under `examples/sample-service/`.

## Model guidance

For complex design, multi-file refactors, triage across unclear requirements, or standards reviews that need judgment, prefer **Grok 4.7**. Use a lighter/faster model only for narrow, well-scoped edits where the Rules already constrain the outcome.

## How agents should use codebase context

1. **Read this pack first** — `AGENTS.md`, `rules/`, and any ADR that touches the change area. When the bot injected `standards/`, read that tree.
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
| `standards-bot/` | Agent SDK sample: pack as standards source → consumer as work target |
| `templates/` | Copyable `AGENTS.md`, instance config, `standards-ref.yaml` |
| `docs/consumer-adoption.md` | How consumers point at this pack |
| `examples/sample-service/` | Tiny monorepo slice to exercise Rules/agents |
| `adrs/` | Architecture Decision Records |

## Continuity

- **Platform bot** — persistent shared layer; loads this pack for reviews and routine automation on consumer repos.
- **Personal Grok Bot** — optional per engineer for session memory. Useful glue; never a substitute for pack Rules.

## Adopting elsewhere

Prefer a remote reference: copy `templates/standards-ref.yaml` into the consumer root and point the bot at this pack (`STANDARDS_PACK_ROOT` / `pack_ref`). See `docs/consumer-adoption.md` and the root `README.md`. Selective copy of `rules/` + `agents/` remains valid when no bot host is available.
