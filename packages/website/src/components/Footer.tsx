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
