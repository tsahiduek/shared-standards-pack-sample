# Create your personal standards bot (from this template)

**Pack = shared. Bot = yours.**

The Shared Standards Pack in this repository is platform-owned. `standards-bot/` is a **per-developer template**, not a shared org service. You copy (or scaffold from) it, sign in with **your** Cursor credentials, point it at the pack for Rules / `AGENTS.md` / agent templates, and attach **your** GitHub account to the consumer repos you work on (for example Medusa).

## New-hire flow (exact commands)

### 1. Get the pack (shared reference)

```bash
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git
cd shared-standards-pack-sample
export STANDARDS_PACK_ROOT="$PWD"
```

Keep this checkout for Rules. Prefer pulling `main` (or a pinned tag) rather than forking the pack for day-to-day work.

### 2. Instantiate *your* bot from the template

Copy the template **out of** the pack so your personal bot is not confused with the shared standards repo (and so `npm install` does not land inside a foreign workspace):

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

### 4. Point the bot at the shared pack

```bash
export STANDARDS_PACK_ROOT=/path/to/shared-standards-pack-sample
# Optional when cwd is not the consumer checkout:
# export CONSUMER_REPO_ROOT=/path/to/medusa
```

If the consumer already has `standards-ref.yaml`, the bot can resolve `local_path` from that file when `STANDARDS_PACK_ROOT` is unset—see [`consumer-adoption.md`](./consumer-adoption.md).

### 5. Scope GitHub to *your* consumer repos

Edit `bot/lib/consumer-repos.ts` (or pass `--repo owner/name` at serve time) so the channel watches the repos you care about, for example:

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

With `STANDARDS_PACK_ROOT` set to the pack:

```bash
# From the pack checkout — confirm the demo service still runs
cd "$STANDARDS_PACK_ROOT/examples/sample-service" && npm start
```

In another terminal, from your bot directory, run a one-shot turn (or use the playground while `dev` is up):

```bash
cd ~/bots/my-standards-bot
npx --yes "@grok/agent-sdk@0.7.9" run --json \
  "Call load_standards and list Rule filenames. Confirm logging and protect-legacy Rules exist."
```

Expect `load_standards` to succeed and to list pack Rules such as `logging-and-error-handling.mdc` and `protect-legacy-and-generated.mdc`.

### 8. Point at Medusa (consumer)

1. Ensure Medusa (or your fork) has a root `standards-ref.yaml` from [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml), or keep using `STANDARDS_PACK_ROOT`.
2. Set `CONSUMER_REPO_ROOT` to your Medusa checkout if needed.
3. Attach GitHub with your account to that repo (`--repo your-org/medusa` / channel allowlist).
4. Open or label a PR and confirm the session workspace includes `standards/` from the pack and `pr/diff.patch` from Medusa—not a fork of the pack.

### 9. Deploy (optional, still *your* bot)

When you want a hosted personal instance, deploy **your** copy with **your** secrets—never a single shared org bot that every engineer shares:

```bash
cd ~/bots/my-standards-bot
npx --yes "@grok/agent-sdk@0.7.9" deploy --dry-run --json
# After you review the dry run and approve: deploy with your team’s usual flags
```

See Cursor docs: `https://cursor.com/docs/agent-sdk` and the GitHub guide: `https://cursor.com/docs/agent-sdk/guides/github`.

## What stays shared vs what is yours

| Shared (platform pack) | Yours (personal bot) |
|------------------------|----------------------|
| `rules/`, `AGENTS.md`, `agents/`, ADRs | Bot project under `~/bots/...` |
| `templates/standards-ref.yaml` pattern | Cursor login / API keys |
| Org engineering conventions | GitHub channel scope, memory, continuity |

You do **not** fork the whole pack to get a bot. You instantiate the template and keep loading standards from the pack.
