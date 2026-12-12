# Adopting the Shared Standards Pack in a consumer repo

This pack is **platform-owned** and **shared**. Developers each instantiate their **own** Grok Bot from [`standards-bot/`](../standards-bot/) (see [`create-your-bot.md`](./create-your-bot.md)). Those personal bots load **this repository** as the standards source while working on other projects—for example a Medusa monorepo.

**Default:** follow pack **`main`** ([`following-pack-main.md`](./following-pack-main.md)). Consumer repos should **not** fork the whole pack just to get started.

## Recommended (lightest with personal bots): remote reference + main-follow

**Idea:** the consumer keeps a tiny pointer; each developer’s bot loads Rules / `AGENTS.md` / `agents/` from a checkout of this pack on `main`.

1. Copy [`templates/standards-ref.yaml`](../templates/standards-ref.yaml) to the consumer root as `standards-ref.yaml`.
2. Set `pack_repo` + **`pack_ref: main`** (default). Pin a tag/SHA only when you need a freeze.
3. Each developer keeps a durable clone on `main` and exports `STANDARDS_PACK_ROOT`, **or** sets `local_path` in the ref file if the pack is checked out beside the consumer.
4. Refresh with `git -C "$STANDARDS_PACK_ROOT" pull` — updates show up on **later** turns, not magic-live mid-session.
5. Each developer points **their** bot at the consumer repo for work; leave standards resolution to the pack.

**Why this wins:** one file in Medusa (or any consumer), no duplicated Rules, no per-update consumer PR just to track `main`. No shared bot service to operate.

```yaml
# consumer-repo/standards-ref.yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
```

### Developer create paths (pack stays shared)

| Path | Doc |
|------|-----|
| New bot via `npx` | [`../packages/create-standards-bot`](../packages/create-standards-bot/) · [`create-your-bot.md`](./create-your-bot.md) |
| Existing bot + starter prompt | [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md) |

## When you have no personal bot yet: selective copy

Copy only the surface you need into the consumer (root or `standards/`):

- `rules/`
- `agents/`
- `templates/AGENTS.md` → merge into consumer `AGENTS.md`
- `templates/instance-config.yaml` → adjust `service_roots` / `protected_paths`
- `adrs/` (optional)

Wire Rules into your Grok Build / Cursor Rules location. This matches a pure “pack travels with the repo” workflow—but copies can drift until you re-sync. Developers can still create a personal bot later (`npx` create or bootstrap doc).

## Heavier: git submodule (or subtree)

Add this pack as a submodule (for example `third_party/shared-standards-pack`) tracking `main` (or a pin) and set:

```yaml
local_path: third_party/shared-standards-pack
pack_ref: main
```

Use when you want a git-linked checkout inside the consumer without a separate clone path. Cost: submodule UX and CI checkout flags. Prefer the remote-reference pointer unless you already standardize on submodules.

## What not to do

- **Do not** fork the entire pack per product team as the default. Forks diverge; personal bots then cannot assume one Rules source.
- **Do not** stand up one shared org “standards bot” that every engineer shares. Bots are per-developer (credentials + continuity); the **pack** is the shared layer.
- **Do not** treat Cloud Agents without a pack pointer as a substitute for Rules—merge `templates/AGENTS.md` or use `standards-ref.yaml` so humans and bots agree.
- **Do not** assume Rules hot-reload mid-turn; pull the pack checkout, then start a new turn.

## Medusa-style checklist

1. Add `standards-ref.yaml` at the Medusa repo root with `pack_ref: main` (pointer only).
2. Each developer creates or bootstraps their bot ([`create-your-bot.md`](./create-your-bot.md) / [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md)) and sets `STANDARDS_PACK_ROOT` / `local_path` to a pack checkout on `main`.
3. Attach GitHub on **their** bot to the Medusa repo; confirm `standards/` appears in the bot workspace and reviews cite pack Rules.
4. Optionally copy `templates/AGENTS.md` snippets into Medusa’s own `AGENTS.md` so human-driven Cloud Agents see the same intent when a personal bot is idle.
5. For a compliance freeze, switch `pack_ref` to a tag/SHA and check out that ref; bump via a small Medusa PR when adopting a new pin.

## Sync cadence

- **Main-follow:** developers `git pull` the pack checkout on a regular rhythm (or before review weeks). No consumer `pack_ref` bump required while it stays `main`.
- **Pinned consumers:** bump `pack_ref` on a deliberate review when ADR/Rules change.
- **Copy consumers:** open a periodic PR that refreshes `rules/` and `agents/` from upstream `main`.
