import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { apiKeyAuth } from "./middleware/auth.js";
import { rateLimiter } from "./middleware/rate-limit.js";
import { faxRoutes } from "./routes/fax.js";
import { accountRoutes } from "./routes/account.js";
import { SipgateService } from "./services/sipgate.js";

export function createApp() {
  const sipgate = new SipgateService({
    tokenId: process.env.SIPGATE_TOKEN_ID ?? "",
    token: process.env.SIPGATE_TOKEN ?? "",
    faxlineId: process.env.SIPGATE_FAXLINE_ID ?? "f0",
  });

  const app = new Hono();

  // Global middleware
  app.use("*", logger());
  app.use("*", cors());

  // Health check (no auth)
  app.get("/health", (c) => c.json({ status: "ok" }));

  // Protected routes
  app.use("/v1/*", apiKeyAuth);
  app.use("/v1/*", rateLimiter({ maxRequests: 100, windowMs: 60_000 }));
  app.route("/v1/fax", faxRoutes(sipgate));
  app.route("/v1/account", accountRoutes());

  // 404 fallback
  app.notFound((c) =>
    c.json({ error: { code: "not_found", message: "Not Found" } }, 404),
  );

  // Global error handler
  app.onError((err, c) => {
    console.error("Unhandled error:", err);
    return c.json(
      { error: { code: "internal_error", message: "Internal Server Error" } },
      500,
    );
  });

  return app;
}
