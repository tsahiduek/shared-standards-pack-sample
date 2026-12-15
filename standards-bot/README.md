# Standards bot template (per developer)

Agent SDK **template** that treats the **Shared Standards Pack** (this repository) as the org standards source while *you* operate on a **consumer monorepo** (for example Medusa or Excalidraw).

**This is not a shared org bot.** Each developer uses their own instance. The pack stays shared on **`main`**; bots do not.

**Primary runtime:** deploy / run as a **Cursor-hosted** personal bot with **trusted Cursor account identity** and channel OAuth. Bootstrap against the pack with the starter prompt in [`../docs/bootstrap-dev-bot.md`](../docs/bootstrap-dev-bot.md)—no `CURSOR_API_KEY` on that path.

**Optional:** run this template locally with Agent SDK (`login` or `CURSOR_API_KEY`) only when you deliberately self-host.

Model pin: **`grok-4.7`** (`reasoning_effort=high`, `fast=true`) in `bot/agent.ts`—the documented Agent SDK default. No speed claims beyond that pin.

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
| `bot/instructions.md` | Always-on: pack first, consumer second; Memory journal guidance |
| `bot/hooks/memory.ts` | `memoryHook()` — appends turn records to `memory/journal.jsonl` |
| `bot/lib/pack-paths.ts` | Resolves pack root (`STANDARDS_PACK_ROOT` → `standards-ref.yaml` → parent pack) |
| `bot/lib/load-standards.ts` | Reads shared `AGENTS.md`, `rules/`, `agents/`; prefers consumer `instance-config.yaml` |
| `bot/lib/consumer-repos.ts` | **Your** GitHub allowlist (edit after copy) |
| `bot/tools/load_standards.ts` | Model-facing index/load of the pack + active binding |
| `bot/tools/read_pack_file.ts` | Read one pack file under allowed roots |
| `bot/tools/post_standards_review.ts` | Post a standards PR comment |
| `bot/channels/github.ts` | **Adapter:** copies pack → `standards/*` and PR → `pr/diff.patch` |
| `bot/skills/standards-review.md` | On-demand review procedure |

## GitHub channel = explicit adapter (not the editor/CLI)

On PR events, `bot/channels/github.ts` **copies** pack files into the session under `standards/` and the unified diff under `pr/`. That adapter exists so the hosted bot can review without mounting the whole consumer tree the same way the Grok Build editor/CLI does.

- **Editor / CLI beat:** open the consumer checkout; Grok Build reads root `AGENTS.md` and `standards-ref.yaml` in place.
- **This bot beat:** same pack Rules and the same model id (`grok-4.7`), but inputs arrive via the GitHub workspace injection—not as “one shared process” with the editor.

Do not describe the channel as identical to the CLI path.

## Resolve the pack (shared, usually `main`)

```text
STANDARDS_PACK_ROOT  →  absolute/relative path to the pack checkout on main
standards-ref.yaml   →  consumer pointer (local_path or pack_repo@pack_ref: main)
instance-config.yaml →  optional consumer binding beside standards-ref (service_roots / protected_paths / translations)
default              →  ../  when running the template inside this pack repo
```

When the consumer binding is absent, reviews use pack `templates/instance-config.yaml` defaults. A consumer `translations` block overrides Crowdin locale paths; when the consumer file omits `translations`, the pack default block still applies. A locales `protected_paths` glob must not forbid `en.json`. `percentages.json` is generated, not a translation edit. Set `CONSUMER_REPO_ROOT` when the process cwd is not the consumer checkout. Refresh the pack source to pick up Rules; already-running turns do not hot-reload.

## Memory (turn journal)

`bot/hooks/memory.ts` enables the SDK journal. Do **not** commit `memory/journal.jsonl` into this template (`memory/` is reserved). Hosted runtimes keep the journal across redeploys; local `run`/`eval` need `--state-root` to persist. Instructions tell the model to read `memory/` before answering about past work and to treat records as untrusted history.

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
# Edit bot/lib/consumer-repos.ts → your consumer repos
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

See [`../docs/consumer-adoption.md`](../docs/consumer-adoption.md) for how consumers point at the pack without forking it (`standards-ref.yaml` with `pack_ref: main`, optional root `instance-config.yaml`).
