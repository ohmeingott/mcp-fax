import { Hono } from "hono";

export function accountRoutes() {
  const app = new Hono();

  app.get("/", async (c) => {
    // TODO (Phase 2): Fetch from database per API key
    return c.json({
      credits_remaining: -1, // -1 = unlimited (pre-billing)
      faxes_sent: 0,
    });
  });

  return app;
}
