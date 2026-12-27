import { useLanguage } from "../contexts/LanguageContext";
//components/CookieSettingsModal.js
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
export default function CookieSettingsModal({ onClose }) {
  const texts = {
    en: {
      title: "Cookie Preferences",
      essential: "Essential cookies (always active)",
      analytics: "Analytics cookies (optional)",
      desc: "You can enable or disable analytics cookies at any time.",
      save: "Save Preferences",
      close: "Close cookie preferences",
    },
    fr: {
      title: "Préférences des Cookies",
      essential: "Cookies essentiels (toujours actifs)",
      analytics: "Cookies analytiques (optionnels)",
      desc: "Vous pouvez activer ou désactiver les cookies analytiques à tout moment.",
      save: "Enregistrer",
      close: "Fermer les préférences de cookies",
    },
    fa: {
      title: "تنظیمات کوکی‌ها",
      essential: "کوکی‌های ضروری (همیشه فعال)",
      analytics: "کوکی‌های تحلیلی (اختیاری)",
      desc: "می‌توانید کوکی‌های تحلیلی را در هر زمان فعال یا غیرفعال کنید.",
      save: "ذخیره تنظیمات",
      close: "بستن تنظیمات کوکی‌ها",
    },
  };

  const { lang: activeLanguage, dir } = useLanguage();
  const t = texts[activeLanguage] || texts.en;

  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  const titleId = useId();
  const descriptionId = useId();
  const essentialId = useId();
  const analyticsId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousFocus = document.activeElement;
    const body = document.body;
    const root = document.documentElement;

    const previousBodyOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    closeButtonRef.current?.focus({
      preventScroll: true
    });

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      body.style.overflow = previousBodyOverflow;
      root.style.overflow = previousRootOverflow;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus({
          preventScroll: true
        });
      }
    };
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      lang={activeLanguage}
      dir={dir}
      data-ic-content=""
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
      className="
        fixed inset-0 m-auto
        w-[90%] max-w-[500px]
        max-h-[calc(100dvh-2rem)]
        overflow-y-auto
        bg-white text-[#0a1a44]
        rounded-2xl p-6 shadow-xl
        backdrop:bg-black/40
      "
    >
      <div
        style={{
          textAlign: activeLanguage === "fa" ? "right" : "left",
          fontFamily: activeLanguage === "fa" ? "Vazirmatn, sans-serif" : "inherit",
        }}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2
            id={titleId}
            className="text-xl font-semibold"
          >
            {t.title}
          </h2>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-full
              hover:bg-gray-100
              focus-visible:outline
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#0a1a44]
              motion-reduce:transition-none
            "
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <input
              id={essentialId}
              type="checkbox"
              checked
              disabled
            />
            <label htmlFor={essentialId}>
              {t.essential}
            </label>
          </li>
          <li className="flex items-center gap-2">
            <input
              id={analyticsId}
              type="checkbox"
            />
            <label
              htmlFor={analyticsId}
              className="cursor-pointer"
            >
              {t.analytics}
            </label>
          </li>
        </ul>

        <p
          id={descriptionId}
          className="mt-4 text-xs"
        >
          {t.desc}
        </p>

        <div className="flex justify-end mt-6 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="
              bg-gray-200 hover:bg-gray-300
              min-h-[44px] px-4 py-2
              rounded-md text-sm transition-colors
              focus-visible:outline
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#0a1a44]
              motion-reduce:transition-none
            "
          >
            {t.save}
          </button>
        </div>
      </div>
    </dialog>
  );
}
