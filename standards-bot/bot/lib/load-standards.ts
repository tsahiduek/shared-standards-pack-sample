import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  findConsumerInstanceConfig,
  type PackLayout,
  resolvePackLayout,
} from "./pack-paths.js";

export type PackFileSummary = {
  name: string;
  path: string;
  bytes: number;
};

export type StandardsSnapshot = {
  packRoot: string;
  source: PackLayout["source"];
  agentsMd: string;
  rules: PackFileSummary[];
  agentTemplates: PackFileSummary[];
  /** Pack template defaults (`templates/instance-config.yaml`). */
  packInstanceConfig: string | null;
  /**
   * Active binding for review: consumer `instance-config.yaml` next to
   * `standards-ref.yaml` when present; otherwise pack defaults.
   */
  instanceConfig: string | null;
  instanceConfigSource: "consumer" | "pack-default" | "none";
  ruleBodies: Record<string, string>;
  agentBodies: Record<string, string>;
};

async function listMarkdown(dir: string, exts: string[]): Promise<PackFileSummary[]> {
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }
  const out: PackFileSummary[] = [];
  for (const name of names.sort()) {
    if (!exts.some((ext) => name.endsWith(ext))) {
      continue;
    }
    const path = join(dir, name);
    const text = await readFile(path, "utf8");
    out.push({ name, path, bytes: Buffer.byteLength(text, "utf8") });
  }
  return out;
}

async function readOptional(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch {
    return null;
  }
}

/** Load AGENTS.md, rules/, agents/, and instance configs from pack + consumer. */
export async function loadStandards(
  consumerRoot?: string,
): Promise<StandardsSnapshot> {
  const layout = await resolvePackLayout(consumerRoot);
  const agentsMd = (await readOptional(layout.agentsMd)) ?? "";
  const rules = await listMarkdown(layout.rulesDir, [".mdc", ".md"]);
  const agentTemplates = await listMarkdown(layout.agentsDir, [".md"]);
  const packInstanceConfig = await readOptional(layout.instanceConfig);

  const consumerPath = await findConsumerInstanceConfig(
    consumerRoot ?? process.env.CONSUMER_REPO_ROOT ?? process.cwd(),
  );
  const consumerInstanceConfig =
    consumerPath !== undefined ? await readOptional(consumerPath) : null;

  let instanceConfig: string | null;
  let instanceConfigSource: StandardsSnapshot["instanceConfigSource"];
  if (consumerInstanceConfig !== null && consumerInstanceConfig.trim() !== "") {
    instanceConfig = consumerInstanceConfig;
    instanceConfigSource = "consumer";
  } else if (packInstanceConfig !== null) {
    instanceConfig = packInstanceConfig;
    instanceConfigSource = "pack-default";
  } else {
    instanceConfig = null;
    instanceConfigSource = "none";
  }

  const ruleBodies: Record<string, string> = {};
  for (const rule of rules) {
    ruleBodies[rule.name] = await readFile(rule.path, "utf8");
  }
  const agentBodies: Record<string, string> = {};
  for (const agent of agentTemplates) {
    agentBodies[agent.name] = await readFile(agent.path, "utf8");
  }

  return {
    packRoot: layout.packRoot,
    source: layout.source,
    agentsMd,
    rules,
    agentTemplates,
    packInstanceConfig,
    instanceConfig,
    instanceConfigSource,
    ruleBodies,
    agentBodies,
  };
}

/**
 * Workspace files the GitHub channel injects so the model reads pack standards
 * first. This is an explicit adapter (copy into `standards/`), not the same
 * process as the editor/CLI reading the consumer tree in place.
 *
 * Pass `consumerInstanceConfigText` when the PR host fetched the consumer
 * binding from the repo (no local `CONSUMER_REPO_ROOT` checkout).
 */
export async function standardsWorkspaceFiles(
  consumerRoot?: string,
  opts?: { consumerInstanceConfigText?: string | null },
): Promise<Record<string, string>> {
  const snap = await loadStandards(consumerRoot);
  const files: Record<string, string> = {
    "standards/AGENTS.md": snap.agentsMd,
    "standards/SOURCE.txt": [
      `packRoot=${snap.packRoot}`,
      `source=${snap.source}`,
      "These files are the shared platform standards pack.",
      "Your personal bot reviews against them; do not invent parallel rules.",
      "GitHub injection into standards/ is an adapter for this channel — not the same process as the editor/CLI reading the consumer checkout.",
    ].join("\n"),
  };

  if (snap.packInstanceConfig) {
    files["standards/pack-instance-config.yaml"] = snap.packInstanceConfig;
  }

  const fetched = opts?.consumerInstanceConfigText?.trim();
  if (fetched) {
    files["standards/instance-config.yaml"] = fetched;
    files["standards/INSTANCE_CONFIG_SOURCE.txt"] =
      "consumer (fetched next to standards-ref.yaml from the PR repo)\nUse service_roots for logging/error scope and protected_paths for protect-legacy checks.\nUse the consumer translations block when present; otherwise the pack default translations block. A locales protected_paths glob must not forbid en.json. percentages.json is generated, not a translation edit.";
  } else if (snap.instanceConfig) {
    files["standards/instance-config.yaml"] = snap.instanceConfig;
    files["standards/INSTANCE_CONFIG_SOURCE.txt"] =
      snap.instanceConfigSource === "consumer"
        ? "consumer (instance-config.yaml next to standards-ref.yaml)\nUse service_roots for logging/error scope and protected_paths for protect-legacy checks.\nUse the consumer translations block when present; otherwise the pack default translations block. A locales protected_paths glob must not forbid en.json. percentages.json is generated, not a translation edit."
        : "pack-default (templates/instance-config.yaml)\nConsumer had no instance-config.yaml beside standards-ref.yaml.\nUse the translations block for Crowdin locale paths. A locales protected_paths glob must not forbid en.json. percentages.json is generated, not a translation edit.";
  }

  for (const [name, body] of Object.entries(snap.ruleBodies)) {
    files[`standards/rules/${name}`] = body;
  }
  for (const [name, body] of Object.entries(snap.agentBodies)) {
    files[`standards/agents/${name}`] = body;
  }
  return files;
}
