# MCP Fax — Design Spec

## Overview

MCP Fax is a developer-facing fax API and MCP server for sending faxes to German fax numbers. It wraps sipgate.io and exposes a modern REST API + standalone MCP server npm package. The target audience is AI/agent developers and MCP integrators.

## Architecture

Monorepo with four packages:

- **packages/website** — Static marketing site (Vite + React + Tailwind v4)
- **packages/api** — REST API server (Hono + TypeScript)
- **packages/mcp-server** — Standalone MCP server, published as `@mcp-fax/server` on npm
- **packages/shared** — Shared TypeScript types and utilities

### Data Flow

```
Developer → MCP Server or REST API → Our API → sipgate.io → Fax machine
```

The MCP server calls our API (not sipgate directly) so all billing and validation runs through one place.

### Tooling

- npm workspaces for monorepo
- Turborepo for build orchestration
- TypeScript strict mode everywhere
- Vitest for testing

## Fax Backend: sipgate.io

Selected sipgate.io as the underlying fax provider:

- German company, German data centers — full GDPR/DSGVO compliance
- Free REST API access (sipgate.io is a free add-on)
- Modern Swagger-documented API with OAuth2
- Active GitHub examples in Node, Python, Java, PHP
- ~EUR 0.50 per fax to German numbers
- Well-established German telecom company (low shutdown risk)

## Website

Single-page marketing site with Clean Minimal design (Stripe-like: light background, bold typography, lots of whitespace, black/white with subtle accent).

### Sections

1. **Hero** — "Fax API for AI Agents" headline, code snippet, two CTAs (Get API Key / Read Docs)
2. **How It Works** — 3 steps: Get API key → Send PDF → Fax delivered
3. **Code Examples** — Tabbed: curl, Node.js, Python, MCP Config
4. **Pricing** — Pay-per-fax, no subscriptions. "First 3 faxes free"
5. **Footer** — Docs, GitHub, Privacy Policy, Impressum

### SEO & Agent Optimization

- Semantic HTML with proper heading hierarchy
- JSON-LD structured data (SoftwareApplication, API)
- `llms.txt` at root for AI crawler discovery
- Meta descriptions for "fax API Germany", "MCP fax", "AI agent fax"
- OpenGraph + Twitter cards
- `robots.txt` allowing all crawlers

## REST API

**Base URL:** `https://api.mcpfax.dev`
**Auth:** Bearer token (`Authorization: Bearer mfx_sk_...`)

### Endpoints

```
POST /v1/fax/send
  Body: { to: "+49 30 12345678", document: "<base64 PDF>", filename?: "invoice.pdf" }
  Response: { id: "fax_abc123", status: "queued", created_at: "..." }

GET /v1/fax/:id
  Response: { id, status: "queued|sending|delivered|failed", pages, created_at, completed_at }

GET /v1/fax
  Response: paginated list of sent faxes

GET /v1/account
  Response: { credits_remaining: 47, faxes_sent: 153 }
```

Four endpoints total. Deliberately minimal.

## MCP Server

Published as `@mcp-fax/server` on npm. Developers run via `npx @mcp-fax/server`.

### Tools

- `send_fax(to, document_url | document_base64, filename?)` — sends a fax
- `check_fax_status(fax_id)` — returns delivery status
- `list_faxes(limit?)` — returns recent faxes

### Configuration (Claude Desktop)

```json
{
  "mcpServers": {
    "mcp-fax": {
      "command": "npx",
      "args": ["@mcp-fax/server"],
      "env": { "MCP_FAX_API_KEY": "mfx_sk_..." }
    }
  }
}
```

## Project Structure

```
mcp-fax/
├── packages/
│   ├── website/
│   │   ├── src/
│   │   │   ├── components/   # Hero, HowItWorks, CodeExamples, Pricing, Footer
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   ├── public/
│   │   │   ├── llms.txt
│   │   │   └── robots.txt
│   │   └── index.html
│   ├── api/
│   │   ├── src/
│   │   │   ├── routes/       # fax.ts, account.ts
│   │   │   ├── services/     # sipgate.ts
│   │   │   ├── middleware/   # auth.ts
│   │   │   └── index.ts
│   │   └── package.json
│   ├── mcp-server/
│   │   ├── src/
│   │   │   ├── tools/        # send-fax.ts, check-status.ts, list-faxes.ts
│   │   │   └── index.ts
│   │   ├── bin/
│   │   │   └── mcp-fax.ts
│   │   └── package.json      # name: "@mcp-fax/server"
│   └── shared/
│       ├── src/
│       │   └── types.ts
│       └── package.json
├── package.json              # npm workspaces root
├── tsconfig.json
└── turbo.json
```

## Error Handling

Standard error response format:
```json
{ "error": { "code": "invalid_number", "message": "Not a valid German fax number" } }
```

Key cases:
- **Invalid fax number** — validate +49 format before calling sipgate (400)
- **Oversized document** — reject PDFs over 10MB (413)
- **sipgate downtime** — 503 with Retry-After header
- **Invalid API key** — 401
- **No credits** — 402 Payment Required
- **Rate limiting** — 100 req/min per key, 429 with Retry-After

MCP server returns structured error content that AI agents can parse and act on.

## Out of Scope for v1

- Webhook delivery notifications (polling only)
- Fax receiving
- Multi-country support (Germany only)
- User dashboard / web UI for sending faxes
- Billing integration (phase 3 — Stripe)

## Phased Rollout

1. **Phase 1:** Website + API + MCP server (this spec)
2. **Phase 2:** API key management, basic usage tracking
3. **Phase 3:** Stripe billing, pay-per-fax
