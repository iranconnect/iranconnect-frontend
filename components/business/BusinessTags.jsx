//frontend/components/business/BusinessTags.jsx
import { catalogLabel } from "../../locales/catalog";
import { usePageCopy } from "../../locales/pageCopy";
export default function BusinessTags({ tags }) {
  const { ui, lang } = usePageCopy();
  if (!tags?.length) return null;

  return (
    <section className="card">
      <h2 className="text-lg font-semibold mb-4">{ui("Features")}</h2>

      <div className="flex flex-wrap gap-2">
        {tags.map((t) => (
          <span key={t.id} className="tag">
            {catalogLabel(lang, "tag", t)}
          </span>
        ))}
      </div>
    </section>
  );
}
