# MCP Fax Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MCP Fax monorepo with marketing website, REST API wrapping sipgate.io, and MCP server npm package.

**Architecture:** Monorepo with npm workspaces and Turborepo. Four packages: shared types, API server (Hono), MCP server (@modelcontextprotocol/sdk), and website (Vite + React + Tailwind v4). The MCP server calls our API, not sipgate directly.

**Tech Stack:** TypeScript (strict), Hono, @modelcontextprotocol/sdk v1, React, Vite, Tailwind v4, Vitest, Zod

**Spec:** `docs/superpowers/specs/2026-03-10-mcp-fax-design.md`

---

## Chunk 1: Monorepo Scaffold & Shared Types

### Task 1: Initialize Monorepo Root

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `turbo.json`
- Create: `.gitignore`

- [ ] **Step 1: Create root package.json**

```json
{
  "name": "mcp-fax",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "test": "turbo test",
    "lint": "turbo lint"
  },
  "devDependencies": {
    "turbo": "^2.4.0",
    "typescript": "^5.9.0"
  }
}
```

- [ ] **Step 2: Create root tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

- [ ] **Step 3: Create turbo.json**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"]
    }
  }
}
```

- [ ] **Step 4: Update .gitignore**

Append to existing `.gitignore`:
```
node_modules/
dist/
build/
.turbo/
.superpowers/
*.tsbuildinfo
.env
.env.local
```

- [ ] **Step 5: Install root dependencies**

Run: `npm install`
Expected: `node_modules/` created, `package-lock.json` generated

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json turbo.json .gitignore package-lock.json
git commit -m "feat: initialize monorepo with npm workspaces and turborepo"
```

---

### Task 2: Create Shared Types Package

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/types.ts`

- [ ] **Step 1: Create packages/shared/package.json**

```json
{
  "name": "@mcp-fax/shared",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./dist/types.js",
  "types": "./dist/types.d.ts",
  "exports": {
    ".": {
      "import": "./dist/types.js",
      "types": "./dist/types.d.ts"
    }
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.9.0"
  }
}
```

- [ ] **Step 2: Create packages/shared/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create packages/shared/src/types.ts**

```typescript
// === API Request/Response Types ===

export interface SendFaxRequest {
  to: string;
  document: string; // base64 encoded PDF
  filename?: string;
}

export interface FaxResponse {
  id: string;
  status: FaxStatus;
  pages?: number;
  created_at: string;
  completed_at?: string;
}

export type FaxStatus = "queued" | "sending" | "delivered" | "failed";

export interface FaxListResponse {
  data: FaxResponse[];
  has_more: boolean;
}

