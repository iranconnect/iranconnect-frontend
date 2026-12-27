//frontend/components/home/HeroCTA.jsx
import { useLanguage } from "../../contexts/LanguageContext";
import { home } from "../../locales/home";
import Link from "next/link";

export default function HeroCTA() {
  const { lang } = useLanguage();
  const t = home[lang];
  return (
    <div
      className="
        mt-8
        flex flex-col sm:flex-row
        items-center
        justify-center
        gap-4
      "
    >
      <Link
        href="/search"
        className="
          btn-primary
          sm:w-auto
          px-8
        "
      >
        {t.explore}
      </Link>

      <Link
        href="/account/new-business"
        className="
          btn-ghost
          w-full sm:w-auto
          px-8 py-3
          text-center
        "
      >
        {t.add}
      </Link>
    </div>
  );
}
