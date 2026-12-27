// components/admin/BusinessWizard/StepPreviewSubmit.jsx

import { catalogLabel } from "../../../locales/catalog";
import { useWizardCopy } from "../../../locales/wizardCopy";
import { useEffect, useState } from "react";
import apiClient from "../../../utils/apiClient";
import LogoFrame from "../../business/LogoFrame";
import TicketMediaReview from "./TicketMediaReview";
import { getMediaCropStyle } from "../../../utils/businessMediaCropStyle";

const BUSINESS_TYPE_LABELS = {
  freelancer: "Freelancer / Self-Employed",
  company: "Company",
  partnership: "Partnership",
  association: "Association / Nonprofit",
  organization: "Organization / Institution",
  cooperative: "Cooperative",
  clinic: "Clinic",
  private_practice: "Private Practice",
  shop: "Shop / Retail Store",
  online_store: "Online Store",
  salon: "Salon / Beauty Center",
  studio: "Studio",
  workshop: "Workshop",
  restaurant_cafe: "Restaurant / Café",
  agency: "Agency",
  consultancy: "Consultancy",
  training_center: "Educational / Training Center",
  fitness_center: "Sports / Fitness Center",
  manufacturing: "Manufacturing Business",
  wholesale: "Wholesale Business",
  distribution: "Distribution Business",
  contracting: "Construction / Contracting Business",
  rental: "Rental Business",
  agriculture: "Agricultural / Farming Business",
  hospitality: "Hospitality / Accommodation Business",
  other: "Other Business",
  online: "Online Business",
};

const SERVICE_MODE_LABELS = {
  on_site: "On-site (customers visit)",
  at_home: "At customer location",
  remote: "Remote / Online",
  hybrid: "Hybrid",
};

const AVAILABILITY_LABELS = {
  always_open: "Always open",
  business_hours: "Business hours",
  appointment_only: "Appointment only",
};

function formatBusinessHours(hours, wc) {
  if (!hours || typeof hours !== "object") {
    return null;
  }

  const WEEK_DAYS = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  return WEEK_DAYS.map((day) => {
    const value = hours[day];

    if (!value) return null;

    const label =
      day.charAt(0).toUpperCase() + day.slice(1);

    if (value.closed) {
      return `${wc.day(label)}: ${wc("Closed")}`;
    }

    return `${wc.day(label)}: ${wc.range(value.open, value.close)}`;
  })
    .filter(Boolean)
    .join("\n");
}

function isRemoved(type, url, removedMedia) {

  if (!removedMedia?.[type]) {
    return false;
  }

  return removedMedia[type].some(
    (item) => item.url === url
  );

}

/*
 * PLR03-I03-R01 — Component-owned preview Object URLs.
 * No URL creation during render. Each owner releases its own URL.
 */
function useObjectUrl(file) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview({ file, url });

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return preview?.file === file ? preview.url : null;
}

function PreviewFileLogoFrame({ file, ...props }) {
  const src = useObjectUrl(file);
  return <LogoFrame {...props} src={src || ""} />;
}

function PreviewFileImage({ file, ...props }) {
  const src = useObjectUrl(file);
  if (!src) return null;
  return <img {...props} src={src} />;
}

