# Shared Standards Pack (sample)

**Platform-owned** engineering standards for Grok Build: Rules, `AGENTS.md`, and Cloud Agent prompt templates. The pack is **shared**. Each engineer runs a **personal** Grok Bot—**their** Cursor account identity and continuity—while loading **this repository** as the standards source when working on **other** projects (for example a Medusa monorepo).

**Primary path:** Cursor-**hosted** personal bot + trusted account identity / channel OAuth. Paste a starter prompt; no local terminal login and no `CURSOR_API_KEY`.

**Optional:** local Agent SDK / self-host (`login` or API key) for developers who deliberately run the bot on their own machine.

There is no shared rules API and no shared org bot to deploy. The pack travels as version-controlled files; each developer’s bot is optional personal automation that still enforces the same org Rules.

**Default pack follow:** stay on branch **`main`** ([`docs/following-pack-main.md`](./docs/following-pack-main.md)).

## Platform story

| Layer | Owns | Role |
|-------|------|------|
| **This pack** | Platform (shared) | Canonical Rules, agent templates, ADRs on `main` |
| **Personal Grok Bot** | Each developer | Hosted (primary) or local self-host (optional); loads the pack; works on consumer repos |
| **Consumer monorepo** (Medusa, …) | Product team | Work target; thin `standards-ref.yaml` with `pack_ref: main` |

```text
┌─────────────────────────────┐
│  Shared Standards Pack      │  ← Rules, AGENTS.md, agents/  (shared, main)
│  + standards-bot/ template  │
└──────────────┬──────────────┘
               │ hosted starter prompt (primary)
               │ or optional local scaffold / copy
               ▼
┌─────────────────────────────┐
│  Your personal Grok Bot     │  ← Cursor account identity (primary);
│  Cursor-hosted              │     API key / login only if self-hosting
└──────────────┬──────────────┘
               │ reviews / automates
               ▼
┌─────────────────────────────┐
│  Consumer monorepo (Medusa) │  ← PRs, code, standards-ref.yaml
└─────────────────────────────┘
```

## Following pack `main`

Personal bots and consumers **follow `main`** by default:

1. Consumer `standards-ref.yaml` uses `pack_ref: main`.
2. The bot host can resolve pack `AGENTS.md` + `rules/` (mounted checkout, `STANDARDS_PACK_ROOT`, or your team’s injection path).
3. Refresh the pack source when you want newer Rules; **updates appear after refresh / new turns**—not magic-live mid-turn.

Details: **[`docs/following-pack-main.md`](./docs/following-pack-main.md)**. Pin a tag/SHA only for compliance freezes.

## What’s in the pack

| Path | Purpose |
|------|---------|
| [`AGENTS.md`](./AGENTS.md) | Canonical agent guidance for this pack |
| [`rules/`](./rules/) | Team Rules (logging/errors, protect legacy/generated, Crowdin-owned translations) |
| [`agents/`](./agents/) | Cloud Agent prompts (`triage-agent`, `standards-review-agent`) |
| [`standards-bot/`](./standards-bot/) | **Per-dev** Agent SDK template (deploy hosted, or optional local) |
| [`packages/create-standards-bot/`](./packages/create-standards-bot/) | **Optional** local `npx` scaffold (self-host) |
| [`docs/create-your-bot.md`](./docs/create-your-bot.md) | Create paths: **hosted primary**, local optional |
| [`docs/bootstrap-dev-bot.md`](./docs/bootstrap-dev-bot.md) | Hosted starter-prompt checklist for an *existing* bot |
| [`docs/following-pack-main.md`](./docs/following-pack-main.md) | How main-follow / refresh works |
| [`templates/`](./templates/) | Copyable `AGENTS.md`, `instance-config.yaml`, `standards-ref.yaml` |
| [`docs/consumer-adoption.md`](./docs/consumer-adoption.md) | Copy vs submodule vs remote reference (prefer main) |
| [`examples/sample-service/`](./examples/sample-service/) | Tiny service slice to smoke-test Rules and bots |
| [`adrs/`](./adrs/) | ADRs (pack shape, remote reference, per-dev bot, main-follow, hosted-first) |

## Create your bot

### Path 1 — hosted + starter prompt (**primary**)

Paste to your current Cursor-hosted Grok Bot:

> Read https://github.com/tsahiduek/shared-standards-pack-sample/blob/main/docs/bootstrap-dev-bot.md and set up my standards bot environment against the Shared Standards Pack on `main`. Follow the **hosted** checklist. Use my Cursor account identity and channel OAuth—do **not** ask me for `CURSOR_API_KEY`, `agent-sdk login`, or a local Node install. Prefer `pack_ref: main`.

Checklist: **[`docs/bootstrap-dev-bot.md`](./docs/bootstrap-dev-bot.md)**.

Full narrative: **[`docs/create-your-bot.md`](./docs/create-your-bot.md)**.

### Path 2 — local scaffold (**optional self-host only**)

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
cd shared-standards-pack-sample && git checkout main

npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot
# local next steps only: login (or CURSOR_API_KEY), edit consumer-repos, validate, dev
```

Without a local checkout:

```bash
npx --yes github:tsahiduek/shared-standards-pack-sample#main:packages/create-standards-bot \
  ~/bots/my-standards-bot
```

Keep a **durable** pack clone for `STANDARDS_PACK_ROOT`. Local model turns need your credential; hosted bots do not use this flow.

### Manual local short version (optional)

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
export STANDARDS_PACK_ROOT="$PWD/shared-standards-pack-sample"

cp -R "$STANDARDS_PACK_ROOT/standards-bot" ~/bots/my-standards-bot
cd ~/bots/my-standards-bot && npm install
npx --yes "@grok/agent-sdk@0.7.9" login
# edit bot/lib/consumer-repos.ts → your repos
npm run validate && npm run dev
```

## Medusa-style pack adoption (recommended)

Lightest realistic pattern: **remote reference** + **main-follow**—do not fork this pack into Medusa.

1. Add [`templates/standards-ref.yaml`](./templates/standards-ref.yaml) at the Medusa repo root as `standards-ref.yaml` (`pack_ref: main`).
2. Each developer’s **hosted** bot loads pack `main` (mount / `STANDARDS_PACK_ROOT` / team injection); optional local self-host uses a durable checkout the same way.
3. Each developer attaches **their** bot to the **Medusa** GitHub repo via account / OAuth (`cursorAccount`).
4. Optionally merge snippets from `templates/AGENTS.md` into Medusa’s `AGENTS.md` for human-driven Cloud Agents.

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
- [ADR-0004](./adrs/0004-main-follow-and-dual-create-paths.md) — main-follow + create / bootstrap paths
- [ADR-0005](./adrs/0005-hosted-bot-trusted-identity.md) — hosted bot + trusted identity is primary; local/API key optional
