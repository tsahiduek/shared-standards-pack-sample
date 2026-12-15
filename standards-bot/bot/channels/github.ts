import { defaultGitHubPullRequestDispatch, githubChannel } from "@grok/agent-sdk/channels/github";
import { CONSUMER_REPOS, watches } from "../lib/consumer-repos.js";
import { standardsWorkspaceFiles } from "../lib/load-standards.js";

const MAX_DIFF_CHARS = 150_000;

/**
 * Per-developer GitHub channel: your Cursor account, your consumer repos.
 *
 * Explicit adapter: copies pack files into `standards/` and the consumer PR
 * into `pr/`. That is not the same process as the editor/CLI reading the
 * consumer tree in place.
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
        "Active binding is standards/instance-config.yaml (consumer file next to standards-ref.yaml when present; else pack defaults). Judge logging on service_roots, protect on protected_paths, and Crowdin translations on the translations block (directory, editable, generated; consumer block overrides those fields; else the pack default block). A locales protected_paths glob must not forbid en.json. percentages.json is generated, not a translation edit.",
        "Consumer PR diff is pr/diff.patch. Review only that diff against pack Rules.",
        "Call load_standards if you need an index; call post_standards_review once when done.",
      ],
      async workspaceFiles() {
        const octokit = await ctx.github.getOctokit();
        const owner = ctx.repository.owner;
        const repo = ctx.repository.name;
        const ref = pr.headSha;

        const [diff, consumerConfig] = await Promise.all([
          octokit.rest.pulls.get({
            owner,
            repo,
            pull_number: pr.number,
            mediaType: { format: "diff" },
          }),
          fetchRepoText(octokit, owner, repo, "instance-config.yaml", ref),
        ]);

        const text = typeof diff.data === "string" ? diff.data : "";
        const standards = await standardsWorkspaceFiles(
          process.env.CONSUMER_REPO_ROOT,
          { consumerInstanceConfigText: consumerConfig },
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

type OctokitLike = {
  rest: {
    repos: {
      getContent: (args: {
        owner: string;
        repo: string;
        path: string;
        ref?: string;
      }) => Promise<{ data: unknown }>;
    };
  };
};

/** Read a UTF-8 text file from the PR head; return null if missing. */
async function fetchRepoText(
  octokit: OctokitLike,
  owner: string,
  repo: string,
  path: string,
  ref: string,
): Promise<string | null> {
  try {
    const res = await octokit.rest.repos.getContent({ owner, repo, path, ref });
    const data = res.data;
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      "type" in data &&
      (data as { type?: string }).type === "file" &&
      "content" in data &&
      typeof (data as { content?: unknown }).content === "string"
    ) {
      const encoding = (data as { encoding?: string }).encoding ?? "base64";
      const content = (data as { content: string }).content.replace(/\n/g, "");
      return Buffer.from(content, encoding as BufferEncoding).toString("utf8");
    }
  } catch {
    return null;
  }
  return null;
}
