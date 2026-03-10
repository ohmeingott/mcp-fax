import { Hero } from "./components/Hero.js";
import { HowItWorks } from "./components/HowItWorks.js";
import { CodeExamples } from "./components/CodeExamples.js";
import { TryIt } from "./components/TryIt.js";
import { Pricing } from "./components/Pricing.js";
import { Footer } from "./components/Footer.js";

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
      <HowItWorks />
      <CodeExamples />
      <TryIt />
      <Pricing />
      <Footer />
    </div>
  );
}