export interface AccountResponse {
  credits_remaining: number;
  faxes_sent: number;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

// === Validation ===

const GERMAN_FAX_REGEX = /^\+49\d{2,14}$/;

export function isValidGermanFaxNumber(number: string): boolean {
  return GERMAN_FAX_REGEX.test(number.replace(/\s/g, ""));
}

export function isValidBase64Pdf(content: string): boolean {
  // Check if it starts with PDF magic bytes in base64 (JVBERi0 = %PDF-)
  return content.startsWith("JVBERi0");
}

// === Constants ===

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const API_VERSION = "v1";
```

- [ ] **Step 4: Build shared package**

Run: `cd packages/shared && npx tsc`
Expected: `dist/types.js` and `dist/types.d.ts` created without errors

- [ ] **Step 5: Write tests for shared validation functions**

Create `packages/shared/src/types.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { isValidGermanFaxNumber, isValidBase64Pdf } from "./types.js";

describe("isValidGermanFaxNumber", () => {
  it("accepts valid German numbers", () => {
    expect(isValidGermanFaxNumber("+4930123456")).toBe(true);
    expect(isValidGermanFaxNumber("+49 30 12345678")).toBe(true);
    expect(isValidGermanFaxNumber("+4989123456789")).toBe(true);
  });

  it("rejects non-German numbers", () => {
    expect(isValidGermanFaxNumber("+1555123456")).toBe(false);
    expect(isValidGermanFaxNumber("+4412345678")).toBe(false);
  });

  it("rejects invalid formats", () => {
    expect(isValidGermanFaxNumber("+49")).toBe(false);
    expect(isValidGermanFaxNumber("030123456")).toBe(false);
    expect(isValidGermanFaxNumber("")).toBe(false);
    expect(isValidGermanFaxNumber("+49a123456")).toBe(false);
  });
});

describe("isValidBase64Pdf", () => {
  it("accepts valid base64 PDF", () => {
    expect(isValidBase64Pdf("JVBERi0xLjQ=")).toBe(true);
    expect(isValidBase64Pdf("JVBERi0xLjcKMSAwIG9iag==")).toBe(true);
  });

  it("rejects non-PDF base64", () => {
    expect(isValidBase64Pdf("bm90YXBkZg==")).toBe(false);
    expect(isValidBase64Pdf("")).toBe(false);
    expect(isValidBase64Pdf("SGVsbG8=")).toBe(false);
  });
});
```

Note: Add `"vitest": "^3.1.0"` to shared package.json devDependencies and `"test": "vitest run"` to scripts.

- [ ] **Step 6: Run shared validation tests**

Run: `cd packages/shared && npx vitest run src/types.test.ts`
Expected: All tests PASS

- [ ] **Step 7: Commit**

```bash
git add packages/shared/
git commit -m "feat: add shared types package with fax API types and validation"
```

---

## Chunk 2: REST API Server

### Task 3: Scaffold API Package

**Files:**
- Create: `packages/api/package.json`
- Create: `packages/api/tsconfig.json`

- [ ] **Step 1: Create packages/api/package.json**

```json
{
  "name": "@mcp-fax/api",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js",
    "test": "vitest run"
  },
  "dependencies": {
    "@mcp-fax/shared": "*",
    "hono": "^4.7.0",
    "@hono/node-server": "^1.14.0",
    "@hono/zod-validator": "^0.5.0",
    "zod": "^3.25.0"
  },
  "devDependencies": {
    "@types/node": "^22.19.0",
    "tsx": "^4.19.0",
    "typescript": "^5.9.0",
    "vitest": "^3.1.0"
  }
}
```

- [ ] **Step 2: Create packages/api/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Install all dependencies from root**

Run: `cd /path/to/mcp-fax && npm install`
Expected: All workspace dependencies installed

- [ ] **Step 4: Commit**

```bash
git add packages/api/package.json packages/api/tsconfig.json package-lock.json
git commit -m "feat: scaffold api package with hono dependencies"
```

---

### Task 4: Implement sipgate Service

**Files:**
- Create: `packages/api/src/services/sipgate.ts`
- Create: `packages/api/src/services/sipgate.test.ts`

- [ ] **Step 1: Write the failing test**

Create `packages/api/src/services/sipgate.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/api && npx vitest run src/services/sipgate.test.ts`
Expected: FAIL — cannot find module `./sipgate.js`

- [ ] **Step 3: Implement sipgate service**

Create `packages/api/src/services/sipgate.ts`:

```typescript
export interface SipgateConfig {
  tokenId: string;
  token: string;
  faxlineId: string;
}

export class SipgateService {
  private baseUrl = "https://api.sipgate.com/v2";
  private authHeader: string;
  private faxlineId: string;

  constructor(config: SipgateConfig) {
    const credentials = Buffer.from(`${config.tokenId}:${config.token}`).toString("base64");
    this.authHeader = `Basic ${credentials}`;
    this.faxlineId = config.faxlineId;
  }

