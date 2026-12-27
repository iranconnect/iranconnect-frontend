//components/admin/BusinessWizard/StepLocationContact.jsx
import { useWizardCopy } from "../../../locales/wizardCopy";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Select from "react-select";
import { Country, City } from "country-state-city";

import {
  parsePhoneNumberFromString,
  getCountries,
  getCountryCallingCode,
} from "libphonenumber-js";

import { isValidGoogleMapsUrl } from "../../../utils/business/mapValidation";

/* ======================================================
   Dark-mode friendly react-select styles (Enterprise)
====================================================== */
const countrySelectStyles = {
  control: (base) => ({
    ...base,
    backgroundColor: "var(--bg)",
    borderColor: "var(--border)",
    color: "var(--text)",
    minHeight: 44,
    boxShadow: "none",
    ":hover": {
      borderColor: "var(--primary)",
    },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--bg)",
    color: "var(--text)",
    zIndex: 20,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused
      ? "var(--primary-soft)"
      : "var(--bg)",
    color: "var(--text)",
    cursor: "pointer",
  }),
  singleValue: (base) => ({
    ...base,
    color: "var(--text)",
  }),
  input: (base) => ({
    ...base,
    color: "var(--text)",
  }),
};


const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const LARGE_SERVICE_RADIUS_THRESHOLD_KM = 50;

const FIELD_RULES = {
  /* ========================================
     REQUIRED FOR ALL SERVICE MODES
  ======================================== */

  service_mode: {
    required: true,
    type: "string",
  },

  country: {
    required: true,
    type: "string",
  },

  country_code: {
    required: true,
    type: "string",
  },

  city: {
    required: true,
    type: "string",
  },

  availability_type: {
    required: true,
    type: "string",
    trackRemoval: true,
  },

  /* ========================================
     REQUIRED ONLY FOR ON_SITE / HYBRID
  ======================================== */

  location_map_url: {
    required: true,
    type: "string",
    condition: (ctx) => ctx.needsPhysicalAddress,
  },

  address: {
    required: true,
    type: "string",
    condition: (ctx) => ctx.needsPhysicalAddress,
  },

  postal_code: {
    required: true,
    type: "string",
    condition: (ctx) => ctx.needsPhysicalAddress,
  },

  /* ========================================
     REQUIRED ONLY FOR AT_HOME / HYBRID
  ======================================== */

  base_location_map_url: {
    required: true,
    type: "string",
    trackRemoval: true,
    condition: (ctx) => ctx.needsServiceRadius,
  },

  service_radius_km: {
    required: true,
    type: "number",
    condition: (ctx) => ctx.needsServiceRadius,
  },

  /* ========================================
     OPTIONAL BUT TRACKED
  ======================================== */

  availability_note: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  email: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  website: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  show_phone: {
    required: false,
    type: "boolean",
    trackRemoval: true,
  },

  show_email: {
    required: false,
    type: "boolean",
    trackRemoval: true,
  },

  instagram_url: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  facebook_url: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  linkedin_url: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  twitter_url: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  telegram_url: {
    required: false,
    type: "string",
    trackRemoval: true,
  },

  whatsapp_number: {
    required: false,
    type: "string",
    trackRemoval: true,
  },
};


