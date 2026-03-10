import { useTranslation } from "../i18n/LanguageContext.js";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="px-4 sm:px-6 py-8 sm:py-12 border-t border-border">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6">
        <div className="text-xs sm:text-sm text-accent-light">
          {t("footer.copyright", { year: String(new Date().getFullYear()) })}
        </div>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-accent-light">
          <a href="#" className="hover:text-accent transition-colors">{t("footer.docs")}</a>
          <a href="#" className="hover:text-accent transition-colors">{t("footer.github")}</a>
          <a href="#" className="hover:text-accent transition-colors">{t("footer.privacy")}</a>
          <a href="#" className="hover:text-accent transition-colors">{t("footer.impressum")}</a>
        </div>
      </div>
    </footer>
  );
}
