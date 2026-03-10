import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { apiKeyAuth } from "./auth.js";

function createTestApp() {
  const app = new Hono();
  app.use("/*", apiKeyAuth);
  app.get("/test", (c) => c.json({ ok: true }));
  return app;
}

describe("apiKeyAuth middleware", () => {
  it("rejects requests without Authorization header", async () => {
    const app = createTestApp();
    const res = await app.request("/test");
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error.code).toBe("unauthorized");
  });

  it("rejects requests with invalid token format", async () => {
    const app = createTestApp();
    const res = await app.request("/test", {
      headers: { Authorization: "Bearer invalid" },
    });
    expect(res.status).toBe(401);
  });

  it("accepts requests with valid mfx_sk_ token", async () => {
    const app = createTestApp();
    const res = await app.request("/test", {
      headers: { Authorization: "Bearer mfx_sk_test123" },
    });
    expect(res.status).toBe(200);
  });
});
