import { defineAgent } from "@grok/agent-sdk";

/**
 * Per-developer standards bot template.
 *
 * - Standards source: shared pack (STANDARDS_PACK_ROOT / standards-ref / ../)
 * - Work target: a consumer monorepo (e.g. Medusa) under your GitHub account
 * - Credentials / continuity: yours — copy this project; do not share one org bot
 */
export default defineAgent({
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
  tools: ["read", "grep"],
  local: {
    // Default cache cwd: consumer checkouts are attached per-turn via GitHub
    // workspaceFiles / CONSUMER_REPO_ROOT, not by inheriting this pack tree.
    sandbox: true,
  },
});
