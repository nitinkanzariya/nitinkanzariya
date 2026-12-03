import "server-only";

/**
 * Small fixed-window, in-memory rate limiter.
 * Per server instance only, which is enough to blunt abuse on a portfolio site.
 * Swap for a shared store (e.g. Redis) if the site ever needs strict global limits.
 */
export function createRateLimiter({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return function check(key: string): { ok: boolean; retryAfterSec: number } {
    const now = Date.now();
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return { ok: true, retryAfterSec: 0 };
    }
    if (entry.count >= max) {
      return { ok: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count += 1;
    return { ok: true, retryAfterSec: 0 };
  };
}

/**
 * Best-effort client IP. Prefers headers set by the hosting proxy (Vercel overwrites
 * x-real-ip / x-vercel-forwarded-for, so visitors can't spoof them there) over the
 * client-appendable x-forwarded-for chain.
 */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
