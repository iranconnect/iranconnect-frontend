//frontend/components/business/BusinessSubcategories.jsx
import { catalogLabel } from "../../locales/catalog";
import { usePageCopy } from "../../locales/pageCopy";
export default function BusinessSubcategories({ subcategories }) {
  const { ui, lang } = usePageCopy();
  if (!subcategories?.length) return null;

  return (
    <section className="card">
      <h2 className="text-lg font-semibold mb-4">{ui("Specialties")}</h2>

      <div className="flex flex-wrap gap-2">
        {subcategories.map((sc) => (
          <span key={sc.id} className="tag">
            {catalogLabel(lang, "subcategory", sc)}
          </span>
        ))}
      </div>
    </section>
  );
}
