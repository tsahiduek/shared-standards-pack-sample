#!/usr/bin/env node
/**
 * Scaffold a personal standards bot from the Shared Standards Pack template.
 *
 * Defaults pack_ref / checkout guidance to **main** (main-follow).
 * Lightweight for Agent SDK 0.7.9 — copies the template, does not invent a fake UI.
 *
 * Usage:
 *   npx --yes ./packages/create-standards-bot [target-dir]
 *   npx --yes github:tsahiduek/shared-standards-pack-sample#main:packages/create-standards-bot [target-dir]
 *   node packages/create-standards-bot/bin/create.mjs ~/bots/my-standards-bot
 */

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = resolve(__dirname, "..");
/** When this package lives at `<pack>/packages/create-standards-bot`. */
const PACK_FROM_LAYOUT = resolve(PKG_ROOT, "../..");
const DEFAULT_PACK_REPO =
  process.env.STANDARDS_PACK_REPO?.trim() ||
  "https://github.com/tsahiduek/shared-standards-pack-sample.git";
const DEFAULT_PACK_REF = process.env.STANDARDS_PACK_REF?.trim() || "main";
const AGENT_SDK = "@grok/agent-sdk@0.7.9";

function usage() {
  console.log(`Usage: create-standards-bot [target-dir] [options]

Scaffold a personal Grok Bot from the Shared Standards Pack standards-bot/
template, defaulting pack follow to ${DEFAULT_PACK_REF}.

Arguments:
  target-dir   Destination directory (default: ./my-standards-bot)

Options:
  --pack-root <path>   Use an existing pack checkout (skip clone)
  --pack-repo <url>    Git URL to clone when pack is not local (default: ${DEFAULT_PACK_REPO})
  --pack-ref <ref>     Branch/tag/SHA to follow (default: ${DEFAULT_PACK_REF})
  --name <npm-name>    package.json name for your bot (default: my-standards-bot)
  --no-install         Skip npm install in the new bot
  -h, --help           Show this help

Examples:
  npx --yes ./packages/create-standards-bot ~/bots/my-standards-bot
  npx --yes github:tsahiduek/shared-standards-pack-sample#main:packages/create-standards-bot \\
    ~/bots/my-standards-bot
`);
}

function parseArgs(argv) {
  const out = {
    target: undefined,
    packRoot: process.env.STANDARDS_PACK_ROOT?.trim() || undefined,
    packRepo: DEFAULT_PACK_REPO,
    packRef: DEFAULT_PACK_REF,
    name: "my-standards-bot",
    install: true,
    help: false,
  };
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      out.help = true;
    } else if (a === "--no-install") {
      out.install = false;
    } else if (a === "--pack-root") {
      out.packRoot = argv[++i];
    } else if (a === "--pack-repo") {
      out.packRepo = argv[++i];
    } else if (a === "--pack-ref") {
      out.packRef = argv[++i];
    } else if (a === "--name") {
      out.name = argv[++i];
    } else if (a.startsWith("-")) {
      throw new Error(`Unknown option: ${a}`);
    } else {
      positionals.push(a);
    }
  }
  out.target = positionals[0] ?? "./my-standards-bot";
  return out;
}

function looksLikePack(root) {
  return (
    existsSync(join(root, "AGENTS.md")) &&
    existsSync(join(root, "rules")) &&
    existsSync(join(root, "standards-bot", "package.json"))
  );
}

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: "inherit",
    encoding: "utf8",
    ...opts,
  });
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed (exit ${res.status})`);
  }
}

function defaultDurablePackDir() {
  return join(process.env.HOME || process.cwd(), "src", "shared-standards-pack-sample");
}

function clonePack(repo, ref) {
  const durable = defaultDurablePackDir();
  if (existsSync(durable) && looksLikePack(durable)) {
    console.log(`Using existing pack checkout at ${durable}`);
    // Stay on requested ref when possible (best-effort; ignore failures).
    spawnSync("git", ["-C", durable, "fetch", "origin", ref], { stdio: "inherit" });
    spawnSync("git", ["-C", durable, "checkout", ref], { stdio: "inherit" });
    spawnSync("git", ["-C", durable, "pull", "--ff-only", "origin", ref], {
      stdio: "inherit",
    });
    return { root: durable, ephemeral: false };
  }

  if (!existsSync(durable)) {
    console.log(`Cloning pack ${repo} @ ${ref} → ${durable}`);
    mkdirSync(dirname(durable), { recursive: true });
    run("git", ["clone", "--depth", "1", "--branch", ref, repo, durable]);
    if (!looksLikePack(durable)) {
      rmSync(durable, { recursive: true, force: true });
      throw new Error(`Clone at ${durable} does not look like the Shared Standards Pack`);
    }
    return { root: durable, ephemeral: false };
  }

  // Durable path exists but isn't the pack — fall back to temp for template copy only.
  const dir = mkdtempSync(join(tmpdir(), "standards-pack-"));
  console.log(`Cloning pack ${repo} @ ${ref} → temp ${dir} (template copy only)`);
  run("git", ["clone", "--depth", "1", "--branch", ref, repo, dir]);
  if (!looksLikePack(dir)) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`Clone at ${dir} does not look like the Shared Standards Pack`);
  }
  return { root: dir, ephemeral: true };
}

function resolvePackSource({ packRoot, packRepo, packRef }) {
  if (packRoot) {
    const abs = isAbsolute(packRoot) ? packRoot : resolve(process.cwd(), packRoot);
    if (!looksLikePack(abs)) {
      throw new Error(`--pack-root ${abs} is missing AGENTS.md / rules / standards-bot`);
    }
    return { root: abs, ephemeral: false };
  }
  if (looksLikePack(PACK_FROM_LAYOUT)) {
    return { root: PACK_FROM_LAYOUT, ephemeral: false };
  }
  return clonePack(packRepo, packRef);
}

function rewritePackageName(botRoot, name) {
  const pkgPath = join(botRoot, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  pkg.name = name;
  pkg.private = true;
  pkg.description = `Personal standards bot (from Shared Standards Pack template). Pack follow: main-follow.`;
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

function writeEnvExample(botRoot, packRootAbs, packRef) {
  const body = `# Personal standards bot — environment
