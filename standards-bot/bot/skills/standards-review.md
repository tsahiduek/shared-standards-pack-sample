---
name: standards-review
description: Review a consumer PR diff against the platform Shared Standards Pack Rules and post a structured comment.
---

# Standards review skill

Use when asked to review a pull request for pack compliance.

1. Ensure pack context is loaded (`standards/` workspace or `load_standards` with bodies).
2. Read the **active** instance binding (`standards/instance-config.yaml`): consumer file next to `standards-ref.yaml` when present; else pack defaults. Use `service_roots` for logging/error scope, `protected_paths` for protect checks, and `translations` (`directory`, `editable`, `generated`) for Crowdin locale paths (a consumer block overrides those fields; otherwise the pack default block). A locales `protected_paths` glob must not forbid `en.json`. `percentages.json` is generated, not a translation edit.
3. Follow `agents/standards-review-agent.md` from the pack for process and output shape.
4. Only judge the provided diff (`pr/diff.patch`).
5. Finish with exactly one `post_standards_review` call.
