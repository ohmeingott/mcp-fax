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
