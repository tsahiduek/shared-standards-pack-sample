import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { loadStandards } from "../lib/load-standards.js";

export default defineTool({
  description:
    "Load the shared standards pack (AGENTS.md, rules/, agents/) plus the active instance binding (consumer instance-config.yaml next to standards-ref.yaml when present; else pack defaults). Call before reviewing or changing a consumer monorepo.",
  effect: "read",
  inputSchema: z.object({
    includeBodies: z
      .boolean()
      .optional()
      .describe("When true, include full rule and agent template text. Default false (index only)."),
  }),
  async execute({ includeBodies }) {
    const snap = await loadStandards();
    return {
      packRoot: snap.packRoot,
      source: snap.source,
      agentsMdPreview: snap.agentsMd.slice(0, 4000),
      rules: snap.rules.map((r) => r.name),
      agentTemplates: snap.agentTemplates.map((a) => a.name),
      instanceConfigSource: snap.instanceConfigSource,
      hasInstanceConfig: snap.instanceConfig !== null,
      hasPackInstanceConfig: snap.packInstanceConfig !== null,
      ruleBodies: includeBodies ? snap.ruleBodies : undefined,
      agentBodies: includeBodies ? snap.agentBodies : undefined,
      instanceConfig: includeBodies ? snap.instanceConfig : undefined,
      packInstanceConfig: includeBodies ? snap.packInstanceConfig : undefined,
    };
  },
});
