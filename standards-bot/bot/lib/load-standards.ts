import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { type PackLayout, resolvePackLayout } from "./pack-paths.js";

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
  instanceConfig: string | null;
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

/** Load AGENTS.md, rules/, agents/, and instance config from the pack root. */
export async function loadStandards(
  consumerRoot?: string,
): Promise<StandardsSnapshot> {
  const layout = await resolvePackLayout(consumerRoot);
  const agentsMd = (await readOptional(layout.agentsMd)) ?? "";
  const rules = await listMarkdown(layout.rulesDir, [".mdc", ".md"]);
  const agentTemplates = await listMarkdown(layout.agentsDir, [".md"]);
  const instanceConfig = await readOptional(layout.instanceConfig);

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
    instanceConfig,
    ruleBodies,
    agentBodies,
  };
}

/** Workspace files the GitHub channel injects so the model reads pack standards first. */
export async function standardsWorkspaceFiles(
  consumerRoot?: string,
): Promise<Record<string, string>> {
  const snap = await loadStandards(consumerRoot);
  const files: Record<string, string> = {
    "standards/AGENTS.md": snap.agentsMd,
    "standards/SOURCE.txt": [
      `packRoot=${snap.packRoot}`,
      `source=${snap.source}`,
      "These files are the shared platform standards pack.",
      "Your personal bot reviews against them; do not invent parallel rules.",
    ].join("\n"),
  };
  if (snap.instanceConfig) {
    files["standards/instance-config.yaml"] = snap.instanceConfig;
  }
  for (const [name, body] of Object.entries(snap.ruleBodies)) {
    files[`standards/rules/${name}`] = body;
  }
  for (const [name, body] of Object.entries(snap.agentBodies)) {
    files[`standards/agents/${name}`] = body;
  }
  return files;
}
