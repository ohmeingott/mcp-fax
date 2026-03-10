import { describe, it, expect, vi, beforeEach } from "vitest";
import { SipgateService } from "./sipgate.js";

// Mock global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("SipgateService", () => {
  let service: SipgateService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new SipgateService({
      tokenId: "token-TEST",
      token: "test-token-value",
      faxlineId: "f0",
    });
  });

  describe("sendFax", () => {
    it("sends a fax and returns the session ID", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ sessionId: "session-123" }),
      });

      const result = await service.sendFax("+4930123456", "JVBERi0xLjQ=", "test.pdf");

      expect(mockFetch).toHaveBeenCalledWith(
        "https://api.sipgate.com/v2/sessions/fax",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            Authorization: expect.stringMatching(/^Basic /),
          }),
        }),
      );
      expect(result).toEqual({ sessionId: "session-123" });
    });

    it("throws on API error", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: "Forbidden",
        text: async () => "Forbidden",
      });

      await expect(
        service.sendFax("+4930123456", "JVBERi0xLjQ=", "test.pdf"),
      ).rejects.toThrow("sipgate API error: 403 Forbidden");
    });
  });

  describe("getFaxStatus", () => {
    it("returns the fax status", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ faxStatusType: "SENT" }),
      });

      const result = await service.getFaxStatus("session-123");
      expect(result).toBe("SENT");
    });
  });
});
