# Standards bot template (per developer)

Agent SDK **template** that treats the **Shared Standards Pack** (this repository) as the org standards source while *you* operate on a **consumer monorepo** (for example Medusa).

**This is not a shared org bot.** Each developer uses their own instance. The pack stays shared on **`main`**; bots do not.

**Primary runtime:** deploy / run as a **Cursor-hosted** personal bot with **trusted Cursor account identity** and channel OAuth. Bootstrap against the pack with the starter prompt in [`../docs/bootstrap-dev-bot.md`](../docs/bootstrap-dev-bot.md)—no `CURSOR_API_KEY` on that path.

**Optional:** run this template locally with Agent SDK (`login` or `CURSOR_API_KEY`) only when you deliberately self-host.

## Create paths

| Path | Entry |
|------|--------|
| **Hosted + starter prompt (primary)** | [`../docs/bootstrap-dev-bot.md`](../docs/bootstrap-dev-bot.md) · [`../docs/create-your-bot.md`](../docs/create-your-bot.md) |
| **Hosted deploy from this template** | Copy/push → Cursor Deployed Agents / `deploy_agent` ([`../docs/create-your-bot.md`](../docs/create-your-bot.md) Path B) |
| **Local `npx` scaffold (optional)** | [`../packages/create-standards-bot`](../packages/create-standards-bot/) |

Main-follow / refresh semantics: [`../docs/following-pack-main.md`](../docs/following-pack-main.md). Hosted-first identity: [`../adrs/0005-hosted-bot-trusted-identity.md`](../adrs/0005-hosted-bot-trusted-identity.md).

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
| `bot/channels/github.ts` | Injects `standards/*` + `pr/diff.patch` on PR events (`cursorAccount`) |
| `bot/skills/standards-review.md` | On-demand review procedure |

## Resolve the pack (shared, usually `main`)

```text
STANDARDS_PACK_ROOT  →  absolute/relative path to the pack checkout on main
standards-ref.yaml   →  consumer pointer (local_path or pack_repo@pack_ref: main)
default              →  ../  when running the template inside this pack repo
```

Set `CONSUMER_REPO_ROOT` when the process cwd is not the consumer checkout. Refresh the pack source to pick up Rules; already-running turns do not hot-reload.

## Optional — local instance (self-host only)

```bash
# Optional local scaffold:
npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot

# Or manual:
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
export STANDARDS_PACK_ROOT="$PWD/shared-standards-pack-sample"
cp -R "$STANDARDS_PACK_ROOT/standards-bot" ~/bots/my-standards-bot
cd ~/bots/my-standards-bot
npm install
npx --yes "@grok/agent-sdk@0.7.9" login   # local only — not for hosted primary path
# Edit bot/lib/consumer-repos.ts → your Medusa (etc.) repos
npm run validate
npm run dev
```

Local smoke:

```bash
npx --yes "@grok/agent-sdk@0.7.9" run --json \
  --message "Call load_standards and list Rule filenames."
```

Prefer the hosted starter prompt when you are not self-hosting: [`../docs/bootstrap-dev-bot.md`](../docs/bootstrap-dev-bot.md).

## Consumer pack pointer

See [`../docs/consumer-adoption.md`](../docs/consumer-adoption.md) for how Medusa (etc.) points at the pack without forking it (`standards-ref.yaml` with `pack_ref: main`).
