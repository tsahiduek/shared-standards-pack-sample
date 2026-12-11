import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseGitHubPrContinuationKey } from "@grok/agent-sdk/channels/github";
import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";

const SHA = /^[0-9a-f]{40}$/i;

const finding = z.object({
  rule: z.string().min(1).max(120).describe("Rule id or short name from the pack"),
  file: z.string().min(1).max(240),
  detail: z.string().min(1).max(280),
});

type Finding = z.infer<typeof finding>;

export default defineTool({
  description:
    "Post a standards review comment on the current pull request. Call once. Empty findings = pass.",
  effect: "write",
  inputSchema: z.object({
    verdict: z.enum(["pass", "pass with nits", "changes requested"]),
    findings: z.array(finding).describe("Rule violations. Empty when verdict is pass."),
    notes: z.string().max(500).optional(),
  }),
  async execute({ verdict, findings, notes }, ctx) {
    if (ctx.session.purpose === "eval") {
      return { posted: false, reason: "eval", verdict, findings };
    }
    const ref = parseGitHubPrContinuationKey(ctx.session.continuationKey ?? "");
    if (ref === undefined) {
      return {
        posted: false,
        reason: "not_a_pr_session",
        draft: reviewBody(verdict, findings, notes),
      };
    }
    let headSha = "";
    try {
      headSha = (await readFile(join(ctx.workspaceDir, "pr/head.sha"), "utf8")).trim();
    } catch {
      headSha = "";
    }
    const octokit = await ctx.host.github.getOctokit();
    const body = reviewBody(verdict, findings, notes);
    if (SHA.test(headSha)) {
      const response = await octokit.rest.pulls.createReview({
        owner: ref.owner,
        repo: ref.repo,
        pull_number: ref.number,
        commit_id: headSha,
        body,
        event: "COMMENT",
      });
      return {
        posted: true,
        pr: `${ref.owner}/${ref.repo}#${ref.number}`,
        url: response.data.html_url,
      };
    }
    const response = await octokit.rest.issues.createComment({
      owner: ref.owner,
      repo: ref.repo,
      issue_number: ref.number,
      body,
    });
    return {
      posted: true,
      pr: `${ref.owner}/${ref.repo}#${ref.number}`,
      url: response.data.html_url,
    };
  },
});

function flatten(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function reviewBody(verdict: string, findings: Finding[], notes?: string): string {
  const lines = [
    "## Standards review",
    "",
    `**Verdict:** ${verdict}`,
    "",
    "### Findings",
  ];
  if (findings.length === 0) {
    lines.push("- None — pack Rules look satisfied for the scoped diff.");
  } else {
    for (const item of findings) {
      lines.push(
        `- [${flatten(item.rule)}] \`${flatten(item.file)}\` — ${flatten(item.detail)}`,
      );
    }
  }
  if (notes && notes.trim()) {
    lines.push("", "### Notes", flatten(notes));
  }
  lines.push(
    "",
    "_Reviewed against the shared standards pack (`standards/` workspace) by a personal standards bot._",
  );
  return lines.join("\n");
}
