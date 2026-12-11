# Shared Standards Pack — AGENTS.md

This repository is a **lightweight, shareable standards pack** for Grok Build. It shows how a team can keep consistent engineering standards in version control—Rules, agent prompt templates, and indexing guidance—so other teams can copy the pack into their own monorepo without depending on a heavy shared runtime.

## Intent

- Give agents and humans the same source of truth for coding standards.
- Keep adoption cheap: copy or vendor this pack; do not require a platform service.
- Stay demo-friendly and realistic for a large monorepo (for example, a creative-cloud / Photoshop-style service slice).

## Model guidance

For complex design, multi-file refactors, triage across unclear requirements, or standards reviews that need judgment, prefer **Grok 4.7**. Use a lighter/faster model only for narrow, well-scoped edits where the Rules already constrain the outcome.

## How agents should use codebase context

1. **Read this pack first** — `AGENTS.md`, `rules/`, and any ADR that touches the change area.
2. **Index before editing** — search the relevant service slice (see `examples/sample-service/` for the shape) so you do not invent APIs or paths that already exist.
3. **Prefer pack Rules over improvisation** — if a Rule forbids casual edits under `legacy/` or `generated/`, stop and ask; do not “just fix” generated output.
4. **Keep changes local** — touch only what the task requires; leave unrelated services and generated artifacts alone.
5. **Cite evidence** — when triaging or reviewing, point at concrete files, symbols, and Rule names from this pack.

## Pack layout

| Path | Role |
|------|------|
| `rules/` | Team Rules (logging/errors, protected paths, …) |
| `agents/` | Cloud Agent prompt templates |
| `templates/` | Copyable `AGENTS.md` + instance config |
| `examples/sample-service/` | Tiny monorepo slice to exercise Rules/agents |
| `adrs/` | Architecture Decision Records |

## Continuity

Engineers can later add a personal Grok Bot on top of this pack for session continuity. The pack itself stays portable: Rules and templates travel with the repo; the bot is optional personal glue, not a shared runtime dependency.

## Adopting elsewhere

Copy `rules/`, `agents/`, `templates/AGENTS.md`, and `adrs/` into the target monorepo (or subtree). Point Cloud Agents at the prompt templates under `agents/`. Adjust `templates/instance-config.yaml` for your service roots and protected paths. See the root `README.md` for quick-start steps.
