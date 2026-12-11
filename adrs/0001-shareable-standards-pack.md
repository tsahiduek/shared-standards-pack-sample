# ADR-0001: Shareable Rules + agent-template pack (not a shared runtime)

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** Platform / Shared Standards sample maintainers

## Context

Large monorepos need consistent agent behavior: the same logging conventions, the same “don’t touch generated code” discipline, and repeatable Cloud Agent prompts for triage and PR review. Teams often ask for a **central runtime** (shared service, remotely fetched rules, or a mandatory hosted bot) so every org “inherits” standards automatically.

That approach is heavy: it couples adoption to platform uptime, complicates air-gapped and fork workflows, and makes demos hard. Grok Build already supports version-controlled Rules, `AGENTS.md`, Cloud Agent prompt templates, and codebase indexing. We need a pattern other teams can **copy** without standing up infrastructure.

## Decision

Ship standards as a **lightweight, version-controlled Shared Standards Pack**:

- Team Rules live under `rules/`
- Cloud Agent prompt templates live under `agents/`
- Copyable `AGENTS.md` and a simple `instance-config.yaml` live under `templates/`
- Decisions are recorded as ADRs under `adrs/`
- A tiny `examples/sample-service/` slice exercises the pack

Adoption means copying or vendoring these files into a target monorepo (or subtree) and adjusting paths—not deploying a shared standards runtime. A personal Grok Bot remains an **optional** continuity layer for individual engineers; it is not required for the pack to work.

## Consequences

### Positive

- Portable across orgs and repos; works offline and in forks
- Reviewable in normal PRs; standards change like any other code
- Demo-friendly: clone the sample, point an agent at `agents/*.md`, run against `examples/sample-service/`
- Clear separation: pack = shared convention; bot = optional personal memory

### Negative / risks

- Drift if teams copy and never sync upstream improvements
- No automatic enforcement without CI or review agents wired to the Rules
- Instance config must be kept accurate as monorepo layout evolves

### Follow-ups

- Document a suggested sync cadence (periodic PR from upstream pack) — see `docs/consumer-adoption.md`
- Optionally add a CI check that fails on Rule-pattern violations in `src/`
- Publish more agent templates (migration, incident notes) as the sample grows
- Remote pack reference — see ADR-0002
- Per-developer bot template (pack stays shared) — see ADR-0003
