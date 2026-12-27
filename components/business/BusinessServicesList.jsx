//frontend/components/business/BusinessServicesList.jsx
import { catalogLabel } from "../../locales/catalog";
import { usePageCopy } from "../../locales/pageCopy";
export default function BusinessServicesList({ services }) {
  const { ui, lang } = usePageCopy();
  if (!services?.length) return null;

  return (
    <section className="card">
      <h2 className="text-lg font-semibold mb-4">{ui("Services")}</h2>

      <div className="flex flex-wrap gap-2">
        {services.map((s) => (
          <span key={s.id} className="tag">
            {catalogLabel(lang, "service", s)}
          </span>
        ))}
      </div>
    </section>
  );
}
