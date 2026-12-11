# Standards bot template (per developer)

Agent SDK **template** that treats the **Shared Standards Pack** (this repository) as the org standards source while *you* operate on a **consumer monorepo** (for example Medusa).

**This is not a shared org bot.** Each developer copies this folder, signs in with their own Cursor credentials, and keeps continuity on their own instance. The pack stays shared; bots do not.

Full new-hire steps: [`../docs/create-your-bot.md`](../docs/create-your-bot.md).

## What it wires

| Piece | Role |
|-------|------|
| `bot/instructions.md` | Always-on: pack first, consumer second; personal instance |
| `bot/lib/pack-paths.ts` | Resolves pack root (`STANDARDS_PACK_ROOT` → `standards-ref.yaml` → parent pack) |
| `bot/lib/load-standards.ts` | Reads shared `AGENTS.md`, `rules/`, `agents/`, instance config |
| `bot/lib/consumer-repos.ts` | **Your** GitHub allowlist (edit after copy) |
| `bot/tools/load_standards.ts` | Model-facing index/load of the pack |
| `bot/tools/read_pack_file.ts` | Read one pack file under allowed roots |
| `bot/tools/post_standards_review.ts` | Post a standards PR comment |
| `bot/channels/github.ts` | Injects `standards/*` + `pr/diff.patch` on PR events |
| `bot/skills/standards-review.md` | On-demand review procedure |

## Resolve the pack (shared)

```text
STANDARDS_PACK_ROOT  →  absolute/relative path to the pack checkout
standards-ref.yaml   →  consumer pointer (local_path or pack_repo@pack_ref)
default              →  ../  when running the template inside this pack repo
```

Set `CONSUMER_REPO_ROOT` when the process cwd is not the consumer checkout.

## Create your instance (summary)

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
export STANDARDS_PACK_ROOT="$PWD/shared-standards-pack-sample"

cp -R "$STANDARDS_PACK_ROOT/standards-bot" ~/bots/my-standards-bot
cd ~/bots/my-standards-bot
npm install
npx --yes "@grok/agent-sdk@0.7.9" login

# Edit bot/lib/consumer-repos.ts → your Medusa (etc.) repos

npm run validate
npm run dev
```

Smoke against `$STANDARDS_PACK_ROOT/examples/sample-service`, then attach GitHub to your consumer repo with your account. Details and Medusa steps: [`../docs/create-your-bot.md`](../docs/create-your-bot.md).

## Consumer pack pointer

See [`../docs/consumer-adoption.md`](../docs/consumer-adoption.md) for how Medusa (etc.) points at the pack without forking it (`standards-ref.yaml`).
