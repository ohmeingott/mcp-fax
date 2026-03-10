import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";
import { faxRoutes } from "./fax.js";
import type { SipgateService } from "../services/sipgate.js";

const mockSipgate: SipgateService = {
  sendFax: vi.fn(),
  getFaxStatus: vi.fn(),
} as unknown as SipgateService;

function createTestApp() {
  const app = new Hono();
  const routes = faxRoutes(mockSipgate);
  app.route("/v1/fax", routes);
  return app;
}

describe("POST /v1/fax/send", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sends a fax with valid input", async () => {
    (mockSipgate.sendFax as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      sessionId: "session-abc",
    });

    const app = createTestApp();
    const res = await app.request("/v1/fax/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: "+4930123456",
        document: "JVBERi0xLjQ=",
        filename: "test.pdf",
      }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe("session-abc");
    expect(body.status).toBe("queued");
    expect(body.created_at).toBeDefined();
  });

  it("rejects invalid German fax number", async () => {
    const app = createTestApp();
    const res = await app.request("/v1/fax/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: "+1555123456",
        document: "JVBERi0xLjQ=",
      }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe("invalid_number");
  });

  it("rejects non-PDF documents", async () => {
    const app = createTestApp();
    const res = await app.request("/v1/fax/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: "+4930123456",
        document: "bm90YXBkZg==",
      }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe("invalid_document");
  });
});

describe("GET /v1/fax/:id", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns fax status", async () => {
    (mockSipgate.getFaxStatus as ReturnType<typeof vi.fn>).mockResolvedValueOnce("SENT");

    const app = createTestApp();
    const res = await app.request("/v1/fax/fax-123");

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe("fax-123");
    expect(body.status).toBe("delivered");
  });
});
