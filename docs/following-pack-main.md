# Following pack `main` (main-follow)

**Decision:** personal bots and consumer pointers **follow this pack’s `main` branch** by default. Pinning a tag/SHA remains available for compliance freezes; day-to-day onboarding prefers `main`.

## What “main-follow” means

| Piece | Behavior |
|-------|----------|
| Pack repo | `https://github.com/tsahiduek/shared-standards-pack-sample` |
| Default ref | `main` |
| Bot host | Keeps a **local checkout** of the pack (or a mounted path) on that ref |
| Consumer pointer | `standards-ref.yaml` → `pack_ref: main` (see [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml)) |
| Env | `STANDARDS_PACK_ROOT` → absolute path to that checkout |

The bot does **not** call a live “rules API.” It reads files from disk (`AGENTS.md`, `rules/`, `agents/`) via `STANDARDS_PACK_ROOT` / `standards-ref.yaml` `local_path` (see `standards-bot/bot/lib/pack-paths.ts`).

## Refresh model (not magic-live)

1. **Checkout** — clone once; stay on `main` (or the ref named in `pack_ref`).
2. **Refresh** — periodically `git -C "$STANDARDS_PACK_ROOT" pull` (or fetch + reset to `origin/main`).
3. **Visibility** — new/changed Rules appear in **later** bot turns / process starts after the pull. An already-running turn that already loaded `standards/` does **not** hot-reload mid-turn.
4. **Consumer bump** — with `pack_ref: main`, you do **not** need a Medusa PR every time the pack moves; you still need each developer’s host to pull. If you later pin a tag, bump `pack_ref` in a consumer PR.

```text
pack main ──git pull──► STANDARDS_PACK_ROOT checkout
                              │
                              ▼
                     next bot turn / load_standards
                              │
                              ▼
                     standards/* injected for that session
```

## Host layout (recommended)

```bash
# Durable pack checkout (once)
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git \
  ~/src/shared-standards-pack-sample
cd ~/src/shared-standards-pack-sample
git checkout main

export STANDARDS_PACK_ROOT="$HOME/src/shared-standards-pack-sample"

# Refresh when you want newer Rules
git -C "$STANDARDS_PACK_ROOT" pull --ff-only
```

CI or a laptop sync job can run the same pull before `agent-sdk serve` / `deploy`. Do not assume Cloud Agent magic syncs the pack without a checkout.

## `standards-ref.yaml` (consumer)

```yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
# local_path: ../shared-standards-pack-sample   # optional if checked out beside the consumer
```

`pack_ref` documents intent for humans and CI. The running bot still needs a resolvable filesystem pack root (`STANDARDS_PACK_ROOT` or `local_path`). Remote clone-on-demand is an ops concern outside the sample bot.

## When to pin instead of `main`

- Compliance or release freeze (“ship with Rules as of tag `v0.1.0`”)
- Reproducing an old review exactly
- Consumer CI that must fail on unexpected pack drift

Pin with `pack_ref: v0.1.0` (or a SHA), check out that ref into `STANDARDS_PACK_ROOT`, and bump deliberately.

## Related

- Create paths: [`create-your-bot.md`](./create-your-bot.md), [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md)
- Consumer adoption: [`consumer-adoption.md`](./consumer-adoption.md)
- ADR: [`../adrs/0004-main-follow-and-dual-create-paths.md`](../adrs/0004-main-follow-and-dual-create-paths.md)
