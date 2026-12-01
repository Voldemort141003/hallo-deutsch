export function sanitizeCallbackUrl(
  rawUrl: string | undefined,
  fallback = "/progress"
): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}
