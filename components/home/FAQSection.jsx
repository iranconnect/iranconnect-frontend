import { useLanguage } from "../../contexts/LanguageContext";
import { home } from "../../locales/home";
import Head from "next/head";
import { useState } from "react";

import SectionWrapper from "./SectionWrapper";
import SectionTitle from "./SectionTitle";
import RevealOnScroll from "../ui/RevealOnScroll";

export default function FAQSection() {
  const { lang } = useLanguage();
  const t = home[lang];
  const faqItems = t.faq;
  const [openIndex, setOpenIndex] =
    useState(null);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  function toggleItem(index) {
    setOpenIndex((current) =>
      current === index ? null : index
    );
  }

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              structuredData
            ),
          }}
        />
      </Head>

      <SectionWrapper id="faq">
        <RevealOnScroll>
          <SectionTitle
            title={t.faqTitle}
            subtitle={t.faqIntro}
            center
          />
        </RevealOnScroll>

        <div
          className="
            mx-auto
            max-w-4xl
            space-y-4
          "
        >
          {faqItems.map((item, index) => {
            const isOpen =
              openIndex === index;

            const answerId =
              `faq-answer-${index}`;

            const buttonId =
              `faq-question-${index}`;

            return (
              <RevealOnScroll
                key={index}
                delayMs={Math.min(
                  (index % 4) * 45,
                  135
                )}
              >
                <div
                  className="
                    admin-card
                    overflow-hidden
                  "
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() =>
                        toggleItem(index)
                      }
                      className="
                        flex
                        w-full
                        items-center
                        justify-between
                        gap-5
                        px-5
                        py-5
                        md:px-6
                        md:py-6
                        [text-align:start]
                      "
                    >
                      <span
                        className="
                          text-base
                          md:text-lg
                          font-semibold
                          leading-snug
                          text-[var(--text)]
                        "
                      >
                        {item.question}
                      </span>

                      <span
                        aria-hidden="true"
                        className="
                          relative
                          flex
                          h-8
                          w-8
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          border
                          border-turquoise/30
                          text-turquoise
                        "
                      >
                        <span
                          className="
                            absolute
                            h-[2px]
                            w-3.5
                            rounded-full
                            bg-current
                          "
                        />

                        <span
                          className={`
                            absolute
                            h-3.5
                            w-[2px]
                            rounded-full
                            bg-current
                            transition-[transform,opacity]
                            duration-300
                            ease-[cubic-bezier(0.22,1,0.36,1)]
                            motion-reduce:transition-none
                            ${
                              isOpen
                                ? "rotate-90 opacity-0"
                                : "rotate-0 opacity-100"
                            }
                          `}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className="
                      grid
                      transition-[grid-template-rows,opacity]
                      duration-500
                      ease-[cubic-bezier(0.22,1,0.36,1)]
                      motion-reduce:transition-none
                    "
                    style={{
                      gridTemplateRows: isOpen
                        ? "1fr"
                        : "0fr",
                      opacity: isOpen ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <p
                        className="
                          px-5
                          pb-5
                          md:px-6
                          md:pb-6
                          text-sm
                          md:text-base
                          leading-relaxed
                          text-muted
                        "
                      >
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </SectionWrapper>
    </>
  );
}
