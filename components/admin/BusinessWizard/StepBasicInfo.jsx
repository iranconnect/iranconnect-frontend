// components/admin/BusinessWizard/StepBasicInfo.jsx
import { catalogLabel } from "../../../locales/catalog";
import { useWizardCopy } from "../../../locales/wizardCopy";
import { useEffect, useState } from "react";
import apiClient from "../../../utils/apiClient";

const FIELD_RULES = {

  // REQUIRED
  name: {
    required: true,
    type: "string",
  },

  category_id: {
    required: true,
    type: "number",
  },

  subcategory_ids: {
    required: true,
    type: "array",
    minItems: 1,
  },

  short_description: {
    required: true,
    type: "string",
    min: 20,
    max: 160,
  },

  full_description: {
    required: true,
    type: "string",
    min: 50,
  },

  // OPTIONAL BUT TRACKED
  legal_name: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  business_type: {
    required: true,
    type: "string",
    trackRemoval: true,
  },

  year_established: {
    required: false,
    type: "number",
    trackRemoval: true,
  },

};

const BUSINESS_TYPES = [
  { value: "freelancer", label: "Freelancer / Self-Employed" },
  { value: "company", label: "Company" },
  { value: "partnership", label: "Partnership" },
  { value: "association", label: "Association / Nonprofit" },
  { value: "organization", label: "Organization / Institution" },
  { value: "cooperative", label: "Cooperative" },
  { value: "clinic", label: "Clinic" },
  { value: "private_practice", label: "Private Practice" },
  { value: "shop", label: "Shop / Retail Store" },
  { value: "online_store", label: "Online Store" },
  { value: "salon", label: "Salon / Beauty Center" },
  { value: "studio", label: "Studio" },
  { value: "workshop", label: "Workshop" },
  { value: "restaurant_cafe", label: "Restaurant / Café" },
  { value: "agency", label: "Agency" },
  { value: "consultancy", label: "Consultancy" },
  { value: "training_center", label: "Educational / Training Center" },
  { value: "fitness_center", label: "Sports / Fitness Center" },
  { value: "manufacturing", label: "Manufacturing Business" },
  { value: "wholesale", label: "Wholesale Business" },
  { value: "distribution", label: "Distribution Business" },
  { value: "contracting", label: "Construction / Contracting Business" },
  { value: "rental", label: "Rental Business" },
  { value: "agriculture", label: "Agricultural / Farming Business" },
  { value: "hospitality", label: "Hospitality / Accommodation Business" },
  { value: "other", label: "Other Business" },
];

