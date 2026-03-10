import { useTranslation } from "../i18n/LanguageContext.js";

export function Hero() {
  const { t } = useTranslation();

  return (
    <section className="px-4 sm:px-6 pt-24 sm:pt-32 pb-16 sm:pb-24 max-w-4xl mx-auto text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border text-xs sm:text-sm text-accent-light mb-6 sm:mb-8">
        <span className="w-2 h-2 bg-green-500 rounded-full" />
        {t("hero.badge")}
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-accent leading-[1.1] mb-4 sm:mb-6">
        {t("hero.title.line1")}<br />{t("hero.title.line2")}
      </h1>

      <p className="text-lg sm:text-xl text-accent-light max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
        {t("hero.subtitle")}
      </p>

      <div className="flex gap-3 sm:gap-4 justify-center mb-10 sm:mb-16">
        <a
          href="#pricing"
          className="px-5 sm:px-6 py-2.5 sm:py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-light transition-colors"
        >
          {t("hero.cta.apiKey")}
        </a>
        <a
          href="#code-examples"
          className="px-5 sm:px-6 py-2.5 sm:py-3 bg-white text-accent rounded-lg font-medium text-sm border border-border hover:border-accent-light transition-colors"
        >
          {t("hero.cta.docs")}
        </a>
      </div>

      <div className="bg-accent rounded-xl p-4 sm:p-6 text-left font-mono text-xs sm:text-sm max-w-lg mx-auto overflow-x-auto">
        <div className="text-gray-500 mb-2">{t("hero.code.comment")}</div>
        <div className="whitespace-nowrap">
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
