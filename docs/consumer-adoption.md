# Adopting the Shared Standards Pack in a consumer repo

This pack is **platform-owned**. A Grok Bot (see `standards-bot/`) uses **this repository** as the standards source while working on other projects—for example a Medusa monorepo on your GitHub—to enforce Rules, run PR standards reviews, and handle routine agent tasks.

Consumer repos should **not** fork the whole pack just to get started. Pick the lightest pattern that matches whether you already run the platform bot.

## Recommended (lightest with a platform bot): remote reference

**Idea:** the consumer keeps a tiny pointer; the bot loads Rules / `AGENTS.md` / `agents/` from a checkout of this pack.

1. Copy [`templates/standards-ref.yaml`](../templates/standards-ref.yaml) to the consumer root as `standards-ref.yaml`.
2. Set `pack_repo` + `pack_ref` (pin a tag or SHA when you care about drift).
3. In CI or the bot host, clone that ref and export `STANDARDS_PACK_ROOT` to the clone **or** set `local_path` in the ref file if the pack is already checked out beside the consumer.
4. Point Cloud Agents / the Shared Standards Bot at the consumer repo for work; leave standards resolution to the pack.

**Why this wins:** one file in Medusa (or any consumer), no duplicated Rules, upstream pack updates land by bumping `pack_ref`.

```yaml
# consumer-repo/standards-ref.yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: v0.1.0   # or main / a commit SHA
```

## When you have no platform bot yet: selective copy

Copy only the surface you need into the consumer (root or `standards/`):

- `rules/`
- `agents/`
- `templates/AGENTS.md` → merge into consumer `AGENTS.md`
- `templates/instance-config.yaml` → adjust `service_roots` / `protected_paths`
- `adrs/` (optional)

Wire Rules into your Grok Build / Cursor Rules location. This matches a pure “pack travels with the repo” workflow and needs no bot host—but copies can drift until you re-sync.

## Heavier: git submodule (or subtree)

Add this pack as a submodule (for example `third_party/shared-standards-pack`) and set:

```yaml
local_path: third_party/shared-standards-pack
```

Use when you want a git-linked pin inside the consumer without running a separate clone step. Cost: submodule UX and CI checkout flags. Prefer the remote-reference pointer unless you already standardize on submodules.

## What not to do

- **Do not** fork the entire pack per product team as the default. Forks diverge; the platform bot then cannot assume one Rules source.
- **Do not** require a personal Grok Bot for standards to apply. Personal bots are optional continuity; the pack + platform bot are the shared layer.

## Medusa-style checklist

1. Add `standards-ref.yaml` at the Medusa repo root (pointer only).
2. Ensure the Shared Standards Bot (or Cloud Agents) can read the pack at `STANDARDS_PACK_ROOT` / `local_path`.
3. Enable PR review on the Medusa repo; confirm `standards/` appears in the bot workspace and reviews cite pack Rules.
4. Optionally copy `templates/AGENTS.md` snippets into Medusa’s own `AGENTS.md` so human-driven Cloud Agents see the same intent when the platform bot is not in the loop.
5. Pin `pack_ref` before a compliance milestone; bump via a small Medusa PR when adopting pack updates.

## Sync cadence

- Pointer consumers: bump `pack_ref` on a regular review (or when ADR/Rules change).
- Copy consumers: open a periodic PR that refreshes `rules/` and `agents/` from upstream.
