import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { isValidGermanFaxNumber, isValidBase64Pdf } from "@mcp-fax/shared";
import type { FaxStatus } from "@mcp-fax/shared";
import type { SipgateService } from "../services/sipgate.js";

const sendFaxSchema = z.object({
  to: z.string(),
  document: z.string(),
  filename: z.string().optional(),
});

function mapSipgateStatus(status: string): FaxStatus {
  switch (status) {
    case "PENDING":
      return "queued";
    case "SENDING":
      return "sending";
    case "SENT":
      return "delivered";
    case "FAILED":
      return "failed";
    default:
      return "queued";
  }
}

export function faxRoutes(sipgate: SipgateService) {
  const app = new Hono();

  // POST /send
  app.post(
    "/send",
    zValidator("json", sendFaxSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          { error: { code: "validation_error", message: "Invalid request body" } },
          400,
        );
      }
    }),
    async (c) => {
      const { to, document, filename } = c.req.valid("json");

      // Validate German fax number
      if (!isValidGermanFaxNumber(to)) {
        return c.json(
          { error: { code: "invalid_number", message: "Not a valid German fax number. Expected +49 followed by area code and number." } },
          400,
        );
      }

      // Validate PDF content
      if (!isValidBase64Pdf(document)) {
        return c.json(
          { error: { code: "invalid_document", message: "Document must be a base64-encoded PDF" } },
          400,
        );
      }

      // Check document size (base64 is ~4/3 of original)
      const sizeBytes = (document.length * 3) / 4;
      if (sizeBytes > 10 * 1024 * 1024) {
        return c.json(
          { error: { code: "document_too_large", message: "Document must be under 10MB" } },
          413,
        );
      }

      // TODO (Phase 3): Check credits
      // if (credits <= 0) return c.json({ error: { code: "no_credits", message: "No credits remaining. Please add funds." } }, 402);

      try {
        const result = await sipgate.sendFax(to.replace(/\s/g, ""), document, filename ?? "document.pdf");

        return c.json({
          id: result.sessionId,
          status: "queued",
          created_at: new Date().toISOString(),
        });
      } catch (err) {
        c.header("Retry-After", "30");
        return c.json(
          { error: { code: "upstream_error", message: "Failed to queue fax. Please try again." } },
          503,
        );
      }
    },
  );

  // GET /:id
  app.get("/:id", async (c) => {
    const id = c.req.param("id");

    try {
      const sipgateStatus = await sipgate.getFaxStatus(id);
      const status = mapSipgateStatus(sipgateStatus);
      return c.json({
        id,
        status,
        pages: undefined, // TODO (Phase 2): Track pages in database
        created_at: undefined, // TODO (Phase 2): Store in database on send
        completed_at: status === "delivered" || status === "failed" ? new Date().toISOString() : undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (message.includes("404")) {
        return c.json(
          { error: { code: "not_found", message: "Fax not found" } },
          404,
        );
      }
      c.header("Retry-After", "30");
      return c.json(
        { error: { code: "upstream_error", message: "Failed to retrieve fax status" } },
        503,
      );
    }
  });

  // GET / (list)
  app.get("/", async (c) => {
    // TODO (Phase 2): Implement with database-backed fax history
    return c.json({ data: [], has_more: false });
  });

  return app;
}
