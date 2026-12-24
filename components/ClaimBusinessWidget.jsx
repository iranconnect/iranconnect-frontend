import { ACTIVE_LANGUAGES, DEFAULT_LANGUAGE, LANGUAGE_SWITCHING_ENABLED, resolveLaunchLanguage } from "../utils/launchLanguage";
// frontend/components/ClaimBusinessWidget.jsx
import { useState } from "react";
import apiClient from "../utils/apiClient";

export default function ClaimBusinessWidget({ businessId }) {
  const [lang, setLang] = useState(DEFAULT_LANGUAGE);
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [document, setDocument] = useState(null);

  const [confirmed, setConfirmed] = useState(false);
  const [claimToken, setClaimToken] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const texts = {
    en: {
      title: "Claim this business",
      desc: "If you are the owner of this business, please complete the form below.",
      name: "Full name *",
      email: "Business email *",
      phone: "Business phone (with country code) *",
      role: "Your role *",
      descLabel: "Additional information",
      requiredLegend: "* Required fields",
      file: "Proof of ownership * (PDF, JPG, PNG, max 2 MB)",
      fileHelp: `Please upload an official document proving that you are the legal owner of this business.
      Accepted formats: PDF, JPG, PNG. Maximum file size: 2 MB.`,
      confirm: "I confirm that the information above is accurate. *",
      submit: "Submit claim",
      success: "✅ Your claim was successfully submitted.",
      review: "Your request is under review. We will contact you soon.",
      tokenNote: "Please keep this verification code safe:",
      error: "❌ Something went wrong. Please try again.",
    },
    fr: {
      title: "Revendiquer cette entreprise",
      desc: "Si vous êtes le propriétaire de cette entreprise, veuillez compléter le formulaire.",
      name: "Nom complet *",
      email: "Email professionnel *",
      phone: "Téléphone professionnel *",
      role: "Votre rôle *",
      descLabel: "Informations complémentaires",
      requiredLegend: "* Champs obligatoires",
      file: "Justificatif de propriété * (PDF, JPG, PNG, max. 2 Mo)",
      fileHelp: `Veuillez télécharger un document officiel prouvant que vous êtes le propriétaire légal de cette entreprise.
      Formats acceptés : PDF, JPG, PNG. Taille maximale : 2 Mo.`,
      confirm: "Je confirme que les informations ci-dessus sont exactes. *",
      submit: "Soumettre la demande",
      success: "✅ Votre demande a été envoyée avec succès.",
      review: "Votre demande est en cours d'examen.",
      tokenNote: "Veuillez conserver ce code de vérification :",
      error: "❌ Une erreur s’est produite.",
    },
    fa: {
      title: "درخواست مالکیت کسب‌وکار",
      desc: "اگر مالک این کسب‌وکار هستید، لطفاً فرم زیر را تکمیل کنید.",
      name: "نام و نام خانوادگی *",
      email: "ایمیل کسب‌وکار *",
      phone: "شماره تماس *",
      role: "نقش شما *",
      descLabel: "توضیحات تکمیلی",
      requiredLegend: "* فیلدهای اجباری",
      file: "مدرک مالکیت * (PDF، JPG، PNG، حداکثر ۲ مگابایت)",
      fileHelp: `لطفاً یک مدرک رسمی بارگذاری کنید که نشان دهد مالک قانونی این کسب‌وکار هستید.
      فرمت‌های قابل قبول: PDF، JPG، PNG. حداکثر حجم فایل: ۲ مگابایت.`,
      confirm: "اینجانب تأیید می‌کنم اطلاعات وارد شده صحیح است. *",
      submit: "ارسال درخواست",
      success: "✅ درخواست شما با موفقیت ثبت شد.",
      review: "درخواست شما در حال بررسی است.",
      tokenNote: "این کد را در جای امن نگه دارید:",
      error: "❌ خطایی رخ داد.",
    },
  };

  const t = texts[lang];

  async function handleSubmit() {
    const maxFileSizeBytes = 2 * 1024 * 1024;
  
    const allowedFileTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];
  
    const normalizedEmail = email.trim();
    const normalizedPhone = phone.trim();
    const normalizedFullName = fullName.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      role !== "owner" ||
      !normalizedEmail ||
      !normalizedPhone ||
      normalizedFullName.length < 3 ||
      !document
    ) {
      setMsg(
        "Please complete all required fields and upload a proof of ownership document."
      );
      return;
    }

    if (!emailPattern.test(normalizedEmail)) {
      setMsg("Please enter a valid email address.");
      return;
    }

    if (document.size > maxFileSizeBytes) {
      setMsg(
        "The ownership document must be 2 MB or smaller."
      );
      return;
    }

    if (!allowedFileTypes.includes(document.type)) {
      setMsg(
        "Invalid document type. Only PDF, JPG, and PNG files are allowed."
      );
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const formData = new FormData();
      formData.append("email", normalizedEmail);
      formData.append("phone", normalizedPhone);
      formData.append("full_name", normalizedFullName);
      formData.append("applicant_role", role);
      formData.append("description", description);
      

      if (document) formData.append("document", document);
    
      const res = await apiClient.post(
        `/businesses/${businessId}/claims/start`,
        formData,
        {
          withCredentials: true,
          requireAuth: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
        
      setClaimToken(res.data.claim_token);
      setMsg(t.success);
      setStep(2);
    
    } catch (err) {
    
      setMsg(err.response?.data?.error || t.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card mt-8">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-lg">{t.title}</h3>
        <div
          className="flex gap-2"
          style={{
            display: LANGUAGE_SWITCHING_ENABLED
              ? undefined
              : "none",
          }}
        >
          {ACTIVE_LANGUAGES.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(resolveLaunchLanguage(l))}
              className={`text-xs px-2 py-1 rounded ${
                lang === l
                  ? "bg-[var(--text)] text-[var(--bg)]"
                  : "bg-[var(--card-bg)] text-[var(--text)] border border-[var(--border)]"
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <>
          <p className="text-sm text-[var(--text)] mb-4">{t.desc}</p>
          <p className="text-xs opacity-70 mb-4">{t.requiredLegend}</p>

          <div className="flex flex-col gap-3">
            <input
              placeholder={t.name}
              className="input-default"
              value={fullName}
              required
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              type="email"
              placeholder={t.email}
              className="input-default"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              placeholder={t.phone}
              className="input-default"
              value={phone}
              required
              onChange={(e) => setPhone(e.target.value)}
            />

            {/* 🔒 Role selection — Owner only (explicit) */}
            <select
              className="input-default"
              value={role}
              required
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">-- {t.role} --</option>
              <option value="owner">Owner (Business Owner)</option>
            </select>

            <textarea
              placeholder={t.descLabel}
              rows="3"
              className="input-default"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {/* 📄 Ownership document guidance */}
            <div className="text-xs text-muted bg-[var(--card-bg)] border border-[var(--border)] rounded-lg p-3">
              {t.fileHelp}
            </div>

            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">
                {t.file}
              </span>
            
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                required
                onChange={(event) => {
                  const selectedFile =
                    event.target.files?.[0] || null;
            
                  setDocument(selectedFile);
                  setMsg("");
                }}
              />
            </label>

            {/* ✅ Confirmation */}
            <label className="flex items-center gap-2 text-sm mt-2">
              <input
                type="checkbox"
                checked={confirmed}
                required
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              {t.confirm}
            </label>

            <button
              onClick={handleSubmit}
              disabled={
                loading ||
                !confirmed ||
                !email.trim() ||
                !phone.trim() ||
                fullName.trim().length < 3 ||
                !document ||
                role !== "owner"
              }
              className="btn-primary mt-2 disabled:opacity-60"
            >
              {loading ? "..." : t.submit}
            </button>

            {msg && <p className="text-xs mt-2">{msg}</p>}
          </div>
        </>
      )}

      {step === 2 && (
        <div className="text-center space-y-3">
          <p className="text-turquoise font-medium">{msg}</p>
          <p className="text-sm">{t.tokenNote}</p>
          <div className="text-xl font-bold text-turquoise tracking-widest">
            {claimToken}
          </div>
        </div>
      )}
    </div>
  );
}
