import { defaultGitHubPullRequestDispatch, githubChannel } from "@grok/agent-sdk/channels/github";
import { CONSUMER_REPOS, watches } from "../lib/consumer-repos.js";
import { standardsWorkspaceFiles } from "../lib/load-standards.js";

const MAX_DIFF_CHARS = 150_000;

/**
 * Per-developer GitHub channel: your Cursor account, your consumer repos.
 * Injects the *shared* pack into `standards/` and the consumer PR into `pr/`.
 */
export default githubChannel({
  botName: "standards-bot",
  // Empty CONSUMER_REPOS → cursorAccount: true and pass --repo at serve time.
  // Non-empty → pin the allowlist in your personal bot copy.
  cursorAccount:
    CONSUMER_REPOS.length > 0 ? { repos: [...CONSUMER_REPOS] } : true,
  deliverReplies: false,
  onComment: () => null,
  onPullRequest: (ctx, pr) => {
    const fullName = `${ctx.repository.owner}/${ctx.repository.name}`;
    if (!watches(fullName)) {
      return null;
    }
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
        "Standards live under standards/ (shared platform pack). Read standards/AGENTS.md and standards/rules/ before judging the diff.",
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
            `repo=${fullName}`,
            `number=${pr.number}`,
            `title=${pr.title}`,
          ].join("\n"),
        };
      },
    };
  },
});
