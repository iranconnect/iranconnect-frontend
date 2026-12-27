import { useLanguage } from "../contexts/LanguageContext";
import { INTERFACE_LANGUAGES } from "../utils/launchLanguage";
import { languageNames, navigation } from "../locales/navigation";

export default function LanguageToggle({ onChange } = {}) {
  const { lang, ready, isolated, setLanguage } = useLanguage();
  if (isolated || INTERFACE_LANGUAGES.length < 2) return null;

  return (
    <div
      className="ic-language"
      dir="ltr"
      role="group"
      aria-label={navigation[lang].language}
      data-language={lang}
    >
      {INTERFACE_LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          className="ic-language__choice"
          lang={code}
          dir={code === "fa" ? "rtl" : "ltr"}
          aria-label={languageNames[code].name}
          aria-pressed={lang === code}
          disabled={!ready}
          onClick={() => {
            if (code === lang) return;
            setLanguage(code);
            onChange?.(code);
          }}
        >
          {languageNames[code].label}
        </button>
      ))}
    </div>
  );
}
