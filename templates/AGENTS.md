# AGENTS.md (template)

> Copy useful sections into the root of your consumer monorepo (or service subtree). Prefer a `standards-ref.yaml` pointer to the platform pack when the Shared Standards Bot is available—you do not need to fork the whole pack.

## Intent

This repo follows the **platform Shared Standards Pack** (Rules + Cloud Agent prompt templates + light indexing guidance). When a platform bot is attached, it loads Rules from the pack checkout named in `standards-ref.yaml`, not from a local fork. Prefer pack Rules over inventing one-off conventions mid-task.

## Model guidance

For complex or ambiguous work (cross-cutting design, triage, multi-service refactors, standards review), use **Grok 4.7**. Use a lighter model only when the change is narrow and already constrained by Rules.

## Codebase context

1. Load platform pack guidance first (`standards-ref.yaml` → pack `AGENTS.md` / `rules/`, or a local copy under `rules/` if you vendored files).
2. Search the owning service under `{{SERVICE_ROOT}}` before proposing new modules or APIs.
3. Treat paths listed in instance config as protected (`legacy/`, `generated/`, etc.): do not edit casually; escalate if a task requires it.
4. Prefer existing logging and error helpers over ad-hoc `console.*` or bare throws.
5. Keep PRs scoped; do not “drive-by” unrelated packages.

## Where to look

| Need | Location |
|------|----------|
| Pack pointer | `standards-ref.yaml` (recommended) |
| Coding Rules | Platform pack `rules/` (or local copy) |
| Agent prompts | Platform pack `agents/` |
| Pack instance config | `templates/instance-config.yaml` (or your adopted path) |
| Decisions | Pack `adrs/` |

## Continuity (optional)

A personal Grok Bot can sit on top for memory across sessions. The **platform** Shared Standards Bot is the shared automation layer; personal bots are optional and must not replace pack Rules.
