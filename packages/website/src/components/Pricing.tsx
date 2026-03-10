import { useTranslation } from "../i18n/LanguageContext.js";

export function Pricing() {
  const { t } = useTranslation();

  const features = [
    t("pricing.feature.free"),
    t("pricing.feature.anyNumber"),
    t("pricing.feature.pdf"),
    t("pricing.feature.confirmation"),
    t("pricing.feature.mcp"),
    t("pricing.feature.rest"),
  ];

  return (
    <section id="pricing" className="px-4 sm:px-6 py-16 sm:py-24 max-w-4xl mx-auto">
      <h2 className="text-2xl sm:text-3xl font-bold text-accent text-center mb-3 sm:mb-4">
        {t("pricing.title")}
      </h2>
      <p className="text-sm sm:text-base text-accent-light text-center mb-8 sm:mb-12 max-w-xl mx-auto">
        {t("pricing.subtitle")}
      </p>

      <div className="max-w-sm mx-auto bg-white rounded-xl border border-border p-6 sm:p-8 text-center">
        <div className="text-4xl sm:text-5xl font-extrabold text-accent mb-2">
          €0.99
        </div>
        <div className="text-accent-light mb-6 sm:mb-8">{t("pricing.perFax")}</div>

        <ul className="text-sm text-accent-light space-y-3 mb-6 sm:mb-8 text-left">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3">
              <span className="text-green-500 font-bold">✓</span>
              {feature}
            </li>
          ))}
        </ul>

        <a
          href="#"
          className="block w-full py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-light transition-colors"
        >
          {t("pricing.cta")}
        </a>
      </div>
    </section>
  );
}
