# Shared Standards Bot (sample)

Agent SDK sample that treats **this repository** as the platform standards source while operating on a **consumer monorepo** (for example Medusa).

## What it wires

| Piece | Role |
|-------|------|
| `bot/instructions.md` | Always-on: pack first, consumer second |
| `bot/lib/pack-paths.ts` | Resolves pack root (`STANDARDS_PACK_ROOT` → `standards-ref.yaml` → parent pack) |
| `bot/lib/load-standards.ts` | Reads `AGENTS.md`, `rules/`, `agents/`, instance config |
| `bot/tools/load_standards.ts` | Model-facing index/load of the pack |
| `bot/tools/read_pack_file.ts` | Read one pack file under allowed roots |
| `bot/tools/post_standards_review.ts` | Post a standards PR comment |
| `bot/channels/github.ts` | Injects `standards/*` + `pr/diff.patch` on PR events |
| `bot/skills/standards-review.md` | On-demand review procedure |

## Resolve the pack

```text
STANDARDS_PACK_ROOT  →  absolute/relative path to this pack checkout
standards-ref.yaml   →  consumer pointer (local_path or pack_repo@pack_ref)
default              →  ../  when developing inside this pack repo
```

Set `CONSUMER_REPO_ROOT` when the process cwd is not the consumer checkout.

## Run locally

```bash
cd standards-bot
npm install
npm run validate
npm run dev
```

Requires a Cursor credential for model turns (`agent-sdk login` or `CURSOR_API_KEY`). `validate` does not.

## Deploy / attach to a consumer

1. Keep this pack checked out (or clone `pack_repo` at `pack_ref` from the consumer’s `standards-ref.yaml`).
2. Point the bot at the pack via `STANDARDS_PACK_ROOT` or the ref file.
3. Enable the GitHub channel against the consumer repo (Medusa, etc.)—not against a fork of the pack unless you are changing standards themselves.
4. Optional: engineers keep personal Grok Bots for continuity; platform standards still come from this pack.

See [`../docs/consumer-adoption.md`](../docs/consumer-adoption.md) for copy vs pointer patterns.
