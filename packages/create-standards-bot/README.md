# create-standards-bot

One-command scaffold for a **personal** standards bot from this pack’s `standards-bot/` template. Defaults to **main-follow** (`pack_ref: main`).

Not a fake Cursor UI — copies the Agent SDK 0.7.9 template and prints login / consumer-repo next steps.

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

## After scaffold

1. `export STANDARDS_PACK_ROOT=…` (durable pack clone on `main`)
2. `npx --yes "@grok/agent-sdk@0.7.9" login`
3. Edit `bot/lib/consumer-repos.ts`
4. `npm run validate && npm run dev`

Already have a bot? Use [`../../docs/bootstrap-dev-bot.md`](../../docs/bootstrap-dev-bot.md) instead.
