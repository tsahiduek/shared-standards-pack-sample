# ADR-0003: Per-developer bot template (pack stays shared)

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** Platform / Shared Standards sample maintainers
- **Supersedes (bot ownership only):** ADR-0002’s “platform / shared bot” framing

## Context

ADR-0001 shipped a shareable Rules pack. ADR-0002 added a bot sample and a remote `standards-ref.yaml` pointer so consumer repos (for example Medusa) need not fork the pack.

Product correction: the **pack** is shared and platform-owned; the **Grok Bot is not**. Each developer instantiates their own bot from the repository template, with their own Cursor credentials and continuity. The bot still loads org Rules / `AGENTS.md` / agent templates from this pack while working on consumer monorepos.

## Decision

1. Treat `standards-bot/` as a **per-developer Agent SDK template**, not a shared org service.
2. Document create paths in `docs/create-your-bot.md`: **hosted** starter prompt / deploy with trusted Cursor account identity (primary); optional local copy → `agent-sdk` login or API key → `STANDARDS_PACK_ROOT` / `standards-ref` → personal GitHub scope → smoke → consumer/Medusa (see ADR-0005).
3. Keep ADR-0002’s **remote reference** recommendation for how consumers point at the pack.
4. Do not operate a single shared bot that all engineers authenticate through.

## Consequences

### Positive

- Clear ownership: pack = org standards; bot = personal automation + continuity
- Credentials stay with the developer
- Same remote-reference adoption story for Medusa-style consumers

### Negative / risks

- More bot instances to create onboarding-wise (mitigated by the copy template doc)
- Drift if developers pin stale pack checkouts (mitigated by `pack_ref` / pull guidance)

### Follow-ups

- Keep `docs/create-your-bot.md` aligned with Agent SDK CLI flags as they evolve
- Main-follow default + dual create paths — see [ADR-0004](./0004-main-follow-and-dual-create-paths.md)
