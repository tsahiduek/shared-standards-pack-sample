# Bootstrap an existing Grok Bot against this pack (main-follow)

**Audience:** an *existing* personal Grok Bot (or Cloud Agent session) that should load the Shared Standards Pack on **`main`**, without running `create-standards-bot`.

**Starter prompt (paste to your bot):**

> Read https://github.com/tsahiduek/shared-standards-pack-sample/blob/main/docs/bootstrap-dev-bot.md and set up my standards bot environment against the Shared Standards Pack on `main`. Follow the checklist. Do not invent a fake Cursor UI. Pack is shared; this bot stays mine.

You can also point at a local checkout: `read $STANDARDS_PACK_ROOT/docs/bootstrap-dev-bot.md and …`.

---

## Checklist for the assisting bot / human

Work through these in order. Cite paths you touch. Prefer pack Rules over improvisation.

### 0. Preconditions

- [ ] Confirm this is a **personal** bot instance (developer’s Cursor login / API key)—not a shared org bot.
- [ ] Node ≥ 20 available on the host that will run the bot.
- [ ] Agent SDK **0.7.9** is the target (`@grok/agent-sdk@0.7.9`).

### 1. Ensure a pack checkout on `main`

```bash
# If missing:
git clone https://github.com/tsahiduek/shared-standards-pack-sample.git \
  ~/src/shared-standards-pack-sample

cd ~/src/shared-standards-pack-sample
git fetch origin main
git checkout main
git pull --ff-only origin main

export STANDARDS_PACK_ROOT="$HOME/src/shared-standards-pack-sample"
```

- [ ] `test -f "$STANDARDS_PACK_ROOT/AGENTS.md"`
- [ ] `test -d "$STANDARDS_PACK_ROOT/rules"`
- [ ] Document for the developer: updates arrive after `git pull`, **not** mid-turn (see [`following-pack-main.md`](./following-pack-main.md)).

### 2. Wire the bot project to the pack

If the bot **is** already a copy of `standards-bot/`:

- [ ] Set `STANDARDS_PACK_ROOT` in the process environment (and `.env` / shell profile if they use one).
- [ ] Optionally add `.env.example` mirroring the create scaffold (`STANDARDS_PACK_ROOT`, `STANDARDS_PACK_REF=main`).
- [ ] Run `npm install` if deps are stale; keep `@grok/agent-sdk` on `^0.7.9`.

If the bot is a **different** Agent SDK project:

- [ ] Prefer scaffolding with [`create-standards-bot`](../packages/create-standards-bot/) **or** copying `$STANDARDS_PACK_ROOT/standards-bot` into a new directory, then migrate only the pieces they need (tools/channel)—do not half-merge blindly.
- [ ] At minimum, the bot must be able to resolve and read pack `AGENTS.md` + `rules/` (copy `bot/lib/pack-paths.ts`, `load-standards.ts`, and the `load_standards` / `read_pack_file` tools from the template).

### 3. Consumer pointer (Medusa-style)

On each consumer monorepo root:

- [ ] Add or update `standards-ref.yaml` from [`../templates/standards-ref.yaml`](../templates/standards-ref.yaml):

```yaml
pack_repo: https://github.com/tsahiduek/shared-standards-pack-sample
pack_ref: main
```

- [ ] If the pack sits beside the consumer, also set `local_path` (relative) so resolution works without env in that cwd.
- [ ] Set `CONSUMER_REPO_ROOT` when the bot process cwd is not the consumer checkout.

### 4. Personal scope

- [ ] Edit `bot/lib/consumer-repos.ts` (or serve with `--repo owner/name`) to the developer’s consumer repos.
- [ ] Confirm GitHub channel uses **their** account (`cursorAccount`), not shared credentials.
- [ ] `npx --yes "@grok/agent-sdk@0.7.9" login` (or `whoami` if already signed in).

### 5. Validate

```bash
cd /path/to/personal-bot
export STANDARDS_PACK_ROOT=…   # durable pack on main
npm run validate
npm run check
npx --yes "@grok/agent-sdk@0.7.9" run --json \
  "Call load_standards and list Rule filenames. Confirm logging and protect-legacy Rules exist."
```

- [ ] `load_standards` succeeds; Rules include `logging-and-error-handling.mdc` and `protect-legacy-and-generated.mdc`.
- [ ] Optional smoke: `$STANDARDS_PACK_ROOT/examples/sample-service` → `npm start`.

### 6. Explain refresh to the developer

Tell them clearly:

1. Pack checkout stays on `main`.
2. `git -C "$STANDARDS_PACK_ROOT" pull` when they want newer standards.
3. Restart or start a **new** turn after pull; open sessions do not magically live-reload Rules.
4. No need to fork the pack; bot remains personal.

### 7. Stop conditions / escalate

Stop and ask the developer if:

- [ ] They require a **pinned** tag/SHA instead of `main` (compliance freeze).
- [ ] The existing bot cannot load local files / env (hosted constraints)—document mounting `STANDARDS_PACK_ROOT` as an ops step.
- [ ] A Rule forbids the requested consumer change (`legacy/` / `generated/`).

---

## What not to do

- Do not stand up a shared org “standards bot.”
- Do not fork the whole pack into the consumer as the default.
- Do not fabricate Cursor product UI screenshots or pretend settings panels exist.
- Do not claim Rules update live mid-turn without a pack refresh + new load.

## Alternate path (new bot)

No existing bot? Prefer one-command create:

```bash
npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot
# from a pack checkout, or see packages/create-standards-bot/README.md
```

Full narrative: [`create-your-bot.md`](./create-your-bot.md).
