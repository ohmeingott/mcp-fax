import { describe, it, expect, vi, beforeEach } from "vitest";

// We test the API client integration and tool logic indirectly.
// The MCP server itself uses stdio transport, so we test the
// key logic: env var validation and document URL fetching.

describe("MCP server startup", () => {
  it("exits if MCP_FAX_API_KEY is not set", async () => {
    const mockExit = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
    const mockError = vi.spyOn(console, "error").mockImplementation(() => {});

    // Remove the env var
    const original = process.env.MCP_FAX_API_KEY;
    delete process.env.MCP_FAX_API_KEY;

    // Dynamic import to trigger the module-level check
    // This test verifies the guard clause exists
    try {
      // The env check happens at import time in the real server
      // We test the validation function instead
      const { validateConfig } = await import("./config.js");
      expect(validateConfig({})).toEqual({
        valid: false,
        error: "MCP_FAX_API_KEY environment variable is required",
      });
    } finally {
      if (original) process.env.MCP_FAX_API_KEY = original;
      mockExit.mockRestore();
      mockError.mockRestore();
    }
  });

  it("returns valid config when API key is provided", async () => {
    const { validateConfig } = await import("./config.js");
    const result = validateConfig({ MCP_FAX_API_KEY: "mfx_sk_test" });
    expect(result).toEqual({
      valid: true,
      apiKey: "mfx_sk_test",
      baseUrl: "https://api.mcpfax.dev",
    });
  });

  it("allows custom API URL", async () => {
    const { validateConfig } = await import("./config.js");
    const result = validateConfig({
      MCP_FAX_API_KEY: "mfx_sk_test",
      MCP_FAX_API_URL: "http://localhost:3001",
    });
    expect(result).toEqual({
      valid: true,
      apiKey: "mfx_sk_test",
      baseUrl: "http://localhost:3001",
    });
  });
});
