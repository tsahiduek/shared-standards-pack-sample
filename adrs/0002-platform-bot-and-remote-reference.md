# ADR-0002: Platform bot + remote pack reference

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** Platform / Shared Standards sample maintainers

## Context

ADR-0001 shipped standards as a copyable pack (no shared runtime). Product direction now treats this repo as a **platform-owned** standards pack: a Grok Bot should use **this** repository as the Rules / `AGENTS.md` / agent-template source while operating on **other** monorepos (for example Medusa). Personal bots stay optional for continuity.

Consumers still need a way to adopt without forking the entire pack. Options: selective file copy, git submodule/subtree, or a thin remote reference the bot resolves.

## Decision

1. Ship a lightweight Agent SDK sample under `standards-bot/` that resolves the pack via `STANDARDS_PACK_ROOT`, then `standards-ref.yaml`, then the pack checkout that contains the sample.
2. Prefer **remote reference** for consumers that use the platform bot: one `standards-ref.yaml` pointer (`pack_repo` + `pack_ref` and/or `local_path`). The bot injects pack files into the session (`standards/`) when reviewing consumer PRs.
3. Keep selective copy documented for teams without a bot host; document submodule as a heavier pin.
4. Do not introduce a hosted “rules service” API—the pack remains files in git; the bot is the persistent automation layer.

## Consequences

### Positive

- One standards source for many consumer repos
- Medusa (etc.) adopt with a tiny pointer file
- Pack changes review like normal PRs in this repo
- Personal bots remain optional

### Negative / risks

- Bot host must check out or mount the pack at a known path
- Pointer consumers must bump `pack_ref` deliberately to take updates
- Copy-only consumers can still drift if they ignore sync

### Follow-ups

- Add a pinned-tag example once the pack cuts a release tag
- Optional CI in consumers that fails if `standards-ref.yaml` points at a missing ref
