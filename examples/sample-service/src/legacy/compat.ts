/**
 * Legacy shim — do not edit casually (see rules/protect-legacy-and-generated.mdc).
 * Older clients sent padded / mixed-case asset ids; keep normalization stable.
 */
export function legacyNormalizeAssetId(raw: string): string {
  return raw.trim().toLowerCase();
}
