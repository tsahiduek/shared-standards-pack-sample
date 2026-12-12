# Create your personal standards bot (from this template)

**Pack = shared. Bot = yours.** Default pack follow = **`main`** ([`following-pack-main.md`](./following-pack-main.md)).

The Shared Standards Pack in this repository is platform-owned. `standards-bot/` is a **per-developer template**, not a shared org service. You scaffold or copy it, sign in with **your** Cursor credentials, point it at a pack checkout on `main`, and attach **your** GitHub account to the consumer repos you work on (for example Medusa).

## Choose a path

| Path | When | Entry |
|------|------|--------|
| **A. One-command create** | New personal bot | [`../packages/create-standards-bot`](../packages/create-standards-bot/) |
| **B. Bootstrap existing bot** | You already have a Grok Bot | [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md) + starter prompt |
| **C. Manual copy** | Offline / custom layout | Steps below |

---

## Path A — `npx` create (preferred for new bots)

From a pack checkout on `main`:

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
cd shared-standards-pack-sample
git checkout main

npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot
```

Or without a prior checkout (tool clones the pack template; still keep a **durable** pack dir for `STANDARDS_PACK_ROOT`):

```bash
npx --yes github:tsahiduek/shared-standards-pack-sample#main:packages/create-standards-bot \
  ~/bots/my-standards-bot
```

The scaffolder:

- Copies `standards-bot/` to the target directory
- Defaults **pack_ref / follow guidance to `main`**
- Writes `.env.example` + `PACK.md`
- Runs `npm install` (unless `--no-install`)
- Prints next steps: `login`, edit `consumer-repos`, `validate` / `dev`

Then continue from [Sign in](#3-sign-in-with-your-cursor-account) below (skip the manual copy if create already did it).

---

## Path B — existing bot + starter prompt

Paste to your current bot:

> Read https://github.com/tsahiduek/shared-standards-pack-sample/blob/main/docs/bootstrap-dev-bot.md and set up my standards bot environment against the Shared Standards Pack on `main`.

Full checklist: [`bootstrap-dev-bot.md`](./bootstrap-dev-bot.md).

---

## Path C — manual new-hire flow

### 1. Get the pack on `main` (shared reference)

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
cd shared-standards-pack-sample
git checkout main
export STANDARDS_PACK_ROOT="$PWD"
```

Keep this checkout. Prefer **pulling `main`** for day-to-day updates ([`following-pack-main.md`](./following-pack-main.md)). Pin a tag/SHA only for freezes.

### 2. Instantiate *your* bot from the template

Copy the template **out of** the pack so your personal bot is not confused with the shared standards repo:

```bash
cp -R "$STANDARDS_PACK_ROOT/standards-bot" ~/bots/my-standards-bot
cd ~/bots/my-standards-bot
npm install
```

Optional: rename the package in `package.json` (for example `"name": "alex-standards-bot"`).

### 3. Sign in with your Cursor account

```bash
npx --yes "@grok/agent-sdk@0.7.9" whoami
# If unsigned:
npx --yes "@grok/agent-sdk@0.7.9" login
```

Model turns need **your** credential (`login`, or `CURSOR_API_KEY` / service account if you use those). Do not share org-wide bot credentials for this template.

### 4. Point the bot at the shared pack (`main`)

```bash
export STANDARDS_PACK_ROOT=/path/to/shared-standards-pack-sample
# Refresh when you want newer Rules (not mid-turn magic):
# git -C "$STANDARDS_PACK_ROOT" pull --ff-only

# Optional when cwd is not the consumer checkout:
# export CONSUMER_REPO_ROOT=/path/to/medusa
```

Consumer `standards-ref.yaml` should use `pack_ref: main` (see [`consumer-adoption.md`](./consumer-adoption.md)). The bot resolves `local_path` / `STANDARDS_PACK_ROOT` on disk—remote clone is an ops concern.

### 5. Scope GitHub to *your* consumer repos

Edit `bot/lib/consumer-repos.ts` (or pass `--repo owner/name` at serve time):

```ts
export const CONSUMER_REPOS = ["your-org/medusa"] as const;
```

Wire that list into `bot/channels/github.ts` via `cursorAccount: { repos: [...CONSUMER_REPOS] }` if you prefer a fixed allowlist over `cursorAccount: true` + CLI `--repo`.

### 6. Validate and run locally

```bash
cd ~/bots/my-standards-bot
npm run validate
npm run check
npx --yes "@grok/agent-sdk@0.7.9" info --json
npm run dev
# or: npx --yes "@grok/agent-sdk@0.7.9" serve --dev --cursor-events --repo your-org/medusa
```

### 7. Smoke-test against `examples/sample-service`

```bash
cd "$STANDARDS_PACK_ROOT/examples/sample-service" && npm start
```

In another terminal:

```bash
cd ~/bots/my-standards-bot
npx --yes "@grok/agent-sdk@0.7.9" run --json \
  "Call load_standards and list Rule filenames. Confirm logging and protect-legacy Rules exist."
```

Expect `load_standards` to list pack Rules such as `logging-and-error-handling.mdc` and `protect-legacy-and-generated.mdc`.

### 8. Point at Medusa (consumer)

1. Ensure Medusa (or your fork) has root `standards-ref.yaml` with `pack_ref: main` from [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml), or keep using `STANDARDS_PACK_ROOT`.
2. Set `CONSUMER_REPO_ROOT` to your Medusa checkout if needed.
3. Attach GitHub with your account (`--repo your-org/medusa` / channel allowlist).
4. Open or label a PR and confirm the session workspace includes `standards/` from the pack and `pr/diff.patch` from Medusa—not a fork of the pack.

### 9. Deploy (optional, still *your* bot)

```bash
cd ~/bots/my-standards-bot
npx --yes "@grok/agent-sdk@0.7.9" deploy --dry-run --json
# After you review the dry run and approve: deploy with your team’s usual flags
```

Hosted instances still need a mounted or synced pack checkout on `main` (or your pin). See Cursor docs: `https://cursor.com/docs/agent-sdk` and GitHub guide: `https://cursor.com/docs/agent-sdk/guides/github`.

## What stays shared vs what is yours

| Shared (platform pack) | Yours (personal bot) |
|------------------------|----------------------|
| `rules/`, `AGENTS.md`, `agents/`, ADRs on `main` | Bot project under `~/bots/...` |
| `templates/standards-ref.yaml` (`pack_ref: main`) | Cursor login / API keys |
| Org engineering conventions | GitHub channel scope, memory, continuity |

You do **not** fork the whole pack to get a bot. You scaffold/instantiate the template and keep loading standards from the pack checkout you refresh.
