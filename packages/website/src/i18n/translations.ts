export type Locale = "en" | "de";

const en = {
  // Nav
  "nav.howItWorks": "How it works",
  "nav.examples": "Examples",
  "nav.pricing": "Pricing",

  // Hero
  "hero.badge": "Built for the MCP ecosystem",
  "hero.title.line1": "Fax API for",
  "hero.title.line2": "AI Agents",
  "hero.subtitle": "Send faxes to any German number. One API call. Built for MCP.",
  "hero.cta.apiKey": "Get API Key",
  "hero.cta.docs": "Read Docs",
  "hero.code.comment": "// Send a fax in one call",

  // How it works
  "howItWorks.title": "How it works",
  "howItWorks.subtitle": "Three steps. No fax machine required.",
  "howItWorks.step": "Step",
  "howItWorks.step1.title": "Get your API key",
  "howItWorks.step1.desc": "Sign up and grab your API key. Takes 30 seconds.",
  "howItWorks.step2.title": "Send a PDF",
  "howItWorks.step2.desc": "POST your base64-encoded PDF with the recipient's fax number.",
  "howItWorks.step3.title": "Fax delivered",
  "howItWorks.step3.desc": "We handle the transmission. Poll for status or just fire and forget.",

  // Code examples
  "codeExamples.title": "Code examples",
  "codeExamples.subtitle": "Works with any language. Or just configure your MCP client.",

  // Try it
  "tryIt.title": "Send a fax",
  "tryIt.subtitle": "Try it right here. Upload a PDF and send.",
  "tryIt.label.apiKey": "API Key",
  "tryIt.label.faxNumber": "Fax Number",
  "tryIt.label.pdf": "PDF Document",
  "tryIt.reading": "Reading file...",
  "tryIt.selectPdf": "Click to select a PDF (max 10MB)",
  "tryIt.send": "Send Fax",
  "tryIt.sending": "Sending...",
  "tryIt.error.pdfOnly": "Please select a PDF file.",
  "tryIt.error.tooLarge": "File must be under 10MB.",
  "tryIt.error.readFailed": "Failed to read file.",
  "tryIt.error.noApiKey": "Please enter your API key.",
  "tryIt.error.invalidNumber": "Please enter a valid German fax number (+49...).",
  "tryIt.error.network": "Network error. Is the API running?",
  "tryIt.success": "Fax queued! ID: {{id}}",

  // Pricing
  "pricing.title": "Simple pricing",
  "pricing.subtitle": "Pay per fax. No subscriptions. No hidden fees.",
  "pricing.perFax": "per fax",
  "pricing.feature.free": "First 3 faxes free",
  "pricing.feature.anyNumber": "Any German fax number",
  "pricing.feature.pdf": "PDF up to 10MB",
  "pricing.feature.confirmation": "Delivery confirmation",
  "pricing.feature.mcp": "MCP Server",
  "pricing.feature.rest": "REST API",
  "pricing.cta": "Get API Key — It's Free to Start",

  // Footer
  "footer.copyright": "© {{year}} MCP Fax. Built for the MCP ecosystem.",
  "footer.docs": "Docs",
  "footer.github": "GitHub",
  "footer.privacy": "Privacy Policy",
  "footer.impressum": "Impressum",
} as const;

const de: Record<keyof typeof en, string> = {
  // Nav
  "nav.howItWorks": "So funktioniert's",
  "nav.examples": "Beispiele",
  "nav.pricing": "Preise",

  // Hero
  "hero.badge": "Für das MCP-Ökosystem gebaut",
  "hero.title.line1": "Fax-API für",
  "hero.title.line2": "KI-Agenten",
  "hero.subtitle": "Faxe an jede deutsche Nummer senden. Ein API-Aufruf. Für MCP gebaut.",
  "hero.cta.apiKey": "API-Key holen",
  "hero.cta.docs": "Dokumentation",
  "hero.code.comment": "// Fax mit einem Aufruf senden",

  // How it works
  "howItWorks.title": "So funktioniert's",
  "howItWorks.subtitle": "Drei Schritte. Kein Faxgerät nötig.",
  "howItWorks.step": "Schritt",
  "howItWorks.step1.title": "API-Key holen",
  "howItWorks.step1.desc": "Registrieren und API-Key erstellen. Dauert 30 Sekunden.",
  "howItWorks.step2.title": "PDF senden",
  "howItWorks.step2.desc": "PDF als Base64 mit der Faxnummer des Empfängers per POST senden.",
  "howItWorks.step3.title": "Fax zugestellt",
  "howItWorks.step3.desc": "Wir übernehmen die Übertragung. Status abfragen oder einfach absenden.",

  // Code examples
  "codeExamples.title": "Code-Beispiele",
  "codeExamples.subtitle": "Funktioniert mit jeder Sprache. Oder einfach den MCP-Client konfigurieren.",

  // Try it
  "tryIt.title": "Fax senden",
  "tryIt.subtitle": "Direkt hier ausprobieren. PDF hochladen und absenden.",
  "tryIt.label.apiKey": "API-Key",
  "tryIt.label.faxNumber": "Faxnummer",
  "tryIt.label.pdf": "PDF-Dokument",
  "tryIt.reading": "Datei wird gelesen...",
  "tryIt.selectPdf": "PDF auswählen (max. 10 MB)",
  "tryIt.send": "Fax senden",
  "tryIt.sending": "Wird gesendet...",
  "tryIt.error.pdfOnly": "Bitte eine PDF-Datei auswählen.",
  "tryIt.error.tooLarge": "Datei muss kleiner als 10 MB sein.",
  "tryIt.error.readFailed": "Datei konnte nicht gelesen werden.",
  "tryIt.error.noApiKey": "Bitte API-Key eingeben.",
  "tryIt.error.invalidNumber": "Bitte eine gültige deutsche Faxnummer eingeben (+49...).",
  "tryIt.error.network": "Netzwerkfehler. Läuft die API?",
  "tryIt.success": "Fax in Warteschlange! ID: {{id}}",

  // Pricing
  "pricing.title": "Einfache Preise",
  "pricing.subtitle": "Pro Fax bezahlen. Kein Abo. Keine versteckten Gebühren.",
  "pricing.perFax": "pro Fax",
  "pricing.feature.free": "Erste 3 Faxe kostenlos",
  "pricing.feature.anyNumber": "Jede deutsche Faxnummer",
  "pricing.feature.pdf": "PDF bis 10 MB",
  "pricing.feature.confirmation": "Zustellbestätigung",
  "pricing.feature.mcp": "MCP Server",
  "pricing.feature.rest": "REST API",
  "pricing.cta": "API-Key holen — Kostenlos starten",

  // Footer
  "footer.copyright": "© {{year}} MCP Fax. Für das MCP-Ökosystem gebaut.",
  "footer.docs": "Doku",
  "footer.github": "GitHub",
  "footer.privacy": "Datenschutz",
  "footer.impressum": "Impressum",
};

export type TranslationKey = keyof typeof en;

export const translations: Record<Locale, Record<TranslationKey, string>> = {
  en,
  de,
};
