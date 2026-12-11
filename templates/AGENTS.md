# AGENTS.md (template)

> Copy this file to the root of your monorepo (or service subtree) and replace the placeholders. Keep it short so agents load it every turn.

## Intent

This repo uses a **Shared Standards Pack** (Rules + Cloud Agent prompt templates + light indexing guidance). Standards live in version control so any team can copy them. Prefer the pack over inventing one-off conventions mid-task.

## Model guidance

For complex or ambiguous work (cross-cutting design, triage, multi-service refactors, standards review), use **Grok 4.7**. Use a lighter model only when the change is narrow and already constrained by Rules.

## Codebase context

1. Load root `AGENTS.md` and `rules/` before editing.
2. Search the owning service under `{{SERVICE_ROOT}}` before proposing new modules or APIs.
3. Treat paths listed in `instance-config.yaml` as protected (`legacy/`, `generated/`, etc.): do not edit casually; escalate if a task requires it.
4. Prefer existing logging and error helpers over ad-hoc `console.*` or bare throws.
5. Keep PRs scoped; do not “drive-by” unrelated packages.

## Where to look

| Need | Location |
|------|----------|
| Coding Rules | `rules/` |
| Agent prompts | `agents/` |
| Pack instance config | `templates/instance-config.yaml` (or your adopted path) |
| Decisions | `adrs/` |

## Continuity (optional)

A personal Grok Bot can sit on top of this pack for memory across sessions. The bot is optional; the pack must remain useful without it.
