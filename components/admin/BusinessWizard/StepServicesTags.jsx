//components/admin/BusinessWizard/StepServicesTags.jsx
import { catalogLabel } from "../../../locales/catalog";
import { useWizardCopy } from "../../../locales/wizardCopy";
import { useEffect, useRef, useState } from "react";
import apiClient from "../../../utils/apiClient";

const FIELD_RULES = {

  // REQUIRED
  services: {
    required: true,
    type: "array",
    minItems: 1,
  },

  // OPTIONAL BUT TRACKED
  tags: {
    required: false,
    type: "array",
  },

};

export default function StepServicesTags({
  data,
  setData,
  onNext,
  onBack,
  mode,
  initialData,
  canEditField = () => true,
  isRequestedField = () => false,
}) {
  const wc = useWizardCopy();
  const catalogLang = wc.fa ? "fa" : "en";
  const [services, setServices] = useState([]);
  const [tags, setTags] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingTags, setLoadingTags] = useState(false);
  const [confirmNoTags, setConfirmNoTags] = useState(false);

  const selectedServices = data.services || [];
  const selectedTags = data.tags || [];
  const subcategoryIds = data.subcategory_ids || [];

  const generalTags = tags.filter(
    (tag) => tag.scope === "global"
  );
  
  const categoryTags = tags.filter(
    (tag) => tag.scope === "category"
  );
  
  const serviceTags = tags.filter(
    (tag) => tag.scope === "service"
  );

  const initialTagsRef = useRef(data.tags || []);

  const hadInitialTags =
    initialTagsRef.current.length > 0;
  
  const removedAllTags =
    selectedTags.length === 0;
  
  const shouldConfirmTagRemoval =
    mode === "user-update" &&
    hadInitialTags &&
    removedAllTags;

  const isAdminEdit =
    mode === "admin-edit" ||
    mode === "admin-edit-request";

  const isUserUpdate = mode === "user-update";

  const canEditServices =
    canEditField("services");

  const canEditTags =
    canEditField("tags");
  const isUserNew = mode === "user-new";

  const stepCopy = isAdminEdit
    ? {
        title: "Edit Business",
        subtitle: "Step 2 of 5 — Update services and tags",
        servicesTitle: "Services offered *",
        tagsTitle: "Tags (optional)",
        nextLabel: "Continue to Location & Contact",
      }
    : isUserUpdate
      ? {
          title: "Update Your Business",
          subtitle: "Step 2 of 5 — Review and update services and tags",
          servicesTitle: "Services offered *",
          tagsTitle: "Tags (optional)",
          nextLabel: "Continue to Location & Contact",
        }
      : {
          title: "Add New Business",
          subtitle: "Step 2 of 5 — Select services and tags",
          servicesTitle: "Services offered *",
          tagsTitle: "Tags (optional)",
          nextLabel: "Continue to Location & Contact",
        };

  

  /* ─────────────────────────────
     Load services (by subcategories)
  ───────────────────────────── */
  useEffect(() => {
    if (!subcategoryIds.length) {

      setServices([]);
    
      // =====================================
      // Reset invalid selected services
      // =====================================
    
      if (canEditServices) {
        setData((prev) => ({
          ...prev,
          services: [],
        }));
      }
    
      return;
    }

    setLoadingServices(true);

    apiClient
      .get(
        "/businesses/services",
        {
          params: {
            subcategory_ids:
              subcategoryIds.join(","),
          },
        }
      )
      .then((res) => setServices(res.data?.data || []))
      .catch(() => setServices([]))
      .finally(() => setLoadingServices(false));
  }, [
    JSON.stringify(subcategoryIds),
    canEditServices,
  ]);

  /* ─────────────────────────────
     Load tags (global)
  ───────────────────────────── */
  useEffect(() => {

    const categoryId =
      data.category_id;
  
    const serviceIds =
      data.services || [];
  
    if (!categoryId) {
      setTags([]);
      return;
    }
  
    setLoadingTags(true);
  
    apiClient
      .get(
        "/businesses/tags",
        {
          params: {
            category_id: categoryId,
            service_ids: serviceIds.join(","),
          },
        }
      )
      .then((res) => {

        const fetchedTags =
          res.data?.data || [];
      
        setTags(fetchedTags);
      
        // =====================================
        // Remove invalid selected tags
        // =====================================
      
        if (canEditTags) {
          setData((prev) => ({
            ...prev,

            tags: (prev.tags || []).filter(
              (tagId) =>
                fetchedTags.some(
                  (t) => t.id === tagId
                )
            ),
          }));
        }
      
      })
      .catch(() => setTags([]))
      .finally(() =>
        setLoadingTags(false)
      );
  
  }, [
    data.category_id,
    JSON.stringify(data.services || []),
    canEditTags,
  ]);
  /* ─────────────────────────────
     Handlers
  ───────────────────────────── */
  function toggleService(id) {
    if (!canEditServices) return;

    setData((prev) => {
  
      const current = prev.services || [];
  
      return {
        ...prev,
        services: current.includes(id)
          ? current.filter((x) => x !== id)
          : [...current, id],
      };
  
    });
  }
  
  function toggleTag(id) {
    if (!canEditTags) return;

    setData((prev) => {
  
      const current = prev.tags || [];
  
      const nextTags = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
  
      if (nextTags.length > 0) {
        setConfirmNoTags(false);
      }
  
      return {
        ...prev,
        tags: nextTags,
      };
  
    });
  }

  const validationErrors = new Set();

  /* ==================================================
     UNIVERSAL FIELD VALIDATION
  ================================================== */
  Object.entries(FIELD_RULES).forEach(
    ([field, rules]) => {
  
      const value = data?.[field];
  
      /* =========================
         REQUIRED VALIDATION
      ========================= */
      if (rules.required) {
  
        // ARRAY
        if (rules.type === "array") {
  
          if (
            !Array.isArray(value) ||
            value.length <
              (rules.minItems || 1)
          ) {
            validationErrors.add(field);
            return;
          }
  
        }
  
      }
  
      /* =========================
         REMOVAL TRACKING
      ========================= */
      if (
        mode === "user-update" &&
        rules.trackRemoval
      ) {
  
        const original =
          field === "tags"
            ? initialTagsRef.current
            : initialData?.[field];
  
        const hadOriginalValue =
          Array.isArray(original)
            ? original.length > 0
            : (
                original !== undefined &&
                original !== null &&
                original !== ""
              );
  
        const removedNow =
          Array.isArray(value)
            ? value.length === 0
            : (
                value === undefined ||
                value === null ||
                value === ""
              );
  
        if (
          hadOriginalValue &&
          removedNow
        ) {
          validationErrors.add(field);
        }
  
      }
  
    }
  );
  
  const canProceed =
    mode === "admin-create-ticket" ||
    mode === "admin-edit-request" ||
    (
      validationErrors.size === 0 &&
      (
        !shouldConfirmTagRemoval ||
        confirmNoTags
      )
    );

  
  /* ─────────────────────────────
     Render
  ───────────────────────────── */
  return (
    <div className="admin-section">
      <h2 className="admin-title mb-1">
        {wc(stepCopy.title)}
      </h2>
      
      <p className="admin-muted mb-6">
        {mode === "admin-create-ticket" || mode === "admin-edit-request" ? "Step 2 of 5 — Review submitted details and media" : wc(stepCopy.subtitle)}
      </p>

      {/* SERVICES */}
      <div className="mb-8">
        <h4 className="font-semibold mb-2">
          {wc(stepCopy.servicesTitle)}
          {mode === "admin-edit-request" && isRequestedField("services") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
        </h4>

        {loadingServices ? (
          <p className="text-sm opacity-70">
            {wc("Loading services…")}
          </p>
        ) : !subcategoryIds.length ? (
          <p className="text-sm opacity-70">
            {wc("Please go back and select at least one subcategory.")}
          </p>
        ) : services.length === 0 ? (
          <p className="text-sm opacity-70">
            {wc("No active services are available for the selected subcategory.")}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {services.map((s) => (
                <div key={s.id} className="text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(s.id)}
                      disabled={!canEditServices}
                      onChange={() => toggleService(s.id)}
                    />
        
                    <span title={s.description}>
                      {catalogLabel(catalogLang, "service", s)}
                    </span>
                  </label>
                </div>
              ))}
            </div>
        
            {validationErrors.has("services") && (
              <p className="text-red-500 text-sm mt-2">
                {wc("Please complete this field.")}
              </p>
            )}
          </>
        )}
      </div>

      {/* TAGS */}
      <div className="mb-8">
        <h4 className="font-semibold mb-2">
          {wc(stepCopy.tagsTitle)}
          {mode === "admin-edit-request" && isRequestedField("tags") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
        </h4>

        {loadingTags ? (
  <p className="text-sm opacity-70">
    {wc("Loading tags…")}
      </p>
    ) : tags.length === 0 ? (
      <p className="text-sm opacity-70">
        {wc("No tags available for the selected category and services.")}
      </p>
    ) : (
      <div className="space-y-6">
    
        <TagGroup
          title={wc("General tags")}
          description={wc("Broad tags that can apply to many businesses.")}
          tags={generalTags}
          selectedTags={selectedTags}
          onToggle={toggleTag}
          disabled={!canEditTags}
        />
    
        <TagGroup
          title={wc("Category tags")}
          description={wc("Tags related to your selected business category.")}
          tags={categoryTags}
          selectedTags={selectedTags}
          onToggle={toggleTag}
          disabled={!canEditTags}
        />
    
        <TagGroup
          title={wc("Service-specific tags")}
          description={wc("Tags suggested from the services you selected.")}
          tags={serviceTags}
          selectedTags={selectedTags}
          onToggle={toggleTag}
          disabled={!canEditTags}
        />
    
      </div>
    )}
      </div>

      {shouldConfirmTagRemoval && (
        <div className="mt-4 mb-6 border border-red-500 bg-red-50 rounded-lg p-4">
      
          <p className="text-sm text-red-700 font-medium mb-3">
            {wc("You are about to remove all business tags. Tags help users discover your business more easily. Do you want to continue without any tags?")}
          </p>
      
          <label className="flex items-start gap-2 text-sm text-red-700 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmNoTags}
              onChange={(e) =>
                setConfirmNoTags(e.target.checked)
              }
              className="mt-1"
            />
      
            <span>
              {wc("I understand that removing all tags may reduce business discoverability.")}
            </span>
          </label>
      
        </div>
      )}

      {/* NAVIGATION */}
      <div className="flex justify-between">
        <button
          className="admin-btn admin-btn-secondary"
          onClick={onBack}
        >
          {wc("Back")}
        </button>

        <button
          className="admin-btn admin-btn-primary"
          onClick={onNext}
          disabled={!canProceed}
        >
          {wc(stepCopy.nextLabel)}
        </button>
      </div>
    </div>
  );
}
function TagGroup({
  title,
  description,
  tags,
  selectedTags,
  onToggle,
  disabled = false,
}) {
  const { fa } = useWizardCopy();
  const catalogLang = fa ? "fa" : "en";
  if (!tags.length) {
    return null;
  }

  return (
    <div>
      <div className="mb-2">
        <h5 className="font-semibold text-sm">
          {title}
        </h5>

        <p className="text-xs opacity-70 mt-1">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {tags.map((tag) => (
          <label
            key={tag.id}
            className="flex items-center gap-2 text-sm cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedTags.includes(tag.id)}
              disabled={disabled}
              onChange={() => onToggle(tag.id)}
            />

            <span title={tag.seo_description}>
              {catalogLabel(catalogLang, "tag", tag)}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