export default function StepBasicInfo({
  data,
  setData,
  onNext,
  mode,
  initialData,
  canEditField = () => true,
  isRequestedField = () => false,
}) {
  const wc = useWizardCopy();
  const catalogLang = wc.fa ? "fa" : "en";
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  const categoryId = Number(data?.category_id) || "";
  const selectedSubcategories = data?.subcategory_ids || [];

  const isAdminEdit =
    mode === "admin-edit" ||
    mode === "admin-edit-request";

  const isUserUpdate = mode === "user-update";

  /*
   * Category/subcategory handlers mutate dependent fields.
   * Keep these controls fail-closed unless the full mutation
   * footprint is authorized by the Backend scope.
   */
  const canEditCategory =
    canEditField("category_id") &&
    canEditField("subcategory_ids") &&
    canEditField("services") &&
    canEditField("tags");

  const canEditSubcategories =
    canEditField("subcategory_ids") &&
    canEditField("services") &&
    canEditField("tags");
  const isUserNew = mode === "user-new";
  
  const stepCopy = isAdminEdit
    ? {
        title: "Edit Business",
        subtitle: "Step 1 of 5 — Update basic business information",
        nextLabel: "Continue to Services & Tags",
      }
    : isUserUpdate
      ? {
          title: "Update Your Business",
          subtitle: "Step 1 of 5 — Review and update your business information",
          nextLabel: "Continue to Services & Tags",
        }
      : {
          title: "Add New Business",
          subtitle: "Step 1 of 5 — Basic business information",
          nextLabel: "Continue to Services & Tags",
        };


  /* ─────────────────────────────
     Load categories (no pagination)
  ───────────────────────────── */
  useEffect(() => {
    const endpoint =
      "/businesses/onboarding/categories";
  
    apiClient
      .get(endpoint)
      .then((res) => {
        const rows =
          res.data?.data ||
          res.data ||
          [];
  
        setCategories(rows);
      })
      .catch(() => {
        setCategories([]);
      });
  }, []);

  /* ─────────────────────────────
     Load subcategories by category
  ───────────────────────────── */
  useEffect(() => {
    if (!categoryId) {
      setSubcategories([]);
      return;
    }
  
    setLoadingSubs(true);
  
    const endpoint =
      "/businesses/onboarding/subcategories";
  
    apiClient
      .get(endpoint, {
        params: {
          category_id: categoryId,
        },
      })
      .then((res) => {
        setSubcategories(res.data?.data || []);
      })
      .catch(() => {
        setSubcategories([]);
      })
      .finally(() => {
        setLoadingSubs(false);
      });
  }, [
    categoryId,
  ]);

  /* ─────────────────────────────
     Generic setter
  ───────────────────────────── */
  function setField(key, value) {
    setData((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function toggleSubcategory(id) {
    setData((prev) => {
      const current = prev.subcategory_ids || [];
      return {
        ...prev,
        subcategory_ids: current.includes(id)
          ? current.filter((x) => x !== id)
          : [...current, id],
        services: [],
        tags: [],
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
  
        // STRING
        if (rules.type === "string") {
  
          const trimmed =
            String(value || "").trim();
  
          if (!trimmed) {
            validationErrors.add(field);
            return;
          }
  
          if (
            rules.min &&
            trimmed.length < rules.min
          ) {
            validationErrors.add(field);
            return;
          }
  
          if (
            rules.max &&
            trimmed.length > rules.max
          ) {
            validationErrors.add(field);
            return;
          }
  
        }
  
        // NUMBER
        if (rules.type === "number") {
  
          if (
            value === undefined ||
            value === null ||
            value === "" ||
            Number(value) <= 0
          ) {
            validationErrors.add(field);
            return;
          }
  
        }
  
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
          initialData?.[field];
  
        const hadOriginalValue =
          original !== undefined &&
          original !== null &&
          original !== "";
  
        const removedNow =
          value === undefined ||
          value === null ||
          value === "";
  
        if (
          hadOriginalValue &&
          removedNow
        ) {
          validationErrors.add(field);
        }
  
      }
  
    }
  );

    const canProceed = (() => {
      if (
        mode === "admin-create-ticket" ||
        mode === "admin-edit-request"
      ) {
        return true;
      }
    
      // =========================
      // USER UPDATE MODE
      // =========================
      if (
        mode === "user-update" ||
        mode === "user-new"
      ) {
        return validationErrors.size === 0;
      }
    
      // =========================
      // ADMIN CREATE MODE
      // =========================
      return (
        data?.name?.trim() &&
        categoryId &&
        selectedSubcategories.length > 0 &&
        data?.business_type?.trim() &&
        data?.short_description &&
        data.short_description.trim().length >= 20 &&
        data.short_description.trim().length <= 160 &&
        data?.full_description &&
        data.full_description.trim().length >= 50
      );
    
    })();

  /* ─────────────────────────────
     Render
  ───────────────────────────── */
  return (
    <div className="admin-section">
      <h2 className="admin-title mb-1">
        {wc(stepCopy.title)}
      </h2>
      
      <p className="admin-muted mb-6">
        {mode === "admin-create-ticket" || mode === "admin-edit-request" ? "Step 1 of 5 — Review submitted details and media" : wc(stepCopy.subtitle)}
      </p>


      {/* Business display name */}
      <div className="mb-5">
        <label className="admin-label">
          {wc("Business name *")}
          {mode === "admin-edit-request" && isRequestedField("name") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <input dir={wc.fa ? "auto" : undefined}
          type="text"
          className="admin-input"
          value={data?.name || ""}
          onChange={(e) => setField("name", e.target.value)}
          disabled={!canEditField("name")}
          placeholder={wc("e.g. Tehran Legal Services")}
          required
        />
        {validationErrors.has("name") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}
      </div>

      {/* Category */}
      <div className="mb-5">
        <label className="admin-label">
          {wc("Business category *")}
          {mode === "admin-edit-request" && isRequestedField("category_id") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <select
          className="admin-input"
          value={categoryId}
          disabled={!canEditCategory}
          onChange={(e) => {
            const newCategoryId = Number(e.target.value);
          
            setData((prev) => ({
              ...prev,
              category_id: newCategoryId,
              subcategory_ids: [],
              services: [],
              tags: [],
            }));
          }}

          required
        >
          <option value="">{wc("Select category")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {catalogLabel(catalogLang, "category", c)}
            </option>
          ))}
        </select>
        
        {validationErrors.has("category_id") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}
        
      </div>

      {/* Subcategories */}
      {categoryId && (
        <div className="mb-6">
          <label className="admin-label">
            {wc("Subcategories *")}
          {mode === "admin-edit-request" && isRequestedField("subcategory_ids") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
          </label>

          {loadingSubs ? (
            <p className="admin-hint">{wc("Loading…")}</p>
          ) : subcategories.length === 0 ? (
            <p className="admin-hint">
              {wc("No subcategories available.")}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subcategories.map((sub) => (
                  <label
                    key={sub.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSubcategories.includes(sub.id)}
                      disabled={!canEditSubcategories}
                      onChange={() => toggleSubcategory(sub.id)}
                    />
                    {catalogLabel(catalogLang, "subcategory", sub)}
                  </label>
                ))}
              </div>
          
              {validationErrors.has("subcategory_ids") && (
                <p className="text-red-500 text-sm mt-2">
                  {wc("Please complete this field.")}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* Legal name */}
      <div className="mb-5">
        <label className="admin-label">
          {wc("Legal name")}
          {mode === "admin-edit-request" && isRequestedField("legal_name") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <input dir={wc.fa ? "auto" : undefined}
          type="text"
          className="admin-input"
          value={data?.legal_name || ""}
          disabled={!canEditField("legal_name")}
          onChange={(e) =>
            setField("legal_name", e.target.value)
          }
          placeholder={wc("Registered legal entity name")}
        />

        {validationErrors.has("legal_name") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}

        
      </div>

      {/* Business type */}
      <div className="mb-5">
        <label htmlFor="business-type" className="admin-label">
          {wc("Business type *")}
          {mode === "admin-edit-request" && isRequestedField("business_type") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <select
          id="business-type"
          className="admin-input"
          aria-invalid={validationErrors.has("business_type")}
          aria-describedby={
            validationErrors.has("business_type")
              ? "business-type-error"
              : undefined
          }
          value={data?.business_type || ""}
          disabled={!canEditField("business_type")}
          onChange={(e) =>
            setField("business_type", e.target.value)
          }
        >
          <option value="">{wc("Select type")}</option>
          {BUSINESS_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {wc(t.label)}
            </option>
          ))}
        </select>

        {validationErrors.has("business_type") && (
          <p id="business-type-error" className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}
        
      </div>

      {/* Year established */}
      <div className="mb-5">
        <label className="admin-label">
          {wc("Year established")}
          {mode === "admin-edit-request" && isRequestedField("year_established") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <input dir={wc.fa ? "ltr" : undefined}
          type="number"
          min="1900"
          inputMode="numeric"
          pattern="[0-9]*"
          max={new Date().getFullYear()}
          className="admin-input"
          value={data?.year_established || ""}
          disabled={!canEditField("year_established")}
          onChange={(e) => {
            const value = e.target.value;
          
            if (/^\d*$/.test(value)) {
              setField("year_established", value);
            }
          }}
        />

        {validationErrors.has("year_established") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}
        
      </div>

      {/* Short description */}
      <div className="mb-5">
        <label className="admin-label">
          {wc("Short description *")}
          {mode === "admin-edit-request" && isRequestedField("short_description") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <textarea dir={wc.fa ? "auto" : undefined}
          className="admin-input"
          maxLength={160}
          rows={2}
          value={data?.short_description || ""}
          disabled={!canEditField("short_description")}
          onChange={(e) =>
            setField("short_description", e.target.value)
          }
          placeholder={wc("Max 160 characters")}
        />
        
        <p className="text-xs text-gray-400 mt-1">
          {(data?.short_description?.length || 0)} {wc("/ 160 characters")}
        </p>
        {data?.short_description?.trim()?.length > 0 &&
          data.short_description.trim().length < 20 && (
            <p className="text-red-500 text-sm mt-1">
              {wc("Minimum 20 characters required")}
            </p>
        )}

        {validationErrors.has("short_description") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("Please complete this field.")}
          </p>
        )}
        
      </div>

      {/* Full description */}
      <div className="mb-6">
        <label className="admin-label">
          {wc("Full description *")}
          {mode === "admin-edit-request" && isRequestedField("full_description") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        
        <textarea dir={wc.fa ? "auto" : undefined}
          className="admin-input"
          rows={4}
          value={data?.full_description || ""}
          disabled={!canEditField("full_description")}
          onChange={(e) =>
            setField("full_description", e.target.value)
          }
          placeholder={wc("Write at least 50 characters about the business, services, and expertise")}
          required
        />
        
        {/* 🔴 Validation */}
        {data?.full_description?.trim()?.length > 0 &&
          data.full_description.trim().length < 50 && (
            <p className="text-red-500 text-sm mt-1">
              {wc("Minimum 50 characters required")}
            </p>
        )}

        {validationErrors.has("full_description") &&
          !data?.full_description?.trim() && (
            <p className="text-red-500 text-sm mt-1">
              {wc("Please complete this field.")}
            </p>
        )}
        
        {/* 🔵 Character counter */}
        <p className="text-xs text-gray-400 mt-1">
          {(data?.full_description?.length || 0)} {wc("characters entered")}
        </p>
      </div>

      {/* Next */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="admin-btn admin-btn-primary"
          disabled={!canProceed}
        >
          {wc(stepCopy.nextLabel)}
        </button>
      </div>
    </div>
  );
}
