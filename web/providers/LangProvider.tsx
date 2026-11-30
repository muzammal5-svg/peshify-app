"use client";

import {
  createContext, useContext, useEffect, useState,
  useCallback, type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, type SupportedLang } from "@/i18n/config";

interface LangCtxValue {
  lang:      SupportedLang;
  dir:       "ltr" | "rtl";
  setLang:   (l: SupportedLang) => void;
  languages: typeof SUPPORTED_LANGUAGES;
}

function isSupportedLang(value: string | null | undefined): value is SupportedLang {
  return SUPPORTED_LANGUAGES.some(language => language.code === value);
}

function updateDocumentLanguage(language: SupportedLang): void {
  const selected = SUPPORTED_LANGUAGES.find(item => item.code === language);
  if (!selected) return;
  const html = document.documentElement;
  html.setAttribute("lang", selected.code);
  html.setAttribute("dir", selected.dir);
  html.classList.toggle("font-urdu", selected.code === "ur");
}

const LangCtx = createContext<LangCtxValue>({
  lang:      "en",
  dir:       "ltr",
  setLang:   () => {},
  languages: SUPPORTED_LANGUAGES,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [lang, setLangState] = useState<SupportedLang>("en");
  const dir = lang === "ur" ? "rtl" : "ltr";

  const setLang = useCallback((nextLanguage: SupportedLang) => {
    window.localStorage.setItem("i18nextLng", nextLanguage);
    setLangState(nextLanguage);
    updateDocumentLanguage(nextLanguage);
    void i18n.changeLanguage(nextLanguage);
  }, [i18n]);

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("i18nextLng");
    const initialLanguage = isSupportedLang(savedLanguage)
      ? savedLanguage
      : isSupportedLang(i18n.resolvedLanguage)
        ? i18n.resolvedLanguage
        : "en";
    setLangState(initialLanguage);
    updateDocumentLanguage(initialLanguage);
    if (i18n.resolvedLanguage !== initialLanguage) {
      void i18n.changeLanguage(initialLanguage);
    }
  }, [i18n]);

  return (
    <LangCtx.Provider value={{ lang, dir, setLang, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </LangCtx.Provider>
  );
}

export function useLang() {
  return useContext(LangCtx);
}
