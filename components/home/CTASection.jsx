// frontend/components/home/CTASection.jsx

import { useLanguage } from "../../contexts/LanguageContext";
import { home } from "../../locales/home";
import Link from "next/link";
import SectionWrapper from "./SectionWrapper";
import RevealOnScroll from "../ui/RevealOnScroll";

export default function CTASection({ stats }) {
  const { lang } = useLanguage();
  const t = home[lang];
  return (
    <SectionWrapper>
      <RevealOnScroll>
        <div
        className="
          admin-card
          overflow-hidden
          p-6
          md:p-8
          lg:p-12
        "
      >
        <div
          className="
            grid
            lg:grid-cols-2
            gap-8
            lg:gap-12
            items-center
          "
        >
          {/* IMAGE */}
          <div
            className="
              relative
              flex
              justify-center
              order-1
              lg:order-2
            "
          >
            <div
              className="
                absolute
                w-[280px]
                h-[280px]
                md:w-[380px]
                md:h-[380px]
                lg:w-[480px]
                lg:h-[480px]
                rounded-full
                bg-turquoise/20
                blur-[120px]
              "
            />

            <img
              src="/images/iranconnect-register-business-online.webp"
              alt={t.growthAlt}
              loading="lazy"
              decoding="async"
              className="
                relative
                z-10
                w-full
                max-w-[340px]
                sm:max-w-[460px]
                md:max-w-[560px]
                lg:max-w-[650px]
                xl:max-w-[720px]
                h-auto
              "
            />
          </div>

          {/* CONTENT */}
          <div
            className="
              order-2
              lg:order-1
            "
          >
            <span
              className="
                inline-flex
                items-center
                rounded-full
                px-4
                py-1
                text-sm
                font-medium
                bg-turquoise/10
                text-turquoise
                mb-5
              "
            >
              {t.growth}
            </span>

            <h2
              className="
                text-4xl
                md:text-5xl
                lg:text-6xl
                font-bold
                text-[var(--text)]
                leading-tight
                mb-5
              "
            >
              {t.ready}
            </h2>

            <p
              className="
                text-base
                md:text-lg
                text-muted
                max-w-xl
                mb-8
              "
            >
              {t.pitch}
            </p>

            <div
              className="
                flex
                flex-wrap
                gap-4
                mb-8
                text-sm
                font-medium
              "
            >
              {[
                { label: t.businesses, value: stats?.businesses },
                { label: t.categories, value: stats?.categories },
                { label: t.cities, value: stats?.cities },
              ]
                .filter(
                  (item) =>
                    Number.isInteger(item.value) &&
                    item.value >= 0
                )
                .map((item) => (
                  <span
                    key={item.label}
                    className="admin-card px-4 py-2"
                  >
                    {item.value} {item.label}
                  </span>
                ))}
            </div>

            <Link
              href="/account/new-business"
              className="
                btn-primary
                inline-flex
                items-center
                justify-center
                w-full
                sm:w-auto
                min-w-[220px]
                px-10
                py-4
              "
            >
              {t.add}
            </Link>
          </div>
        </div>
        </div>
      </RevealOnScroll>
    </SectionWrapper>
  );
}
