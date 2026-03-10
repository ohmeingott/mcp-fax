import { describe, it, expect, vi, beforeEach } from "vitest";
import { McpFaxClient } from "./api-client.js";

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("McpFaxClient", () => {
  let client: McpFaxClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new McpFaxClient("https://api.mcpfax.dev", "mfx_sk_test123");
  });

  it("sends a fax", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "fax_abc", status: "queued", created_at: "2026-01-01" }),
    });

    const result = await client.sendFax("+4930123456", "JVBERi0=", "doc.pdf");
    expect(result.id).toBe("fax_abc");
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.mcpfax.dev/v1/fax/send",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer mfx_sk_test123",
        }),
      }),
    );
  });

  it("checks fax status", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "fax_abc", status: "delivered" }),
    });

    const result = await client.getFaxStatus("fax_abc");
    expect(result.status).toBe("delivered");
  });

  it("throws on API error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: "unauthorized", message: "Bad key" } }),
    });

    await expect(client.sendFax("+4930123456", "JVBERi0=")).rejects.toThrow("Bad key");
  });
});
