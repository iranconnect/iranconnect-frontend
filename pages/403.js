// frontend/pages/403.js

import { useLanguage } from "../contexts/LanguageContext";
import { publicPages } from "../locales/publicPages";
import { useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

import { useAuthSession } from "../hooks/useAuthSession";
import {
  consumeLastSafePath,
} from "../utils/navigationHistory";

export default function ForbiddenPage() {
  const { lang, dir } = useLanguage();
  const t = publicPages[lang];
  const router = useRouter();

  const {
    status,
  } = useAuthSession();

  /*
   * A signed-out user should not remain on the 403 page.
   */
  useEffect(() => {
    if (!router.isReady || status === "checking") return;

    if (status === "unauthenticated") {
      router.replace("/auth/login");
    }
  }, [
    router,
    router.isReady,
    status,
  ]);

  function handleGoBack() {
    const returnPath = consumeLastSafePath();
    router.replace(returnPath);
  }

  const showForbiddenContent =
    status !== "checking" &&
    status !== "unauthenticated";

  return (
    <>
      <Head>
        <title>{t.forbiddenTitle}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      {showForbiddenContent && (
        <main lang={lang} dir={dir} className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="max-w-xl w-full text-center">
        <div className="text-6xl mb-5">
          🚫
        </div>

        <h1 className="text-3xl font-bold text-navy mb-3">
          {t.denied}
        </h1>

        <p className="text-gray-600 mb-6 leading-relaxed">
          {t.permission}
        </p>

        <button
          type="button"
          onClick={handleGoBack}
          className="admin-btn admin-btn-primary px-5 py-2"
        >
          {t.back}
        </button>
      </div>
        </main>
      )}
    </>
  );
}
