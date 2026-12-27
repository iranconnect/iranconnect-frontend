// FA01-D02: catalog display is separate from stored values, query params and authored content.
import {
  categoryRows, subcategoryRows, serviceRows, legacyNames,
  standaloneTags, compositeTags, tagPatterns,
} from "./catalogData";

function index(rows) {
  const ids = new Map();
  const names = new Map();
  for (const [id, source, fa] of rows) {
    if (id !== null) ids.set(String(id), { source, fa });
    // Exact, case-sensitive, single meaning only. Refuse ambiguous keys.
    names.set(source, names.has(source) ? null : fa);
  }
  return { ids, names };
}

const legacy = kind => Object.entries(legacyNames[kind]).map(([en, fa]) => [null, en, fa]);
const categories = index(categoryRows.concat(legacy("category")));
const subcategories = index(subcategoryRows.concat(legacy("subcategory")));
const services = index(serviceRows);
const overrides = new Map(compositeTags.filter(row => row[3]).map(row => [String(row[0]), row[3]]));
const knownTags = new Map(compositeTags.map(([id, serviceId, slot]) => [String(id), [serviceId, slot]]));
const directTags = index(standaloneTags);

function lookup(table, source, id) {
  if (id === undefined || id === null || id === "") {
    return table.names.get(source) || source;
  }
  if (typeof id !== "string" && typeof id !== "number") return source;
  const row = table.ids.get(String(id));
  // A stale ID must not relabel an unrelated or renamed entry.
  return row && source === row.source ? row.fa : source;
}

function compose(name, slot, service, custom) {
  const [suffix, template] = tagPatterns[slot];
  if (!service || name !== service.source + " " + suffix) return name;
  return custom || template.replace("{0}", service.fa);
}

function tagLabel(name, id, row) {
  if ((row?.language_code && row.language_code !== "en") ||
      (row?.scope && row.scope !== "service") ||
      (row?.type && row.type !== "specialty")) return name;
  if (id !== null && id !== undefined && id !== "") {
    if (typeof id !== "number" && typeof id !== "string") return name;
    const key = String(id);
    if (directTags.ids.has(key)) return lookup(directTags, name, key);
    const link = knownTags.get(key);
    if (link) {
      const [serviceId, slot] = link;
      if (row?.service_id != null && String(row.service_id) !== String(serviceId)) return name;
      return compose(name, slot, services.ids.get(String(serviceId)), overrides.get(key));
    }
    // A non-inventoried ID is not a verified row. Only a supplied full service
    // reference, consistent with the complete template, may resolve it.
    if (!/^[1-9][0-9]*$/.test(key) ||
        !["string", "number"].includes(typeof row?.service_id)) return name;
  }
  if (row?.service_id != null && !["string", "number"].includes(typeof row.service_id)) return name;
  if (directTags.names.has(name) && row?.service_id == null) return directTags.names.get(name);
  for (const [slot, [suffix]] of tagPatterns.entries()) {
    const ending = " " + suffix;
    if (!name.endsWith(ending)) continue;
    const base = name.slice(0, -ending.length);
    const fa = services.names.get(base);
    if (!fa) return name;
    const serviceId = row?.service_id;
    if (serviceId != null && services.ids.get(String(serviceId))?.source !== base) return name;
    return compose(name, slot, { source: base, fa }, namedOverrides.get(name));
  }
  return name;
}

const namedOverrides = new Map();
for (const [id, serviceId, slot, custom] of compositeTags) {
  if (custom) {
    const english = services.ids.get(String(serviceId)).source + " " + tagPatterns[slot][0];
    namedOverrides.set(english, overrides.get(String(id)));
  }
}

// Pass only a catalog DTO or an original catalog label, never a business object.
// Unknown values return the exact input label. No normalization or object mutation.
export function catalogLabel(lang, kind, item, id) {
  const row = item && typeof item === "object" ? item : null;
  const source = row ? row.name : item;
  if (lang !== "fa" || typeof source !== "string" || !source) return source;
  const key = row ? row.id ?? id : id;
  switch (kind) {
    case "category": return lookup(categories, source, key);
    case "subcategory": return lookup(subcategories, source, key);
    case "service": return lookup(services, source, key);
    case "tag": return tagLabel(source, key, row);
    default: return source;
  }
}
