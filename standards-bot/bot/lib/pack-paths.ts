import { access, readFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BOT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
/** Pack root when this sample lives at `<pack>/standards-bot`. */
const DEFAULT_PACK_ROOT = resolve(BOT_ROOT, "..");

export type StandardsRef = {
  pack_repo?: string;
  pack_ref?: string;
  local_path?: string;
  notes?: string;
};

export type PackLayout = {
  packRoot: string;
  agentsMd: string;
  rulesDir: string;
  agentsDir: string;
  instanceConfig: string;
  source: "env" | "standards-ref" | "default-pack-root";
};

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve where the Shared Standards Pack lives.
 *
 * Priority:
 * 1. `STANDARDS_PACK_ROOT` (absolute or relative to cwd)
 * 2. `standards-ref.yaml` / `.standards-ref.yaml` under `CONSUMER_REPO_ROOT` or cwd
 *    (`local_path` only — remote clone is an ops concern; see docs/consumer-adoption.md)
 * 3. Parent of this sample (`../` from `standards-bot/`) when developing inside the pack
 */
export async function resolvePackLayout(
  consumerRoot = process.env.CONSUMER_REPO_ROOT ?? process.cwd(),
): Promise<PackLayout> {
  const fromEnv = process.env.STANDARDS_PACK_ROOT?.trim();
  if (fromEnv) {
    const packRoot = isAbsolute(fromEnv) ? fromEnv : resolve(process.cwd(), fromEnv);
    return layout(packRoot, "env");
  }

  const refPath = await findStandardsRef(consumerRoot);
  if (refPath !== undefined) {
    const ref = await parseStandardsRef(refPath);
    if (ref.local_path) {
      const packRoot = isAbsolute(ref.local_path)
        ? ref.local_path
        : resolve(dirname(refPath), ref.local_path);
      return layout(packRoot, "standards-ref");
    }
  }

  return layout(DEFAULT_PACK_ROOT, "default-pack-root");
}

async function findStandardsRef(consumerRoot: string): Promise<string | undefined> {
  for (const name of ["standards-ref.yaml", ".standards-ref.yaml"]) {
    const candidate = join(consumerRoot, name);
    if (await exists(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

/**
 * Consumer binding next to `standards-ref.yaml` (same directory).
 * Returns the path when present; otherwise undefined (use pack defaults).
 */
export async function findConsumerInstanceConfig(
  consumerRoot = process.env.CONSUMER_REPO_ROOT ?? process.cwd(),
): Promise<string | undefined> {
  const refPath = await findStandardsRef(consumerRoot);
  const dir = refPath !== undefined ? dirname(refPath) : consumerRoot;
  const candidate = join(dir, "instance-config.yaml");
  if (await exists(candidate)) {
    return candidate;
  }
  return undefined;
}

/** Minimal YAML subset: `key: value` lines (enough for standards-ref). */
async function parseStandardsRef(path: string): Promise<StandardsRef> {
  const text = await readFile(path, "utf8");
  const out: StandardsRef = {};
  for (const raw of text.split("\n")) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line || line.startsWith("---")) {
      continue;
    }
    const m = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(line);
    if (!m) {
      continue;
    }
    const key = m[1];
    const value = m[2].replace(/^["']|["']$/g, "").trim();
    if (key === "pack_repo" || key === "pack_ref" || key === "local_path" || key === "notes") {
      out[key] = value;
    }
  }
  return out;
}

function layout(packRoot: string, source: PackLayout["source"]): PackLayout {
  return {
    packRoot,
    agentsMd: join(packRoot, "AGENTS.md"),
    rulesDir: join(packRoot, "rules"),
    agentsDir: join(packRoot, "agents"),
    instanceConfig: join(packRoot, "templates", "instance-config.yaml"),
    source,
  };
}

export { BOT_ROOT, DEFAULT_PACK_ROOT };