  async sendFax(
    recipient: string,
    base64Content: string,
    filename: string,
  ): Promise<{ sessionId: string }> {
    const response = await fetch(`${this.baseUrl}/sessions/fax`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: this.authHeader,
      },
      body: JSON.stringify({
        faxlineId: this.faxlineId,
        recipient,
        filename,
        base64Content,
      }),
    });

    if (!response.ok) {
      throw new Error(`sipgate API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<{ sessionId: string }>;
  }

  async getFaxStatus(sessionId: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/history/${sessionId}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: this.authHeader,
      },
    });

    if (!response.ok) {
      throw new Error(`sipgate API error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as { faxStatusType: string };
    return data.faxStatusType;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/api && npx vitest run src/services/sipgate.test.ts`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add packages/api/src/services/
git commit -m "feat: implement sipgate service with send and status checking"
```

---

### Task 5: Implement Auth & Rate Limiting Middleware

**Files:**
- Create: `packages/api/src/middleware/auth.ts`
- Create: `packages/api/src/middleware/auth.test.ts`
- Create: `packages/api/src/middleware/rate-limit.ts`
- Create: `packages/api/src/middleware/rate-limit.test.ts`

- [ ] **Step 1: Write the failing test**

Create `packages/api/src/middleware/auth.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { apiKeyAuth } from "./auth.js";

function createTestApp() {
  const app = new Hono();
  app.use("/*", apiKeyAuth);
  app.get("/test", (c) => c.json({ ok: true }));
  return app;
}

describe("apiKeyAuth middleware", () => {
  it("rejects requests without Authorization header", async () => {
    const app = createTestApp();
    const res = await app.request("/test");
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error.code).toBe("unauthorized");
  });

  it("rejects requests with invalid token format", async () => {
    const app = createTestApp();
    const res = await app.request("/test", {
      headers: { Authorization: "Bearer invalid" },
    });
    expect(res.status).toBe(401);
  });

  it("accepts requests with valid mfx_sk_ token", async () => {
    const app = createTestApp();
    const res = await app.request("/test", {
      headers: { Authorization: "Bearer mfx_sk_test123" },
    });
    expect(res.status).toBe(200);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/api && npx vitest run src/middleware/auth.test.ts`
Expected: FAIL — cannot find module `./auth.js`

- [ ] **Step 3: Implement auth middleware**

Create `packages/api/src/middleware/auth.ts`:

```typescript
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/api && npx vitest run src/middleware/auth.test.ts`
Expected: All tests PASS

- [ ] **Step 5: Write rate limiting test**

Create `packages/api/src/middleware/rate-limit.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";
import { rateLimiter } from "./rate-limit.js";

describe("rateLimiter middleware", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("allows requests under the limit", async () => {
    const app = new Hono();
    app.use("/*", rateLimiter({ maxRequests: 3, windowMs: 60_000 }));
    app.get("/test", (c) => c.json({ ok: true }));

    const res = await app.request("/test");
    expect(res.status).toBe(200);
  });

  it("returns 429 when limit exceeded", async () => {
    const app = new Hono();
    app.use("/*", rateLimiter({ maxRequests: 2, windowMs: 60_000 }));
    app.get("/test", (c) => c.json({ ok: true }));

    await app.request("/test");
    await app.request("/test");
    const res = await app.request("/test");

    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error.code).toBe("rate_limited");
    expect(res.headers.get("Retry-After")).toBeDefined();
  });
});
```

- [ ] **Step 6: Run rate limit test to verify it fails**

Run: `cd packages/api && npx vitest run src/middleware/rate-limit.test.ts`
Expected: FAIL — cannot find module

- [ ] **Step 7: Implement rate limiting middleware**

Create `packages/api/src/middleware/rate-limit.ts`:

```typescript
import type { MiddlewareHandler } from "hono";

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const counters = new Map<string, { count: number; resetAt: number }>();

export function rateLimiter(config: RateLimitConfig): MiddlewareHandler {
  return async (c, next) => {
    const key = c.req.header("Authorization") ?? c.req.header("x-forwarded-for") ?? "anonymous";
    const now = Date.now();

    let entry = counters.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + config.windowMs };
      counters.set(key, entry);
    }

    entry.count++;

    if (entry.count > config.maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      c.header("Retry-After", String(retryAfter));
      return c.json(
        { error: { code: "rate_limited", message: `Rate limit exceeded. Try again in ${retryAfter}s.` } },
        429,
      );
    }

    await next();
  };
}
```

- [ ] **Step 8: Run all middleware tests**

Run: `cd packages/api && npx vitest run src/middleware/`
Expected: All tests PASS

- [ ] **Step 9: Commit**

```bash
git add packages/api/src/middleware/
git commit -m "feat: add API key auth and rate limiting middleware"
```

---

### Task 6: Implement Fax Routes

**Files:**
- Create: `packages/api/src/routes/fax.ts`
- Create: `packages/api/src/routes/fax.test.ts`

- [ ] **Step 1: Write the failing test**

Create `packages/api/src/routes/fax.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/api && npx vitest run src/routes/fax.test.ts`
Expected: FAIL — cannot find module `./fax.js`

- [ ] **Step 3: Implement fax routes**

Create `packages/api/src/routes/fax.ts`:

```typescript
import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { isValidGermanFaxNumber, isValidBase64Pdf } from "@mcp-fax/shared";
import type { SipgateService } from "../services/sipgate.js";

const sendFaxSchema = z.object({
  to: z.string(),
  document: z.string(),
  filename: z.string().optional(),
});

function mapSipgateStatus(status: string): string {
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
      return c.json(
        { error: { code: "not_found", message: "Fax not found" } },
        404,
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/api && npx vitest run src/routes/fax.test.ts`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add packages/api/src/routes/
git commit -m "feat: implement fax routes with validation and sipgate integration"
```

---

### Task 7: Implement Account Route & Wire Up Server

**Files:**
- Create: `packages/api/src/routes/account.ts`
- Create: `packages/api/src/app.ts`
- Create: `packages/api/src/index.ts`

- [ ] **Step 1: Create account route**

Create `packages/api/src/routes/account.ts`:

```typescript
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
```

- [ ] **Step 2: Create app.ts — assemble routes and middleware**

Create `packages/api/src/app.ts`:

```typescript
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
```

- [ ] **Step 3: Create index.ts — entry point**

Create `packages/api/src/index.ts`:

```typescript
import { serve } from "@hono/node-server";
import { createApp } from "./app.js";

const app = createApp();
const port = Number(process.env.PORT) || 3001;

serve({ fetch: app.fetch, port }, () => {
  console.log(`MCP Fax API running on http://localhost:${port}`);
});
```

- [ ] **Step 4: Build and verify no TypeScript errors**

Run: `cd packages/shared && npx tsc && cd ../api && npx tsc`
Expected: Compiles without errors

- [ ] **Step 5: Run all API tests**

Run: `cd packages/api && npx vitest run`
Expected: All tests PASS

- [ ] **Step 6: Commit**

```bash
git add packages/api/src/
git commit -m "feat: wire up hono server with routes, auth, and sipgate service"
```

---

## Chunk 3: MCP Server

### Task 8: Scaffold MCP Server Package

**Files:**
- Create: `packages/mcp-server/package.json`
- Create: `packages/mcp-server/tsconfig.json`

- [ ] **Step 1: Create packages/mcp-server/package.json**

```json
{
  "name": "@mcp-fax/server",
  "version": "0.1.0",
  "description": "MCP server for sending faxes to German numbers via MCP Fax API",
  "type": "module",
  "bin": {
    "mcp-fax": "./dist/index.js"
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "test": "vitest run"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.27.1",
    "zod": "^3.25.0"
  },
  "devDependencies": {
    "@types/node": "^22.19.0",
    "tsx": "^4.19.0",
    "typescript": "^5.9.0",
    "vitest": "^3.1.0"
  }
}
```

- [ ] **Step 2: Create packages/mcp-server/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Install dependencies**

Run: `cd /path/to/mcp-fax && npm install`
Expected: MCP SDK and dependencies installed

- [ ] **Step 4: Commit**

```bash
git add packages/mcp-server/package.json packages/mcp-server/tsconfig.json package-lock.json
git commit -m "feat: scaffold mcp-server package with sdk dependency"
```

---

### Task 9: Implement MCP Server API Client

**Files:**
- Create: `packages/mcp-server/src/api-client.ts`
- Create: `packages/mcp-server/src/api-client.test.ts`

- [ ] **Step 1: Write the failing test**

Create `packages/mcp-server/src/api-client.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/mcp-server && npx vitest run src/api-client.test.ts`
Expected: FAIL — cannot find module

- [ ] **Step 3: Implement API client**

Create `packages/mcp-server/src/api-client.ts`:

```typescript
export class McpFaxClient {
  constructor(
    private baseUrl: string,
    private apiKey: string,
  ) {}

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
        ...options?.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as { error: { message: string } };
      throw new Error(error.error?.message ?? `API error: ${response.status}`);
    }

    return data as T;
  }

  async sendFax(to: string, documentBase64: string, filename?: string) {
    return this.request<{ id: string; status: string; created_at: string }>("/v1/fax/send", {
      method: "POST",
      body: JSON.stringify({ to, document: documentBase64, filename }),
    });
  }

  async getFaxStatus(faxId: string) {
    return this.request<{ id: string; status: string }>(`/v1/fax/${faxId}`);
  }

  async listFaxes(limit?: number) {
    const params = limit ? `?limit=${limit}` : "";
    return this.request<{ data: Array<{ id: string; status: string }>; has_more: boolean }>(
      `/v1/fax${params}`,
    );
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/mcp-server && npx vitest run src/api-client.test.ts`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add packages/mcp-server/src/api-client.*
git commit -m "feat: implement MCP fax API client"
```

---

### Task 10: Implement MCP Server with Tools

> **Note:** The spec shows tools in separate `src/tools/` files with a `bin/` entry point. For simplicity in v1, all tools live in a single `src/index.ts`. This avoids unnecessary file splitting for ~150 lines of code. Can be refactored if the file grows.

**Files:**
- Create: `packages/mcp-server/src/index.ts`
- Create: `packages/mcp-server/src/index.test.ts`

- [ ] **Step 1: Write MCP server tests**

Create `packages/mcp-server/src/index.test.ts`:

```typescript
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
```

- [ ] **Step 2: Create config module**

Create `packages/mcp-server/src/config.ts`:

```typescript
interface ValidConfig {
  valid: true;
  apiKey: string;
  baseUrl: string;
}

interface InvalidConfig {
  valid: false;
  error: string;
}

export function validateConfig(env: Record<string, string | undefined>): ValidConfig | InvalidConfig {
  const apiKey = env.MCP_FAX_API_KEY;
  if (!apiKey) {
    return { valid: false, error: "MCP_FAX_API_KEY environment variable is required" };
  }

  return {
    valid: true,
    apiKey,
    baseUrl: env.MCP_FAX_API_URL ?? "https://api.mcpfax.dev",
  };
}
```

- [ ] **Step 3: Run config tests**

Run: `cd packages/mcp-server && npx vitest run src/index.test.ts`
Expected: All tests PASS

- [ ] **Step 4: Implement the MCP server**

Create `packages/mcp-server/src/index.ts`:

```typescript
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
```

- [ ] **Step 2: Build the MCP server**

Run: `cd packages/mcp-server && npx tsc`
Expected: Compiles without errors, `dist/index.js` created

- [ ] **Step 3: Verify shebang and executable**

Run: `head -1 packages/mcp-server/dist/index.js && chmod 755 packages/mcp-server/dist/index.js`
Expected: First line is `#!/usr/bin/env node`

- [ ] **Step 7: Run all MCP server tests**

Run: `cd packages/mcp-server && npx vitest run`
Expected: All tests PASS

- [ ] **Step 8: Commit**

```bash
git add packages/mcp-server/src/
git commit -m "feat: implement MCP server with send_fax, check_fax_status, list_faxes tools"
```

---

## Chunk 4: Marketing Website

### Task 11: Scaffold Website Package

**Files:**
- Create: `packages/website/package.json`
- Create: `packages/website/tsconfig.json`
- Create: `packages/website/index.html`
- Create: `packages/website/src/main.tsx`
- Create: `packages/website/vite.config.ts`

- [ ] **Step 1: Create packages/website/package.json**

```json
{
  "name": "@mcp-fax/website",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^4.5.0",
    "tailwindcss": "^4.1.0",
    "@tailwindcss/vite": "^4.1.0",
    "typescript": "^5.9.0",
    "vite": "^6.3.0"
  }
}
```

- [ ] **Step 2: Create packages/website/vite.config.ts**

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 3: Create packages/website/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "outDir": "./dist",
    "rootDir": "./src",
    "noEmit": true
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create packages/website/index.html**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MCP Fax — Fax API for AI Agents</title>
    <meta name="description" content="Send faxes to any German number with one API call. Built for AI agents and the MCP protocol." />
    <meta property="og:title" content="MCP Fax — Fax API for AI Agents" />
    <meta property="og:description" content="Send faxes to any German number with one API call. Built for AI agents and the MCP protocol." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="MCP Fax — Fax API for AI Agents" />
    <meta name="twitter:description" content="Send faxes to any German number with one API call. Built for AI agents and the MCP protocol." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "MCP Fax",
      "description": "Fax API for AI Agents. Send faxes to any German number with one API call.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "Any",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "EUR",
        "description": "First 3 faxes free, then pay per fax"
      }
    }
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Create packages/website/src/main.tsx**

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.js";
import "./main.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 6: Create packages/website/src/main.css**

