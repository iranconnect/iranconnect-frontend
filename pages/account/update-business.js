/*frontend/pages/account/update-business.js*/
'use client';

import { usePageCopy } from "../../locales/pageCopy";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AccountLayout from "../../components/account/AccountLayout";
import BusinessWizard from "../../components/admin/BusinessWizard";
import apiClient from "../../utils/apiClient";

export default function UpdateBusinessRequest() {
  const { ui } = usePageCopy();

  const router = useRouter();

const [businesses, setBusinesses] = useState([]);
const [selectedBusiness, setSelectedBusiness] = useState("");
const [prefillData, setPrefillData] = useState(null);



const [theme, setTheme] = useState("light");





/* ============================================================
THEME
============================================================ */

useEffect(() => {

const current =
document.documentElement.getAttribute("data-theme") || "light";

setTheme(current);

const obs = new MutationObserver(() => {


const newTheme =
  document.documentElement.getAttribute("data-theme") || "light";

setTheme(newTheme);


});

obs.observe(document.documentElement, {
attributes: true,
attributeFilter: ["data-theme"],
});

return () => obs.disconnect();

}, []);


/* ============================================================
LOAD OWNED BUSINESSES
============================================================ */

useEffect(() => {

  apiClient
    .get("/requests/owned-businesses")
    .then((res) => {
      setBusinesses(res.data || []);
    })
    .catch(() => {
      setBusinesses([]);
    });

}, []); 

/* ============================================================
PRESELECT BUSINESS FROM BUSINESS MANAGEMENT
============================================================ */
useEffect(() => {
  if (!router.isReady || businesses.length === 0) {
    return;
  }

  const requestedBusinessId = String(
    router.query.businessId || ""
  );

  if (!requestedBusinessId) {
    setSelectedBusiness("");
    setPrefillData(null);
    return;
  }

  const isOwnedActiveBusiness = businesses.some(
    (business) =>
      String(business.id) === requestedBusinessId
  );

  if (!isOwnedActiveBusiness) {
    setSelectedBusiness("");
    setPrefillData(null);
    return;
  }

  setSelectedBusiness(requestedBusinessId);
}, [
  router.isReady,
  router.query.businessId,
  businesses,
]);


/* ============================================================
LOAD BUSINESS PREFILL
============================================================ */

useEffect(() => {

if (!selectedBusiness) {
  setPrefillData(null);
  return;
}

let cancelled = false;

async function loadBusiness() {

  setPrefillData(null);

  try {

    const res = await apiClient.get(
      `/requests/business-prefill/${selectedBusiness}`
    );

    if (!cancelled) {
      setPrefillData(res.data);
    }

  } catch (err) {
    if (!cancelled) {
      setPrefillData(null);
      console.error(err);
    }
  }

}

loadBusiness();

return () => {
  cancelled = true;
};

}, [selectedBusiness]);

async function submitUpdateRequest(wizardData) {
  const fd = new FormData();

  fd.append("request_type", "update");
  fd.append("business_id", selectedBusiness);

  Object.entries(wizardData).forEach(([key, value]) => {
    // B-03-I02-IMP-04 / CROP-FILE PAYLOAD BINDING
    if (
      (key === "logo_crop_config" &&
        !(wizardData.logo_file instanceof File)) ||
      (key === "cover_crop_config" &&
        !(wizardData.cover_file instanceof File))
    ) {
      return;
    }

    if (
      key === "gallery_files" &&
      Array.isArray(value)
    ) {
      value.forEach((file) => {
        fd.append("gallery_files", file);
      });

      return;
    }

    if (
      key === "logo_file" ||
      key === "cover_file"
    ) {
      if (value) {
        fd.append(key, value);
      }

      return;
    }

    if (Array.isArray(value)) {
      fd.append(key, JSON.stringify(value));
      return;
    }

    if (
      typeof value === "object" &&
      value !== null
    ) {
      fd.append(key, JSON.stringify(value));
      return;
    }

    if (
      value !== null &&
      value !== undefined
    ) {
      fd.append(key, value);
    }
  });

  return apiClient.post(
    "/requests",
    fd,
    {
      timeout: 300000,
      withCredentials: true,
    }
  );
}  



/* ============================================================
STYLES
============================================================ */

const sectionStyle = {
border: "1px solid rgba(0,0,0,0.06)",
borderRadius: "16px",
padding: "20px",
marginBottom: "20px",
background:
theme === "dark"
? "#0b2149"
: "#ffffff",


boxShadow:
  theme === "dark"
    ? "10px 10px 25px rgba(0,0,0,0.4), -10px -10px 25px rgba(255,255,255,0.05)"
    : "6px 6px 15px rgba(0,0,0,0.1), -6px -6px 15px rgba(255,255,255,0.4)",


};

const inputClass =
"w-full p-3 rounded-lg border shadow-inner focus:outline-none focus:ring-2 focus:ring-turquoise transition-all duration-200 " +
(
theme === "dark"
? "bg-[#153b78] text-white border-gray-600"
: "bg-[#f5f7fa] text-gray-900 border-gray-300"
);

/* ============================================================
UI
============================================================ */

return ( <AccountLayout>


  <main className="flex-1 px-4 py-6 md:py-8">

    <div className="mx-auto w-full max-w-5xl">

      <h2
        className="text-2xl font-semibold text-center mb-6"
        style={{ color: "#0A1D37" }}
      >
        {ui("Update Business Request")}
      </h2>

      <div>

        <div style={sectionStyle}>

          <h3 className="font-semibold mb-4">
            {ui("Select Business")}
          </h3>

          <select
            className={inputClass}
            value={selectedBusiness}
            onChange={(e) => {
              const nextBusinessId = e.target.value;
              const nextQuery = { ...router.query };

              setPrefillData(null);
              setSelectedBusiness(nextBusinessId);

              if (nextBusinessId) {
                nextQuery.businessId = nextBusinessId;
              } else {
                delete nextQuery.businessId;
              }

              router.replace(
                {
                  pathname: router.pathname,
                  query: nextQuery,
                },
                undefined,
                { shallow: true }
              );
            }}
          >
            <option value="">
              {ui("Select business")}
            </option>

            {businesses.map((b) => (
              <option
                key={b.id}
                value={b.id}
              >
                {b.name}
              </option>
            ))}

          </select>

        </div>

        {selectedBusiness && prefillData && (

          <BusinessWizard
            key={selectedBusiness}
            mode="user-update"
            initialData={prefillData}
            onSubmit={submitUpdateRequest}
            onSubmissionSuccess={({ ticketCode }) => {
              setSelectedBusiness("");
              setPrefillData(null);

              window.setTimeout(() => {
                router.push(
                  ticketCode
                    ? `/account/requests?ticket=${encodeURIComponent(ticketCode)}`
                    : "/account/requests"
                );
              }, 500);
            }}
          />
        
        )}
      </div>

    </div>

  </main>

</AccountLayout>


);
}
