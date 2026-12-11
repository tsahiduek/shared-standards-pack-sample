import { defaultGitHubPullRequestDispatch, githubChannel } from "@grok/agent-sdk/channels/github";
import { standardsWorkspaceFiles } from "../lib/load-standards.js";

const MAX_DIFF_CHARS = 150_000;

/**
 * On PR events, inject the Shared Standards Pack into `standards/` and the
 * PR diff into `pr/`. The bot reviews the consumer repo against pack Rules—
 * it does not require the consumer to vendor the whole pack.
 */
export default githubChannel({
  botName: "shared-standards-bot",
  cursorAccount: true,
  deliverReplies: false,
  onComment: () => null,
  onPullRequest: (ctx, pr) => {
    if (pr.draft) {
      return null;
    }
    const dispatch = defaultGitHubPullRequestDispatch(ctx, pr);
    if (dispatch === null) {
      return null;
    }
    return {
      auth: dispatch.auth,
      context: [
        "Standards live under standards/ (platform pack). Read standards/AGENTS.md and standards/rules/ before judging the diff.",
        "Consumer PR diff is pr/diff.patch. Review only that diff against pack Rules.",
        "Call load_standards if you need an index; call post_standards_review once when done.",
      ],
      async workspaceFiles() {
        const octokit = await ctx.github.getOctokit();
        const diff = await octokit.rest.pulls.get({
          owner: ctx.repository.owner,
          repo: ctx.repository.name,
          pull_number: pr.number,
          mediaType: { format: "diff" },
        });
        const text = typeof diff.data === "string" ? diff.data : "";
        const standards = await standardsWorkspaceFiles(
          process.env.CONSUMER_REPO_ROOT,
        );
        return {
          ...standards,
          "pr/diff.patch":
            text.length > MAX_DIFF_CHARS
              ? `${text.slice(0, MAX_DIFF_CHARS)}\n…[truncated]\n`
              : text,
          "pr/head.sha": pr.headSha,
          "pr/meta.txt": [
            `repo=${ctx.repository.owner}/${ctx.repository.name}`,
            `number=${pr.number}`,
            `title=${pr.title}`,
          ].join("\n"),
        };
      },
    };
  },
});