```css
@import "tailwindcss";

:root {
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}

@theme {
  --color-accent: #111111;
  --color-accent-light: #374151;
  --color-surface: #f9fafb;
  --color-border: #e5e7eb;
}
```

- [ ] **Step 7: Install and verify dev server starts**

Run: `cd /path/to/mcp-fax && npm install && cd packages/website && npx vite --port 5173`
Expected: Dev server starts at http://localhost:5173

- [ ] **Step 8: Commit**

```bash
git add packages/website/
git commit -m "feat: scaffold website with vite, react, tailwind v4"
```

---

### Task 12: Implement Website Components — Hero

**Files:**
- Create: `packages/website/src/App.tsx`
- Create: `packages/website/src/components/Hero.tsx`

- [ ] **Step 1: Create Hero component**

Create `packages/website/src/components/Hero.tsx`:

```tsx
export function Hero() {
  return (
    <section className="px-6 pt-32 pb-24 max-w-4xl mx-auto text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border text-sm text-accent-light mb-8">
        <span className="w-2 h-2 bg-green-500 rounded-full" />
        Built for the MCP ecosystem
      </div>

      <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-accent leading-[1.1] mb-6">
        Fax API for<br />AI Agents
      </h1>

      <p className="text-xl text-accent-light max-w-2xl mx-auto mb-10 leading-relaxed">
        Send faxes to any German number. One API call. Built for MCP.
      </p>

      <div className="flex gap-4 justify-center mb-16">
        <a
          href="#pricing"
          className="px-6 py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-light transition-colors"
        >
          Get API Key
        </a>
        <a
          href="#code-examples"
          className="px-6 py-3 bg-white text-accent rounded-lg font-medium text-sm border border-border hover:border-accent-light transition-colors"
        >
          Read Docs
        </a>
      </div>

      <div className="bg-accent rounded-xl p-6 text-left font-mono text-sm max-w-lg mx-auto">
        <div className="text-gray-500 mb-2">// Send a fax in one call</div>
        <div>
          <span className="text-blue-400">const</span>{" "}
          <span className="text-white">fax</span>{" "}
          <span className="text-gray-400">=</span>{" "}
          <span className="text-blue-400">await</span>{" "}
          <span className="text-white">fetch</span>
          <span className="text-gray-400">(</span>
          <span className="text-green-400">"https://api.mcpfax.dev/v1/fax/send"</span>
          <span className="text-gray-400">,</span>{" "}
          <span className="text-gray-400">{"{"}</span>
        </div>
        <div className="pl-4">
          <span className="text-white">method</span>
          <span className="text-gray-400">:</span>{" "}
          <span className="text-green-400">"POST"</span>
          <span className="text-gray-400">,</span>
        </div>
        <div className="pl-4">
          <span className="text-white">body</span>
          <span className="text-gray-400">:</span>{" "}
          <span className="text-white">JSON</span>
          <span className="text-gray-400">.</span>
          <span className="text-white">stringify</span>
          <span className="text-gray-400">({"{"}</span>
        </div>
        <div className="pl-8">
          <span className="text-white">to</span>
          <span className="text-gray-400">:</span>{" "}
          <span className="text-green-400">"+49 30 12345678"</span>
          <span className="text-gray-400">,</span>
        </div>
        <div className="pl-8">
          <span className="text-white">document</span>
          <span className="text-gray-400">:</span>{" "}
          <span className="text-green-400">base64Pdf</span>
        </div>
        <div className="pl-4">
          <span className="text-gray-400">{"}"})</span>
        </div>
        <div>
          <span className="text-gray-400">{"}"});</span>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create App.tsx**

Create `packages/website/src/App.tsx`:

```tsx
import { Hero } from "./components/Hero.js";

