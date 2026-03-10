import { KeyRound, FileUp, CircleCheckBig, type LucideIcon } from "lucide-react";
import { useTranslation } from "../i18n/LanguageContext.js";

const steps: { number: string; key: "step1" | "step2" | "step3"; icon: LucideIcon }[] = [
  { number: "1", key: "step1", icon: KeyRound },
  { number: "2", key: "step2", icon: FileUp },
  { number: "3", key: "step3", icon: CircleCheckBig },
];

export function HowItWorks() {
  const { t } = useTranslation();

  return (
    <section id="how-it-works" className="px-4 sm:px-6 py-16 sm:py-24 max-w-4xl mx-auto">
      <h2 className="text-2xl sm:text-3xl font-bold text-accent text-center mb-3 sm:mb-4">
        {t("howItWorks.title")}
      </h2>
      <p className="text-sm sm:text-base text-accent-light text-center mb-10 sm:mb-16 max-w-xl mx-auto">
        {t("howItWorks.subtitle")}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-8">
        {steps.map((step) => (
          <div key={step.number} className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center">
                <step.icon className="w-6 h-6 text-accent" strokeWidth={1.5} />
              </div>
            </div>
            <div className="text-xs font-medium text-accent-light uppercase tracking-wider mb-2">
              {t("howItWorks.step")} {step.number}
            </div>
            <h3 className="text-lg font-semibold text-accent mb-2">
              {t(`howItWorks.${step.key}.title`)}
            </h3>
            <p className="text-sm text-accent-light leading-relaxed max-w-xs mx-auto">
              {t(`howItWorks.${step.key}.desc`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
