# Shared Standards Pack (sample)

**Platform-owned** engineering standards for Grok Build: Rules, `AGENTS.md`, Cloud Agent prompt templates, and a sample **Grok Bot** that uses **this repository** as its standards source while working on **other** projects (for example a Medusa monorepo on your GitHub).

There is no shared rules API to deploy—the pack is version-controlled files. The bot is the **persistent automation layer** (PR standards review, triage, routine tasks). Personal Grok Bots remain **optional** for individual continuity; they are not required for the pack or the platform bot to work.

## Platform story

| Layer | Owns | Role |
|-------|------|------|
| **This pack** | Platform | Canonical Rules, agent templates, ADRs |
| **Shared Standards Bot** (`standards-bot/`) | Platform | Loads the pack; reviews/automates against consumer repos |
| **Consumer monorepo** (Medusa, …) | Product team | Work target; thin `standards-ref.yaml` pointer (no full fork) |
| **Personal Grok Bot** | Optional | Session memory for an engineer; does not replace the pack |

```text
┌─────────────────────────────┐
│  Shared Standards Pack      │  ← Rules, AGENTS.md, agents/
│  (+ standards-bot sample)   │
└──────────────┬──────────────┘
               │ load / inject standards/
               ▼
┌─────────────────────────────┐
│  Consumer monorepo (Medusa) │  ← PRs, code, standards-ref.yaml
└─────────────────────────────┘
```

## What’s in the pack

| Path | Purpose |
|------|---------|
| [`AGENTS.md`](./AGENTS.md) | Canonical agent guidance for this pack |
| [`rules/`](./rules/) | Team Rules (logging/errors, protect legacy/generated) |
| [`agents/`](./agents/) | Cloud Agent prompts (`triage-agent`, `standards-review-agent`) |
| [`standards-bot/`](./standards-bot/) | Agent SDK sample: load pack → operate on consumer repos |
| [`templates/`](./templates/) | Copyable `AGENTS.md`, `instance-config.yaml`, `standards-ref.yaml` |
| [`docs/consumer-adoption.md`](./docs/consumer-adoption.md) | Copy vs submodule vs remote reference |
| [`examples/sample-service/`](./examples/sample-service/) | Tiny service slice to exercise Rules and agents |
| [`adrs/`](./adrs/) | ADRs (pack shape + platform bot / remote reference) |

## Medusa-style adoption (recommended)

Lightest realistic pattern when the platform bot is available: **remote reference**—do not fork this pack into Medusa.

1. Add [`templates/standards-ref.yaml`](./templates/standards-ref.yaml) at the Medusa repo root as `standards-ref.yaml`.
2. Pin `pack_repo` + `pack_ref` (tag or SHA when you need stability).
3. On the bot host / CI, check out that ref and set `STANDARDS_PACK_ROOT` (or set `local_path` in the ref file).
4. Attach [`standards-bot/`](./standards-bot/) (or your deployed platform bot) to the **Medusa** GitHub repo for PR review and routine tasks.
5. Optionally merge snippets from `templates/AGENTS.md` into Medusa’s `AGENTS.md` so human-driven agents see the same intent when the bot is idle.
6. Optional: engineers add personal Grok Bots for continuity; standards still come from this pack.

Details and alternatives (selective copy, submodule): **[`docs/consumer-adoption.md`](./docs/consumer-adoption.md)**.

## Quick start — selective copy (no bot host)

1. Copy `rules/`, `agents/`, and promote `templates/AGENTS.md` / `templates/instance-config.yaml` into the target repo.
2. Wire Rules into your Grok Build / Cursor Rules location.
3. Point Cloud Agents at `agents/triage-agent.md` and `agents/standards-review-agent.md`. Prefer **Grok 4.7** for complex work.
4. Set `service_roots` in instance config so agents index real packages first.
5. Smoke-test against a small slice (or `examples/sample-service/`).

## Try the sample bot

```bash
cd standards-bot
npm install
npm run validate
npm run dev
```

See [`standards-bot/README.md`](./standards-bot/README.md).

## Try the sample service

```bash
cd examples/sample-service
npm start
```

## Design choices

- [ADR-0001](./adrs/0001-shareable-standards-pack.md) — shareable Rules + agent-template pack (not a heavy runtime)
- [ADR-0002](./adrs/0002-platform-bot-and-remote-reference.md) — platform bot + remote pack reference for consumers
