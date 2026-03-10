import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Hero } from "./components/Hero.js";
import { HowItWorks } from "./components/HowItWorks.js";
import { CodeExamples } from "./components/CodeExamples.js";
import { TryIt } from "./components/TryIt.js";
import { Pricing } from "./components/Pricing.js";
import { Footer } from "./components/Footer.js";
import { LanguageProvider, LanguageToggle, useTranslation } from "./i18n/LanguageContext.js";

function Nav() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "#how-it-works", label: t("nav.howItWorks") },
    { href: "#code-examples", label: t("nav.examples") },
    { href: "#pricing", label: t("nav.pricing") },
  ];

  return (
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-sm border-b border-border z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        <span className="font-bold text-lg text-accent">MCP Fax</span>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-6 text-sm text-accent-light">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-accent transition-colors">{l.label}</a>
          ))}
          <LanguageToggle />
        </div>

        {/* Mobile: language toggle + hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          <LanguageToggle />
          <button
            onClick={() => setOpen(!open)}
            className="p-1.5 text-accent"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="sm:hidden border-t border-border bg-white/95 backdrop-blur-sm">
          <div className="flex flex-col px-4 py-3 gap-3 text-sm text-accent-light">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="hover:text-accent transition-colors py-1"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-white font-[family-name:var(--font-sans)]">
        <Nav />
        <Hero />
        <HowItWorks />
        <CodeExamples />
        <TryIt />
        <Pricing />
        <Footer />
      </div>
    </LanguageProvider>
  );
}