# Pack follow: keep a checkout of the Shared Standards Pack on branch/ref below.
# Refresh with \`git -C "$STANDARDS_PACK_ROOT" pull\` (or re-clone). Updates appear
# after refresh — not mid-turn while a session is already running.

STANDARDS_PACK_ROOT=${packRootAbs}
STANDARDS_PACK_REF=${packRef}

# Optional: consumer monorepo cwd when the bot process is not started there
# CONSUMER_REPO_ROOT=/path/to/medusa
`;
  writeFileSync(join(botRoot, ".env.example"), body);
}

function writePackPointerNote(botRoot, packRepo, packRef) {
  const body = `# Pack pointer for this personal bot

This bot loads Rules / AGENTS.md / agents/ from a **Shared Standards Pack** checkout.

| Setting | Value |
|---------|-------|
| pack_repo | ${packRepo.replace(/\.git$/, "")} |
| pack_ref | ${packRef} (main-follow default) |
| env | \`STANDARDS_PACK_ROOT\` → absolute path to that checkout |

## Main-follow (default)

1. Keep a local clone of the pack on \`${packRef}\`.
2. Export \`STANDARDS_PACK_ROOT\` to that clone (see \`.env.example\`).
3. Periodically: \`git -C "$STANDARDS_PACK_ROOT" pull\` (or fetch + reset to origin/${packRef}).
4. Consumer repos should set \`pack_ref: ${packRef}\` in \`standards-ref.yaml\`.

Standards injected into a turn come from the checkout **as of process start / tool load**.
Pulling mid-session does not rewrite an already-running turn.

See pack docs: \`docs/following-pack-main.md\`, \`docs/create-your-bot.md\`.
`;
  writeFileSync(join(botRoot, "PACK.md"), body);
}

function printNextSteps({ targetAbs, packRootAbs, packRef, installed }) {
  console.log(`
✔ Created personal standards bot at:
  ${targetAbs}

Pack checkout (main-follow @ ${packRef}):
  ${packRootAbs}

This scaffold is for OPTIONAL local self-host (or template copy before a hosted deploy).
Primary path for most developers: Cursor-hosted bot + trusted account identity —
paste the starter prompt from docs/bootstrap-dev-bot.md (no login / CURSOR_API_KEY).

Local next steps (self-host only):
  1. cd ${targetAbs}
  2. export STANDARDS_PACK_ROOT="${packRootAbs}"
     # optional: copy .env.example → .env and load it in your shell
  3. ${installed ? "Already ran npm install." : "npm install"}
  4. npx --yes "${AGENT_SDK}" login
     # or CURSOR_API_KEY if you already self-host that way
  5. Edit bot/lib/consumer-repos.ts → your consumer repos (e.g. your-org/medusa)
  6. npm run validate && npm run check
  7. npm run dev
     # or: npx --yes "${AGENT_SDK}" serve --dev --cursor-events --repo owner/name

Local smoke:
  npx --yes "${AGENT_SDK}" run --json \\
    --message "Call load_standards and list Rule filenames."

Refresh pack later (not magic-live mid-turn):
  git -C "$STANDARDS_PACK_ROOT" pull

Existing hosted bot instead of scaffold? Point it at:
  ${packRootAbs}/docs/bootstrap-dev-bot.md
`);
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(String(err?.message ?? err));
    usage();
    process.exit(1);
  }
  if (opts.help) {
    usage();
    process.exit(0);
  }

  const targetAbs = isAbsolute(opts.target)
    ? opts.target
    : resolve(process.cwd(), opts.target);

  if (existsSync(targetAbs) && existsSync(join(targetAbs, "package.json"))) {
    console.error(`Refusing to overwrite existing project at ${targetAbs}`);
    process.exit(1);
  }

  let pack;
  try {
    pack = resolvePackSource(opts);
  } catch (err) {
    console.error(String(err?.message ?? err));
    process.exit(1);
  }

  const template = join(pack.root, "standards-bot");
  console.log(`Copying template from ${template} → ${targetAbs}`);
  mkdirSync(dirname(targetAbs), { recursive: true });
  cpSync(template, targetAbs, { recursive: true });

  // Drop lockfile so the personal bot resolves deps fresh for the developer's machine.
  // Keep package-lock if present — actually keeping lock is more reproducible for 0.7.9.
  // Leave package-lock as copied.

  rewritePackageName(targetAbs, opts.name);
  writeEnvExample(targetAbs, pack.root, opts.packRef);
  writePackPointerNote(targetAbs, opts.packRepo, opts.packRef);

  let installed = false;
  if (opts.install) {
    console.log("npm install …");
    try {
      run("npm", ["install"], { cwd: targetAbs });
      installed = true;
    } catch {
      console.warn("npm install failed — run it manually in the bot directory.");
    }
  }

  printNextSteps({
    targetAbs,
    packRootAbs: pack.root,
    packRef: opts.packRef,
    installed,
  });

  if (pack.ephemeral) {
    console.log(
      `Note: pack was cloned to a temp dir (${pack.root}).\n` +
        `  Re-clone or move it to a durable path and update STANDARDS_PACK_ROOT.\n` +
        `  Suggested durable clone:\n` +
        `    git clone --branch ${opts.packRef} ${opts.packRepo} ~/src/shared-standards-pack-sample\n`,
    );
  }
}

main();
