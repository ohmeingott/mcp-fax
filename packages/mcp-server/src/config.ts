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
