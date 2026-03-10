import type { MiddlewareHandler } from "hono";

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

// In-memory only. Entries are lazily cleaned on next request. Replace with Redis in Phase 2.
const counters = new Map<string, { count: number; resetAt: number }>();

export function rateLimiter(config: RateLimitConfig): MiddlewareHandler {
  return async (c, next) => {
    const key = c.req.header("Authorization") ?? c.req.header("x-forwarded-for") ?? "anonymous";
    const now = Date.now();

    let entry = counters.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + config.windowMs };
      counters.set(key, entry);
    }

    entry.count++;

    if (entry.count > config.maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      c.header("Retry-After", String(retryAfter));
      return c.json(
        { error: { code: "rate_limited", message: `Rate limit exceeded. Try again in ${retryAfter}s.` } },
        429,
      );
    }

    await next();
  };
}
