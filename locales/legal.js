// FA01-D02 | Display only. Never synthesize a policy document or a token.
export const legal = {
  en: {
    terms: "Terms of Service — IranConnect",
    privacy: "Privacy Policy — IranConnect",
    cookies: "Cookie Policy — IranConnect",
    loading: "Loading policy...",
    unavailable: "This policy is currently unavailable. Please try again later.",
    fallback: "The Persian text is unavailable. The English document is shown below.",
    banner: {
      title: "Cookies",
      desc: "You can manage your cookie preferences.",
      accept: "Accept",
      reject: "Reject",
      manage: "Manage",
    },
    close: "Close",
    denied: "You do not have permission to complete this action.",
    expired: "⚠️ Session expired. Please log in again.",
    saveError: "❌ Error saving consent. Please try again.",
  },
  fa: {
    terms: "شرایط استفاده — ایران‌کانکت",
    privacy: "سیاست حفظ حریم خصوصی — ایران‌کانکت",
    cookies: "سیاست کوکی‌ها — ایران‌کانکت",
    loading: "در حال بارگذاری سند…",
    unavailable: "این سند در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.",
    fallback: "متن فارسی در دسترس نیست. در ادامه، سند انگلیسی نمایش داده می‌شود.",
    banner: {
      title: "کوکی‌ها",
      desc: "می‌توانید تنظیمات کوکی‌ها را مدیریت کنید.",
      accept: "پذیرش",
      reject: "رد کردن",
      manage: "مدیریت",
    },
    links: { privacy: "سیاست حفظ حریم خصوصی", terms: "شرایط استفاده", cookies: "کوکی‌ها" },
    close: "بستن",
    denied: "شما مجوز انجام این کار را ندارید.",
    expired: "⚠️ مهلت نشست به پایان رسید. لطفاً دوباره وارد شوید.",
    saveError: "❌ ثبت رضایت انجام نشد. لطفاً دوباره تلاش کنید.",
  },
};

// null = pending, empty = missing or failed. Whitespace test only; never rewrite document bytes.
export function policyView(texts, requested) {
  const preferred = requested === "fa" ? "fa" : "en";
  const missing = (value) => typeof value !== "string" || !value.trim();
  const fallback = preferred === "fa" && texts?.fa != null && missing(texts.fa);
  const lang = fallback ? "en" : preferred;
  const content = texts?.[lang];
  const notice = content == null ? "loading" : missing(content) ? "unavailable" :
    fallback ? "fallback" : null;
  return { lang, notice };
}

// Do not rewrite configured strings or mix responses from different requests.
export function bannerCopy(result, lang) {
  const data = result?.lang === lang ? result.data : null;
  const defaults = legal[lang].banner;
  const labels = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (typeof data?.[key] === "string" && data[key].trim()) {
      labels[key] = data[key];
    }
  }
  return labels;
}
