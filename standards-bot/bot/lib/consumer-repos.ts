/**
 * Repos *your* bot watches. Replace with the consumer monorepos you work on
 * (for example Medusa). This is per-developer config—not an org-wide list.
 *
 * Alternatively leave the channel on `cursorAccount: true` and pass
 * `--repo owner/name` at serve / deploy time.
 */
export const CONSUMER_REPOS: readonly string[] = [
  // "your-org/medusa",
];

export function watches(fullName: string): boolean {
  if (CONSUMER_REPOS.length === 0) {
    return true;
  }
  return CONSUMER_REPOS.some((repo) => repo.toLowerCase() === fullName.toLowerCase());
}
