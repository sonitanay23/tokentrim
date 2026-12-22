/** Best-effort caller IP. Vercel sets x-forwarded-for itself, so visitors can't spoof it there. */
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
