---
name: standards-review
description: Review a consumer PR diff against the platform Shared Standards Pack Rules and post a structured comment.
---

# Standards review skill

Use when asked to review a pull request for pack compliance.

1. Ensure pack context is loaded (`standards/` workspace or `load_standards` with bodies).
2. Follow `agents/standards-review-agent.md` from the pack for process and output shape.
3. Only judge the provided diff (`pr/diff.patch`).
4. Finish with exactly one `post_standards_review` call.
