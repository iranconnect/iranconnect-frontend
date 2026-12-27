import { catalogLabel } from "../../locales/catalog";
import { usePageCopy } from "../../locales/pageCopy";
import { formatPublicRating } from "../../utils/formatPublicRating.js";
//frontend/components/business/BusinessHero.jsx
import { useEffect, useMemo, useState } from "react";
import { Phone, Globe, Pencil } from "lucide-react";
import SocialBrandIcon from "./contact/SocialBrandIcon";
import LogoFrame from "./LogoFrame";
import BusinessMediaCropEditor from "./BusinessMediaCropEditor";
import apiClient from "../../utils/apiClient";
import { getMediaCropStyle } from "../../utils/businessMediaCropStyle";

function toPlainText(value) {
  if (!value) return "";

  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function BusinessHero({
  biz,
  contactModel,
  isLoggedIn,
  primaryCTARef,
  canCheckOwner = false,
  adminMediaEntry = false,
}) {
  const { ui, lang } = usePageCopy();
  const [ownedBusiness, setOwnedBusiness] = useState(null);
  const [adminCropBusiness, setAdminCropBusiness] = useState(null);
  const [cropTarget, setCropTarget] = useState(null);
  const [cropSaving, setCropSaving] = useState(false);
  const [cropError, setCropError] = useState("");
  const [cropNotice, setCropNotice] = useState("");
  const [cropQuota, setCropQuota] = useState(null);
  const [cropQuotaLoading, setCropQuotaLoading] = useState(false);
  const [cropQuotaRetry, setCropQuotaRetry] = useState(0);
  const [cropSuccess, setCropSuccess] = useState(false);
  const [cropLimitDialog, setCropLimitDialog] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  const [displayCrop, setDisplayCrop] = useState({
    logo: biz.logo_crop_config ?? null,
    cover: biz.cover_crop_config ?? null,
  });

  // Stable signatures track crop values, not object references.
  const logoCropSignature = JSON.stringify(
    biz.logo_crop_config ?? null
  );
  const coverCropSignature = JSON.stringify(
    biz.cover_crop_config ?? null
  );

  useEffect(() => {
    setDisplayCrop({
      logo: biz.logo_crop_config ?? null,
      cover: biz.cover_crop_config ?? null,
    });
  }, [
    biz.id,
    biz.logo_url,
    biz.cover_image_url,
    logoCropSignature,
    coverCropSignature,
  ]);

  useEffect(() => {
    setCoverFailed(false);
    setCropTarget(null);
  }, [biz.id, biz.logo_url, biz.cover_image_url]);

  useEffect(() => {
    let active = true;
    setOwnedBusiness(null);

    if (!canCheckOwner || !biz.id) return undefined;

    apiClient.get("/owner/me/businesses", {
      withCredentials: true,
    }).then((response) => {
      if (!active) return;
      const owned = (response.data?.rows || []).find(
        (item) =>
          Number(item.id) === Number(biz.id) &&
          item.is_deleted !== true
      );
      setOwnedBusiness(owned || null);
    }).catch(() => {
      if (active) setOwnedBusiness(null);
    });

    return () => { active = false; };
  }, [canCheckOwner, biz.id]);

  useEffect(() => {
    let active = true;
    setAdminCropBusiness(null);

    if (!adminMediaEntry || !biz.id) return undefined;

    apiClient.get(
      `/admin/businesses/${biz.id}/prefill-v2`,
      { withCredentials: true }
    ).then((response) => {
      if (!active) return;
      const item = response.data;
      setAdminCropBusiness(
        Number(item?.id) === Number(biz.id) &&
        item?.is_deleted !== true
          ? item
          : null
      );
    }).catch(() => {
      if (active) setAdminCropBusiness(null);
    });

    return () => { active = false; };
  }, [adminMediaEntry, biz.id]);

  useEffect(() => {
    if (!cropTarget || !cropSuccess) return undefined;

    const timer = setTimeout(() => {
      setCropTarget(null);
      setCropSuccess(false);
      setCropNotice("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [cropTarget, cropSuccess]);

  useEffect(() => {
    if (!cropTarget) return undefined;

    let active = true;
    setCropQuotaLoading(true);
    setCropQuota(null);
    setCropError("");

    const url = adminMediaEntry
      ? `/admin/businesses/${biz.id}/media-crop/quota`
      : `/owner/businesses/${biz.id}/media-crop/quota`;

    apiClient.get(url, { withCredentials: true })
      .then((response) => {
        if (active) setCropQuota(response.data);
      })
      .catch((error) => {
        if (active) {
          setCropError(
            error.response?.data?.error ||
            "Unable to check image adjustment quota."
          );
        }
      })
      .finally(() => {
        if (active) setCropQuotaLoading(false);
      });

    return () => { active = false; };
  }, [cropTarget, adminMediaEntry, biz.id, cropQuotaRetry]);

  function openCrop(role) {
    const owned = adminMediaEntry
      ? adminCropBusiness
      : ownedBusiness;
    const sourcePublicId =
      role === "logo"
        ? owned?.logo_public_id
        : owned?.cover_public_id;
    const src =
      role === "logo" ? biz.logo_url : biz.cover_image_url;

    // Public profile and owner listing must refer to
    // the same approved source before editing.
    const ownedUrl =
      role === "logo" ? owned?.logo_url : owned?.cover_image_url;

    if (!sourcePublicId || !src || ownedUrl !== src) {
      setCropError("Image details have changed. Reload the profile.");
      return;
    }

    setCropError("");
    setCropNotice("");
    setCropSuccess(false);
    setCropLimitDialog(false);
    setCropQuota(null);
    setCropTarget({ role, src, sourcePublicId });
  }

  async function saveCrop(config) {
    if (
      !cropTarget ||
      !(adminMediaEntry ? adminCropBusiness : ownedBusiness) ||
      cropSaving ||
      cropSuccess ||
      cropQuotaLoading ||
      !cropQuota ||
      cropQuota.remaining_saves <= 0
    ) return;

    const { role, sourcePublicId } = cropTarget;
    setCropSaving(true);
    setCropError("");

    try {
      const response = await apiClient.put(
        adminMediaEntry
          ? `/admin/businesses/${biz.id}/media-crop/${role}`
          : `/owner/businesses/${biz.id}/media-crop/${role}`,
        {
          source_public_id: sourcePublicId,
          crop_config: config,
        },
        { withCredentials: true }
      );

      const saved = response.data?.crop_config || config;
      setDisplayCrop((previous) => ({
        ...previous,
        [role]: saved,
      }));
      setCropQuota((previous) => ({
        ...(previous || {}),
        remaining_saves: response.data?.remaining_saves ?? 0,
      }));
      setCropSuccess(true);
      setCropNotice("Image display settings saved successfully.");
    } catch (error) {
      const data = error.response?.data;
      if (data?.code === "MEDIA_CROP_RATE_LIMITED") {
        setCropQuota((previous) => ({
          ...(previous || {}),
          remaining_saves: 0,
          retry_after_seconds: data.retry_after_seconds ?? null,
        }));
        setCropLimitDialog(true);
        setCropError("");
      } else {
        setCropError(
          data?.error || "Unable to save image display settings."
        );
      }
    } finally {
      setCropSaving(false);
    }
  }

  const editableBusiness = adminMediaEntry
    ? adminCropBusiness
    : ownedBusiness;

  const canEditLogo =
    Boolean(editableBusiness?.logo_public_id) &&
    editableBusiness?.logo_url === biz.logo_url &&
    Boolean(biz.logo_url);

  const canEditCover =
    Boolean(editableBusiness?.cover_public_id) &&
    editableBusiness?.cover_image_url === biz.cover_image_url &&
    Boolean(biz.cover_image_url);

  const fallbackLogo = "/logo-light.png";

  const fallbackCover =
    "/images/iranconnect-default-business-cover.webp";

  const coverImage =
    biz.cover_image_url || fallbackCover;

  const subcategoryLabel = useMemo(() => {
    const relationSubcategories = Array.isArray(biz.subcategories)
      ? biz.subcategories
          .map((item) => catalogLabel(lang, "subcategory", item))
          .filter(Boolean)
          .slice(0, 2)
      : [];

    if (relationSubcategories.length > 0) {
      return relationSubcategories.join(", ");
    }

    return catalogLabel(lang, "subcategory", biz.sub_category, biz.subcategory_id) || null;
  }, [biz.subcategories, biz.sub_category, biz.subcategory_id, lang]);

  const shortDescription = toPlainText(
    biz.short_description
  );

  const reviewCount = Number(biz.review_count || 0);
  const averageRating = Number(biz.avg_rating);

  const hasApprovedRating =
    reviewCount > 0 &&
    Number.isFinite(averageRating) &&
    averageRating > 0;

  return (
    <section className="card mt-6">
      <div className="w-full aspect-[3/1] relative overflow-hidden rounded">
        <img
          src={coverImage}
          alt={ui("Cover image for {0}", biz.name)}
          className="w-full h-full object-cover"
          style={getMediaCropStyle(
            biz.cover_image_url && !coverFailed
              ? displayCrop.cover
              : null
          )}
          onError={(event) => {
            event.currentTarget.onerror = null;
            setCoverFailed(true);
            event.currentTarget.src = fallbackCover;
          }}
        />
        {canEditCover && (
          <button
            type="button"
            onClick={() => openCrop("cover")}
            aria-label={ui("Adjust cover image")}
            title={ui("Adjust cover image")}
            className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2 text-navy shadow-md hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <Pencil size={17} />
          </button>
        )}
      </div>

      {!cropTarget && cropError && (
        <p role="alert" className="px-4 pt-3 text-sm text-red-600">
          {ui.feedback(cropError)}
        </p>
      )}
      {cropTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ui("Adjust business image")}
            className="mx-auto my-6 w-full max-w-2xl"
          >
            <BusinessMediaCropEditor
              key={`${biz.id}-${cropTarget.role}`}
              src={cropTarget.src}
              mediaRole={cropTarget.role}
              initialConfig={displayCrop[cropTarget.role]}
              saving={cropSaving}
              saveDisabled={
                cropQuotaLoading ||
                !cropQuota ||
                cropQuota.remaining_saves <= 0 ||
                cropSuccess
              }
              statusNotice={cropSuccess ? ui.feedback(cropNotice) : ""}
              errorNotice={cropQuota ? ui.feedback(cropError) : ""}
              onRetryQuota={() => setCropQuotaRetry((value) => value + 1)}
              quotaNotice={
                cropQuotaLoading
                  ? ui("Checking your available image adjustments...")
                  : cropQuota?.remaining_saves === 0
                    ? ui("Your five image adjustments for this business have been used in the last 24 hours.")
                    : !cropQuota
                      ? ui(cropError) || ui("Unable to confirm the remaining quota.")
                      : ""
              }
              onSave={saveCrop}
              onCancel={() => {
                if (!cropSaving) {
                  setCropTarget(null);
                  setCropSuccess(false);
                }
              }}
            />
            {cropLimitDialog && (
              <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="crop-limit-title"
                  aria-describedby="crop-limit-description"
                  className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
                  onKeyDown={(event) => {
                    if (event.key === "Tab") {
                      event.preventDefault();
                      event.currentTarget.querySelector("button")?.focus();
                    }
                  }}
                >
                  <h2 id="crop-limit-title" className="text-lg font-semibold text-red-700">
                    {ui("Crop adjustment limit reached")}
                  </h2>
                  <p id="crop-limit-description" className="mt-3 text-sm text-slate-700">
                    {ui("You have used all five image adjustments for this business in the last 24 hours. Please try again later.")}
                  </p>
                  <button
                    type="button"
                    autoFocus
                    className="mt-5 rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white"
                    onClick={() => {
                      setCropLimitDialog(false);
                      setCropTarget(null);
                      setCropError("");
                      setCropSuccess(false);
                    }}
                  >
                    {ui("OK")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="pb-6 md:pb-8 pt-14 md:pt-24 relative space-y-4">
        <div className="absolute -top-8 left-6 md:-top-14 md:left-8">
          {canEditLogo && (
            <button
              type="button"
              onClick={() => openCrop("logo")}
              aria-label={ui("Adjust logo")}
              title={ui("Adjust logo")}
              className="absolute -right-2 -top-2 z-20 rounded-full bg-white p-2 text-navy shadow-md hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-500"
            >
              <Pencil size={15} />
            </button>
          )}
          <LogoFrame
            src={biz.logo_url || fallbackLogo}
            fallbackSrc={fallbackLogo}
            cropConfig={displayCrop.logo}
            alt={ui("{0} logo", biz.name)}
            className="w-20 h-20 md:w-28 md:h-28 shadow"
          />
        </div>

        <div className="space-y-2 max-w-full">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <bdi dir="auto"><bdi dir="auto">{biz.name}</bdi></bdi>

            {biz.owner_verified && (
              <span
                className="ml-2 text-turquoise text-xl md:text-2xl align-middle"
                title={ui("Verified business owner")}
                aria-label={ui("Verified business owner")}
                role="img"
              >
                🎖️
              </span>
            )}
          </h1>

          <p className="text-sm text-justify-pro">
            {[
              catalogLabel(lang, "category", biz.category, biz.category_id),
              subcategoryLabel,
              [biz.city, biz.country]
                .filter(Boolean)
                .join(", "),
            ]
              .filter(Boolean)
              .join(" • ")}
          </p>

          {shortDescription && (
            <p className="text-sm text-justify-pro">
              <bdi dir="auto">{shortDescription}</bdi>
            </p>
          )}

          {hasApprovedRating && (
            <p className="text-lg font-medium">
              ⭐ {formatPublicRating(
                averageRating
              )}{" "}
              ({reviewCount}{" "}
              {reviewCount === 1 ? ui("review") : ui("reviews")})
            </p>
          )}
        </div>

        {isLoggedIn &&
          (contactModel.phone.available ||
            contactModel.whatsapp.available ||
            contactModel.website.available) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {(contactModel.phone.available ||
              contactModel.whatsapp.available) && (
              <div
                ref={primaryCTARef}
                data-hero-primary-cta
                className="flex flex-wrap gap-3"
              >
                {contactModel.phone.available && (
                  <a
                    href={contactModel.phone.href}
                    className="btn-primary !w-auto flex items-center gap-2 text-sm px-4 py-2"
                  >
                    <Phone size={16} />
                    {ui("Call")}
                  </a>
                )}

                {contactModel.whatsapp.available && (
                  <a
                    href={contactModel.whatsapp.href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary !w-auto flex items-center gap-2 text-sm px-4 py-2"
                  >
                    <SocialBrandIcon
                      platform="whatsapp"
                      size={16}
                    />
                    {ui("WhatsApp")}
                  </a>
                )}
              </div>
            )}

            {contactModel.website.available && (
              <a
                href={contactModel.website.href}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost !w-auto flex items-center gap-2 text-sm px-4 py-2"
              >
                <Globe size={16} />
                {ui("Website")}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
