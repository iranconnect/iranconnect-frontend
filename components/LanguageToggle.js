import { ACTIVE_LANGUAGES, DEFAULT_LANGUAGE, LANGUAGE_SWITCHING_ENABLED, resolveLaunchLanguage } from "../utils/launchLanguage";
import { useState } from "react";

export default function LanguageToggle({ onChange }) {
  const [lang, setLang] = useState(DEFAULT_LANGUAGE);

  const handleChange = (newLang) => {
    const language = resolveLaunchLanguage(newLang);
    setLang(language);
    onChange(language);
  };

  if (!LANGUAGE_SWITCHING_ENABLED) return null;

  return (
    <div
      className="flex justify-center gap-3 my-4"
      style={{ direction: "ltr" }} // ⬅️ جهت ثابت LTR برای حفظ ترتیب
    >
      {ACTIVE_LANGUAGES.map((code) => (
        <button
          key={code}
          onClick={() => handleChange(code)}
          className={`px-3 py-1 rounded-md transition-all ${
            lang === code
              ? "bg-[#00bfa6] text-white shadow-md"
              : "bg-gray-200 hover:bg-gray-300 text-[#0a1a44]"
          }`}
          style={{
            fontFamily: code === "fa" ? "Vazirmatn, sans-serif" : "inherit",
          }}
        >
          {code === "en" ? "English" : code === "fr" ? "Français" : "فارسی"}
        </button>
      ))}
    </div>
  );
}
