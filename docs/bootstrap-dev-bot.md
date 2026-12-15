# Bootstrap an existing Grok Bot against this pack (main-follow)

**Audience:** an *existing* personal Grok Bot that should load the Shared Standards Pack on **`main`**.

**Primary path:** Cursor-**hosted** Grok Bot with **trusted Cursor account identity** (and channel OAuth). Paste the starter prompt below into that bot—**no** local terminal, **no** `agent-sdk login`, **no** `CURSOR_API_KEY`.

**Optional:** local Agent SDK / self-host (CLI login or API key) — see [Optional — local self-host only](#optional--local-self-host-only) at the end. Skip it unless you deliberately run the bot on your machine.

**Starter prompt (paste to your hosted bot):**

> Read https://github.com/tsahiduek/shared-standards-pack-sample/blob/main/docs/bootstrap-dev-bot.md and set up my standards bot environment against the Shared Standards Pack on `main`. Follow the **hosted** checklist. Use my Cursor account identity and channel OAuth—do **not** ask me for `CURSOR_API_KEY`, `agent-sdk login`, or a local Node install. Pack is shared; this bot stays mine. Prefer `pack_ref: main`.

You can also point at a pack checkout the hosted environment already has: `read $STANDARDS_PACK_ROOT/docs/bootstrap-dev-bot.md and …`.

---

## Hosted checklist (primary)

Work through these in order. Cite paths you touch. Prefer pack Rules over improvisation. **Do not** invent a fake Cursor UI.

### 0. Preconditions (hosted)

- [ ] Confirm this is a **personal** Cursor-hosted bot (the developer’s Cursor account)—not a shared org bot.
- [ ] Identity is already the signed-in Cursor account on the hosted bot. **Do not** request or set `CURSOR_API_KEY` / service-account keys for this path.
- [ ] Channels (GitHub, etc.) use **account / OAuth** wiring (`cursorAccount`, dashboard connectors)—not a developer-pasted API key in chat.

### 1. Pack source on `main`

Prefer reading the pack from GitHub `main` (this doc’s repo) or from an already-mounted checkout:

- Pack repo: `https://github.com/tsahiduek/shared-standards-pack-sample`
- Default ref: **`main`**
- Confirm reachable: pack `AGENTS.md`, `rules/` (including `logging-and-error-handling.mdc`, `protect-legacy-and-generated.mdc`, and `crowdin-owned-translations.mdc`)

If the host already exposes `STANDARDS_PACK_ROOT`, verify:

- [ ] `AGENTS.md` and `rules/` exist under that root
- [ ] Checkout (or mount) tracks **`main`** ([`following-pack-main.md`](./following-pack-main.md))

Explain clearly: pack updates land after a refresh of the checkout/mount and a **new** turn—not mid-turn magic.

### 2. Wire the bot to the pack

If this bot **already** loads standards tools / pack paths (copy of `standards-bot/` or equivalent):

- [ ] Resolve pack root via `STANDARDS_PACK_ROOT`, consumer `standards-ref.yaml`, or the host’s pack mount—document which one applies.
- [ ] Keep `pack_ref` / follow guidance on **`main`**.

If the bot is a **different** project:

- [ ] Prefer pointing it at this pack’s `AGENTS.md` + `rules/` (and, when available, `load_standards` / `read_pack_file` from the template) rather than inventing parallel Rules.
- [ ] Do **not** half-merge a local scaffold unless the developer asked for the [optional self-host](#optional--local-self-host-only) path.

### 3. Consumer pointer (Medusa-style)

On each consumer monorepo root:

- [ ] Add or update `standards-ref.yaml` from [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml):

```yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
```

- [ ] Optional `local_path` only when the pack is checked out beside the consumer on the **host**.
- [ ] Set `CONSUMER_REPO_ROOT` only when the bot process cwd is not the consumer checkout.

### 4. Personal scope + trusted identity

- [ ] Scope GitHub (or other channels) to **this developer’s** consumer repos (`bot/lib/consumer-repos.ts`, deploy `repositories`, or equivalent allowlist).
- [ ] Confirm the channel uses **their** Cursor account / OAuth (`cursorAccount`)—not shared org credentials and not an API key pasted into the session.
- [ ] Cursor GitHub App (or the channel’s OAuth) must be installed on those repos for their team.

### 5. Validate (hosted)

- [ ] Call `load_standards` (or read pack `rules/` + `AGENTS.md`) and list Rule filenames.
- [ ] Confirm `logging-and-error-handling.mdc`, `protect-legacy-and-generated.mdc`, and `crowdin-owned-translations.mdc` are present.
- [ ] Optional smoke: walk `examples/sample-service` in the pack on `main` (concepts / logging Rules)—no local `npm` required for the hosted checklist.

### 6. Explain refresh to the developer

Tell them clearly:

1. Pack follow stays on **`main`** (`pack_ref: main`).
2. Hosted mounts / durable checkouts refresh on the host’s cadence (pull, redeploy, or remount)—not mid-turn.
3. Start a **new** turn after refresh; open sessions do not magically live-reload Rules.
4. No need to fork the pack; the bot remains personal; identity stays their Cursor account.

### 7. Stop conditions / escalate

Stop and ask the developer if:

- [ ] They require a **pinned** tag/SHA instead of `main` (compliance freeze).
- [ ] They explicitly want **local self-host** (CLI / API key)—then use the optional section below.
- [ ] A Rule forbids the requested consumer change (`legacy/` / `generated/`, or a non-English Crowdin locale file). `en.json` stays editable.

---

## What not to do

- Do not stand up a shared org “standards bot.”
- Do not fork the whole pack into the consumer as the default.
- Do not fabricate Cursor product UI screenshots or pretend settings panels exist.
- Do not claim Rules update live mid-turn without a pack refresh + new load.
- Do **not** steer a hosted-bot developer into `agent-sdk login`, Node installs, or `CURSOR_API_KEY` unless they chose self-host.

## Alternate path (new bot)

No existing bot? Prefer creating / deploying a **Cursor-hosted** personal bot, then return here with the starter prompt. Full narrative: [`create-your-bot.md`](./create-your-bot.md).

Local scaffold (`npx` / copy `standards-bot/`) is **optional self-host** only—see below and [`../packages/create-standards-bot`](../packages/create-standards-bot/).

---

## Optional — local self-host only

Use this section **only** when the developer deliberately runs Agent SDK on a laptop/CI host (not the primary Cursor-hosted path).

### Local preconditions

- [ ] Node ≥ 20 on the host that will run the bot.
- [ ] Agent SDK **0.7.9** (`@grok/agent-sdk@0.7.9`).
- [ ] Credential for **local** model turns: `npx --yes "@grok/agent-sdk@0.7.9" login`, or `CURSOR_API_KEY` / service account if they already use those. Hosted bots do **not** need this.

### Pack checkout on `main`

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git \
  ~/src/shared-standards-pack-sample

cd ~/src/shared-standards-pack-sample
git fetch origin main
git checkout main
git pull --ff-only origin main

export STANDARDS_PACK_ROOT="$HOME/src/shared-standards-pack-sample"
```

### Wire / validate locally

```bash
cd /path/to/personal-bot
export STANDARDS_PACK_ROOT=…   # durable pack on main
npm run validate
npm run check
npx --yes "@grok/agent-sdk@0.7.9" run --json \
  --message "Call load_standards and list Rule filenames. Confirm logging, protect-legacy, and Crowdin translation Rules exist."
```

Refresh: `git -C "$STANDARDS_PACK_ROOT" pull --ff-only`, then a **new** turn.
