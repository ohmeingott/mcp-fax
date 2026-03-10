import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";
import { rateLimiter } from "./rate-limit.js";

describe("rateLimiter middleware", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("allows requests under the limit", async () => {
    const app = new Hono();
    app.use("/*", rateLimiter({ maxRequests: 3, windowMs: 60_000 }));
    app.get("/test", (c) => c.json({ ok: true }));

    const res = await app.request("/test");
    expect(res.status).toBe(200);
  });

  it("returns 429 when limit exceeded", async () => {
    const app = new Hono();
    app.use("/*", rateLimiter({ maxRequests: 2, windowMs: 60_000 }));
    app.get("/test", (c) => c.json({ ok: true }));

    await app.request("/test");
    await app.request("/test");
    const res = await app.request("/test");

    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error.code).toBe("rate_limited");
    expect(res.headers.get("Retry-After")).toBeDefined();
  });
});
