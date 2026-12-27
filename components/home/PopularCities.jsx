//frontend/components/home/PopularCities.jsx
import { useLanguage } from "../../contexts/LanguageContext";
import { home } from "../../locales/home";
import SectionWrapper from "./SectionWrapper";
import SectionTitle from "./SectionTitle";
import CityCard from "./CityCard";
import RevealOnScroll from "../ui/RevealOnScroll";

import popularCities from "../../data/popularCities";

export default function PopularCities({ cityCounts = {} }) {
  const { lang } = useLanguage();
  const t = home[lang];
  return (
    <SectionWrapper id="popular-cities">
      <RevealOnScroll>
        <SectionTitle
          title={t.popular}
          subtitle={t.cityIntro}
          center
        />
      </RevealOnScroll>

      <div
        className="
          grid
          gap-6
          sm:grid-cols-2
          lg:grid-cols-3
        "
      >
        {popularCities.map((item, index) => (
          <RevealOnScroll
            key={item.slug}
            delayMs={Math.min(
              (index % 4) * 45,
              135
            )}
          >
            <CityCard
              {...item}
              display={t.places?.[item.slug]}
              businesses={cityCounts[item.slug]}
            />
          </RevealOnScroll>
        ))}
      </div>
    </SectionWrapper>
  );
}
