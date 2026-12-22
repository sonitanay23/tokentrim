/**
 * Reads an API key from the environment. Keys never contain whitespace, but copying one
 * from a dashboard can add a line break, which makes it an invalid HTTP header.
 */
export function readSecret(name: string): string | undefined {
  return process.env[name]?.replace(/\s+/g, "") || undefined;
}

/** Error text that is safe to log: some fetch errors quote the header, key included. */
export function safeErrorMessage(err: unknown, secrets: (string | undefined)[]): string {
  let text = err instanceof Error ? err.message : String(err);
  for (const secret of secrets) {
    if (secret) text = text.replaceAll(secret, "[secret]");
  }
  return text;
}
