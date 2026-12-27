import { DEFAULT_LANGUAGE } from "../utils/launchLanguage";
// components/LegalLayout.js
import { useEffect, useRef } from "react";
import { policyView, legal } from "../locales/legal";
import Header from "./Header";
import Footer from "./Footer";
import styles from "../styles/legalContent.module.css";

export default function LegalLayout({ texts, editorial = false, normalizePolicy = false, contentLanguage }) {
  const requested = contentLanguage === "fa" ? "fa" : "en";
  const { lang, notice } = normalizePolicy
    ? policyView(texts, requested)
    : { lang: requested === "fa" && texts?.fa ? "fa" : "en", notice: null };

  const contentRef = useRef(null);

  useEffect(() => {
    if (!normalizePolicy || !contentRef.current) return;
    let headings = contentRef.current.querySelectorAll(
      "h1, h2, h3, h4, h5, h6"
    );

    // PLR16: normalize the verified English Cookie Policy
    // heading hierarchy without changing stored content.
    const cookieHeadings = Array.from(headings);
    const isCookiePolicy =
      lang === DEFAULT_LANGUAGE &&
      window.location.pathname.replace(/\/$/, "") === "/cookies";

    const matchesVerifiedHierarchy =
      cookieHeadings.length === 5 &&
      cookieHeadings[0].tagName === "H2" &&
      cookieHeadings.slice(1).every(
        heading => heading.tagName === "H3"
      );

    if (isCookiePolicy && matchesVerifiedHierarchy) {
      cookieHeadings.forEach((heading, index) => {
        const replacement = document.createElement(
          index === 0 ? "h1" : "h2"
        );

        Array.from(heading.attributes).forEach(attribute => {
          replacement.setAttribute(
            attribute.name,
            attribute.value
          );
        });

        while (heading.firstChild) {
          replacement.appendChild(heading.firstChild);
        }

        heading.replaceWith(replacement);
      });

      headings = contentRef.current.querySelectorAll(
        "h1, h2, h3, h4, h5, h6"
      );
    }
    headings.forEach((heading, index) => {
      heading.classList.toggle(styles.policyTitle, index === 0);
      heading.classList.toggle(
        styles.policySectionTitle, index !== 0
      );
    });
  }, [lang, texts, normalizePolicy]);


  return (
    <div className={editorial ? `min-h-screen flex flex-col ${styles.page}` : "min-h-screen flex flex-col bg-white text-[#0a1a44]"}>
      <Header />

      <main
        lang={lang}
        dir={lang === "fa" ? "rtl" : "ltr"}
        className={editorial ? `flex-grow w-full max-w-5xl mx-auto px-4 md:px-2 pt-8 pb-20 ${styles.main}` : "flex-grow w-full max-w-5xl mx-auto px-4 md:px-2 pt-10 pb-32"}
        style={{
          direction: lang === "fa" ? "rtl" : "ltr",
          textAlign: editorial ? "start" : "justify",
        }}
      >
        {notice && (
          <p role="status" lang={requested} dir={requested === "fa" ? "rtl" : "ltr"}>
            {legal[requested][notice]}
          </p>
        )}
        {editorial ? <div className={styles.cardStartMarker} aria-hidden="true" /> : null}

        {/* 
          🛡️ SECURITY NOTE:
          - Content is admin-controlled
          - Sanitized at backend level
          - No runtime sanitizer in SSR (build-safe)
        */}
        <div
          ref={contentRef}
          className={editorial ? `${styles.content} ${styles.card} ${lang === "fa" ? styles.persian : ""} ${normalizePolicy ? styles.policyContent : ""}` : "prose max-w-none leading-relaxed mb-10"}
          dangerouslySetInnerHTML={{
            __html: texts?.[lang] || "",
          }}
        />
      </main>

      <Footer />
    </div>
  );
}
