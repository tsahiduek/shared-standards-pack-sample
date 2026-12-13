# create-standards-bot

**Optional** one-command scaffold for a **personal** standards bot from this pack’s `standards-bot/` template. Defaults to **main-follow** (`pack_ref: main`).

Use this only for **local self-host** (or as a way to copy the template before you push and deploy). The **primary** developer path is a Cursor-**hosted** Grok Bot with trusted account identity—see [`../../docs/bootstrap-dev-bot.md`](../../docs/bootstrap-dev-bot.md) and [`../../docs/create-your-bot.md`](../../docs/create-your-bot.md). Do not treat this `npx` flow as required onboarding.

Not a fake Cursor UI — copies the Agent SDK 0.7.9 template and prints **local** next steps (`login`, consumer-repos, `validate` / `dev`).

## Usage

From a pack checkout:

```bash
npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot
```

Without a local pack (clones `main` into a temp dir for the template copy; you should keep a durable pack checkout):

```bash
npx --yes github:tsahiduek/shared-standards-pack-sample#main:packages/create-standards-bot \
  ~/bots/my-standards-bot
```

Flags: `--pack-root`, `--pack-repo`, `--pack-ref`, `--name`, `--no-install`. See `bin/create.mjs --help`.

## After scaffold (local self-host)

1. `export STANDARDS_PACK_ROOT=…` (durable pack clone on `main`)
2. `npx --yes "@grok/agent-sdk@0.7.9" login` (or use `CURSOR_API_KEY` if you already self-host that way)
3. Edit `bot/lib/consumer-repos.ts`
4. `npm run validate && npm run dev`
5. Smoke: `npx --yes "@grok/agent-sdk@0.7.9" run --json --message "Call load_standards and list Rule filenames."`

Already have a **hosted** bot? Prefer [`../../docs/bootstrap-dev-bot.md`](../../docs/bootstrap-dev-bot.md) instead of this scaffold.
