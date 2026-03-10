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
