# ADR-0004: Main-follow pack updates + dual personal-bot create paths

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** Platform / Shared Standards sample maintainers
- **Relates to:** ADR-0002 (remote reference), ADR-0003 (per-developer bot)

## Context

ADR-0003 made bots per-developer while the pack stays shared. Onboarding still needed two clarifications:

1. **How pack updates reach a personal bot** — pinned refs are precise but noisy for day-to-day work; developers asked for a simpler default.
2. **How to get a bot** — some engineers want a one-command scaffold; others already have a Grok Bot and want a starter-prompt checklist against this pack.

## Decision

1. **Main-follow default** — `pack_ref: main` and durable pack checkouts on `main` are the recommended default. The bot host refreshes with `git pull` (or equivalent). Updates appear on subsequent loads/turns, not as magic-live mid-turn rewrites. Pinning tags/SHAs remains documented for freezes.
2. **Dual create paths**
   - **A.** `docs/bootstrap-dev-bot.md` — durable checklist an *existing* bot can follow when given a starter prompt (“read this file and set up against the pack on main”). **Primary** for Cursor-hosted bots with trusted account identity (see ADR-0005).
   - **B.** `packages/create-standards-bot` — optional local `npx` scaffold from `standards-bot/` (self-host / template copy); defaults to main-follow; prints local login + consumer-repo next steps (Agent SDK 0.7.9).
3. Keep the pack shared and bots personal. Do not ship a fake Cursor UI or a shared org bot service.

## Consequences

### Positive

- Lower onboarding friction (follow `main`, pull when ready)
- Two clear entry points without forking the pack
- Explicit non-goals (no live Rules API, no shared bot, no fake UI)

### Negative / risks

- Developers on `main` can see pack churn; mitigated by optional pins and pull discipline
- Ephemeral clones from the create tool must be replaced with a durable `STANDARDS_PACK_ROOT`

### Follow-ups

- Optional publish of `create-standards-bot` to npm when the sample graduates
- Optional CI in consumers that asserts `pack_ref` resolves
