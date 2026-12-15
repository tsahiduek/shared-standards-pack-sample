# Adopting the Shared Standards Pack in a consumer repo

This pack is **platform-owned** and **shared**. Developers each use their **own** Grok Bot (see [`create-your-bot.md`](./create-your-bot.md)). Those personal bots load **this repository** as the standards source while working on other projects—for example a Medusa monorepo.

**Primary:** Cursor-**hosted** bot + trusted Cursor account identity / channel OAuth. **Optional:** local Agent SDK self-host. **Default pack follow:** **`main`** ([`following-pack-main.md`](./following-pack-main.md)). Consumer repos should **not** fork the whole pack just to get started.

## Recommended (lightest with personal bots): remote reference + main-follow

**Idea:** the consumer keeps a tiny pointer; each developer’s bot loads Rules / `AGENTS.md` / `agents/` from pack **`main`**.

1. Copy [`templates/standards-ref.yaml`](../templates/standards-ref.yaml) to the consumer root as `standards-ref.yaml`.
2. Set `pack_repo` + **`pack_ref: main`** (default). Pin a tag/SHA only when you need a freeze.
3. Optionally add a root `instance-config.yaml` **next to** `standards-ref.yaml` with consumer `service_roots`, `protected_paths`, and an optional `translations` block (start from [`templates/instance-config.yaml`](../templates/instance-config.yaml)). Reviews use that binding when present; otherwise pack defaults (`legacy/` / `generated/`, and the pack `translations` paths). A `translations` block overrides locale, English-source, and generated-stats paths. A locales `protected_paths` glob must not forbid editing `en.json`.
4. Ensure the bot host can resolve the pack (hosted mount / injection / `STANDARDS_PACK_ROOT`, **or** `local_path` when the pack sits beside the consumer).
5. Refresh the pack source when needed — updates show up on **later** turns, not magic-live mid-session.
6. Each developer points **their** bot at the consumer repo for work (hosted: account/OAuth); leave standards resolution to the pack.

**Why this wins:** one file in Medusa (or any consumer), no duplicated Rules, no per-update consumer PR just to track `main`. No shared bot service to operate.

```yaml
# consumer-repo/standards-ref.yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
```

### Developer create paths (pack stays shared)

| Path | Doc |
|------|-----|
| Hosted bot + starter prompt (**primary**) | [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md) · [`create-your-bot.md`](./create-your-bot.md) |
| Local `npx` scaffold (**optional self-host**) | [`../packages/create-standards-bot`](../packages/create-standards-bot/) |

## When you have no personal bot yet: selective copy

Copy only the surface you need into the consumer (root or `standards/`):

- `rules/`
- `agents/`
- `templates/AGENTS.md` → merge into consumer `AGENTS.md`
- `templates/instance-config.yaml` → adjust `service_roots` / `protected_paths` / `translations`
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
2. Each developer bootstraps their **hosted** bot with [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md) (or follows [`create-your-bot.md`](./create-your-bot.md)); ensure pack `main` is resolvable on the host. Local self-host may set `STANDARDS_PACK_ROOT` / `local_path` explicitly.
3. Attach GitHub on **their** bot to the Medusa repo via account / OAuth (`cursorAccount`); confirm `standards/` appears in the bot workspace and reviews cite pack Rules.
4. Optionally copy `templates/AGENTS.md` snippets into Medusa’s own `AGENTS.md` so human-driven Cloud Agents see the same intent when a personal bot is idle.
5. For a compliance freeze, switch `pack_ref` to a tag/SHA and check out / mount that ref; bump via a small Medusa PR when adopting a new pin.

## Sync cadence

- **Main-follow:** developers `git pull` the pack checkout on a regular rhythm (or before review weeks). No consumer `pack_ref` bump required while it stays `main`.
- **Pinned consumers:** bump `pack_ref` on a deliberate review when ADR/Rules change.
- **Copy consumers:** open a periodic PR that refreshes `rules/` and `agents/` from upstream `main`.