export default function App() {
  return (
    <div className="min-h-screen bg-white font-[family-name:var(--font-sans)]">
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-sm border-b border-border z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-lg text-accent">MCP Fax</span>
          <div className="flex gap-6 text-sm text-accent-light">
            <a href="#how-it-works" className="hover:text-accent transition-colors">How it works</a>
            <a href="#code-examples" className="hover:text-accent transition-colors">Examples</a>
            <a href="#pricing" className="hover:text-accent transition-colors">Pricing</a>
          </div>
        </div>
      </nav>
      <Hero />
    </div>
  );
}
```

- [ ] **Step 3: Verify in browser**

Run: `cd packages/website && npx vite --port 5173`
Open: http://localhost:5173
Expected: Hero section visible with headline, CTAs, and code snippet

- [ ] **Step 4: Commit**

```bash
git add packages/website/src/
git commit -m "feat: implement Hero section with code snippet"
```

---

### Task 13: Implement HowItWorks Component

**Files:**
- Create: `packages/website/src/components/HowItWorks.tsx`
- Modify: `packages/website/src/App.tsx`

- [ ] **Step 1: Create HowItWorks component**

Create `packages/website/src/components/HowItWorks.tsx`:

```tsx
const steps = [
  {
    number: "1",
    title: "Get your API key",
    description: "Sign up and grab your API key. Takes 30 seconds.",
    icon: "🔑",
  },
  {
    number: "2",
    title: "Send a PDF",
    description: "POST your base64-encoded PDF with the recipient's fax number.",
    icon: "📄",
  },
  {
    number: "3",
    title: "Fax delivered",
    description: "We handle the transmission. Poll for status or just fire and forget.",
    icon: "✅",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 py-24 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-accent text-center mb-4">
        How it works
      </h2>
      <p className="text-accent-light text-center mb-16 max-w-xl mx-auto">
        Three steps. No fax machine required.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((step) => (
          <div key={step.number} className="text-center">
            <div className="text-4xl mb-4">{step.icon}</div>
            <div className="text-xs font-medium text-accent-light uppercase tracking-wider mb-2">
              Step {step.number}
            </div>
            <h3 className="text-lg font-semibold text-accent mb-2">
              {step.title}
            </h3>
            <p className="text-sm text-accent-light leading-relaxed">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update App.tsx**

Add import at top of `packages/website/src/App.tsx`:
```typescript
import { HowItWorks } from "./components/HowItWorks.js";
```

Add `<HowItWorks />` after `<Hero />` in the JSX:
```tsx
      <Hero />
      <HowItWorks />
    </div>
```

- [ ] **Step 3: Verify in browser**

Expected: Three-column step layout visible below hero

- [ ] **Step 4: Commit**

```bash
git add packages/website/src/
git commit -m "feat: add HowItWorks section"
```

---

### Task 14: Implement CodeExamples Component

**Files:**
- Create: `packages/website/src/components/CodeExamples.tsx`
- Modify: `packages/website/src/App.tsx`

- [ ] **Step 1: Create CodeExamples component**

Create `packages/website/src/components/CodeExamples.tsx`:

```tsx
import { useState } from "react";

const tabs = ["curl", "Node.js", "Python", "MCP Config"] as const;

const examples: Record<(typeof tabs)[number], string> = {
  curl: `curl -X POST https://api.mcpfax.dev/v1/fax/send \\
  -H "Authorization: Bearer mfx_sk_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "+49 30 12345678",
    "document": "'$(base64 -i invoice.pdf)'"
  }'`,

  "Node.js": `const response = await fetch("https://api.mcpfax.dev/v1/fax/send", {
  method: "POST",
  headers: {
    "Authorization": "Bearer mfx_sk_your_key",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    to: "+49 30 12345678",
    document: pdfBase64,
    filename: "invoice.pdf",
  }),
});

const fax = await response.json();
console.log(fax.id); // "fax_abc123"`,

  Python: `import requests
import base64

with open("invoice.pdf", "rb") as f:
    pdf_b64 = base64.b64encode(f.read()).decode()

response = requests.post(
    "https://api.mcpfax.dev/v1/fax/send",
    headers={"Authorization": "Bearer mfx_sk_your_key"},
    json={
        "to": "+49 30 12345678",
        "document": pdf_b64,
        "filename": "invoice.pdf",
    },
)

fax = response.json()
print(fax["id"])  # "fax_abc123"`,

  "MCP Config": `// Claude Desktop: ~/.claude/claude_desktop_config.json
{
  "mcpServers": {
    "mcp-fax": {
      "command": "npx",
      "args": ["@mcp-fax/server"],
      "env": {
        "MCP_FAX_API_KEY": "mfx_sk_your_key"
      }
    }
  }
}

// Then just ask Claude:
// "Send this PDF as a fax to +49 30 12345678"`,
};

export function CodeExamples() {
  const [active, setActive] = useState<(typeof tabs)[number]>("curl");

  return (
    <section id="code-examples" className="px-6 py-24 bg-surface">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-accent text-center mb-4">
          Code examples
        </h2>
        <p className="text-accent-light text-center mb-12 max-w-xl mx-auto">
          Works with any language. Or just configure your MCP client.
        </p>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActive(tab)}
                className={`px-5 py-3 text-sm font-medium transition-colors ${
                  active === tab
                    ? "text-accent border-b-2 border-accent"
                    : "text-accent-light hover:text-accent"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Code block */}
          <pre className="p-6 overflow-x-auto text-sm leading-relaxed font-[family-name:var(--font-mono)]">
            <code className="text-accent">{examples[active]}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update App.tsx**

Add import at top of `packages/website/src/App.tsx`:
```typescript
import { CodeExamples } from "./components/CodeExamples.js";
```

Add `<CodeExamples />` after `<HowItWorks />` in the JSX:
```tsx
      <HowItWorks />
      <CodeExamples />
    </div>
```

- [ ] **Step 3: Verify in browser**

Expected: Tabbed code examples section with curl, Node.js, Python, MCP Config

- [ ] **Step 4: Commit**

```bash
git add packages/website/src/
git commit -m "feat: add CodeExamples section with tabbed language switcher"
```

---

### Task 15: Implement Pricing Component

**Files:**
- Create: `packages/website/src/components/Pricing.tsx`
- Modify: `packages/website/src/App.tsx`

- [ ] **Step 1: Create Pricing component**

Create `packages/website/src/components/Pricing.tsx`:

```tsx
export function Pricing() {
  return (
    <section id="pricing" className="px-6 py-24 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-accent text-center mb-4">
        Simple pricing
      </h2>
      <p className="text-accent-light text-center mb-12 max-w-xl mx-auto">
        Pay per fax. No subscriptions. No hidden fees.
      </p>

      <div className="max-w-sm mx-auto bg-white rounded-xl border border-border p-8 text-center">
        <div className="text-5xl font-extrabold text-accent mb-2">
          €0.99
        </div>
        <div className="text-accent-light mb-8">per fax</div>

        <ul className="text-sm text-accent-light space-y-3 mb-8 text-left">
          <li className="flex items-center gap-3">
            <span className="text-green-500 font-bold">✓</span>
            First 3 faxes free
          </li>
          <li className="flex items-center gap-3">
            <span className="text-green-500 font-bold">✓</span>
            Any German fax number
          </li>
          <li className="flex items-center gap-3">
            <span className="text-green-500 font-bold">✓</span>
            PDF up to 10MB
          </li>
          <li className="flex items-center gap-3">
            <span className="text-green-500 font-bold">✓</span>
            Delivery confirmation
          </li>
          <li className="flex items-center gap-3">
            <span className="text-green-500 font-bold">✓</span>
            MCP + REST API
          </li>
        </ul>

        <a
          href="#"
          className="block w-full py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-light transition-colors"
        >
          Get API Key — It's Free to Start
        </a>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update App.tsx**

Add import at top of `packages/website/src/App.tsx`:
```typescript
import { Pricing } from "./components/Pricing.js";
```

Add `<Pricing />` after `<CodeExamples />` in the JSX:
```tsx
      <CodeExamples />
      <Pricing />
    </div>
```

- [ ] **Step 3: Verify in browser**

Expected: Centered pricing card with feature list

- [ ] **Step 4: Commit**

```bash
git add packages/website/src/
git commit -m "feat: add Pricing section"
```

---

### Task 16: Implement Footer and SEO Files

**Files:**
- Create: `packages/website/src/components/Footer.tsx`
- Create: `packages/website/public/llms.txt`
- Create: `packages/website/public/robots.txt`
- Modify: `packages/website/src/App.tsx`

- [ ] **Step 1: Create Footer component**

Create `packages/website/src/components/Footer.tsx`:

```tsx
export function Footer() {
  return (
    <footer className="px-6 py-12 border-t border-border">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
        <div className="text-sm text-accent-light">
          © {new Date().getFullYear()} MCP Fax. Built for the MCP ecosystem.
        </div>
        <div className="flex gap-6 text-sm text-accent-light">
          <a href="#" className="hover:text-accent transition-colors">Docs</a>
          <a href="#" className="hover:text-accent transition-colors">GitHub</a>
          <a href="#" className="hover:text-accent transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-accent transition-colors">Impressum</a>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Create llms.txt**

Create `packages/website/public/llms.txt`:

```
# MCP Fax

> Fax API for AI Agents. Send faxes to any German fax number via REST API or MCP protocol.

## API

The MCP Fax API allows you to send faxes programmatically. Base URL: https://api.mcpfax.dev

### Send a Fax
POST /v1/fax/send
- to: German fax number in +49 format
- document: base64-encoded PDF
- filename: optional filename

### Check Status
GET /v1/fax/:id
Returns delivery status: queued, sending, delivered, or failed.

### MCP Integration
Install: npx @mcp-fax/server
Configure with MCP_FAX_API_KEY environment variable.
Tools: send_fax, check_fax_status, list_faxes

## Pricing
€0.99 per fax. First 3 faxes free. No subscription required.

## Links
- API Docs: https://mcpfax.dev/docs
- GitHub: https://github.com/mcp-fax
- npm: https://npmjs.com/package/@mcp-fax/server
```

- [ ] **Step 3: Create robots.txt**

Create `packages/website/public/robots.txt`:

```
User-agent: *
Allow: /

Sitemap: https://mcpfax.dev/sitemap.xml
```

- [ ] **Step 4: Update App.tsx with Footer**

Add import at top of `packages/website/src/App.tsx`:
```typescript
import { Footer } from "./components/Footer.js";
```

Add `<Footer />` as the last child before closing `</div>`:
```tsx
      <Pricing />
      <Footer />
    </div>
```

- [ ] **Step 5: Verify complete website in browser**

Run: `cd packages/website && npx vite --port 5173`
Expected: Full page renders — Nav, Hero, HowItWorks, CodeExamples, Pricing, Footer

- [ ] **Step 6: Build for production**

Run: `cd packages/website && npx vite build`
Expected: `dist/` folder with optimized HTML, CSS, JS

- [ ] **Step 7: Commit**

```bash
git add packages/website/
git commit -m "feat: add Footer, llms.txt, robots.txt — website complete"
```

---

## Chunk 5: Integration & Polish

### Task 17: Full Build & Integration Test

**Files:**
- Modify: (none — verification only)

- [ ] **Step 1: Full monorepo build**

Run: `cd /path/to/mcp-fax && npm run build`
Expected: All four packages build successfully via Turborepo

- [ ] **Step 2: Run all tests**

Run: `cd /path/to/mcp-fax && npm test`
Expected: All tests pass across all packages

- [ ] **Step 3: Start API server locally**

Run: `cd packages/api && SIPGATE_TOKEN_ID=test SIPGATE_TOKEN=test npm run dev`
Expected: Server starts on port 3001

- [ ] **Step 4: Test health endpoint**

Run: `curl http://localhost:3001/health`
Expected: `{"status":"ok"}`

- [ ] **Step 5: Test auth rejection**

Run: `curl http://localhost:3001/v1/fax`
Expected: 401 with `{"error":{"code":"unauthorized",...}}`

- [ ] **Step 6: Test with valid auth**

Run: `curl -H "Authorization: Bearer mfx_sk_test123" http://localhost:3001/v1/fax`
Expected: 200 with `{"data":[],"has_more":false}`

- [ ] **Step 7: Commit any fixes**

```bash
git add -A
git commit -m "chore: integration test fixes"
```

---

### Task 18: Add Environment Config & README

**Files:**
- Create: `packages/api/.env.example`
- Create: `packages/mcp-server/.env.example`

- [ ] **Step 1: Create API .env.example**

Create `packages/api/.env.example`:

```
PORT=3001
SIPGATE_TOKEN_ID=token-XXXXXX
SIPGATE_TOKEN=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
SIPGATE_FAXLINE_ID=f0
```

- [ ] **Step 2: Create MCP server .env.example**

Create `packages/mcp-server/.env.example`:

```
MCP_FAX_API_KEY=mfx_sk_your_key_here
MCP_FAX_API_URL=https://api.mcpfax.dev
```

- [ ] **Step 3: Final commit**

```bash
git add packages/api/.env.example packages/mcp-server/.env.example
git commit -m "chore: add .env.example files for api and mcp-server"
```
