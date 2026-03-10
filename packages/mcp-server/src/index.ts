#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { McpFaxClient } from "./api-client.js";
import { validateConfig } from "./config.js";

const config = validateConfig(process.env);
if (!config.valid) {
  console.error(`Error: ${config.error}`);
  process.exit(1);
}

const client = new McpFaxClient(config.baseUrl, config.apiKey);

const server = new McpServer({
  name: "mcp-fax",
  version: "0.1.0",
});

// Tool: send_fax
server.registerTool(
  "send_fax",
  {
    title: "Send Fax",
    description:
      "Send a fax to a German fax number. Accepts a base64-encoded PDF document or a URL to a PDF. The fax number must be in German format starting with +49.",
    inputSchema: {
      to: z.string().describe("German fax number in +49 format, e.g. +49 30 12345678"),
      document_base64: z
        .string()
        .optional()
        .describe("Base64-encoded PDF document content"),
      document_url: z
        .string()
        .url()
        .optional()
        .describe("URL to a PDF document to fax"),
      filename: z
        .string()
        .optional()
        .describe("Filename for the document (default: document.pdf)"),
    },
  },
  async ({ to, document_base64, document_url, filename }) => {
    try {
      let base64Content: string;

      if (document_base64) {
        base64Content = document_base64;
      } else if (document_url) {
        // Fetch the URL and convert to base64
        const response = await fetch(document_url);
        if (!response.ok) {
          return {
            content: [{ type: "text", text: `Failed to fetch document from URL: ${response.statusText}` }],
            isError: true,
          };
        }
        const buffer = await response.arrayBuffer();
        base64Content = Buffer.from(buffer).toString("base64");
      } else {
        return {
          content: [{ type: "text", text: "Either document_base64 or document_url is required" }],
          isError: true,
        };
      }

      const result = await client.sendFax(to, base64Content, filename);
      return {
        content: [
          {
            type: "text",
            text: `Fax queued successfully!\n\nFax ID: ${result.id}\nStatus: ${result.status}\nCreated: ${result.created_at}\n\nUse check_fax_status with ID "${result.id}" to track delivery.`,
          },
        ],
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return {
        content: [{ type: "text", text: `Failed to send fax: ${message}` }],
        isError: true,
      };
    }
  },
);

// Tool: check_fax_status
server.registerTool(
  "check_fax_status",
  {
    title: "Check Fax Status",
    description: "Check the delivery status of a previously sent fax.",
    inputSchema: {
      fax_id: z.string().describe("The fax ID returned from send_fax"),
    },
  },
  async ({ fax_id }) => {
    try {
      const result = await client.getFaxStatus(fax_id);
      return {
        content: [
          {
            type: "text",
            text: `Fax ${result.id}: ${result.status}`,
          },
        ],
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return {
        content: [{ type: "text", text: `Failed to check status: ${message}` }],
        isError: true,
      };
    }
  },
);

// Tool: list_faxes
server.registerTool(
  "list_faxes",
  {
    title: "List Faxes",
    description: "List recently sent faxes and their statuses.",
    inputSchema: {
      limit: z.number().optional().describe("Maximum number of faxes to return (default: 10)"),
    },
  },
  async ({ limit }) => {
    try {
      const result = await client.listFaxes(limit ?? 10);
      if (result.data.length === 0) {
        return { content: [{ type: "text", text: "No faxes sent yet." }] };
      }
      const lines = result.data.map((f) => `- ${f.id}: ${f.status}`).join("\n");
      return {
        content: [{ type: "text", text: `Recent faxes:\n${lines}` }],
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return {
        content: [{ type: "text", text: `Failed to list faxes: ${message}` }],
        isError: true,
      };
    }
  },
);

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Fax server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
