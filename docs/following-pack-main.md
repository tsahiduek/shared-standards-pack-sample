# Following pack `main` (main-follow)

**Decision:** personal bots and consumer pointers **follow this pack’s `main` branch** by default. Pinning a tag/SHA remains available for compliance freezes; day-to-day onboarding prefers `main`.

**Primary runtime:** Cursor-**hosted** personal Grok Bot with trusted Cursor account identity. Local Agent SDK is optional self-host only ([`create-your-bot.md`](./create-your-bot.md)).

## What “main-follow” means

| Piece | Behavior |
|-------|----------|
| Pack repo | `https://github.com/tsahiduek/shared-standards-pack-sample` |
| Default ref | `main` |
| Consumer pointer | `standards-ref.yaml` → `pack_ref: main` (see [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml)) |
| Hosted bot (primary) | Resolves pack via host mount / `STANDARDS_PACK_ROOT` / reading pack `main` as configured for that deployment |
| Local self-host (optional) | Durable filesystem checkout + `STANDARDS_PACK_ROOT` (or `local_path`) |

The bot does **not** call a live “rules API.” It reads pack files (`AGENTS.md`, `rules/`, `agents/`) from a resolvable root—see `standards-bot/bot/lib/pack-paths.ts` for the local/template resolution order.

## Refresh model (not magic-live)

1. **Track `main`** — consumer `pack_ref: main`; host checkout or mount stays on that ref (or the pin you chose).
2. **Refresh** — pull/remount/redeploy the pack source when you want newer Rules.
3. **Visibility** — new/changed Rules appear in **later** bot turns after the refresh. An already-running turn that already loaded `standards/` does **not** hot-reload mid-turn.
4. **Consumer bump** — with `pack_ref: main`, you do **not** need a Medusa PR every time the pack moves; the host still needs a refreshed pack source. If you later pin a tag, bump `pack_ref` in a consumer PR.

```text
pack main ──refresh (pull / remount / redeploy)──► pack root visible to the bot
                                                      │
                                                      ▼
                                             next bot turn / load_standards
                                                      │
                                                      ▼
                                             standards/* for that session
```

## Hosted layout (primary)

- Keep consumer `standards-ref.yaml` on `pack_ref: main`.
- Ensure the hosted bot can read pack `AGENTS.md` + `rules/` (mounted checkout, synced `STANDARDS_PACK_ROOT`, or your team’s pack-injection path).
- Identity stays the developer’s **Cursor account** + channel OAuth—not an API key workflow.
- Do not assume Cloud hosting magically syncs the pack without a configured mount or refresh step.

Bootstrap checklist: [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md).

## Local layout (optional self-host)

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

CI or a laptop sync job can run the same pull before `agent-sdk serve`. Local model turns need `login` / `CURSOR_API_KEY`; that credential path is **not** the hosted primary story.

## `standards-ref.yaml` (consumer)

```yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
# local_path: ../shared-standards-pack-sample   # optional if checked out beside the consumer
```

`pack_ref` documents intent for humans and CI. The running bot still needs a resolvable pack root on the host (`STANDARDS_PACK_ROOT`, `local_path`, or equivalent mount). Remote clone-on-demand remains an ops concern outside the sample bot.

## When to pin instead of `main`

- Compliance or release freeze (“ship with Rules as of tag `v0.1.0`”)
- Reproducing an old review exactly
- Consumer CI that must fail on unexpected pack drift

Pin with `pack_ref: v0.1.0` (or a SHA), check out / mount that ref for the bot host, and bump deliberately.

## Related

- Create paths: [`create-your-bot.md`](./create-your-bot.md), [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md)
- Consumer adoption: [`consumer-adoption.md`](./consumer-adoption.md)
- ADR: [`../adrs/0004-main-follow-and-dual-create-paths.md`](../adrs/0004-main-follow-and-dual-create-paths.md)
- Hosted-first identity: [`../adrs/0005-hosted-bot-trusted-identity.md`](../adrs/0005-hosted-bot-trusted-identity.md)
