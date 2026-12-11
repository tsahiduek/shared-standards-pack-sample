# Shared Standards Pack (sample)

**Platform-owned** engineering standards for Grok Build: Rules, `AGENTS.md`, and Cloud Agent prompt templates. The pack is **shared**. A **per-developer** Grok Bot template (`standards-bot/`) lets each engineer instantiate their own bot—**their** credentials and continuity—while loading **this repository** as the standards source when working on **other** projects (for example a Medusa monorepo).

There is no shared rules API and no shared org bot to deploy. The pack travels as version-controlled files; each developer’s bot is optional personal automation that still enforces the same org Rules.

## Platform story

| Layer | Owns | Role |
|-------|------|------|
| **This pack** | Platform (shared) | Canonical Rules, agent templates, ADRs |
| **`standards-bot/`** | Template → each developer | Personal bot instance; loads the pack; works on consumer repos |
| **Consumer monorepo** (Medusa, …) | Product team | Work target; thin `standards-ref.yaml` pointer (no full fork) |

```text
┌─────────────────────────────┐
│  Shared Standards Pack      │  ← Rules, AGENTS.md, agents/  (shared)
│  + standards-bot/ template  │
└──────────────┬──────────────┘
               │ each dev copies template, sets STANDARDS_PACK_ROOT
               ▼
┌─────────────────────────────┐
│  Your personal Grok Bot     │  ← your login, continuity, GitHub scope
└──────────────┬──────────────┘
               │ reviews / automates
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
| [`standards-bot/`](./standards-bot/) | **Per-dev** Agent SDK template: load pack → operate on consumer repos |
| [`docs/create-your-bot.md`](./docs/create-your-bot.md) | Step-by-step: create your bot from the template |
| [`templates/`](./templates/) | Copyable `AGENTS.md`, `instance-config.yaml`, `standards-ref.yaml` |
| [`docs/consumer-adoption.md`](./docs/consumer-adoption.md) | Copy vs submodule vs remote reference |
| [`examples/sample-service/`](./examples/sample-service/) | Tiny service slice to smoke-test Rules and bots |
| [`adrs/`](./adrs/) | ADRs (pack shape, remote reference, per-dev bot) |

## Create your bot (new hires)

Follow **[`docs/create-your-bot.md`](./docs/create-your-bot.md)**. Short version:

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
export STANDARDS_PACK_ROOT="$PWD/shared-standards-pack-sample"

cp -R "$STANDARDS_PACK_ROOT/standards-bot" ~/bots/my-standards-bot
cd ~/bots/my-standards-bot && npm install
npx --yes "@grok/agent-sdk@0.7.9" login
# edit bot/lib/consumer-repos.ts → your repos
npm run validate && npm run dev
```

Smoke on `$STANDARDS_PACK_ROOT/examples/sample-service`, then attach GitHub to Medusa (or your consumer) with **your** account.

## Medusa-style pack adoption (recommended)

Lightest realistic pattern: **remote reference**—do not fork this pack into Medusa.

1. Add [`templates/standards-ref.yaml`](./templates/standards-ref.yaml) at the Medusa repo root as `standards-ref.yaml`.
2. Pin `pack_repo` + `pack_ref` (tag or SHA when you need stability).
3. Each developer checks out that ref and sets `STANDARDS_PACK_ROOT` (or `local_path` in the ref file).
4. Each developer attaches **their** bot (from `standards-bot/`) to the **Medusa** GitHub repo.
5. Optionally merge snippets from `templates/AGENTS.md` into Medusa’s `AGENTS.md` for human-driven Cloud Agents.

Details: **[`docs/consumer-adoption.md`](./docs/consumer-adoption.md)**.

## Quick start — selective copy (no personal bot yet)

1. Copy `rules/`, `agents/`, and promote `templates/AGENTS.md` / `templates/instance-config.yaml` into the target repo.
2. Wire Rules into your Grok Build / Cursor Rules location.
3. Point Cloud Agents at `agents/triage-agent.md` and `agents/standards-review-agent.md`. Prefer **Grok 4.7** for complex work.
4. Set `service_roots` in instance config so agents index real packages first.
5. Smoke-test against a small slice (or `examples/sample-service/`).

## Try the sample service

```bash
cd examples/sample-service
npm start
```

## Design choices

- [ADR-0001](./adrs/0001-shareable-standards-pack.md) — shareable Rules + agent-template pack (not a heavy runtime)
- [ADR-0002](./adrs/0002-platform-bot-and-remote-reference.md) — remote pack reference for consumers
- [ADR-0003](./adrs/0003-per-developer-bot-template.md) — bots are per-developer; pack stays shared