export default function StepPreviewSubmit({
  data,
  setData,
  onBack,
  onSubmit,
  loading,
  mode,
  ticketMediaReview = null,
  sharedTicketPreview = null,
  ticketMediaReady = true,
  submitMessage,
  submitError,
  ticketCode,
  submitSuccess,
}) {
  const wc = useWizardCopy();
  const catalogLang = wc.fa ? "fa" : "en";

  const [previewCategory, setPreviewCategory] = useState(null);

  const [previewSubcategories, setPreviewSubcategories] = useState([]);

  const [previewServices, setPreviewServices] = useState([]);

  const [previewTags, setPreviewTags] = useState([]);

  const isAdminCreate = mode === "admin-create";
  const isAdminTicketCreate =
    mode === "admin-create-ticket";
  const isAdminEdit = mode === "admin-edit";

  const isAdminRequestEdit =
    mode === "admin-edit-request";

  const isUserUpdate = mode === "user-update";
  const isUserNew = mode === "user-new";
  const isTicketReview =
    isAdminTicketCreate || isAdminRequestEdit;

  const ticketAssets = Array.isArray(
    ticketMediaReview?.media
  )
    ? ticketMediaReview.media.filter(
        (asset) =>
          asset?.snapshot_group === "requested" &&
          ["logo", "cover", "gallery"].includes(asset.role)
      )
    : [];

  const previewVerified =
    sharedTicketPreview?.verified === true &&
    sharedTicketPreview?.ticketId ===
      ticketMediaReview?.ticketId &&
    ticketAssets.length > 0;

  const ticketImages = previewVerified
    ? sharedTicketPreview.images
    : [];

  const ticketLogo = ticketImages.find(
    (image) => image.role === "logo"
  );

  const ticketCover = ticketImages.find(
    (image) => image.role === "cover"
  );

  const ticketGallery = ticketImages
    .filter((image) => image.role === "gallery")
    .sort((a, b) => a.displayOrder - b.displayOrder);


  /*
   * PLR-SUP-REQ-01
   * Manual requester picker is available only for Direct
   * Admin Create. Request-bound NEW derives requester from
   * business_requests.user_id and must never use this picker.
   */
  const [requesterQuery, setRequesterQuery] =
    useState("");

  const [requesterResults, setRequesterResults] =
    useState([]);

  const [requesterLoading, setRequesterLoading] =
    useState(false);

  const [requesterError, setRequesterError] =
    useState("");

  const [selectedRequester, setSelectedRequester] =
    useState(() => {
      const requesterUserId =
        Number(data.requester_user_id);

      if (
        !Number.isInteger(requesterUserId) ||
        requesterUserId < 1
      ) {
        return null;
      }

      return {
        id: requesterUserId,
        display_email:
          String(
            data.requester_display_email || ""
          ).trim(),
      };
    });

  async function searchRequesterUsers() {
    if (!isAdminCreate) {
      return;
    }

    const q =
      String(requesterQuery || "").trim();

    if (!q) {
      setRequesterResults([]);
      setRequesterError(
        "Enter an email address or part of an email address."
      );
      return;
    }

    setRequesterLoading(true);
    setRequesterError("");

    try {
      const res = await apiClient.get(
        "/admin/users",
        {
          params: {
            q,
            role: "user",
            status: "active",
            page: 1,
            limit: 10,
          },
          withCredentials: true,
        }
      );

      const rows = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.rows)
          ? res.data.rows
          : [];

      const eligibleRows =
        rows.filter(
          (user) =>
            user?.role === "user" &&
            user?.is_blocked !== true &&
            user?.is_deleted !== true
        );

      setRequesterResults(
        eligibleRows
      );

      if (eligibleRows.length === 0) {
        setRequesterError(
          "No eligible active user matched this email search."
        );
      }
    } catch (err) {
      setRequesterResults([]);

      setRequesterError(
        err?.response?.data?.error ||
        "Unable to search users."
      );
    } finally {
      setRequesterLoading(false);
    }
  }

  function selectRequester(user) {
    const userId =
      Number(user?.id);

    if (
      !Number.isInteger(userId) ||
      userId < 1
    ) {
      return;
    }

    const displayEmail =
      String(
        user?.display_email ||
        user?.email ||
        ""
      ).trim();

    setSelectedRequester({
      ...user,
      id: userId,
      display_email: displayEmail,
    });

    setRequesterQuery(
      displayEmail
    );

    setRequesterResults([]);
    setRequesterError("");

    setData((prev) => ({
      ...prev,
      requester_user_id: userId,
      requester_display_email:
        displayEmail,
    }));
  }

  function clearRequester() {
    setSelectedRequester(null);
    setRequesterResults([]);
    setRequesterError("");

    setRequesterQuery("");

    setData((prev) => ({
      ...prev,
      requester_user_id: null,
      requester_display_email: "",
    }));
  }

  const normalizedChangeSource =
    String(data.change_source_type || "").trim();

  const normalizedTicketCode =
    String(data.ticket_code || "").trim();

  const normalizedAdminNote =
    String(data.admin_note || "").trim();

  const requiresAdminAuthorization =
    isAdminCreate || isAdminEdit;

  const hasValidTicketContext =
    isAdminTicketCreate &&
    Number.isInteger(
      Number(data.business_request_id)
    ) &&
    Number(data.business_request_id) > 0 &&
    normalizedTicketCode.length > 0;

  const hasValidUpdateRequestContext =
    isAdminRequestEdit &&
    Number.isInteger(
      Number(data.business_request_id)
    ) &&
    Number(data.business_request_id) > 0;

  const isValidAdminAuthorization =
    isAdminTicketCreate
      ? hasValidTicketContext
      : isAdminRequestEdit
        ? hasValidUpdateRequestContext
        : !requiresAdminAuthorization ||
        (
          isAdminCreate &&
          normalizedChangeSource === "admin_note" &&
          normalizedAdminNote.length > 0
        ) ||
        (
          isAdminEdit &&
          normalizedAdminNote.length > 0
        );

  // B-03-I01-T25 / FINAL SUBMIT CROP GUARD
  // Direct Admin NEW only; other modes retain existing contracts.
  const validDirectAdminCropV2 = (crop) =>
    crop !== null &&
    typeof crop === "object" &&
    !Array.isArray(crop) &&
    Object.keys(crop).sort().join(",") ===
      "positionX,positionY,version,zoom" &&
    crop.version === 2 &&
    typeof crop.zoom === "number" &&
    Number.isFinite(crop.zoom) &&
    crop.zoom >= 1 &&
    crop.zoom <= 3 &&
    typeof crop.positionX === "number" &&
    Number.isFinite(crop.positionX) &&
    crop.positionX >= 0 &&
    crop.positionX <= 1 &&
    typeof crop.positionY === "number" &&
    Number.isFinite(crop.positionY) &&
    crop.positionY >= 0 &&
    crop.positionY <= 1;

  // B-03-I02-IMP-03 / OWNER SUBMIT CROP GUARD
  // All new uploads require approved Crop V2.
  // Existing media without a new file remain unchanged.
  // B-03-I03-IMP-02 / DIRECT ADMIN EDIT SUBMIT GUARD
  const requiresNewMediaCrop =
    isAdminCreate ||
    mode === "admin-edit" ||
    mode === "user-new" ||
    mode === "user-update";

  const hasApprovedDirectAdminCrops =
    !requiresNewMediaCrop ||
    (
      (!data.logo_file ||
        validDirectAdminCropV2(data.logo_crop_config)) &&
      (!data.cover_file ||
        validDirectAdminCropV2(data.cover_crop_config))
    );

  const isSubmitDisabled =
    loading ||
    submitSuccess ||
    (isTicketReview && !ticketMediaReady) ||
    !isValidAdminAuthorization ||
    !hasApprovedDirectAdminCrops;

  function setChangeSourceType(nextSourceType) {
    setData((prev) => ({
      ...prev,
      change_source_type: nextSourceType,
      ticket_code:
        nextSourceType === "ticket"
          ? prev.ticket_code || ""
          : "",
      admin_note:
        nextSourceType === "admin_note"
          ? prev.admin_note || ""
          : "",
    }));
  }

  function handleFinalSubmit() {
    if (
      loading ||
      submitSuccess ||
      !isValidAdminAuthorization ||
      !hasApprovedDirectAdminCrops
    ) {
      return;
    }

    onSubmit();
  }

  const previewCopy =
    isAdminEdit || isAdminRequestEdit
    ? {
        title: "Review & Update Business",
        subtitle:
          "Step 5 of 5 — Review changes before updating this business",
        mediaTitle: "Media & Visibility",
        loadingTitle: "Updating business profile…",
        loadingText:
          "Business details, services, media, and profile settings are being updated. Please do not refresh, close, or submit the form again.",
        submitLabel: "Submit & Update Business",
        loadingLabel: "Updating business…",
      }
    : isUserUpdate
      ? {
          title: "Review & Submit Update Request",
          subtitle:
            "Step 5 of 5 — Review your requested changes before submission",
          mediaTitle: "Media, Visibility & Confirmation",
          loadingTitle:
            "Creating your secure request archive…",
          loadingText:
            "Your business details and media are being securely archived. This can take a few minutes when several images are included. Please do not refresh, close, or submit the form again.",
          submitLabel: "Submit Update Request",
          loadingLabel: "Submitting update request…",
        }
      : isUserNew
        ? {
            title: "Review & Submit New Business Request",
            subtitle:
              "Step 5 of 5 — Review your business details before sending your request",
            mediaTitle: "Media, Visibility & Confirmation",
            loadingTitle:
              "Creating your secure new-business request…",
            loadingText:
              "Your business details and media are being securely prepared for review. Please do not refresh, close, or submit the form again.",
            submitLabel: "Submit New Business Request",
            loadingLabel:
              "Submitting new business request…",
          }
        : {
            title: "Review & Create Business",
            subtitle:
              "Step 5 of 5 — Review all business details before creation",
            mediaTitle: "Media, Visibility & Confirmation",
            loadingTitle: "Creating business…",
            loadingText:
              "Business details, services, media, and profile settings are being created. Please do not refresh, close, or submit the form again.",
            submitLabel: "Submit & Create Business",
            loadingLabel: "Creating business…",
          };

  
  useEffect(() => {
  
    async function loadPreviewLabels() {
  
      try {
  
        /* CATEGORY */
        if (data.category_id) {
  
          const categoryRes = await apiClient.get(
            "/businesses/onboarding/categories"
          );
  
          const categories =
            categoryRes.data?.data || [];
  
          const foundCategory =
            categories.find(
              (c) =>
                Number(c.id) ===
                Number(data.category_id)
            );
  
          setPreviewCategory(foundCategory || null);
        }
  
        /* SUBCATEGORIES */
        if (
          data.category_id &&
          Array.isArray(data.subcategory_ids)
        ) {
  
          const subRes =
            await apiClient.get(
              "/businesses/onboarding/subcategories",
              {
                params: {
                  category_id:
                    data.category_id,
                },
              }
            );
  
          const allSubs =
            subRes.data?.data || [];
  
          const matchedSubs =
            allSubs
              .filter((s) =>
                data.subcategory_ids.includes(s.id)
              );

          setPreviewSubcategories(matchedSubs);
        }
  
        /* SERVICES */
        if (
          Array.isArray(data.services) &&
          data.services.length > 0
        ) {
  
          const serviceRes =
            await apiClient.get(
              "/businesses/services",
              {
                params: {
                  subcategory_ids:
                    data.subcategory_ids || [],
                },
              }
            );
  
          const allServices =
            serviceRes.data?.data || [];
  
          const matchedServices =
            allServices
              .filter((s) =>
                data.services.includes(s.id)
              );

          setPreviewServices(matchedServices);
        }
  
        /* TAGS */
        if (
          Array.isArray(data.tags)
        ) {
  
          const tagRes =
            await apiClient.get(
              "/businesses/tags",
              {
                params: {
                  category_id: data.category_id,
                  service_ids: (data.services || []).join(","),
                },
              }
            );
  
          const allTags =
            tagRes.data?.data || [];
  
          const matchedTags =
            allTags
              .filter((t) =>
                data.tags.includes(t.id)
              );

          setPreviewTags(matchedTags);
        }
  
      } catch (err) {
  
        console.error(
          "Preview label loading failed",
          err
        );
  
      }
  
    }
  
    loadPreviewLabels();
  
  }, [
    mode,
    data.category_id,
    data.subcategory_ids,
    data.services,
    data.tags,
  ]);
  
  const changedFieldByLabel = {
    "Business name": "name",
    "Business category": "category_id",
    "Subcategories": "subcategory_ids",
    "Legal name": "legal_name",
    "Business type": "business_type",
    "Year established": "year_established",
    "Short description": "short_description",
    "Full description": "full_description",
    "Services offered": "services",
    "Tags": "tags",
    "Service mode": "service_mode",
    "Availability type": "availability_type",
    "Availability note": "availability_note",
    "Business hours": "availability_hours",
    "Business location (Google Maps link)": "location_map_url",
    "Service base location (Google Maps link)": "base_location_map_url",
    "Address": "address",
    "Country": "country",
    "City": "city",
    "Postal code": "postal_code",
    "Service radius (km)": "service_radius_km",
    "Phone": "phone",
    "Email": "email",
    "Website": "website",
    "Show phone number": "show_phone",
    "Show email": "show_email",
    "Instagram": "instagram_url",
    "Facebook": "facebook_url",
    "LinkedIn": "linkedin_url",
    "Twitter / X": "twitter_url",
    "Telegram": "telegram_url",
    "WhatsApp": "whatsapp_number",
  };

  const requestedFields = new Set(
    isAdminRequestEdit &&
    Array.isArray(data.update_scope?.allowed_update_fields)
      ? data.update_scope.allowed_update_fields
      : []
  );

  const ReviewItem = ({ label, ...props }) => (
    <Item
      label={wc(label)}
      changed={
        isAdminRequestEdit &&
        requestedFields.has(changedFieldByLabel[label])
      }
      {...props}
    />
  );

  return (
    <div className="admin-section">
      <h2 className="admin-title mb-1">
        {wc(previewCopy.title)}
      </h2>
      
      <p className="admin-muted mb-6">
        {mode === "admin-create-ticket" ? "Step 5 of 5 — Review all business details before creation" : mode === "admin-edit-request" ? "Step 5 of 5 — Review all business details before updating" : wc(previewCopy.subtitle)}
      </p>

      {/* ─────────────────────────
         BASIC BUSINESS INFORMATION
      ───────────────────────── */}
      <Section title={wc("Basic Business Information")}>
      
        <ReviewItem
          label="Business name"
          value={data.name}
        />
      
        <ReviewItem
          label="Business category"
          value={catalogLabel(catalogLang, "category", previewCategory) || ""}
        />
      
        <ReviewItem
          label="Subcategories"
          value={
            previewSubcategories.length > 0
              ? previewSubcategories
                  .map((item) => catalogLabel(catalogLang, "subcategory", item))
                  .join(", ")
              : null
          }
          multiline
        />
      
        <ReviewItem
          label="Legal name"
          value={data.legal_name}
        />
      
        <ReviewItem
          label="Business type"
          value={
            wc(BUSINESS_TYPE_LABELS[data.business_type]) ||
            data.business_type
          }
        />
      
        <ReviewItem
          label="Year established"
          value={data.year_established}
        />
      
        <ReviewItem
          label="Short description"
          value={data.short_description}
          multiline
        />
      
        <ReviewItem
          label="Full description"
          value={data.full_description}
          multiline
        />
      
      </Section>


      {/* ─────────────────────────
         SERVICES & TAGS
      ───────────────────────── */}
      <Section title={wc("Services & Tags")}>
      
        <ReviewItem
          label="Services offered"
          value={
            previewServices.length > 0
              ? previewServices
                  .map((item) => catalogLabel(catalogLang, "service", item))
                  .join(", ")
              : null
          }
          multiline
        />
      
        <ReviewItem
          label="Tags"
          value={
            previewTags.length > 0
              ? previewTags
                  .map((item) => catalogLabel(catalogLang, "tag", item))
                  .join(", ")
              : null
          }
          multiline
        />
      
      </Section>
      {/* ─────────────────────────
         LOCATION, AVAILABILITY & CONTACT
      ───────────────────────── */}
      <Section title={wc("Location, Availability & Contact")}>
      
        {/* Service mode */}
        <ReviewItem
          label="Service mode"
          value={
            wc(SERVICE_MODE_LABELS[data.service_mode]) ||
            data.service_mode
          }
        />
      
        {/* Availability type */}
        <ReviewItem
          label="Availability type"
          value={
            wc(AVAILABILITY_LABELS[data.availability_type]) ||
            data.availability_type
          }
        />
      
        {/* Availability note */}
        <ReviewItem
          label="Availability note"
          value={data.availability_note}
          multiline
        />
      
        {/* Business hours */}
        <ReviewItem
          label="Business hours"
          value={formatBusinessHours(data.availability_hours, wc)}
          multiline
        />
      
        {/* Business location */}
        <ReviewItem
          label="Business location (Google Maps link)"
          value={data.location_map_url}
        />
      
        {/* Base location */}
        <ReviewItem
          label="Service base location (Google Maps link)"
          value={data.base_location_map_url}
        />
      
        {/* Address */}
        <ReviewItem
          label="Address"
          value={data.address}
          multiline
        />
      
        {/* Country */}
        <ReviewItem
          label="Country"
          value={data.country}
        />
      
        {/* City */}
        <ReviewItem
          label="City"
          value={data.city}
        />
      
        {/* Postal code */}
        <ReviewItem
          label="Postal code"
          value={data.postal_code}
        />
      
        {/* Service radius */}
        <ReviewItem
          label="Service radius (km)"
          value={data.service_radius_km}
        />
      
        {/* Phone */}
        <ReviewItem
          label="Phone"
          value={data.phone}
        />
      
        {/* Email */}
        <ReviewItem
          label="Email"
          value={data.email}
        />
      
        {/* Website */}
        <ReviewItem
          label="Website"
          value={data.website}
        />
      
        {/* Show phone */}
        <ReviewItem
          label="Show phone number"
          value={
            data.show_phone === true
              ? wc("Yes")
              : data.show_phone === false
                ? wc("No")
                : null
          }
        />
      
        {/* Show email */}
        <ReviewItem
          label="Show email"
          value={
            data.show_email === true
              ? wc("Yes")
              : data.show_email === false
                ? wc("No")
                : null
          }
        />
      
        {/* Instagram */}
        <ReviewItem
          label="Instagram"
          value={data.instagram_url}
        />
      
        {/* Facebook */}
        <ReviewItem
          label="Facebook"
          value={data.facebook_url}
        />
      
        {/* LinkedIn */}
        <ReviewItem
          label="LinkedIn"
          value={data.linkedin_url}
        />
      
        {/* Twitter / X */}
        <ReviewItem
          label="Twitter / X"
          value={data.twitter_url}
        />
      
        {/* Telegram */}
        <ReviewItem
          label="Telegram"
          value={data.telegram_url}
        />
      
        {/* WhatsApp */}
        <ReviewItem
          label="WhatsApp"
          value={data.whatsapp_number}
        />
      
      </Section>
      {/* ─────────────────────────
         MEDIA, VISIBILITY & COMPLIANCE
      ───────────────────────── */}
      <Section title={wc(previewCopy.mediaTitle)}>
        {isTicketReview && (
          <TicketMediaReview
            mode={mode}
            ticketMediaReview={ticketMediaReview}
            preview={sharedTicketPreview}
            currentGallery={
              isAdminRequestEdit ? data.gallery : []
            }
          />
        )}

        {!isTicketReview && (
          <>
      
        {/* LOGO */}
        {(data.logo_url || data.logo_file) && (
          <div style={{ marginBottom: 24 }}>
      
            <strong>{wc("Business logo:")}</strong>
      
            <div
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                marginTop: 10,
              }}
            >
      
              {/* Current logo */}
              {data.logo_url && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
              
                  <div
                    style={{
                      fontSize: 12,
                      marginBottom: 6,
                      minHeight: 18,
                      color: isRemoved(
                        "logo",
                        data.logo_url,
                        data.removed_media
                      )
                        ? "#ef4444"
                        : "#64748b",
                      fontWeight: isRemoved(
                        "logo",
                        data.logo_url,
                        data.removed_media
                      )
                        ? 600
                        : 500,
                    }}
                  >
                    {isAdminTicketCreate
                      ? (
                          data.logo_file
                            ? "Requested image — will be replaced"
                            : "Requested image — will be preserved"
                        )
                      : isRemoved(
                          "logo",
                          data.logo_url,
                          data.removed_media
                        )
                        ? wc("Marked for removal")
                        : wc("Current image")}
                  </div>
              
                  <div
                    style={{
                      width: 90,
                      height: 90,
                      boxSizing: "border-box",
                      borderRadius: 10,
                      overflow: "hidden",
                      border: isRemoved(
                        "logo",
                        data.logo_url,
                        data.removed_media
                      )
                        ? "3px solid #ef4444"
                        : "1px solid #cbd5e1",
                      opacity: isRemoved(
                        "logo",
                        data.logo_url,
                        data.removed_media
                      )
                        ? 0.5
                        : 1,
                    }}
                  >
                    <LogoFrame
                      src={data.logo_url}
                      alt={wc("Current logo")}
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                </div>
              )}
      
              {/* New logo */}
              {data.logo_file && (
                <div>
      
                  <div
                    style={{
                      fontSize: 12,
                      marginBottom: 6,
                      color: "#16a34a",
                    }}
                  >
                    {isAdminTicketCreate
                      ? wc("Replacement logo")
                      : wc("New logo")}
                  </div>
      
                  <div
                    style={{
                      width: 90,
                      height: 90,
                      boxSizing: "border-box",
                      borderRadius: 10,
                      overflow: "hidden",
                      border: "2px solid #16a34a",
                    }}
                  >
                    <PreviewFileLogoFrame
                      file={data.logo_file}
                      cropConfig={
                        (isAdminEdit || mode === "admin-create")
                          ? data.logo_crop_config ?? null
                          : null
                      }
                      alt={wc("New logo")}
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                </div>
              )}
      
            </div>
          </div>
        )}
      
        {/* COVER */}
        {(data.cover_image_url || data.cover_file) && (
          <div style={{ marginBottom: 24 }}>
      
            <strong>{wc("Cover image:")}</strong>
      
            <div
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                marginTop: 10,
              }}
            >
      
              {/* Current cover */}
              {data.cover_image_url && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
              
                  <div
                    style={{
                      fontSize: 12,
                      marginBottom: 6,
                      minHeight: 18,
                      color: isRemoved(
                        "cover",
                        data.cover_image_url,
                        data.removed_media
                      )
                        ? "#ef4444"
                        : "#64748b",
                      fontWeight: isRemoved(
                        "cover",
                        data.cover_image_url,
                        data.removed_media
                      )
                        ? 600
                        : 500,
                    }}
                  >
                    {isAdminTicketCreate
                      ? (
                          data.cover_file
                            ? "Requested image — will be replaced"
                            : "Requested image — will be preserved"
                        )
                      : isRemoved(
                          "cover",
                          data.cover_image_url,
                          data.removed_media
                        )
                        ? wc("Marked for removal")
                        : wc("Current image")}
                  </div>
              
                  <img
                    src={data.cover_image_url}
                    alt={wc("Current cover")}
                    style={{
                      width: 180,
                      height: 60,
                      objectFit: "cover",
                      objectPosition: "center",
                      borderRadius: 10,
                      border: isRemoved(
                        "cover",
                        data.cover_image_url,
                        data.removed_media
                      )
                        ? "3px solid #ef4444"
                        : "1px solid #cbd5e1",
                      opacity: isRemoved(
                        "cover",
                        data.cover_image_url,
                        data.removed_media
                      )
                        ? 0.5
                        : 1,
                    }}
                  />
                </div>
              )}
      
              {/* New cover */}
              {data.cover_file && (
                <div>
      
                  <div
                    style={{
                      fontSize: 12,
                      marginBottom: 6,
                      color: "#16a34a",
                    }}
                  >
                    {isAdminTicketCreate
                      ? wc("Replacement cover")
                      : wc("New cover")}
                  </div>
      
                  <div
                    style={{
                      width: 180,
                      height: 60,
                      overflow: "hidden",
                      borderRadius: 10,
                      border: "2px solid #16a34a",
                      boxSizing: "border-box",
                    }}
                  >
                    <PreviewFileImage
                      file={data.cover_file}
                      alt={wc("New cover")}
                      style={{
                        width: "100%",
                        height: "100%",
                        ...getMediaCropStyle(
                          (isAdminEdit || mode === "admin-create")
                            ? data.cover_crop_config ?? null
                            : null
                        ),
                      }}
                    />
                  </div>
                </div>
              )}
      
            </div>
          </div>
        )}
      
        {/* GALLERY */}
        {(
          (Array.isArray(data.gallery) &&
            data.gallery.length > 0) ||
          (Array.isArray(data.gallery_files) &&
            data.gallery_files.length > 0)
        ) && (
          <div style={{ marginBottom: 24 }}>
      
            <strong>{wc("Gallery images:")}</strong>
      
            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginTop: 10,
              }}
            >
      
              {/* Existing gallery */}
              {Array.isArray(data.gallery) &&
                data.gallery.map((img, idx) => {
      
                  const removed = isRemoved(
                    "gallery",
                    img.url,
                    data.removed_media
                  );
      
                  return (
                    <div key={`existing-${idx}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", }}>
                      <div
                        style={{
                          fontSize: 11,
                          marginBottom: 6,
                          minHeight: 18,
                          color: removed
                            ? "#ef4444"
                            : "#64748b",
                          fontWeight: removed
                            ? 600
                            : 500,
                        }}
                      >
                        {isAdminTicketCreate
                          ? (
                              Array.isArray(
                                data.gallery_files
                              ) &&
                              data.gallery_files.length > 0
                                ? "Requested image — will be replaced"
                                : "Requested image — will be preserved"
                            )
                          : removed
                            ? wc("Marked for removal")
                            : wc("Current image")}
                      </div>
                      <img
                        src={img.url}
                        alt=""
                        style={{
                          width: 90,
                          height: 90,
                          objectFit: "cover",
                          borderRadius: 8,
                          border: removed
                            ? "3px solid #ef4444"
                            : "1px solid #cbd5e1",
                          opacity: removed
                            ? 0.5
                            : 1,
                        }}
                      />
                    </div>
                  );
      
                })}
      
              {/* New gallery uploads */}
              {Array.isArray(data.gallery_files) &&
                data.gallery_files.map(
                  (file, idx) => (
                    <div key={`new-${idx}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start",}}>      
                      <div
                        style={{
                          fontSize: 11,
                          marginBottom: 6,
                          color: "#16a34a",
                        }}
                      >
                        {isAdminTicketCreate
                          ? wc("Replacement image")
                          : wc("New image")}
                      </div>
      
                      <PreviewFileImage
                        file={file}
                        alt=""
                        style={{
                          width: 90,
                          height: 90,
                          objectFit: "cover",
                          borderRadius: 8,
                          border:
                            "2px solid #16a34a",
                        }}
                      />
                    </div>
                  )
                )}
      
            </div>
          </div>
        )}
      
        {/* VISIBILITY */}
        <div style={{ marginBottom: 18 }}>
      
          <strong>{wc("Visibility settings:")}</strong>
      
          <div style={{ marginTop: 8 }}>
      
            <div>
              {data.is_public
                ? wc("✓ Public profile enabled")
                : wc("✗ Public profile disabled")}
            </div>
      
            <div>
              {data.allow_reviews
                ? wc("✓ Reviews allowed")
                : wc("✗ Reviews disabled")}
            </div>
      
          </div>
        </div>
      
        {/* COMPLIANCE */}
        {!isAdminEdit && (
          <div>
            <strong>
              {isUserUpdate || isAdminRequestEdit
                ? wc("Update request confirmation:")
                : wc("Business ownership confirmation:")}
            </strong>
        
            <div style={{ marginTop: 8 }}>
              <div>
                {(isAdminRequestEdit
                  ? data.request_authorization_confirmed
                  : data.owner_confirmed)
                  ? wc("✓ Confirmation completed")
                  : wc("✗ Confirmation not completed")}
              </div>
            </div>
          </div>
        )}
      
              </>
        )}
      </Section>

      {isAdminTicketCreate && (
        <Section title="Request Authorization">
          <p
            style={{
              marginBottom: 12,
              color: "var(--text)",
              opacity: 0.8,
              lineHeight: 1.7,
            }}
          >
            This creation is permanently bound to the
            selected NEW business request.
          </p>

          <div>
            <strong>Ticket:</strong>{" "}
            <span className="font-mono">
              {normalizedTicketCode || "—"}
            </span>
          </div>

          <div style={{ marginTop: 6 }}>
            <strong>Request ID:</strong>{" "}
            {data.business_request_id || "—"}
          </div>

          <div style={{ marginTop: 14 }}>
            <strong>Requester:</strong>{" "}
            {data.requester_display_email || "—"}
          </div>

          <div style={{ marginTop: 6 }}>
            <strong>Requester User ID:</strong>{" "}
            {data.requester_user_id || "—"}
          </div>

          <p className="admin-hint mt-3">
            Requester identity is derived from the originating
            business request and cannot be changed in this wizard.
          </p>

          <p className="admin-hint mt-1">
            This requester association is provenance only and does
            not grant ownership, business-management access, or
            verified-owner status.
          </p>
        </Section>
      )}

      {isAdminRequestEdit && (
        <Section title="Request Authorization">
          <p
            style={{
              marginBottom: 12,
              color: "var(--text)",
              opacity: 0.8,
              lineHeight: 1.7,
            }}
          >
            This update is bound to the originating business
            request. Request authority cannot be changed in
            this wizard.
          </p>

          <div>
            <strong>Ticket:</strong>{" "}
            <span className="font-mono">
              {normalizedTicketCode || "—"}
            </span>
          </div>

          <div style={{ marginTop: 6 }}>
            <strong>Request ID:</strong>{" "}
            {data.business_request_id || "—"}
          </div>

          <p className="admin-hint mt-3">
            The Backend resolves the linked Business and
            validates this request again before mutation.
          </p>
        </Section>
      )}

      {requiresAdminAuthorization && (
        <Section
          title={
            isAdminCreate
              ? "Create Authorization"
              : "Direct Business Update"
          }
        >
          {isAdminCreate ? (
            <>
              <p
                style={{
                  marginBottom: 16,
                  color: "var(--text)",
                  opacity: 0.8,
                  lineHeight: 1.7,
                }}
              >
                Generic business creation is an
                admin-initiated action and requires a
                permanent administrative justification.
              </p>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="change_source_type"
                  value="admin_note"
                  checked={normalizedChangeSource === "admin_note"}
                  onChange={() =>
                    setChangeSourceType("admin_note")
                  }
                />

                <span>
                  Admin-initiated creation
                </span>
              </label>
            </>
          ) : (
            <p
              style={{
                marginBottom: 16,
                color: "var(--text)",
                opacity: 0.8,
                lineHeight: 1.7,
              }}
            >
              To update this business directly, provide
              an admin note explaining the reason for the
              changes. No ticket is required.
            </p>
          )}
      
          {isAdminCreate && (
            <div
              style={{
                marginTop: 18,
                paddingTop: 18,
                borderTop:
                  "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <label className="admin-label">
                Requesting user (optional)
              </label>

              <p className="admin-hint mt-2">
                If this business is being created on behalf
                of a specific IranConnect user, search for
                that user by email and select the account.
              </p>

              <div
                className="flex gap-2 mt-3"
                style={{
                  alignItems: "center",
                }}
              >
                <input
                  type="email"
                  className="admin-input"
                  value={requesterQuery}
                  onChange={(event) => {
                    setRequesterQuery(
                      event.target.value
                    );

                    setRequesterError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();

                      if (!requesterLoading) {
                        searchRequesterUsers();
                      }
                    }
                  }}
                  placeholder="Search user by email"
                  autoComplete="off"
                />

                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  disabled={
                    requesterLoading ||
                    !String(
                      requesterQuery || ""
                    ).trim()
                  }
                  onClick={
                    searchRequesterUsers
                  }
                >
                  {requesterLoading
                    ? "Searching..."
                    : "Search"}
                </button>
              </div>

              {requesterError && (
                <p className="text-red-500 text-sm mt-2">
                  {requesterError}
                </p>
              )}

              {requesterResults.length > 0 && (
                <div
                  className="mt-3"
                  style={{
                    display: "grid",
                    gap: 8,
                  }}
                >
                  {requesterResults.map(
                    (user) => {
                      const email =
                        user.display_email ||
                        user.email ||
                        "Unknown email";

                      return (
                        <button
                          key={user.id}
                          type="button"
                          className="admin-btn admin-btn-secondary"
                          style={{
                            justifyContent:
                              "space-between",
                            textAlign: "left",
                          }}
                          onClick={() =>
                            selectRequester(
                              user
                            )
                          }
                        >
                          <span>{email}</span>

                          <span
                            style={{
                              opacity: 0.65,
                              fontSize: 12,
                            }}
                          >
                            User #{user.id}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              )}

              {selectedRequester && (
                <div
                  className="mt-3"
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border:
                      "1px solid rgba(64,224,208,0.35)",
                  }}
                >
                  <div>
                    <strong>
                      Selected requester:
                    </strong>{" "}
                    {selectedRequester.display_email ||
                      selectedRequester.email ||
                      `User #${selectedRequester.id}`}
                  </div>

                  <div
                    style={{
                      marginTop: 4,
                      opacity: 0.7,
                      fontSize: 12,
                    }}
                  >
                    User ID:{" "}
                    {selectedRequester.id}
                  </div>

                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary mt-3"
                    onClick={clearRequester}
                  >
                    Remove requester
                  </button>
                </div>
              )}

              <p className="admin-hint mt-3">
                Requester association is provenance only.
                It does not grant business ownership,
                management access, verified-owner status,
                or claim approval.
              </p>

              <p className="admin-hint mt-1">
                Requester eligibility is validated again by
                the backend before the business is created.
              </p>
            </div>
          )}

          {(isAdminEdit || normalizedChangeSource === "admin_note") && (
            <div style={{ marginTop: 18 }}>
              <label className="admin-label">
                {isAdminCreate
                  ? "Admin note / reason for creation *"
                  : "Admin note / reason for update *"}
              </label>
      
              <textarea
                className="admin-input"
                rows={4}
                value={data.admin_note || ""}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    admin_note: event.target.value,
                  }))
                }
                placeholder={
                  isAdminCreate
                    ? "Explain why this direct administrative creation is being made."
                    : "Explain why this direct administrative update is being made."
                }
              />
      
              <p className="admin-hint mt-2">
                This note will be permanently stored in the business change audit.
              </p>
            </div>
          )}
      
          {!isValidAdminAuthorization && (
            <p className="text-red-500 text-sm mt-4">
              {isAdminEdit
                ? "An admin note is required to update this business."
                : "Select admin-initiated creation and provide a reason before submitting."}
            </p>
          )}
        </Section>
      )}

      {loading && (
        <div
          style={{
            marginTop: 24,
            marginBottom: 10,
            padding: "14px 16px",
            borderRadius: 12,
            background: "rgba(64,224,208,0.12)",
            border: "1px solid rgba(64,224,208,0.45)",
            color: "var(--text)",
            fontWeight: 500,
            lineHeight: 1.7,
          }}
        >
          <strong>{wc(previewCopy.loadingTitle)}</strong>

          <div style={{ marginTop: 4 }}>
            {wc(previewCopy.loadingText)}
          </div>
        </div>
      )}

      {submitMessage && (

        <div
          style={{
            marginTop: 24,
            marginBottom: 10,
            padding: "14px 16px",
            borderRadius: 12,
            background:
              submitError
                ? "rgba(239,68,68,0.12)"
                : "rgba(34,197,94,0.12)",
            border:
              submitError
                ? "1px solid rgba(239,68,68,0.35)"
                : "1px solid rgba(34,197,94,0.35)",
            color:
              submitError
                ? "#dc2626"
                : "#15803d",
            fontWeight: 500,
            lineHeight: 1.6,
          }}
        >
      
          <div>
            {submitError ? "❌ " : "✅ "}
            {wc.feedback(submitMessage)}
          </div>
      
          {!submitError && ticketCode && (
            <div
              style={{
                marginTop: 8,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {wc("Ticket Code:")} {wc.fa ? <bdi dir="ltr">{ticketCode}</bdi> : ticketCode}
            </div>
          )}
      
        </div>
      
      )}

      {/* ─────────────────────────
         ACTIONS
      ───────────────────────── */}
      <div className="flex justify-between mt-8">
        <button
          className="admin-btn admin-btn-secondary"
          onClick={onBack}
        >
          {wc("Back")}
        </button>

        <button
          className="admin-btn admin-btn-primary"
          onClick={handleFinalSubmit}
          disabled={isSubmitDisabled}
          style={
            isSubmitDisabled
              ? {
                  opacity: 0.5,
                  cursor: "not-allowed",
                  boxShadow: "none",
                }
              : undefined
          }
        >
          {loading
            ? wc(previewCopy.loadingLabel)
            : wc(previewCopy.submitLabel)}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────
   Helper Components
───────────────────────── */
function Section({ title, children }) {
  return (
    <div
      style={{
        paddingBottom: 28,
        marginBottom: 28,
        borderBottom: "1px solid var(--border-color, rgba(148, 163, 184, 0.35))",
        paddingTop: 4,
      }}
    >
      <h3
        style={{
          fontSize: 22,
          fontWeight: 700,
          marginBottom: 18,
          color: "var(--text)",
        }}
      >
        {title}
      </h3>

      <div
        style={{
          display: "grid",
          gap: 10,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Item({ label, value, multiline, changed = false }) {
  const wc = useWizardCopy();

  if (
    !changed &&
    (
      value === undefined ||
      value === null ||
      value === ""
    )
  ) {
    return null;
  }

  const displayValue =
    value === undefined ||
    value === null ||
    value === ""
      ? "—"
      : value;

  const wizardDisplay = wc.fa && typeof displayValue === "string"
    ? <bdi dir="auto">{displayValue}</bdi>
    : displayValue;

  return (
    <div>
      <strong>{label}:</strong>{" "}
      {changed && (
        <span
          className="ml-2 font-semibold text-red-600"
          aria-label="Changed field"
        >
          Changed
        </span>
      )}
      {" "}

      {multiline ? (
        <div
          style={{
            whiteSpace: "pre-line",
            marginTop: 4,
          }}
        >
          {wizardDisplay}
        </div>
      ) : (
        <span>{wizardDisplay}</span>
      )}
    </div>
  );
}
