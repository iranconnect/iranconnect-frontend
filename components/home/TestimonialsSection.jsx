//frontend/components/home/TestimonialsSection.jsx
import { useLanguage } from "../../contexts/LanguageContext";
import SectionWrapper from "./SectionWrapper";
import SectionTitle from "./SectionTitle";
import RevealOnScroll from "../ui/RevealOnScroll";

import testimonials from "../../data/testimonials";

export default function TestimonialsSection() {
  const { lang } = useLanguage();
  return (
    <SectionWrapper>
      <RevealOnScroll>
        <SectionTitle
          title={lang === "fa" ? "نظر اعضای جامعهٔ ما" : "What Our Community Says"}
          subtitle={lang === "fa" ? "تجربه‌هایی که اعضای جامعهٔ ایرانی به اشتراک گذاشته‌اند." : "Experiences shared by members of the Iranian community."}
          center
        />
      </RevealOnScroll>

      <div
        className="
          grid
          gap-6
          md:grid-cols-2
          lg:grid-cols-3
        "
      >
        {testimonials.map((item, index) => (
          <RevealOnScroll
            key={item.id}
            delayMs={Math.min(
              (index % 4) * 45,
              135
            )}
          >
            <div
              className="
                admin-card
                p-6
                flex
                flex-col
                h-full
              "
            >
              <div className="text-turquoise text-lg mb-4">
                ★★★★★
              </div>

              <p
                className="
                  text-[var(--text)]
                  leading-relaxed
                  flex-1
                  mb-6
                "
              >
                "{item.text}"
              </p>

              <div>
                <div
                  className="
                    font-semibold
                    text-[var(--text)]
                  "
                >
                  {item.name}
                </div>

                <div
                  className="
                    text-sm
                    text-muted
                  "
                >
                  {item.city}, {item.country}
                </div>
              </div>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </SectionWrapper>
  );
}
