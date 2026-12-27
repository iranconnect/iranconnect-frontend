//components/admin/BusinessWizard/index.jsx
import { WizardScope } from "../../../locales/wizardCopy";
import { useEffect, useState } from "react";
import StepBasicInfo from "./StepBasicInfo";
import StepServicesTags from "./StepServicesTags";
import StepLocationContact from "./StepLocationContact";
import StepMediaReview from "./StepMediaReview";
import StepPreviewSubmit from "./StepPreviewSubmit";
import DuplicateModal from "../DuplicateModal";
import apiClient from "../../../utils/apiClient";
import useTicketMediaPreview from "./useTicketMediaPreview";

const STEPS = [
  "basic",
  "services",
  "location",
  "review",
  "preview",
];

export default function BusinessWizard({
  mode = "admin-create",
  initialData = null,
  ticketMediaReview = null,
  onSubmit: externalSubmit = null,
  onSubmissionSuccess = null,
}) {
  const [step, setStep] = useState(0);
  const [duplicate, setDuplicate] = useState(null);
  const [loading, setLoading] = useState(false);

  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState(false);
  const [ticketCode, setTicketCode] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [rejectOpen, setRejectOpen] =
    useState(false);

  const [rejectNote, setRejectNote] =
    useState("");

  const [rejectError, setRejectError] =
    useState("");

  const [rejectLoading, setRejectLoading] =
    useState(false);

  const defaultData = {
    name: "",
    category_id: "",
    subcategory_ids: [],
  
    legal_name: "",
    business_type: "",
    year_established: "",
  
    short_description: "",
    full_description: "",
  
    services: [],
    tags: [],
  
    service_mode: "",
    availability_type: "",
    availability_note: "",
    availability_hours: null,
  
    country: "",
    country_code: "",
    city: "",
    address: "",
    postal_code: "",
  
    location_map_url: "",
    base_location_map_url: "",
  
    service_radius_km: "",
  
    phone: "",
    email: "",
    website: "",
  
    show_phone: true,
    show_email: true,
  
    instagram_url: "",
    facebook_url: "",
    linkedin_url: "",
    twitter_url: "",
    telegram_url: "",
    whatsapp_number: "",
  
    is_public: true,
    allow_reviews: true,
  
    logo_file: null,
    cover_file: null,
    gallery_files: [],
  
    // EXISTING MEDIA
    logo_url: "",
    cover_image_url: "",
    gallery: [],
  
    // REMOVE SYSTEM
    removed_media: {
      logo: [],
      cover: [],
      gallery: [],
    },
  
    force_create: false,

    // ADMIN EDIT AUTHORIZATION
    change_source_type: "",
    ticket_code: "",
    admin_note: "",

    /*
     * PLR-SUP-REQ-01
     * Optional manual requester intent for Direct Admin Create.
     *
     * Backend validates this users.id again before persisting
     * canonical requested_by_user_id provenance.
     */
    requester_user_id: null,

    /*
     * Frontend-only display metadata for the selected requester.
     * Never submitted to the Backend.
     */
    requester_display_email: "",
  };
  
  const [data, setData] = useState(() => ({
    ...defaultData,
    ...(initialData || {}),
  }));

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  
  }, [step]);

  useEffect(() => {
    if (!initialData) return;
  
    setData((prev) => ({
      ...prev,
      ...initialData,
    }));
  }, [initialData]);

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  const isAdminRequestWorkflow =
    mode === "admin-create-ticket" ||
    mode === "admin-edit-request";

  /*
   * B-05 — Shared, request-bound, display-only media.
   * The hook remains mounted across Wizard steps.
   */
  const ticketPreview = useTicketMediaPreview(
    mode,
    ticketMediaReview
  );

  const ticketMediaReady =
    !isAdminRequestWorkflow ||
    (
      ticketPreview.verified === true &&
      ticketPreview.ticketId === ticketMediaReview?.ticketId
    );

  /*
   * PLR-SUP-REQ-01 / F04
   *
   * Backend-provided update_scope is the sole authority for
   * request-bound Admin field editability.
   *
   * Other wizard modes retain their existing edit behavior.
   */
  const isRequestBoundEdit =
    mode === "admin-edit-request";

  const allowedUpdateFields =
    new Set(
      Array.isArray(
        data?.update_scope?.allowed_update_fields
      )
        ? data.update_scope.allowed_update_fields
        : []
    );

  const isRequestedField = (field) =>
    isRequestBoundEdit && allowedUpdateFields.has(field);

  const canEditField = () => !isAdminRequestWorkflow;

  /*
   * PLR-SUP-REQ-01 / F04
   *
   * Request-bound media mutation authority is derived only
   * from Backend-provided update_scope.
   *
   * Non-request-bound modes retain their existing behavior.
   */
  const allowedMediaOperations =
    data?.update_scope?.allowed_media_operations &&
    typeof data.update_scope.allowed_media_operations === "object"
      ? data.update_scope.allowed_media_operations
      : {};

  const canEditMedia = () => !isAdminRequestWorkflow;

  // Prevent child components from changing reviewed ticket data.
  // Parent-owned initial hydration remains unchanged.
  const reviewSetData = isAdminRequestWorkflow
    ? () => {}
    : setData;

  async function rejectTicketRequest() {
    if (!isAdminRequestWorkflow) {
      return;
    }

    const requestId =
      Number(data.business_request_id);

    if (
      !Number.isInteger(requestId) ||
      requestId <= 0
    ) {
      setRejectError(
        "Invalid business request context."
      );
      return;
    }

    const note =
      String(rejectNote || "").trim();

    if (!note) {
      setRejectError(
        "Admin note is required."
      );
      return;
    }

    setRejectLoading(true);
    setRejectError("");

    try {
      await apiClient.put(
        `/admin/requests/${requestId}/status`,
        {
          status: "rejected",
          admin_note: note,
        },
        {
          withCredentials: true,
          headers: {
            "x-iranconnect-admin": "1",
          },
        }
      );

      window.dispatchEvent(
        new Event(
          "iranconnect:business-request-changed"
        )
      );

      window.location.href =
        "/admin/requests";
    } catch (err) {
      setRejectError(
        err?.response?.data?.error ||
        "Unable to reject this request."
      );
    } finally {
      setRejectLoading(false);
    }
  }

  async function submit(submitData = data) {
    if (!ticketMediaReady) {
      setSubmitError(true);
      setSubmitMessage(
        "Ticket media verification is required before fulfillment."
      );
      return;
    }
    if (externalSubmit) {
      setSubmitMessage("");
      setSubmitError(false);
      setTicketCode("");
      setSubmitSuccess(false);
      setLoading(true);
  
      try {
        const res = await externalSubmit(submitData);
  
        if (
          mode === "user-update" ||
          mode === "user-new"
        ) {
          const isNewBusinessRequest =
            mode === "user-new";
        
          setSubmitError(false);
        
          setSubmitMessage(
            isNewBusinessRequest
              ? "Your new business request has been submitted successfully. Our team will review it before it is published."
              : "Your update request has been submitted successfully. Your secure media archive has been created."
          );
        
          setTicketCode(
            res?.data?.ticket_code || ""
          );
        
          setSubmitSuccess(true);
        
          if (typeof onSubmissionSuccess === "function") {
            window.setTimeout(() => {
              onSubmissionSuccess({
                ticketCode: res?.data?.ticket_code || "",
              });
            }, 3500);
          }
        }
        
        if (
          mode === "admin-edit" ||
          mode === "admin-edit-request"
        ) {
          const isRequestBoundUpdate =
            mode === "admin-edit-request";

          setSubmitError(false);
        
          setSubmitMessage(
            isRequestBoundUpdate
              ? "Business update completed successfully. The request was automatically approved and closed."
              : "Business updated successfully. Redirecting to businesses..."
          );
        
          setTicketCode("");
          setSubmitSuccess(true);
        
          if (typeof onSubmissionSuccess === "function") {
            onSubmissionSuccess({
              businessId: res?.data?.business_id || null,
              slug: res?.data?.slug || "",
            });
          }
        }
  
        return res;
      } catch (err) {
        
  
        const status = err?.response?.status;

        if (
          process.env.NODE_ENV !== "production" &&
          (!status || status >= 500)
        ) {
          console.error(
            "Business wizard external submit failed",
            err
          );
        }
  
        const serverMessage =
          err?.response?.data?.error ||
          err?.response?.data?.message;
  
        setSubmitError(true);
  
        if (status === 409) {
          if (mode === "admin-edit") {
            setDuplicate(err.response?.data || null);
            return;
          }
        
          setSubmitMessage(
            serverMessage ||
            "You already have a pending request for this business."
          );
        
          return;
        }
  
        if (status === 429) {
          setSubmitMessage(
            serverMessage ||
            "You recently submitted a similar request. Please wait before submitting again."
          );
  
          return;
        }
  
        if (status === 403) {
          setSubmitMessage(
            serverMessage ||
            "You do not have permission to perform this action."
          );
  
          return;
        }
  
        if (status === 400) {
          setSubmitMessage(
            serverMessage ||
            "Some submitted data is invalid."
          );
  
          return;
        }
  
        if (status >= 500) {
          setSubmitMessage(
            serverMessage ||
            "The request could not be completed. Please try again later."
          );
  
          return;
        }
  
        setSubmitMessage(
          serverMessage ||
          "Something went wrong while submitting your request."
        );
      } finally {
        setLoading(false);
      }
  
      return;
    }
  
    setSubmitMessage("");
    setSubmitError(false);
    setTicketCode("");
    setSubmitSuccess(false);
  
    setLoading(true);
  
    try {
      const cleanedData = {
        ...data,

        /*
         * PLR-SUP-REQ-01 / F04
         *
         * A request-bound UPDATE must not mutate locked
         * availability_hours merely because availability_type
         * changes the normal wizard normalization behavior.
         */
        availability_hours:
          mode === "admin-edit-request" &&
          !canEditField("availability_hours")
            ? data.availability_hours
            : data.availability_type === "business_hours"
              ? data.availability_hours
              : null,
      };

      /*
       * PLR-SUP-REQ-01
       * Frontend-only / read-only Admin metadata must never
       * cross the business mutation submission boundary.
       *
       * - requester_display_email: presentation only
       * - provenance: Admin read-only traceability metadata
       * - update_scope: Backend-derived authorization metadata
       */
      delete cleanedData.requester_display_email;
      delete cleanedData.provenance;
      delete cleanedData.update_scope;

      /*
       * F15-20A — Ticket media displayed in the wizard is
       * presentation-only context.
       *
       * Request-bound business creation must resolve immutable
       * business_request_assets server-side from the request ID.
       * Never send archived media URLs back as authoritative
       * business media input.
       */
      if (mode === "admin-create-ticket") {
        /*
         * PLR-SUP-REQ-01
         * Request-bound requester identity is server-authoritative.
         *
         * Even though request-derived requester context is visible
         * in the wizard, it must never be sent back as an override.
         */
        delete cleanedData.requester_user_id;
        delete cleanedData.requester_display_email;

        delete cleanedData.logo_url;
        delete cleanedData.cover_image_url;
        delete cleanedData.gallery;
        delete cleanedData.logo;
        delete cleanedData.cover;
        delete cleanedData.removed_media;
      }
  
      const form = new FormData();
  
      Object.entries(cleanedData).forEach(([k, v]) => {
        if (k === "gallery_files" && Array.isArray(v)) {
          v.forEach((file) => {
            form.append("gallery_files", file);
          });
          return;
        }
  
        if (k === "logo_file" || k === "cover_file") {
          if (v) form.append(k, v);
          return;
        }
  
        if (Array.isArray(v)) {
          form.append(k, JSON.stringify(v));
          return;
        }
  
        if (typeof v === "object" && v !== null) {
          form.append(k, JSON.stringify(v));
          return;
        }
  
        if (v !== null && v !== undefined) {
          form.append(k, v);
        }
      });
  
      const endpoint =
        mode === "user-update"
          ? "/requests"
          : mode === "admin-create-ticket"
            ? `/admin/businesses/requests/${data.business_request_id}/create-v2`
            : "/admin/businesses/create-v2";
      
      const res = await apiClient.post(
        endpoint,
        form,
        {
          timeout: 120000,
        }
      );
  
      if (mode === "user-update") {

        setSubmitError(false);
      
        setSubmitMessage(
          "Business update request submitted successfully."
        );
      
        setTicketCode(
          res?.data?.ticket_code || ""
        );
        setSubmitSuccess(true);

            
        return;
      }
      
      const createdSlug = res?.data?.slug;
      
      if (!createdSlug) {
        throw new Error(
          "Business created but slug was not returned."
        );
      }

      if (mode === "admin-create-ticket") {
        setSubmitError(false);

        setSubmitMessage(
          "Business created successfully. The request was automatically approved and closed."
        );

        setSubmitSuccess(true);

        window.setTimeout(() => {
          window.location.href =
            "/admin/requests";
        }, 1800);

        return;
      }
      
      window.location.href =
        `/business/${createdSlug}`;
  
    } catch (err) {

      if (process.env.NODE_ENV !== "production") {
        console.error(
          "Business wizard submit failed",
          err
        );
      }
    
      const status =
        err?.response?.status;
    
      const serverMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message;
    
      // ====================================
      // DUPLICATE
      // ====================================
      if (status === 409) {
    
        setDuplicate(
          err.response.data
        );
    
        return;
      }
    
      // ====================================
      // RATE LIMIT
      // ====================================
      if (status === 429) {
    
        setSubmitError(true);
        
        setSubmitMessage(
          serverMessage ||
          "You recently submitted a similar request. Please wait before submitting again."
        );
    
        return;
      }
    
      // ====================================
      // FORBIDDEN
      // ====================================
      if (status === 403) {
    
        setSubmitError(true);
        
        setSubmitMessage(
          serverMessage ||
          "You do not have permission to perform this action."
        );
    
        return;
      }
    
      // ====================================
      // VALIDATION
      // ====================================
      if (status === 400) {
    
        setSubmitError(true);
        
        setSubmitMessage(
          serverMessage ||
          "Some submitted data is invalid."
        );
    
        return;
      }
    
      // ====================================
      // SERVER ERROR
      // ====================================
      if (status >= 500) {
    
        setSubmitError(true);
        
        setSubmitMessage(
          serverMessage ||
          "Server error. Please try again later."
        );
    
        return;
      }
    
      // ====================================
      // FALLBACK
      // ====================================
      setSubmitError(true);
      
      setSubmitMessage(
        serverMessage ||
        "Something went wrong while submitting."
      );
    
    } finally {
      setLoading(false);
    }
  }

  return (
    <WizardScope mode={mode}>
      {isAdminRequestWorkflow && (
        <div className="admin-card mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold">
                Ticket review workflow
              </div>

              <div className="admin-hint mt-1">
                Reject the request at any step if the submitted
                information cannot be accepted.
              </div>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              disabled={
                loading ||
                rejectLoading
              }
              onClick={() => {
                setRejectOpen(true);
                setRejectNote("");
                setRejectError("");
              }}
            >
              Reject Request
            </button>
          </div>
        </div>
      )}

      {step === 0 && (
        <StepBasicInfo
          data={data}
          setData={reviewSetData}
          onNext={next}
          mode={mode}
          initialData={initialData}
          canEditField={canEditField}
          isRequestedField={isRequestedField}
        />
      )}

      {step === 1 && (
        <StepServicesTags
          data={data}
          setData={reviewSetData}
          onNext={next}
          onBack={back}
          mode={mode}
          canEditField={canEditField}
          isRequestedField={isRequestedField}
        />
      )}

      {step === 2 && (
        <StepLocationContact
          data={data}
          setData={reviewSetData}
          onNext={next}
          onBack={back}
          mode={mode}
          canEditField={canEditField}
          isRequestedField={isRequestedField}
        />
      )}

      {step === 3 && (
        <StepMediaReview
          data={data}
          setData={reviewSetData}
          onBack={back}
          onNext={next}
          mode={mode}
          canEditMedia={canEditMedia}
          canEditField={canEditField}
          isRequestedField={isRequestedField}
          ticketMediaReview={ticketMediaReview}
          sharedTicketPreview={ticketPreview}
        />
      )}

      {step === 4 && (
        <StepPreviewSubmit
          data={data}
          setData={reviewSetData}
          onBack={back}
          onSubmit={submit}
          loading={loading}
          mode={mode}
          ticketMediaReview={ticketMediaReview}
          sharedTicketPreview={ticketPreview}
          ticketMediaReady={ticketMediaReady}
          submitMessage={submitMessage}
          submitError={submitError}
          ticketCode={ticketCode}
          submitSuccess={submitSuccess}
        />
      )}


      {rejectOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => {
            if (!rejectLoading) {
              setRejectOpen(false);
            }
          }}
        >
          <div
            className="admin-card w-full max-w-lg"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h3 className="admin-title">
              Reject Business Request
            </h3>

            <p className="admin-hint mt-2">
              Add an administrative note explaining why this
              request is being rejected.
            </p>

            <textarea
              className="admin-input min-h-[120px] mt-4"
              value={rejectNote}
              disabled={rejectLoading}
              placeholder="Enter admin note..."
              onChange={(event) => {
                setRejectNote(
                  event.target.value
                );
                setRejectError("");
              }}
            />

            {rejectError && (
              <p className="admin-error mt-3">
                {rejectError}
              </p>
            )}

            <div className="flex justify-end gap-3 mt-5">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                disabled={rejectLoading}
                onClick={() => {
                  setRejectOpen(false);
                  setRejectNote("");
                  setRejectError("");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-btn admin-btn-primary bg-red-600 hover:bg-red-700 text-white"
                disabled={rejectLoading}
                onClick={rejectTicketRequest}
              >
                {rejectLoading
                  ? "Rejecting..."
                  : "Reject Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {duplicate && (
        <DuplicateModal
          data={duplicate}
          mode={mode}
          onCancel={() => setDuplicate(null)}
          onForce={() => {
            const forcedData = {
              ...data,
              force_update: true,
            };
          
            setDuplicate(null);
            setData(forcedData);
          
            submit(forcedData);
          }}
        />
      )}
    </WizardScope>
  );
}
