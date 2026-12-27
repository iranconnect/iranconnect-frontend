import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState,
} from "react";
import { useRouter } from "next/router";
import {
  DEFAULT_LANGUAGE,
  INTERFACE_LANGUAGES,
  getLaunchLanguageDirection,
  resolveLaunchLanguage,
} from "../utils/launchLanguage";

const PREFERENCE_KEY = "iran_lang";
const LanguageContext = createContext(null);

// Commit route language before paint: the previous document language also
// drives scoped CSS and portals. On the server keep the existing EN shell.
const useDocumentLanguageEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function requiresEnglish(pathname) {
  return /^\/(?:admin|superadmin|super-admin|auth\/bootstrap)(?:\/|$)/.test(pathname);
}

function readPreference() {
  try {
    return resolveLaunchLanguage(window.localStorage.getItem(PREFERENCE_KEY), "ui");
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function LanguageProvider({ children }) {
  const { pathname } = useRouter();
  const isolated = requiresEnglish(pathname);
  // SSR and the first client render must agree; never persist the SSR default.
  const [preference, setPreference] = useState(DEFAULT_LANGUAGE);
  const [ready, setReady] = useState(false);
  const lang = isolated ? DEFAULT_LANGUAGE : preference;
  const dir = getLaunchLanguageDirection(lang, "ui");

  useEffect(() => {
    setPreference(readPreference());
    setReady(true);
    function sync(event) {
      if (event.key !== PREFERENCE_KEY && event.key !== null) return;
      try {
        if (event.storageArea !== window.localStorage) return;
        setPreference(readPreference());
      } catch {
        // Keep the in-memory preference if browser storage is unavailable.
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useDocumentLanguageEffect(() => {
    // The viewport stays LTR; content regions own their direction.
    document.documentElement.lang = lang;
  }, [lang]);

  const setLanguage = useCallback((code) => {
    if (isolated || !ready || !INTERFACE_LANGUAGES.includes(code)) return;
    setPreference(code);
    try {
      window.localStorage.setItem(PREFERENCE_KEY, code);
    } catch {
      // Private/restricted storage: keep this tab usable.
    }
  }, [isolated, ready]);

  const value = useMemo(() => ({
    lang, dir, isRTL: dir === "rtl", ready, isolated, setLanguage,
  }), [lang, dir, ready, isolated, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage requires LanguageProvider");
  return context;
}