/* ======================================================
   Component
====================================================== */
export default function StepLocationContact({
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
  function setField(key, value) {
    if (!canEditField(key)) return;

    setData((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  const serviceMode = data.service_mode;

  const isAdminEdit =
    mode === "admin-edit" ||
    mode === "admin-edit-request";

  /*
   * Country is a compound control:
   * changing it mutates country, country_code and city.
   */
  const canEditCountry =
    canEditField("country") &&
    canEditField("country_code") &&
    canEditField("city");

  const canEditCity =
    canEditField("city");

  const canEditAvailabilityHours =
    canEditField("availability_hours");

  const canEditPhone =
    canEditField("phone");

  const canEditWhatsApp =
    canEditField("whatsapp_number");
  const isUserUpdate = mode === "user-update";

  const stepCopy = isAdminEdit
    ? {
        title: "Edit Business",
        subtitle:
          "Step 3 of 5 — Update location, availability, and contact details",
        nextLabel: "Continue to Media & Visibility",
      }
    : isUserUpdate
      ? {
          title: "Update Your Business",
          subtitle:
            "Step 3 of 5 — Review and update location, availability, and contact details",
          nextLabel: "Continue to Media & Visibility",
        }
      : {
          title: "Add New Business",
          subtitle:
            "Step 3 of 5 — Add location, availability, and contact details",
          nextLabel: "Continue to Media & Visibility",
        };

  const businessCountryOptions = useMemo(() => {
    return Country.getAllCountries().map((country) => ({
      value: country.isoCode,
      label: country.name,
    }));
  }, []);
  
  const businessCityOptions = useMemo(() => {
    if (!data.country_code) return [];
  
    return (City.getCitiesOfCountry(data.country_code) || []).map(
      (city) => ({
        value: city.name,
        label: city.name,
      })
    );
  }, [data.country_code]);
  
  const selectedBusinessCountry =
    businessCountryOptions.find(
      (item) => item.value === data.country_code
    ) ||
    businessCountryOptions.find(
      (item) => item.label === data.country
    ) ||
    null;
  
  const selectedBusinessCity =
    businessCityOptions.find(
      (item) => item.value === data.city
    ) || null;
  
  function handleBusinessCountryChange(option) {
    if (!canEditCountry) return;

    setData((prev) => ({
      ...prev,
      country: option?.label || "",
      country_code: option?.value || "",
      city: "",
    }));
  }
  
  function handleBusinessCityChange(option) {
    setField("city", option?.value || "");
  }

  /* ─────────────────────────────
     Visibility rules (unchanged logic)
  ───────────────────────────── */
  const needsPhysicalAddress = serviceMode === "on_site" || serviceMode === "hybrid";
  const needsServiceRadius = serviceMode === "at_home" || serviceMode === "hybrid";
  const needsContactInfo = !!serviceMode;

  
     

  /* ─────────────────────────────
     Validation state
  ───────────────────────────── */
  const [errors, setErrors] = useState({});
  const [
    showLargeRadiusConfirmation,
    setShowLargeRadiusConfirmation,
  ] = useState(false);

  const [
    isEditingLargeRadius,
    setIsEditingLargeRadius,
  ] = useState(false);

  const [
    largeRadiusDraft,
    setLargeRadiusDraft,
  ] = useState("");

  const [
    largeRadiusDraftError,
    setLargeRadiusDraftError,
  ] = useState("");

  const [
    confirmedLargeRadius,
    setConfirmedLargeRadius,
  ] = useState(null);

  const largeRadiusModalRef = useRef(null);
  const largeRadiusDraftInputRef = useRef(null);
  const serviceRadiusInputRef = useRef(null);

  function openLargeRadiusConfirmation() {
    const radius = Number(data.service_radius_km);

    if (
      !needsServiceRadius ||
      !Number.isInteger(radius) ||
      radius <= LARGE_SERVICE_RADIUS_THRESHOLD_KM ||
      radius === confirmedLargeRadius
    ) {
      return;
    }

    setLargeRadiusDraft(String(radius));
    setLargeRadiusDraftError("");
    setIsEditingLargeRadius(false);
    setShowLargeRadiusConfirmation(true);
  }

  function closeLargeRadiusConfirmation() {
    setShowLargeRadiusConfirmation(false);
    setIsEditingLargeRadius(false);
    setLargeRadiusDraftError("");

    requestAnimationFrame(() => {
      serviceRadiusInputRef.current?.focus();
    });
  }

  function handleLargeRadiusContinue() {
    const radius = Number(largeRadiusDraft);

    if (!Number.isInteger(radius) || radius < 1) {
      setLargeRadiusDraftError(
        "Service radius must be a whole number of at least 1 km."
      );
      return;
    }

    setField(
      "service_radius_km",
      String(radius)
    );

    setError("service_radius_km", "");
    setLargeRadiusDraft(String(radius));
    setLargeRadiusDraftError("");

    if (
      radius > LARGE_SERVICE_RADIUS_THRESHOLD_KM
    ) {
      setConfirmedLargeRadius(radius);
    } else {
      setConfirmedLargeRadius(null);
    }

    setShowLargeRadiusConfirmation(false);
    setIsEditingLargeRadius(false);

    requestAnimationFrame(() => {
      serviceRadiusInputRef.current?.focus();
    });
  }

  useEffect(() => {
    if (!showLargeRadiusConfirmation) {
      return undefined;
    }

    const modal = largeRadiusModalRef.current;

    if (!modal) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const getFocusableElements = () =>
      Array.from(
        modal.querySelectorAll(
          [
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[href]',
            '[tabindex]:not([tabindex="-1"])',
          ].join(",")
        )
      ).filter(
        (element) =>
          element.getAttribute("aria-hidden") !== "true"
      );

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLargeRadiusConfirmation();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusableElements();

      if (focusable.length === 0) {
        event.preventDefault();
        modal.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    requestAnimationFrame(() => {
      const initialTarget =
        modal.querySelector(
          '[data-large-radius-initial-focus="true"]'
        ) || getFocusableElements()[0];

      initialTarget?.focus();
    });

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [showLargeRadiusConfirmation]);

  useEffect(() => {
    if (
      showLargeRadiusConfirmation &&
      isEditingLargeRadius
    ) {
      requestAnimationFrame(() => {
        largeRadiusDraftInputRef.current?.focus();
      });
    }
  }, [
    showLargeRadiusConfirmation,
    isEditingLargeRadius,
  ]);

  const [initialSnapshot] = useState(() => ({

    availability_type:
      data?.availability_type ?? "",
  
    availability_note:
      data?.availability_note ?? "",
  
    email:
      data?.email ?? "",
  
    website:
      data?.website ?? "",
  
    show_phone:
      data?.show_phone ?? true,
  
    show_email:
      data?.show_email ?? true,
  
    instagram_url:
      data?.instagram_url ?? "",
  
    facebook_url:
      data?.facebook_url ?? "",
  
    linkedin_url:
      data?.linkedin_url ?? "",
  
    twitter_url:
      data?.twitter_url ?? "",
  
    telegram_url:
      data?.telegram_url ?? "",
  
    whatsapp_number:
      data?.whatsapp_number ?? "",
  
  }));
  const [phoneCountry, setPhoneCountry] = useState("FR");
  const [phoneNational, setPhoneNational] = useState("");

  const [whatsAppCountry, setWhatsAppCountry] = useState("FR");
  const [whatsAppNational, setWhatsAppNational] = useState("");

  const validationErrors = new Set();

  /* ==================================================
     UNIVERSAL VALIDATION TRACKING
  ================================================== */
  Object.entries(FIELD_RULES).forEach(
    ([field, rules]) => {
  
      const value = data?.[field];
  
      const shouldValidate =
        typeof rules.condition === "function"
          ? rules.condition({
              needsPhysicalAddress,
              needsServiceRadius,
              needsContactInfo,
              mode,
              data,
            })
          : true;
  
      if (!shouldValidate) {
        return;
      }
  
      /* =========================
         REQUIRED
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

        
  
      }

      /* =========================
           REMOVAL TRACKING
        ========================= */
        if (
          mode === "user-update" &&
          rules.trackRemoval
        ) {
        
          const original =
            initialSnapshot?.[field];
        
          const normalizeValue = (v) => {
        
            if (
              v === undefined ||
              v === null
            ) {
              return "";
            }
        
            if (
              v === "null" ||
              v === "undefined"
            ) {
              return "";
            }
        
            if (typeof v === "boolean") {
              return String(v);
            }
        
            return String(v).trim();
          };
        
          const currentValue = (() => {

            // WhatsApp local state
            if (field === "whatsapp_number") {
              return whatsAppNational;
            }
          
            // Availability select
            if (field === "availability_type") {
              return data?.availability_type || "";
            }
          
            // Availability note
            if (field === "availability_note") {
              return data?.availability_note || "";
            }
          
            // Email
            if (field === "email") {
              return data?.email || "";
            }
          
            // Website
            if (field === "website") {
              return data?.website || "";
            }
          
            // Social URLs
            if (
              field === "instagram_url" ||
              field === "facebook_url" ||
              field === "linkedin_url" ||
              field === "twitter_url" ||
              field === "telegram_url"
            ) {
              return data?.[field] || "";
            }
          
            return value;
          
          })();
        
          const originalNormalized =
            normalizeValue(original);
        
          const currentNormalized =
            normalizeValue(currentValue);
        
          const hadOriginalValue =
            originalNormalized !== "";
        
          // BOOLEAN CHANGE TRACKING
          if (
            hadOriginalValue &&
            rules.type === "boolean"
          ) {
        
            if (
              originalNormalized !==
              currentNormalized
            ) {
              validationErrors.add(field);
            }
        
          }
        
          // STRING / NUMBER REMOVAL
          if (
            hadOriginalValue &&
            (
              currentNormalized === "" ||
              currentNormalized === "null" ||
              currentNormalized === "undefined"
            )
          ) {
            validationErrors.add(field);
          }
        
        }

    }
  );

  const setError = (field, message) => {
    setErrors((p) => ({ ...p, [field]: message || "" }));
  };

  const validateEmail = (value) => {
    if (!value) return setError("email", "");
    setError(
      "email",
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? ""
        : "Invalid email format (e.g. name@domain.com)"
    );
  };

  const validateUrl = (field, value) => {
    if (!value) return setError(field, "");
    setError(
      field,
      /^https?:\/\/.+/i.test(value)
        ? ""
        : "Invalid URL format (must start with https://)"
    );
  };

  /* ─────────────────────────────
     Location link validation (Google Maps link)
     - Strict allowlist for google maps URLs
  ───────────────────────────── */
  const validateLocationMapUrl = (value, required) => {
    if (!value) {
      setError("location_map_url", required ? "Location link is required" : "");
      return !required;
    }

    const ok =
      isValidGoogleMapsUrl(value);

    setError(
      "location_map_url",
      ok ? "" : "Please paste a valid Google Maps link"
    );

    return ok;
  };

  const validateBaseLocationMapUrl = (value, required) => {
    if (!value) {
      setError(
        "base_location_map_url",
        required ? "Base location link is required" : ""
      );
      return !required;
    }
  
    const ok =
      isValidGoogleMapsUrl(value);
  
    setError(
      "base_location_map_url",
      ok ? "" : "Please paste a valid Google Maps link"
    );
  
    return ok;
  };

  
  /* ─────────────────────────────
     Phone (libphonenumber + react-select)
  ───────────────────────────── */
  const phoneCountryOptions = useMemo(() => {
    return getCountries().map((cc) => ({
      value: cc,
      label: `${cc} (+${getCountryCallingCode(cc)})`,
    }));
  }, []);

  

  useEffect(() => {
    if (!canEditAvailabilityHours) {
      return;
    }

    if (data.availability_type !== "business_hours") {
      if (data.availability_hours) {
        setField("availability_hours", null);
      }
  
      return;
    }
  
    const currentHours =
      data.availability_hours &&
      typeof data.availability_hours === "object"
        ? data.availability_hours
        : {};
  
    const normalizedHours = {};
  
    WEEK_DAYS.forEach((day) => {
      const existingDay = currentHours[day];
  
      normalizedHours[day] = {
        open:
          existingDay?.open ||
          "09:00",
  
        close:
          existingDay?.close ||
          "18:00",
  
        closed:
          existingDay?.closed ??
          (day === "saturday" || day === "sunday"),
      };
    });
  
    const currentSerialized = JSON.stringify(currentHours);
    const normalizedSerialized = JSON.stringify(normalizedHours);
  
    if (currentSerialized !== normalizedSerialized) {
      setField(
        "availability_hours",
        normalizedHours
      );
    }
  
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data.availability_type,
    data.availability_hours,
    canEditAvailabilityHours,
  ]);


  useEffect(() => {
    if (!data.phone) return;
    const parsed = parsePhoneNumberFromString(data.phone);
    if (parsed) {
      setPhoneCountry(parsed.country || "FR");
      setPhoneNational(parsed.nationalNumber || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!data.whatsapp_number) return;
  
    const parsed =
      parsePhoneNumberFromString(
        data.whatsapp_number
      );
  
    if (parsed) {
      setWhatsAppCountry(
        parsed.country || "FR"
      );
  
      setWhatsAppNational(
        parsed.nationalNumber || ""
      );
    }
  
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updatePhone(country, raw) {
    if (!canEditPhone) return;

    const digits = raw.replace(/\D+/g, "").replace(/^0+/, "");
    setPhoneNational(digits);
    if (!digits) {
      setError("phone", "");
    }

    if (!digits) {
      setField("phone", "");
      setError("phone", "");
      return;
    }

    const parsed = parsePhoneNumberFromString(digits, country);

    if (!parsed || !parsed.isValid()) {
      setError("phone", "Invalid phone number for selected country");
      return;
    }

    setError("phone", "");
    setField("phone", parsed.number); // E.164
  }

  function updateWhatsApp(country, raw) {
    if (!canEditWhatsApp) return;

    const digits =
      raw
        .replace(/\D+/g, "")
        .replace(/^0+/, "");
  
    setWhatsAppNational(digits);

    
  
    if (!digits) {
  
      setField("whatsapp_number", "");
  
      setError(
        "whatsapp_number",
        ""
      );
  
      return;
    }
  
    const parsed =
      parsePhoneNumberFromString(
        digits,
        country
      );
  
    if (
      !parsed ||
      !parsed.isValid()
    ) {
  
      setError(
        "whatsapp_number",
        "Invalid WhatsApp number for selected country"
      );
  
      return;
    }
  
    setError(
      "whatsapp_number",
      ""
    );
  
    setField(
      "whatsapp_number",
      parsed.number
    );
  }

  /* ─────────────────────────────
     Step-level validation before proceeding
     - keeps UX stable, improves engineering safety
  ───────────────────────────── */
  function validateStep() {
    
    // reset only step-critical errors if needed
    let ok = true;

    if (!data.country?.trim()) {
      setError("country", "Country is required");
      ok = false;
    } else {
      setError("country", "");
    }
    
    if (!data.country_code?.trim()) {
      setError("country_code", "Country code is required");
      ok = false;
    } else {
      setError("country_code", "");
    }
    
    if (!data.city?.trim()) {
      setError("city", "City is required");
      ok = false;
    } else {
      setError("city", "");
    }
    
    if (!data.availability_type?.trim()) {
      setError(
        "availability_type",
        "Availability type is required"
      );
      ok = false;
    } else {
      setError("availability_type", "");
    }

    // on_site / hybrid
    if (serviceMode === "on_site" || serviceMode === "hybrid") {
      const v = validateLocationMapUrl(
        data.location_map_url || "",
        true
      );
      
      if (!v) {
        ok = false;
        
      }
    
      if (!data.address || !data.address.trim()) {
        setError("address", "Address is required");
        ok = false;
      } else {
        setError("address", "");
      }
    
      if (!data.postal_code || !data.postal_code.trim()) {
        setError("postal_code", "Postal code is required");
        ok = false;
      } else {
        setError("postal_code", "");
      }
    }
    
    // at_home / hybrid
    if (serviceMode === "at_home" || serviceMode === "hybrid") {
      const v = validateBaseLocationMapUrl(
        data.base_location_map_url || "",
        true
      );
      if (!v) ok = false;
    
      const radius = Number(data.service_radius_km);

      if (!Number.isInteger(radius) || radius < 1) {
        setError(
          "service_radius_km",
          "Service radius must be at least 1 km"
        );
        ok = false;
      } else {
        setError("service_radius_km", "");
      }
    }

    if (data.availability_type === "business_hours") {
      const hours = data.availability_hours;
    
      if (!hours) {
        ok = false;
      
        
      
        setError(
          "availability_hours",
          "Business hours are required"
        );
      } else {
        for (const day of WEEK_DAYS) {
          const d = hours[day];
      
          if (!d) {
            ok = false;
      
            
      
            setError(
              "availability_hours",
              `Business hours are missing for ${day}`
            );
      
            break;
          }
      
          if (!d.closed) {
            if (!d.open || !d.close || d.open >= d.close) {
              ok = false;
      
              
      
              setError(
                "availability_hours",
                "Please enter valid business hours"
              );
      
              break;
            }
          }
        }
      }
    }

    else {
      setError("availability_hours", "");
    }

    // Optional fields with syntax validation
    // Invalid values still block proceeding
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      ok = false;
    }


    if (
      data.website &&
      !/^https?:\/\/.+/i.test(data.website)
    ) {
      validateUrl("website", data.website);
      ok = false;
    }
    
    if (
      data.instagram_url &&
      !/^https?:\/\/.+/i.test(data.instagram_url)
    ) {
      validateUrl("instagram_url", data.instagram_url);
      ok = false;
    }
    
    if (
      data.facebook_url &&
      !/^https?:\/\/.+/i.test(data.facebook_url)
    ) {
      validateUrl("facebook_url", data.facebook_url);
      ok = false;
    }
    
    if (
      data.linkedin_url &&
      !/^https?:\/\/.+/i.test(data.linkedin_url)
    ) {
      validateUrl("linkedin_url", data.linkedin_url);
      ok = false;
    }
    
    if (
      data.twitter_url &&
      !/^https?:\/\/.+/i.test(data.twitter_url)
    ) {
      validateUrl("twitter_url", data.twitter_url);
      ok = false;
    }
    
    if (
      data.telegram_url &&
      !/^https?:\/\/.+/i.test(data.telegram_url)
    ) {
      validateUrl("telegram_url", data.telegram_url);
      ok = false;
    }

    // If phone entered but invalid, block
    if (phoneNational && errors.phone) ok = false;

    // If WhatsApp entered but invalid, block
    if ( whatsAppNational && errors.whatsapp_number ) { ok = false;}

    
    return ok;
  }

  const hasInvalidEmail =
    data.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
  
  const hasInvalidUrl = (value) =>
    value &&
    !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(value);
  
  const blockingValidationFields = [
    "service_mode",
    "country",
    "country_code",
    "city",
    "availability_type",
    "location_map_url",
    "base_location_map_url",
    "address",
    "postal_code",
    "service_radius_km",
  ];

  const hasBlockingErrors =
  
    // Only REQUIRED validation errors block next
    [...validationErrors].some(
      (field) =>
        blockingValidationFields.includes(field)
    ) ||
  
    // Phone validation
    (
      phoneNational &&
      !!errors.phone
    ) ||
  
    // WhatsApp validation
    (
      whatsAppNational &&
      !!errors.whatsapp_number
    ) ||
  
    // Email validation
    hasInvalidEmail ||
  
    // URL validations
    hasInvalidUrl(data.website) ||
    hasInvalidUrl(data.instagram_url) ||
    hasInvalidUrl(data.facebook_url) ||
    hasInvalidUrl(data.linkedin_url) ||
    hasInvalidUrl(data.twitter_url) ||
    hasInvalidUrl(data.telegram_url) ||
  
    // Google Maps validations
    !!errors.location_map_url ||
    !!errors.base_location_map_url ||
  
    // Radius / address validations
    !!errors.service_radius_km ||
    !!errors.address ||
    !!errors.postal_code;


  
  const canProceed =
    mode === "admin-create-ticket" ||
    mode === "admin-edit-request" ||
    !hasBlockingErrors;

  function getFieldWarning(field) {

    const rules = FIELD_RULES[field];
  
    if (!rules) {
      return "";
    }
  
    
  
    const shouldValidate =
      typeof rules.condition === "function"
        ? rules.condition({
            needsPhysicalAddress,
            needsServiceRadius,
            needsContactInfo,
            mode,
            data,
          })
        : true;
  
    if (!shouldValidate) {
      return "";
    }

    const value = (() => {

      if (field === "whatsapp_number") {
        return whatsAppNational;
      }
    
      return data?.[field];
    
    })();
  
    
  
    // =========================
    // STRING / NUMBER
    // =========================
    const trimmed =
      String(value || "").trim();
  
    // =========================
    // REQUIRED
    // =========================
    if (
      rules.required &&
      !trimmed
    ) {
      return "Please complete this field.";
    }
  
    
  
    return "";
  }
  
  /* ─────────────────────────────
     Render — Main Form
  ───────────────────────────── */
  return (
    <div className="admin-section">
      <h2 className="admin-title mb-1">
        {wc(stepCopy.title)}
      </h2>
      
      <p className="admin-muted mb-6">
        {mode === "admin-create-ticket" || mode === "admin-edit-request" ? "Step 3 of 5 — Review submitted details and media" : wc(stepCopy.subtitle)}
      </p>

      {/* ─────────────────────────────
         Service mode
      ───────────────────────────── */}
      <div className="mb-6">
        <label className="admin-label">
          {wc("Service mode *")}
          {mode === "admin-edit-request" && isRequestedField("service_mode") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <select
          className="admin-input"
          value={serviceMode || ""}
          disabled={!canEditField("service_mode")}
          onChange={(e) =>
            setField("service_mode", e.target.value)
          }
          required
        >
          <option value="">{wc("Select service mode")}</option>
          <option value="on_site">
            {wc("On-site (customers visit)")}
          </option>
          <option value="at_home">
            {wc("At customer location")}
          </option>
          <option value="remote">
            {wc("Remote / Online")}
          </option>
          <option value="hybrid">
            {wc("Hybrid")}
          </option>
        </select>
        {getFieldWarning("service_mode") && (
          <p className="text-red-500 text-sm mt-1">
            {wc.validation(getFieldWarning("service_mode"))}
          </p>
        )}
      </div>

      {/* ─────────────────────────────
         Business country & city
      ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="admin-label">
            {wc("Country *")}
          {mode === "admin-edit-request" && isRequestedField("country") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
          </label>
      
          <Select
            {...(wc.fa ? wc.select : {})}
            styles={countrySelectStyles}
            options={businessCountryOptions}
            value={selectedBusinessCountry}
            onChange={handleBusinessCountryChange}
            isDisabled={!canEditCountry}
            isSearchable
            isClearable
            placeholder={wc("Select country")}
          />
      
          {(errors.country || getFieldWarning("country")) && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(errors.country || getFieldWarning("country"))}
            </p>
          )}
        </div>
      
        <div>
          <label className="admin-label">
            {wc("City *")}
          {mode === "admin-edit-request" && isRequestedField("city") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
          </label>
      
          <Select
            {...(wc.fa ? wc.select : {})}
            styles={countrySelectStyles}
            options={businessCityOptions}
            value={selectedBusinessCity}
            onChange={handleBusinessCityChange}
            isSearchable
            isClearable
            isDisabled={
              !data.country_code ||
              !canEditCity
            }
            placeholder={
              data.country_code
                ? wc("Select city")
                : wc("Select country first")
            }
          />
      
          {(errors.city || getFieldWarning("city")) && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(errors.city || getFieldWarning("city"))}
            </p>
          )}
        </div>
      </div>

      {/* ─────────────────────────────
         Availability
      ───────────────────────────── */}
      <div className="mb-6">
        <label className="admin-label">
          {wc("Availability type *")}
          {mode === "admin-edit-request" && isRequestedField("availability_type") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <select
          className="admin-input"
          value={data.availability_type || ""}
          disabled={!canEditField("availability_type")}
          onChange={(e) =>
            setField("availability_type", e.target.value)
          }
        >
          <option value="">{wc("Select availability")}</option>
          <option value="always_open">{wc("Always open")}</option>
          <option value="business_hours">{wc("Business hours")}</option>
          <option value="appointment_only">{wc("Appointment only")}</option>
        </select>
        {errors.availability_type && (
          <p className="admin-error">
            {wc.validation(errors.availability_type)}
          </p>
        )}
        
        {getFieldWarning("availability_type") && (
          <p className="text-red-500 text-sm mt-1">
            {wc.validation(getFieldWarning("availability_type"))}
          </p>
        )}
        {validationErrors.has("availability_type") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("You removed an existing value from this field.")}
          </p>
        )}
      </div>

      <div className="mb-6">
        <label className="admin-label">
          {wc("Availability note")}
          {mode === "admin-edit-request" && isRequestedField("availability_note") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
        </label>
        <textarea dir={wc.fa ? "auto" : undefined}
          className="admin-input"
          rows={2}
          value={data.availability_note || ""}
          disabled={!canEditField("availability_note")}
          onChange={(e) =>
            setField("availability_note", e.target.value)
          }
          placeholder={wc("e.g. Available weekends, emergency calls accepted")}
        />

        <p className="admin-hint">
          {wc("This note is shown publicly on your business profile. Do not include private, sensitive, or personal information.")}
        </p>
        {validationErrors.has("availability_note") && (
          <p className="text-red-500 text-sm mt-1">
            {wc("You removed an existing value from this field.")}
          </p>
        )}
      </div>

      {data.availability_type === "business_hours" && data.availability_hours && (
        <div className="mb-8">
          <label className="admin-label mb-3 block">
            {wc("Business hours *")}
          {mode === "admin-edit-request" && isRequestedField("availability_hours") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
          </label>
      
          <div className="space-y-3">
            {WEEK_DAYS.map((day) => {

              const rawDayData =
                data?.availability_hours?.[day];
            
              const dayData = {
                open:
                  rawDayData?.open || "09:00",
            
                close:
                  rawDayData?.close || "18:00",
            
                closed:
                  rawDayData?.closed ?? false,
              };
            
              return (
                <div
                  key={day}
                  className="flex flex-wrap items-center gap-4"
                >
                  <div style={{ width: 110, textTransform: "capitalize" }}>
                    {wc(day)}
                  </div>
      
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!dayData.closed}
                      disabled={!canEditAvailabilityHours}
                      onChange={(e) => {
                        const updated = {
                          ...data.availability_hours,
                          [day]: {
                            ...dayData,
                            closed: e.target.checked,
                          },
                        };
                        setField("availability_hours", updated);
                      }}
                    />
                    {wc("Closed")}
                  </label>
      
                  {!dayData.closed && (
                    <>
                      <input dir={wc.fa ? "ltr" : undefined}
                        type="time"
                        className="admin-input"
                        style={{ width: 130 }}
                        value={dayData.open || ""}
                        disabled={!canEditAvailabilityHours}
                        onChange={(e) => {
                          const updated = {
                            ...data.availability_hours,
                            [day]: {
                              ...dayData,
                              open: e.target.value,
                            },
                          };
                          setField("availability_hours", updated);
                        }}
                      />
      
                      <span>{wc("to")}</span>

                      <input dir={wc.fa ? "ltr" : undefined}
                        type="time"
                        className="admin-input"
                        style={{ width: 130 }}
                        value={dayData.close || ""}
                        disabled={!canEditAvailabilityHours}
                        onChange={(e) => {
                          const updated = {
                            ...data.availability_hours,
                            [day]: {
                              ...dayData,
                              close: e.target.value,
                            },
                          };
                          setField("availability_hours", updated);
                        }}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        {errors.availability_hours && (
          <p className="admin-error mt-2">
            {wc.validation(errors.availability_hours)}
          </p>
        )}
        
        </div>
        
      )}

      
      {/* ─────────────────────────────
         Location (Google Maps link)
      ───────────────────────────── */}
      {needsPhysicalAddress && (
        <div className="mb-6">
          <label className="admin-label">
            {wc("Business location (Google Maps link) *")}
            {mode === "admin-edit-request" && isRequestedField("location_map_url") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
          </label>
          <input dir={wc.fa ? "ltr" : undefined}
            type="url"
            className="admin-input"
            value={data.location_map_url || ""}
            disabled={!canEditField("location_map_url")}
            onChange={(e) => {
              const v = e.target.value;
              setField("location_map_url", v);
              validateLocationMapUrl(v, true);
            }}
            placeholder={wc("Paste Google Maps link (e.g. https://www.google.com/maps/place/...)")}
          />

          {!errors.location_map_url && (
            <p className="admin-hint">
              {wc("Use the Google Maps location of the physical business address. This is required for businesses that receive customers at their location.")}
            </p>
          )}
          {errors.location_map_url && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(errors.location_map_url)}
            </p>
          )}
          {getFieldWarning("location_map_url") && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(getFieldWarning("location_map_url"))}
            </p>
          )}
          
        </div>
      )}

      {/* ─────────────────────────────
         Base location (for at customer location)
      ───────────────────────────── */}
      {(serviceMode === "at_home" || serviceMode === "hybrid") && (
        <div className="mb-6">
          <label className="admin-label">
            {wc("Service base location (Google Maps link) *")}
            {mode === "admin-edit-request" && isRequestedField("base_location_map_url") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
          </label>
      
          <input dir={wc.fa ? "ltr" : undefined}
            type="url"
            className="admin-input"
            value={data.base_location_map_url || ""}
            disabled={!canEditField("base_location_map_url")}
            onChange={(e) => {
              const v = e.target.value;
              setField("base_location_map_url", v);
              validateBaseLocationMapUrl(v, true);  
            }}
            placeholder={wc("Paste Google Maps link (you may choose an approximate location)")}
          />
      
          <p className="admin-hint">
            {wc("Choose the approximate starting area you use to provide services. The exact Google Maps link is used for business management and is not shown directly on your public profile.")}
          </p>
      
          {errors.base_location_map_url && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(errors.base_location_map_url)}
            </p>
          )}

          {getFieldWarning("base_location_map_url") && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(getFieldWarning("base_location_map_url"))}
            </p>
          )}
          
        </div>
      )}
    

      
      {/* ─────────────────────────────
         Physical address (manual / optional)
      ───────────────────────────── */}
      {needsPhysicalAddress && (
        <>

          <div className="mb-5">
            <label className="admin-label">
              {wc("Address *")}
          {mode === "admin-edit-request" && isRequestedField("address") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
            </label>
            <textarea dir={wc.fa ? "auto" : undefined}
              className="admin-input"
              rows={2}
              value={data.address || ""}
              disabled={!canEditField("address")}
              onChange={(e) => {
                setField("address", e.target.value);
              }}
              placeholder={wc("Street name and number (e.g. 10 Rue Masséna)")}
            />

            {errors.address && (
              <p className="admin-error">{wc.validation(errors.address)}</p>
            )}

            {getFieldWarning("address") && (
              <p className="text-red-500 text-sm mt-1">
                {wc.validation(getFieldWarning("address"))}
              </p>
            )}
            
            <p className="admin-hint mt-1">
              {wc("Enter the street address only. Country, city and postal code are selected separately.")}
            </p>
          </div>
          
          <div className="mb-6">
            <label className="admin-label">
              {wc("Postal code *")}
          {mode === "admin-edit-request" && isRequestedField("postal_code") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
            </label>
          
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              value={data.postal_code || ""}
              disabled={!canEditField("postal_code")}
              onChange={(e) =>
                setField("postal_code", e.target.value)
              }
            />
          
            {errors.postal_code && (
              <p className="admin-error">
                {wc.validation(errors.postal_code)}
              </p>
            )}
          
            {getFieldWarning("postal_code") && (
              <p className="text-red-500 text-sm mt-1">
                {wc.validation(getFieldWarning("postal_code"))}
              </p>
            )}
          </div>
        </>
      )}

      {/* ─────────────────────────────
         Service radius
      ───────────────────────────── */}
      {needsServiceRadius && (
        <div className="mb-6">
          <label className="admin-label">
            {wc("Service radius (km) *")}
          {mode === "admin-edit-request" && isRequestedField("service_radius_km") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
          </label>
          <input dir={wc.fa ? "ltr" : undefined}
            ref={serviceRadiusInputRef}
            type="number"
            className="admin-input"
            min={1}
            step={1}
            value={data.service_radius_km ?? ""}
            disabled={!canEditField("service_radius_km")}
            onChange={(e) =>
              setField("service_radius_km", e.target.value)
            }
            onBlur={() => {
              const radius =
                Number(data.service_radius_km);

              if (
                Number.isInteger(radius) &&
                radius >
                  LARGE_SERVICE_RADIUS_THRESHOLD_KM &&
                radius !== confirmedLargeRadius
              ) {
                openLargeRadiusConfirmation();
              }
            }}
            placeholder={wc("e.g. 10")}
          />
          <p className="admin-hint">
            {wc("Enter the approximate distance you serve from your service area. This radius is shown publicly on your business profile.")}
          </p>

          {errors.service_radius_km && (
            <p className="admin-error">
              {wc.validation(errors.service_radius_km)}
            </p>
          )}

          {getFieldWarning("service_radius_km") && (
            <p className="text-red-500 text-sm mt-1">
              {wc.validation(getFieldWarning("service_radius_km"))}
            </p>
          )}
          
        </div>
      )}


      {/* ─────────────────────────────
         Contact info
      ───────────────────────────── */}
      {needsContactInfo && (
        <>
          {/* Phone */}
          <div className="mb-6">
            <label className="admin-label">
              {wc("Phone")}
          {mode === "admin-edit-request" && isRequestedField("phone") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
            </label>

            <div className="flex flex-col md:flex-row gap-3">
              <div style={{ minWidth: 260 }}>
                <Select
                  {...(wc.fa ? wc.select : {})}
                  styles={countrySelectStyles}
                  options={phoneCountryOptions}
                  value={phoneCountryOptions.find(
                    (o) => o.value === phoneCountry
                  )}
                  onChange={(opt) => {
                    if (!canEditPhone) return;

                    const nextCountry = opt?.value || "FR";
                    setPhoneCountry(nextCountry);
                    updatePhone(nextCountry, phoneNational);
                  }}
                  isDisabled={!canEditPhone}
                  isSearchable
                  placeholder={wc("Country code")}
                />
              </div>

              <input dir={wc.fa ? "ltr" : undefined}
                className="admin-input"
                value={phoneNational}
                disabled={!canEditPhone}
                onChange={(e) =>
                  updatePhone(phoneCountry, e.target.value)
                }
                placeholder={wc("National number (no leading 0)")}
                inputMode="numeric"
              />
            </div>

            {errors.phone && (
              <p className="admin-error">
                {wc.validation(errors.phone)}
              </p>
            )}
            
          </div>

          {/* Email */}
          <div className="mb-6">
            <label className="admin-label">
              {wc("Email")}
          {mode === "admin-edit-request" && isRequestedField("email") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
            </label>
            <input dir={wc.fa ? "ltr" : undefined}
              type="email"
              className="admin-input"
              value={data.email || ""}
              disabled={!canEditField("email")}
              onChange={(e) => {
                setField("email", e.target.value);
                validateEmail(e.target.value);
              }}
              placeholder="name@domain.com"
            />
            {errors.email && (
              <p className="admin-error">
                {wc.validation(errors.email)}
              </p>
            )}
            {validationErrors.has("email") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>

          {/* Website */}
          <div className="mb-6">
            <label className="admin-label">
              {wc("Website")}
          {mode === "admin-edit-request" && isRequestedField("website") && (
            <span className="ml-2 text-xs font-semibold text-red-600">Changed</span>
          )}
            </label>
            <input dir={wc.fa ? "ltr" : undefined}
              type="url"
              className="admin-input"
              value={data.website || ""}
              disabled={!canEditField("website")}
              onChange={(e) => {
                setField("website", e.target.value);
                validateUrl("website", e.target.value);
              }}
              placeholder="https://example.com"
            />
            {errors.website && (
              <p className="admin-error">
                {wc.validation(errors.website)}
              </p>
            )}
            {validationErrors.has("website") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>
        </>
      )}
      {/* ─────────────────────────────
         Contact visibility
      ───────────────────────────── */}
      {needsContactInfo && (
        <div className="mb-6 flex flex-col gap-4">

          {/* Show phone */}
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={data.show_phone ?? true}
                disabled={!canEditField("show_phone")}
                onChange={(e) =>
                  setField("show_phone", e.target.checked)
                }
              />
              {wc("Show phone number")}
              {mode === "admin-edit-request" && isRequestedField("show_phone") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
            </label>
        
            {validationErrors.has("show_phone") && (
              <p className="text-red-500 text-sm mt-1 ml-6">
                {wc("You changed the visibility setting for this field.")}
              </p>
            )}
          </div>
        
          {/* Show email */}
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={data.show_email ?? true}
                disabled={!canEditField("show_email")}
                onChange={(e) =>
                  setField("show_email", e.target.checked)
                }
              />
              {wc("Show email")}
              {mode === "admin-edit-request" && isRequestedField("show_email") && (<span className="ml-2 text-xs font-semibold text-red-600">Changed</span>)}
            </label>
        
            {validationErrors.has("show_email") && (
              <p className="text-red-500 text-sm mt-1 ml-6">
                {wc("You changed the visibility setting for this field.")}
              </p>
            )}
          </div>
        
        </div>
      )}

      {/* ─────────────────────────────
         Social media links
      ───────────────────────────── */}
      {needsContactInfo && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Instagram */}
          <div>
            {mode === "admin-edit-request" && isRequestedField("instagram_url") && (<span className="mb-1 block text-xs font-semibold text-red-600">Changed — Instagram</span>)}
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              placeholder={wc("Instagram URL (https://instagram.com/username)")}
              value={data.instagram_url || ""}
              disabled={!canEditField("instagram_url")}
              onChange={(e) => {
                setField("instagram_url", e.target.value);
                validateUrl("instagram_url", e.target.value);
              }}
            />
            {errors.instagram_url && (
              <p className="admin-error">{wc.validation(errors.instagram_url)}</p>
            )}
            {validationErrors.has("instagram_url") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>
          
          {/* Facebook (NEW) */}
          <div>
            {mode === "admin-edit-request" && isRequestedField("facebook_url") && (<span className="mb-1 block text-xs font-semibold text-red-600">Changed — Facebook</span>)}
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              placeholder={wc("Facebook URL (https://facebook.com/page)")}
              value={data.facebook_url || ""}
              disabled={!canEditField("facebook_url")}
              onChange={(e) => {
                setField("facebook_url", e.target.value);
                validateUrl("facebook_url", e.target.value);
              }}
            />
            {errors.facebook_url && (
              <p className="admin-error">{wc.validation(errors.facebook_url)}</p>
            )}
            {validationErrors.has("facebook_url") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>


          {/* LinkedIn */}
          <div>
            {mode === "admin-edit-request" && isRequestedField("linkedin_url") && (<span className="mb-1 block text-xs font-semibold text-red-600">Changed — LinkedIn</span>)}
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              placeholder={wc("LinkedIn URL (https://linkedin.com/in/username)")}
              value={data.linkedin_url || ""}
              disabled={!canEditField("linkedin_url")}
              onChange={(e) => {
                setField("linkedin_url", e.target.value);
                validateUrl("linkedin_url", e.target.value);
              }}
            />
            {errors.linkedin_url && (
              <p className="admin-error">
                {wc.validation(errors.linkedin_url)}
              </p>
            )}
            {validationErrors.has("linkedin_url") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>

          {/* Twitter / X */}
          <div>
            {mode === "admin-edit-request" && isRequestedField("twitter_url") && (<span className="mb-1 block text-xs font-semibold text-red-600">Changed — Twitter / X</span>)}
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              placeholder={wc("Twitter / X URL (https://x.com/username)")}
              value={data.twitter_url || ""}
              disabled={!canEditField("twitter_url")}
              onChange={(e) => {
                setField("twitter_url", e.target.value);
                validateUrl("twitter_url", e.target.value);
              }}
            />
            {errors.twitter_url && (
              <p className="admin-error">
                {wc.validation(errors.twitter_url)}
              </p>
            )}
            {validationErrors.has("twitter_url") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>

          {/* Telegram */}
          <div>
            {mode === "admin-edit-request" && isRequestedField("telegram_url") && (<span className="mb-1 block text-xs font-semibold text-red-600">Changed — Telegram</span>)}
            <input dir={wc.fa ? "ltr" : undefined}
              className="admin-input"
              placeholder={wc("Telegram URL (https://t.me/username)")}
              value={data.telegram_url || ""}
              disabled={!canEditField("telegram_url")}
              onChange={(e) => {
                setField("telegram_url", e.target.value);
                validateUrl("telegram_url", e.target.value);
              }}
            />
            {errors.telegram_url && (
              <p className="admin-error">
                {wc.validation(errors.telegram_url)}
              </p>
            )}
            {validationErrors.has("telegram_url") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed an existing value from this field.")}
              </p>
            )}
          </div>

          {/* WhatsApp */}
          <div className="md:col-span-2">
          
            <label className="admin-label">
              {wc("WhatsApp number")}
            </label>
          
            <div className="flex flex-col md:flex-row gap-3">
          
              <div style={{ minWidth: 260 }}>
                <Select
                  {...(wc.fa ? wc.select : {})}
                  styles={countrySelectStyles}
                  options={phoneCountryOptions}
                  value={phoneCountryOptions.find(
                    (o) =>
                      o.value === whatsAppCountry
                  )}
                  onChange={(opt) => {
                    if (!canEditWhatsApp) return;
          
                    const nextCountry =
                      opt?.value || "FR";
          
                    setWhatsAppCountry(
                      nextCountry
                    );
          
                    updateWhatsApp(
                      nextCountry,
                      whatsAppNational
                    );
                  }}
                  isDisabled={!canEditWhatsApp}
                  isSearchable
                  placeholder={wc("Country code")}
                />
              </div>
          
              <input dir={wc.fa ? "ltr" : undefined}
                className="admin-input"
                value={whatsAppNational}
                disabled={!canEditWhatsApp}
                onChange={(e) =>
                  updateWhatsApp(
                    whatsAppCountry,
                    e.target.value
                  )
                }
                placeholder={wc("WhatsApp number (no leading 0)")}
                inputMode="numeric"
              />
          
            </div>
          
            {errors.whatsapp_number && (
              <p className="admin-error">
                {wc.validation(errors.whatsapp_number)}
              </p>
            )}
          
            {validationErrors.has("whatsapp_number") && (
              <p className="text-red-500 text-sm mt-1">
                {wc("You removed the existing WhatsApp number.")}
              </p>
            )}
          
          </div>
        </div>
      )}

      {/* ─────────────────────────────
         Navigation
      ───────────────────────────── */}
      {!canProceed && (
        <p className="text-red-500 text-sm mb-3">
          {wc("Please complete all required fields and correct any invalid values before continuing.")}
        </p>
      )}

      {showLargeRadiusConfirmation && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            ref={largeRadiusModalRef}
            className="card relative w-full max-w-md p-6 text-[var(--text)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="large-radius-confirmation-title"
            aria-describedby="large-radius-confirmation-description"
            tabIndex={-1}
          >
            <button
              type="button"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-xl leading-none transition hover:bg-[var(--primary-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              aria-label={wc("Close service radius dialog")}
              onClick={closeLargeRadiusConfirmation}
            >
              ×
            </button>

            <h3
              id="large-radius-confirmation-title"
              className="pr-10 text-lg font-semibold"
            >
              {wc("Review service radius")}
            </h3>

            <p
              id="large-radius-confirmation-description"
              className="mt-3 text-sm"
            >
              {wc("You entered a service radius of")}{" "}
              <strong>
                {data.service_radius_km} {wc("km")}
              </strong>
              {wc(". Service radii above")}{" "}
              {LARGE_SERVICE_RADIUS_THRESHOLD_KM} {wc("km can cover a very large area. Please confirm that this value is intentional before continuing.")}
            </p>

            {isEditingLargeRadius && (
              <div className="mt-5">
                <label
                  className="admin-label"
                  htmlFor="large-radius-draft"
                >
                  {wc("Service radius (km)")}
                </label>

                <input dir={wc.fa ? "ltr" : undefined}
                  ref={largeRadiusDraftInputRef}
                  id="large-radius-draft"
                  type="number"
                  className="admin-input"
                  min={1}
                  step={1}
                  value={largeRadiusDraft}
                  onChange={(event) => {
                    setLargeRadiusDraft(
                      event.target.value
                    );
                    setLargeRadiusDraftError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleLargeRadiusContinue();
                    }
                  }}
                />

                {largeRadiusDraftError && (
                  <p
                    className="admin-error"
                    role="alert"
                  >
                    {wc(largeRadiusDraftError)}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                data-large-radius-initial-focus="true"
                onClick={() => {
                  setLargeRadiusDraftError("");
                  setIsEditingLargeRadius(true);
                }}
              >
                {wc("Review radius")}
              </button>

              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={handleLargeRadiusContinue}
              >
                {largeRadiusDraft
                  ? wc("Continue with {0} km", largeRadiusDraft)
                  : wc("Continue")}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          onClick={onBack}
        >
          {wc("Back")}
        </button>

        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={() => {
            const ok = validateStep();

            if (!ok) {
              return;
            }

            const radius =
              Number(data.service_radius_km);

            const requiresRadiusConfirmation =
              needsServiceRadius &&
              Number.isInteger(radius) &&
              radius >
                LARGE_SERVICE_RADIUS_THRESHOLD_KM &&
              radius !== confirmedLargeRadius;

            if (requiresRadiusConfirmation) {
              openLargeRadiusConfirmation();
              return;
            }

            onNext();
          }}
        >
          {wc(stepCopy.nextLabel)}
        </button>
      </div>
    </div>
  );
}
