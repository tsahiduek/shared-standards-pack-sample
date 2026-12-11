import { readFile } from "node:fs/promises";
import { basename, join, normalize, resolve, sep } from "node:path";
import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { resolvePackLayout } from "../lib/pack-paths.js";

const ALLOWED_ROOTS = ["AGENTS.md", "rules", "agents", "templates", "adrs"] as const;

export default defineTool({
  description:
    "Read one file from the Shared Standards Pack (AGENTS.md, rules/*, agents/*, templates/*, adrs/*). Use after load_standards when you need a specific Rule or agent template.",
  effect: "read",
  inputSchema: z.object({
    relativePath: z
      .string()
      .min(1)
      .describe("Path relative to pack root, e.g. rules/logging-and-error-handling.mdc"),
  }),
  async execute({ relativePath }) {
    const layout = await resolvePackLayout();
    const cleaned = normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, "");
    const allowed = ALLOWED_ROOTS.some(
      (root) => cleaned === root || cleaned.startsWith(`${root}/`) || cleaned.startsWith(`${root}${sep}`),
    );
    if (!allowed) {
      return {
        ok: false as const,
        error: `Path must be under ${ALLOWED_ROOTS.join(", ")}`,
      };
    }
    const absolute = resolve(join(layout.packRoot, cleaned));
    if (!absolute.startsWith(resolve(layout.packRoot) + sep) && absolute !== resolve(layout.packRoot)) {
      return { ok: false as const, error: "Path escapes pack root" };
    }
    try {
      const text = await readFile(absolute, "utf8");
      return {
        ok: true as const,
        packRoot: layout.packRoot,
        relativePath: cleaned,
        name: basename(absolute),
        text,
      };
    } catch {
      return { ok: false as const, error: `Not found: ${cleaned}` };
    }
  },
});
