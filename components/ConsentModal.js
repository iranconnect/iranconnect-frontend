import { useLanguage } from "../contexts/LanguageContext";
import { legal } from "../locales/legal";
//frontend/components/ConsentModal.js
import { useState, useEffect } from "react";
import apiClient from "../utils/apiClient";

export default function ConsentModal({ onClose }) {
  const { lang, dir } = useLanguage();
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("light");

  /* ----------------------------------------------------
     🎨 Sync with global theme (light / dark)
  ---------------------------------------------------- */
  useEffect(() => {
    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "light";
    setTheme(currentTheme);

    const observer = new MutationObserver(() => {
      const newTheme =
        document.documentElement.getAttribute("data-theme") || "light";
      setTheme(newTheme);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  /* ----------------------------------------------------
     🌍 Texts (safe fallback)
  ---------------------------------------------------- */
  const texts = {
    en: {
      title: "Before continuing",
      desc: "Please review and accept our Privacy Policy, Terms of Service, and Cookies Policy.",
      agree: "I agree to all the above policies.",
      button: "Accept & Continue",
      error: "Please confirm agreement first.",
    },
    fa: {
      title: "پیش از ادامه",
      desc: "لطفاً سیاست‌های حریم خصوصی، شرایط استفاده و سیاست کوکی‌ها را مطالعه و تأیید کنید.",
      agree: "تمام سیاست‌های فوق را مطالعه کرده و می‌پذیرم.",
      button: "تأیید و ادامه",
      error: "لطفاً ابتدا قوانین را تأیید کنید.",
    },
  };

  const t = texts[lang] || texts.en;
  const copy = legal[lang];

  /* ----------------------------------------------------
     🧩 Submit user consent (HttpOnly session)
  ---------------------------------------------------- */
  const submitConsent = async () => {
    if (!checked || loading) {
      alert(t.error);
      return;
    }
  
    setLoading(true);
  
    try {
      // ✅ مسیر درست برای auth flow
      await apiClient.post(
        "/auth/agree-terms",
        {},
        {
          withCredentials: true,
          requireAuth: true,
        }
      );
  
      // ✅ بعد از صدور JWT نهایی
      onClose(true);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error("❌ Agree terms error:", err);
      }
  
      const status = err.response?.status;
      const msg = err.response?.data?.error || "";
  
      if (status === 403) {
        alert(
          err.response?.data?.error ||
            copy.denied
        );
        return;
      }

      if (
        status === 401 ||
        msg.toLowerCase().includes("expired")
      ) {
        alert(copy.expired);
        window.location.replace("/auth/login");
        return;
      }
  
      alert(copy.saveError);
    } finally {
      setLoading(false);
    }
  };
  

  /* ----------------------------------------------------
     🚫 Prevent accidental close (legal requirement)
  ---------------------------------------------------- */
  const blockClose = (e) => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      lang={lang}
      dir={dir}
      data-ic-content=""
      onClick={blockClose}
      style={{
        background:
          theme === "dark"
            ? "rgba(10, 29, 55, 0.85)"
            : "rgba(0, 0, 0, 0.6)",
        direction: lang === "fa" ? "rtl" : "ltr",
      }}
    >
      <div
        className="rounded-2xl shadow-xl p-8 w-full max-w-md text-center border transition-all"
        onClick={blockClose}
        style={{
          background: theme === "dark" ? "var(--card-bg)" : "var(--bg)",
          color: "var(--text)",
          borderColor: "var(--border)",
        }}
      >
        {/* Title */}
        <h2 className="text-2xl font-semibold mb-4">{t.title}</h2>

        {/* Description */}
        <p className="text-sm mb-4 opacity-90">{t.desc}</p>

        {/* Legal Links */}
        <div className="text-sm mb-4 space-x-1">
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-turquoise underline mx-1"
          >
            {lang === "fa" ? copy.links.privacy : "Privacy Policy"}
          </a>
          •
          <a
            href="/terms-of-service"
            target="_blank"
            rel="noopener noreferrer"
            className="text-turquoise underline mx-1"
          >
            {lang === "fa" ? copy.links.terms : "Terms of Service"}
          </a>
          •
          <a
            href="/cookies"
            target="_blank"
            rel="noopener noreferrer"
            className="text-turquoise underline mx-1"
          >
            {lang === "fa" ? copy.links.cookies : "Cookies"}
          </a>
        </div>

        {/* Checkbox */}
        <label className="block text-sm mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mr-2 accent-turquoise"
          />
          {t.agree}
        </label>

        {/* Submit */}
        <button
          onClick={submitConsent}
          disabled={!checked || loading}
          className="py-2 px-6 rounded-lg font-medium transition bg-turquoise text-navy"
          style={{
            opacity: !checked || loading ? 0.6 : 1,
            pointerEvents: loading ? "none" : "auto",
          }}
        >
          {loading ? "..." : t.button}
        </button>
      </div>
    </div>
  );
}
