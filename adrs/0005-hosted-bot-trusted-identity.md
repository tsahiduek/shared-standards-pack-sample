# ADR-0005: Cursor-hosted bot + trusted identity as primary path

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Platform / Shared Standards sample maintainers
- **Relates to:** ADR-0003 (per-developer bot), ADR-0004 (main-follow + create paths)

## Context

ADR-0004 documented two create paths (npx scaffold and bootstrap starter prompt) but the narrative still led with local Agent SDK (`login`, Node, `CURSOR_API_KEY`). Developers who bootstrap via a markdown prompt on a **Cursor-hosted** Grok Bot were steered into terminal/API-key steps they do not need.

## Decision

1. **Primary path** — Cursor-**hosted** personal Grok Bot with **trusted Cursor account identity** and channel OAuth (`cursorAccount` / dashboard connectors). Starter prompt → [`docs/bootstrap-dev-bot.md`](../docs/bootstrap-dev-bot.md) hosted checklist. No `CURSOR_API_KEY`, no `agent-sdk login`, no local Node install for that path.
2. **Optional path** — Local Agent SDK / self-host (npx `create-standards-bot`, manual copy, CLI login or API key) remains documented and clearly labeled **optional self-host only**.
3. Pack follow stays **`pack_ref: main`** (ADR-0004). Hosted vs local differs in *how* the pack root is supplied, not in the default ref.

## Consequences

### Positive

- Matches how most developers actually onboard (paste prompt to hosted bot)
- Removes false dependency on API keys for the default story
- Keeps local scaffold available for power users and CI self-host

### Negative / risks

- Hosted pack mounts / injection remain an ops concern; docs must not pretend Cloud sync is automatic
- Docs must keep the optional local section accurate (`run --json --message …`) so self-hosters are not broken

### Follow-ups

- Keep create-path docs and scaffold “next steps” aligned with hosted-primary wording
- Prefer `--message` (not positional) for `agent-sdk run` examples
