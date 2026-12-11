import { defineAgent } from "@grok/agent-sdk";

/**
 * Platform standards bot.
 *
 * - Standards source: this pack (STANDARDS_PACK_ROOT / standards-ref / ../)
 * - Work target: a consumer monorepo (e.g. Medusa), not a fork of the pack
 * - Built-in tools: read, grep; authored: load_standards, read_pack_file, post_standards_review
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
