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
