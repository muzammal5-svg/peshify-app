"use client";

import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useLang } from "@/providers/LangProvider";

interface LangSwitcherProps {
  compact?:      boolean;
  singleToggle?: boolean;
  className?:    string;
}

export function LangSwitcher({ compact, singleToggle, className }: LangSwitcherProps) {
  const { t } = useTranslation();
  const { lang, setLang } = useLang();
  const nextLanguage = lang === "en" ? "ur" : "en";

  return (
    <button
      type="button"
      onClick={() => setLang(nextLanguage)}
      aria-label={`${t("settings.language")}: ${nextLanguage === "ur" ? "اردو" : "English"}`}
      title={`${t("settings.language")}: ${nextLanguage === "ur" ? "اردو" : "English"}`}
      className={cn(
        "inline-flex min-h-9 items-center justify-center rounded-lg border border-border/80 bg-secondary px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        (compact || singleToggle) && "min-h-8 px-2.5",
        className,
      )}
    >
      {lang === "en" ? "اردو" : "EN"}
    </button>
  );
}
