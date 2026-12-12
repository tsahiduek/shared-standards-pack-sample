# ADR-0002: Remote pack reference for consumers

- **Status:** Accepted (bot-ownership framing superseded by ADR-0003)
- **Date:** 2026-12-11
- **Deciders:** Platform / Shared Standards sample maintainers

## Context

ADR-0001 shipped standards as a copyable pack (no shared runtime). This repository is a **platform-owned** standards pack: bots and Cloud Agents should use **this** repository as the Rules / `AGENTS.md` / agent-template source while operating on **other** monorepos (for example Medusa).

Consumers still need a way to adopt without forking the entire pack. Options: selective file copy, git submodule/subtree, or a thin remote reference the bot resolves.

> **Note:** Early drafts of this ADR described a shared “platform bot.” That ownership model is corrected in [ADR-0003](./0003-per-developer-bot-template.md): bots are **per-developer** templates; only the pack is shared.

## Decision

1. Ship a lightweight Agent SDK template under `standards-bot/` that resolves the pack via `STANDARDS_PACK_ROOT`, then `standards-ref.yaml`, then the pack checkout that contains the sample.
2. Prefer **remote reference** for consumers: one `standards-ref.yaml` pointer (`pack_repo` + `pack_ref` and/or `local_path`). Personal bots inject pack files into the session (`standards/`) when reviewing consumer PRs.
3. Keep selective copy documented for teams not yet using personal bots; document submodule as a heavier pin.
4. Do not introduce a hosted “rules service” API—the pack remains files in git.

## Consequences

### Positive

- One standards source for many consumer repos
- Medusa (etc.) adopt with a tiny pointer file
- Pack changes review like normal PRs in this repo

### Negative / risks

- Each developer’s bot host must check out or mount the pack at a known path
- Pointer consumers must bump `pack_ref` deliberately to take updates
- Copy-only consumers can still drift if they ignore sync

### Follow-ups

- Per-developer bot ownership and create-from-template docs — see ADR-0003
- Main-follow default (vs routine pin bumps) — see ADR-0004
- Add a pinned-tag example once the pack cuts a release tag
- Optional CI in consumers that fails if `standards-ref.yaml` points at a missing ref
