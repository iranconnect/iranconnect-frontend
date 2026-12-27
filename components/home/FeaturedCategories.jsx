//frontend/components/home/FeaturedCategories.jsx
import { useLanguage } from "../../contexts/LanguageContext";
import { home } from "../../locales/home";
import SectionWrapper from "./SectionWrapper";
import SectionTitle from "./SectionTitle";
import RevealOnScroll from "../ui/RevealOnScroll";
import CategoryCard from "./CategoryCard";

import featuredCategories from "../../data/featuredCategories";

export default function FeaturedCategories() {
  const { lang } = useLanguage();
  const t = home[lang];
  return (
    <SectionWrapper id="categories">
      <RevealOnScroll>
        <SectionTitle
          title={t.popularCat}
          subtitle={t.categoriesIntro}
          center
        />
      </RevealOnScroll>

      <div
        className="
          grid
          gap-6
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        {featuredCategories.map((item, index) => (
          <RevealOnScroll
            key={item.slug}
            delayMs={Math.min(
              (index % 4) * 45,
              135
            )}
          >
            <CategoryCard {...item} {...t.cards?.[item.slug]} />
          </RevealOnScroll>
        ))}
      </div>
    </SectionWrapper>
  );
}
