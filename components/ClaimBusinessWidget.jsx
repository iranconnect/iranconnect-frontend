// frontend/components/ClaimBusinessWidget.jsx
import { usePageCopy } from "../locales/pageCopy";
import { useState } from "react";
import apiClient from "../utils/apiClient";

export default function ClaimBusinessWidget({ businessId }) {
  const { ui, lang, dir } = usePageCopy();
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

  const t = ui.claim;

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
      setMsg(ui.claimEnglish.success);
      setStep(2);
    
    } catch (err) {
    
      setMsg(err.response?.data?.error || ui.claimEnglish.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div lang={lang} dir={dir} className="card mt-8">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-lg">{t.title}</h3>
      </div>

      {step === 1 && (
        <>
          <p className="text-sm text-[var(--text)] mb-4">{t.desc}</p>
          <p className="text-xs opacity-70 mb-4">{t.requiredLegend}</p>

          <div className="flex flex-col gap-3">
            <input
              placeholder={t.name} dir="auto"
              className="input-default"
              value={fullName}
              required
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              type="email" dir="ltr"
              placeholder={t.email}
              className="input-default"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              placeholder={t.phone} dir="ltr"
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
              <option value="owner">{ui("Owner (Business Owner)")}</option>
            </select>

            <textarea
              placeholder={t.descLabel} dir="auto"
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

            {msg && <p className="text-xs mt-2">{ui.feedback(msg)}</p>}
          </div>
        </>
      )}

      {step === 2 && (
        <div className="text-center space-y-3">
          <p className="text-turquoise font-medium">{ui.feedback(msg)}</p>
          <p className="text-sm">{t.tokenNote}</p>
          <div className="text-xl font-bold text-turquoise tracking-widest">
            <bdi dir="ltr">{claimToken}</bdi>
          </div>
        </div>
      )}
    </div>
  );
}
