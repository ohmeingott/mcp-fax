import type { MiddlewareHandler } from "hono";

export const apiKeyAuth: MiddlewareHandler = async (c, next) => {
  const header = c.req.header("Authorization");

  if (!header || !header.startsWith("Bearer ")) {
    return c.json(
      { error: { code: "unauthorized", message: "Missing Authorization header" } },
      401,
    );
  }

  const token = header.slice(7);

  if (!token.startsWith("mfx_sk_")) {
    return c.json(
      { error: { code: "unauthorized", message: "Invalid API key format" } },
      401,
    );
  }

  // TODO (Phase 2): Validate token against database
  // For now, accept any mfx_sk_ prefixed token
  await next();
};
