# Shared Standards Pack (sample)

A lightweight, version-controlled template that shows how **Grok Build’s shared layer**—Rules, `AGENTS.md`, Cloud Agent prompt templates, and indexing guidance—gives a team consistent engineering standards that other teams can later **copy**. There is no shared runtime to deploy: the pack travels with the repo. Engineers can optionally add a personal Grok Bot later for session continuity; the pack stays useful without it.

This sample is demo-friendly and shaped for a large monorepo (think a creative-cloud / Photoshop-style service slice under `examples/sample-service/`).

## What’s in the pack

| Path | Purpose |
|------|---------|
| [`AGENTS.md`](./AGENTS.md) | Canonical agent guidance for this pack |
| [`rules/`](./rules/) | Team Rules (logging/errors, protect legacy/generated) |
| [`agents/`](./agents/) | Cloud Agent prompts (`triage-agent`, `standards-review-agent`) |
| [`templates/`](./templates/) | Copyable `AGENTS.md` + `instance-config.yaml` |
| [`examples/sample-service/`](./examples/sample-service/) | Tiny service slice to exercise Rules and agents |
| [`adrs/`](./adrs/) | ADR template + decision to ship a pack (not a runtime) |

## Quick start — adopt on a new monorepo

1. **Copy the pack surface** into the target repo (root or a `standards/` subtree):
   - `rules/`
   - `agents/`
   - `templates/AGENTS.md` → promote to root `AGENTS.md` (or merge with an existing one)
   - `templates/instance-config.yaml` → adjust `service_roots` and `protected_paths`
   - `adrs/` (optional but recommended)
2. **Wire Rules** so Grok Build / Cursor loads them (for example, copy or symlink `rules/*.mdc` into your team’s Rules location).
3. **Point Cloud Agents** at `agents/triage-agent.md` and `agents/standards-review-agent.md` for issue triage and PR standards review. Prefer **Grok 4.7** for complex work (noted in `AGENTS.md`).
4. **Index the right roots** — set `service_roots` in instance config so agents search your real packages first, not the whole monorepo blind.
5. **Smoke-test** against a small slice (or keep `examples/sample-service/` as a sandbox): confirm the logger/`AppError` Rule and the legacy/generated protect Rule show up in agent behavior.
6. **Optional:** add a personal Grok Bot for continuity; keep standards in this pack so they remain shareable.

## Try the sample service

```bash
cd examples/sample-service
npm start
```

## Design choice

See [ADR-0001](./adrs/0001-shareable-standards-pack.md): we chose a **shareable Rules + agent-template pack** over a heavy shared runtime so adoption stays copy-paste, reviewable, and fork-friendly.
