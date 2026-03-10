import { useState } from "react";
import { useTranslation } from "../i18n/LanguageContext.js";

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
  const { t } = useTranslation();

  return (
    <section id="code-examples" className="px-4 sm:px-6 py-16 sm:py-24 bg-surface">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-accent text-center mb-3 sm:mb-4">
          {t("codeExamples.title")}
        </h2>
        <p className="text-sm sm:text-base text-accent-light text-center mb-8 sm:mb-12 max-w-xl mx-auto">
          {t("codeExamples.subtitle")}
        </p>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          {/* Tab bar — scrollable on mobile */}
          <div className="flex overflow-x-auto border-b border-border scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActive(tab)}
                className={`px-4 sm:px-5 py-2.5 sm:py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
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
          <pre className="p-4 sm:p-6 overflow-x-auto text-xs sm:text-sm leading-relaxed font-[family-name:var(--font-mono)]">
            <code className="text-accent">{examples[active]}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
