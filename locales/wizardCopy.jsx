import { feedbackText, wizardFeedback } from "./feedback";
// FA01-D02 • Display-only UI for the shared wizard. Never translate API/user data.
import { createContext, useContext } from "react";
import { useRouter } from "next/router";
import { useLanguage } from "../contexts/LanguageContext";

const persian = {
  ...wizardFeedback,
  "Business name *": "نام کسب‌وکار *",
  "e.g. Tehran Legal Services": "مثلاً خدمات حقوقی تهران",
  "Business category *": "دسته‌بندی کسب‌وکار *",
  "Select category": "انتخاب دسته‌بندی",
  "Subcategories *": "زیردسته‌ها *",
  "Loading…": "در حال بارگذاری…",
  "No subcategories available.": "زیردسته‌ای موجود نیست.",
  "Legal name": "نام قانونی",
  "Registered legal entity name": "نام ثبت‌شدهٔ شخصیت حقوقی",
  "Business type *": "نوع کسب‌وکار *",
  "Select type": "انتخاب نوع",
  "Year established": "سال تأسیس",
  "Short description *": "توضیح کوتاه *",
  "Max 160 characters": "حداکثر ۱۶۰ نویسه",
  "/ 160 characters": "از ۱۶۰ نویسه",
  "Full description *": "توضیح کامل *",
  "Write at least 50 characters about the business, services, and expertise": "دست‌کم ۵۰ نویسه دربارهٔ کسب‌وکار، خدمات و تخصص خود بنویسید",
  "characters entered": "نویسه وارد شده است",
  "Continue to Services & Tags": "ادامه به خدمات و برچسب‌ها",
  "Update Your Business": "ویرایش کسب‌وکار شما",
  "Step 1 of 5 — Review and update your business information": "مرحلهٔ ۱ از ۵ — بازبینی و ویرایش اطلاعات کسب‌وکار",
  "Add New Business": "افزودن کسب‌وکار جدید",
  "Step 1 of 5 — Basic business information": "مرحلهٔ ۱ از ۵ — اطلاعات پایهٔ کسب‌وکار",
  "Loading services…": "در حال بارگذاری خدمات…",
  "No active services are available for the selected subcategory.": "برای زیردستهٔ انتخابی خدمت فعالی موجود نیست.",
  "Loading tags…": "در حال بارگذاری برچسب‌ها…",
  "No tags available for the selected category and services.": "برای دسته‌بندی و خدمات انتخابی برچسبی موجود نیست.",
  "General tags": "برچسب‌های عمومی",
  "Broad tags that can apply to many businesses.": "برچسب‌هایی که برای انواع کسب‌وکار مناسب‌اند.",
  "Category tags": "برچسب‌های دسته‌بندی",
  "Tags related to your selected business category.": "برچسب‌های مرتبط با دسته‌بندی انتخابی شما.",
  "Service-specific tags": "برچسب‌های ویژهٔ خدمات",
  "Tags suggested from the services you selected.": "برچسب‌های پیشنهادی بر اساس خدمات انتخابی شما.",
  "You are about to remove all business tags. Tags help users discover your business more easily. Do you want to continue without any tags?": "در حال حذف همهٔ برچسب‌های کسب‌وکار هستید. برچسب‌ها به کاربران کمک می‌کنند کسب‌وکار شما را راحت‌تر پیدا کنند. بدون برچسب ادامه می‌دهید؟",
  "I understand that removing all tags may reduce business discoverability.": "می‌دانم که حذف همهٔ برچسب‌ها ممکن است پیدا کردن کسب‌وکارم را دشوارتر کند.",
  "Back": "بازگشت",
  "Services offered *": "خدمات ارائه‌شده *",
  "Tags (optional)": "برچسب‌ها (اختیاری)",
  "Continue to Location & Contact": "ادامه به موقعیت و اطلاعات تماس",
  "Step 2 of 5 — Review and update services and tags": "مرحلهٔ ۲ از ۵ — بازبینی و ویرایش خدمات و برچسب‌ها",
  "Step 2 of 5 — Select services and tags": "مرحلهٔ ۲ از ۵ — انتخاب خدمات و برچسب‌ها",
  "Service mode *": "شیوهٔ ارائهٔ خدمات *",
  "Select service mode": "انتخاب شیوهٔ ارائهٔ خدمات",
  "On-site (customers visit)": "حضوری (مراجعهٔ مشتری به محل کسب‌وکار)",
  "At customer location": "در محل مشتری",
  "Remote / Online": "غیرحضوری / آنلاین",
  "Hybrid": "ترکیبی",
  "Country *": "کشور *",
  "Select country": "انتخاب کشور",
  "City *": "شهر *",
  "Availability type *": "نوع دسترسی *",
  "Select availability": "انتخاب نوع دسترسی",
  "Always open": "همیشه باز",
  "Business hours": "ساعات کاری",
  "Appointment only": "فقط با تعیین وقت قبلی",
  "Availability note": "توضیح دربارهٔ زمان دسترسی",
  "e.g. Available weekends, emergency calls accepted": "مثلاً آخر هفته‌ها در دسترس هستیم و تماس اضطراری می‌پذیریم",
  "This note is shown publicly on your business profile. Do not include private, sensitive, or personal information.": "این توضیح در نمایهٔ عمومی کسب‌وکار نمایش داده می‌شود. از نوشتن اطلاعات خصوصی، حساس یا شخصی خودداری کنید.",
  "Business hours *": "ساعات کاری *",
  "Closed": "تعطیل",
  "to": "تا",
  "Business location (Google Maps link) *": "موقعیت کسب‌وکار (پیوند نقشهٔ گوگل) *",
  "Paste Google Maps link (e.g. https://www.google.com/maps/place/...)": "پیوند نقشهٔ گوگل را وارد کنید (مثلاً ⁦https://www.google.com/maps/place/...⁩)",
  "Use the Google Maps location of the physical business address. This is required for businesses that receive customers at their location.": "موقعیت نشانی فیزیکی کسب‌وکار را از نقشهٔ گوگل وارد کنید. برای کسب‌وکارهایی که مشتری حضوری می‌پذیرند، این فیلد الزامی است.",
  "Service base location (Google Maps link) *": "مبدأ ارائهٔ خدمات (پیوند نقشهٔ گوگل) *",
  "Paste Google Maps link (you may choose an approximate location)": "پیوند نقشهٔ گوگل را وارد کنید (می‌توانید موقعیت تقریبی را انتخاب کنید)",
  "Choose the approximate starting area you use to provide services. The exact Google Maps link is used for business management and is not shown directly on your public profile.": "محدودهٔ تقریبی مبدأ ارائهٔ خدمات را انتخاب کنید. پیوند دقیق نقشهٔ گوگل برای مدیریت کسب‌وکار استفاده می‌شود و مستقیماً در نمایهٔ عمومی نمایش داده نمی‌شود.",
  "Address *": "نشانی *",
  "Street name and number (e.g. 10 Rue Masséna)": "نام خیابان و پلاک (مثلاً ⁦10 Rue Masséna⁩)",
  "Enter the street address only. Country, city and postal code are selected separately.": "فقط نشانی خیابان را وارد کنید. کشور، شهر و کد پستی جداگانه انتخاب می‌شوند.",
  "Postal code *": "کد پستی *",
  "Service radius (km) *": "شعاع ارائهٔ خدمات (کیلومتر) *",
  "e.g. 10": "مثلاً ۱۰",
  "Enter the approximate distance you serve from your service area. This radius is shown publicly on your business profile.": "فاصلهٔ تقریبی محدوده‌ای را که به آن خدمات می‌دهید وارد کنید. این شعاع در نمایهٔ عمومی کسب‌وکار نمایش داده می‌شود.",
  "Phone": "تلفن",
  "Country code": "پیش‌شمارهٔ کشور",
  "National number (no leading 0)": "شماره بدون صفر اول",
  "Email": "ایمیل",
  "Website": "وب‌سایت",
  "Show phone number": "نمایش شمارهٔ تلفن",
  "Show email": "نمایش ایمیل",
  "Instagram URL (https://instagram.com/username)": "نشانی اینستاگرام (⁦https://instagram.com/username⁩)",
  "Facebook URL (https://facebook.com/page)": "نشانی فیسبوک (⁦https://facebook.com/page⁩)",
  "LinkedIn URL (https://linkedin.com/in/username)": "نشانی لینکدین (⁦https://linkedin.com/in/username⁩)",
  "Twitter / X URL (https://x.com/username)": "نشانی توییتر / ایکس (⁦https://x.com/username⁩)",
  "Telegram URL (https://t.me/username)": "نشانی تلگرام (⁦https://t.me/username⁩)",
  "WhatsApp number": "شمارهٔ واتس‌اپ",
  "WhatsApp number (no leading 0)": "شمارهٔ واتس‌اپ بدون صفر اول",
  "Close service radius dialog": "بستن پنجرهٔ شعاع خدمات",
  "Review service radius": "بازبینی شعاع ارائهٔ خدمات",
  "You entered a service radius of": "شعاع خدماتی که وارد کردید:",
  "km": "کیلومتر",
  ". Service radii above": ". شعاع بیش از",
  "km can cover a very large area. Please confirm that this value is intentional before continuing.": "کیلومتر می‌تواند محدودهٔ بسیار بزرگی را پوشش دهد. پیش از ادامه تأیید کنید که این مقدار را درست وارد کرده‌اید.",
  "Service radius (km)": "شعاع ارائهٔ خدمات (کیلومتر)",
  "Review radius": "بازبینی شعاع",
  "Continue": "ادامه",
  "Continue to Media & Visibility": "ادامه به رسانه و نمایش نمایه",
  "Step 3 of 5 — Review and update location, availability, and contact details": "مرحلهٔ ۳ از ۵ — بازبینی و ویرایش موقعیت، زمان دسترسی و اطلاعات تماس",
  "Step 3 of 5 — Add location, availability, and contact details": "مرحلهٔ ۳ از ۵ — افزودن موقعیت، زمان دسترسی و اطلاعات تماس",
  "Select city": "انتخاب شهر",
  "Select country first": "ابتدا کشور را انتخاب کنید",
  "Continue with {0} km": "ادامه با شعاع {0} کیلومتر",
  "No options": "گزینه‌ای یافت نشد",
  "Current logo": "نشان فعلی",
  "View current logo": "مشاهدهٔ نشان فعلی",
  "Undo": "لغو حذف",
  "Remove": "حذف",
  "Upload image": "بارگذاری تصویر",
  "New logo": "نشان جدید",
  "View new logo": "مشاهدهٔ نشان جدید",
  "Edit logo crop": "ویرایش برش نشان",
  "Adjust logo image": "تنظیم تصویر نشان",
  "Change": "تغییر",
  "Cover image": "تصویر روی جلد",
  "Current cover": "تصویر فعلی روی جلد",
  "New cover": "تصویر جدید روی جلد",
  "Edit cover crop": "ویرایش برش تصویر روی جلد",
  "Adjust cover image": "تنظیم تصویر روی جلد",
  "Gallery images (max": "تصاویر گالری (حداکثر",
  "Current gallery images": "تصاویر فعلی گالری",
  "slots remaining)": "جای خالی)",
  "Maximum of": "حداکثر",
  "New gallery images": "تصاویر جدید گالری",
  "Profile visibility": "وضعیت نمایش نمایه",
  "Public profile": "نمایهٔ عمومی",
  "Allow reviews": "اجازهٔ ثبت نظر",
  "Adjust new business image": "تنظیم تصویر جدید کسب‌وکار",
  "Business logo": "نشان کسب‌وکار",
  "Upload replacement logo": "بارگذاری نشان جایگزین",
  "Upload replacement cover": "بارگذاری تصویر جایگزین روی جلد",
  "Add gallery images": "افزودن تصاویر به گالری",
  "Step 4 of 5 — Review and update media and profile visibility settings": "مرحلهٔ ۴ از ۵ — بازبینی و ویرایش رسانه‌ها و تنظیمات نمایش نمایه",
  "I confirm that I am authorized to request updates for this business.": "تأیید می‌کنم که مجاز به درخواست ویرایش این کسب‌وکار هستم.",
  "Continue to Review & Submit": "ادامه به بازبینی و ارسال",
  "Business logo *": "نشان کسب‌وکار *",
  "I confirm that I am authorized to manage this business.": "تأیید می‌کنم که مجاز به مدیریت این کسب‌وکار هستم.",
  "Continue to Review & Create": "ادامه به بازبینی و ثبت",
  "Step 4 of 5 — Upload media and configure profile visibility": "مرحلهٔ ۴ از ۵ — بارگذاری رسانه‌ها و تنظیم نمایش نمایه",
  "Upload business logo": "بارگذاری نشان کسب‌وکار",
  "Upload cover image": "بارگذاری تصویر روی جلد",
  "Upload gallery images": "بارگذاری تصاویر گالری",
  "Basic Business Information": "اطلاعات پایهٔ کسب‌وکار",
  "Business name": "نام کسب‌وکار",
  "Business category": "دسته‌بندی کسب‌وکار",
  "Subcategories": "زیردسته‌ها",
  "Business type": "نوع کسب‌وکار",
  "Short description": "توضیح کوتاه",
  "Full description": "توضیح کامل",
  "Services & Tags": "خدمات و برچسب‌ها",
  "Services offered": "خدمات ارائه‌شده",
  "Tags": "برچسب‌ها",
  "Location, Availability & Contact": "موقعیت، زمان دسترسی و تماس",
  "Service mode": "شیوهٔ ارائهٔ خدمات",
  "Availability type": "نوع دسترسی",
  "Business location (Google Maps link)": "موقعیت کسب‌وکار (پیوند نقشهٔ گوگل)",
  "Service base location (Google Maps link)": "مبدأ ارائهٔ خدمات (پیوند نقشهٔ گوگل)",
  "Address": "نشانی",
  "Country": "کشور",
  "City": "شهر",
  "Postal code": "کد پستی",
  "Business logo:": "نشان کسب‌وکار:",
  "Marked for removal": "برای حذف علامت‌گذاری شده",
  "Current image": "تصویر فعلی",
  "Replacement logo": "نشان جایگزین",
  "Cover image:": "تصویر روی جلد:",
  "Replacement cover": "تصویر جایگزین روی جلد",
  "Gallery images:": "تصاویر گالری:",
  "Replacement image": "تصویر جایگزین",
  "New image": "تصویر جدید",
  "Visibility settings:": "تنظیمات نمایش:",
  "✓ Public profile enabled": "✓ نمایهٔ عمومی فعال است",
  "✗ Public profile disabled": "✗ نمایهٔ عمومی غیرفعال است",
  "✓ Reviews allowed": "✓ ثبت نظر مجاز است",
  "✗ Reviews disabled": "✗ ثبت نظر غیرفعال است",
  "Update request confirmation:": "تأیید درخواست ویرایش:",
  "Business ownership confirmation:": "تأیید مالکیت کسب‌وکار:",
  "✓ Confirmation completed": "✓ تأیید انجام شده است",
  "✗ Confirmation not completed": "✗ تأیید انجام نشده است",
  "Ticket Code:": "کد پیگیری:",
  "Yes": "بله",
  "No": "خیر",
  "Possible duplicate business": "احتمال تکراری بودن کسب‌وکار",
  "A business with similar details already exists. Review it before continuing.": "کسب‌وکاری با مشخصات مشابه وجود دارد. پیش از ادامه آن را بررسی کنید.",
  "Unnamed business": "کسب‌وکار بدون نام",
  "Open existing profile": "مشاهدهٔ نمایهٔ موجود",
  "Existing profile link is unavailable.": "پیوند نمایهٔ موجود در دسترس نیست.",
  "Cancel": "انصراف",
  "Update anyway": "با این حال ویرایش کن",
  "Create anyway": "با این حال ثبت کن",
  "Review & Submit Update Request": "بازبینی و ارسال درخواست ویرایش",
  "Step 5 of 5 — Review your requested changes before submission": "مرحلهٔ ۵ از ۵ — بازبینی تغییرات درخواستی پیش از ارسال",
  "Media, Visibility & Confirmation": "رسانه، نمایش نمایه و تأیید",
  "Creating your secure request archive…": "در حال ایجاد بایگانی امن درخواست شما…",
  "Your business details and media are being securely archived. This can take a few minutes when several images are included. Please do not refresh, close, or submit the form again.": "اطلاعات و رسانه‌های کسب‌وکار شما به‌صورت امن بایگانی می‌شوند. اگر چند تصویر ارسال کرده‌اید ممکن است چند دقیقه طول بکشد. لطفاً صفحه را تازه‌سازی نکنید، نبندید و فرم را دوباره ارسال نکنید.",
  "Submit Update Request": "ارسال درخواست ویرایش",
  "Submitting update request…": "در حال ارسال درخواست ویرایش…",
  "Review & Submit New Business Request": "بازبینی و ارسال درخواست ثبت کسب‌وکار",
  "Step 5 of 5 — Review your business details before sending your request": "مرحلهٔ ۵ از ۵ — بازبینی اطلاعات کسب‌وکار پیش از ارسال درخواست",
  "Creating your secure new-business request…": "در حال ایجاد درخواست امن ثبت کسب‌وکار…",
  "Your business details and media are being securely prepared for review. Please do not refresh, close, or submit the form again.": "اطلاعات و رسانه‌های کسب‌وکار شما به‌صورت امن برای بررسی آماده می‌شوند. لطفاً صفحه را تازه‌سازی نکنید، نبندید و فرم را دوباره ارسال نکنید.",
  "Submit New Business Request": "ارسال درخواست ثبت کسب‌وکار",
  "Submitting new business request…": "در حال ارسال درخواست ثبت کسب‌وکار…",
  "Freelancer / Self-Employed": "آزادکار / خوداشتغال",
  "Company": "شرکت",
  "Partnership": "شراکت",
  "Association / Nonprofit": "انجمن / سازمان غیرانتفاعی",
  "Organization / Institution": "سازمان / مؤسسه",
  "Cooperative": "تعاونی",
  "Clinic": "درمانگاه",
  "Private Practice": "مطب خصوصی",
  "Shop / Retail Store": "مغازه / فروشگاه خرده‌فروشی",
  "Online Store": "فروشگاه اینترنتی",
  "Salon / Beauty Center": "سالن / مرکز زیبایی",
  "Studio": "استودیو",
  "Workshop": "کارگاه",
  "Restaurant / Café": "رستوران / کافه",
  "Agency": "آژانس",
  "Consultancy": "مشاوره",
  "Educational / Training Center": "مرکز آموزشی",
  "Sports / Fitness Center": "مرکز ورزشی / تناسب اندام",
  "Manufacturing Business": "تولیدی",
  "Wholesale Business": "عمده‌فروشی",
  "Distribution Business": "پخش و توزیع",
  "Construction / Contracting Business": "ساخت‌وساز / پیمانکاری",
  "Rental Business": "اجاره و کرایه",
  "Agricultural / Farming Business": "کشاورزی و دامپروری",
  "Hospitality / Accommodation Business": "اقامت و مهمان‌داری",
  "Other Business": "سایر کسب‌وکارها",
  "Online Business": "کسب‌وکار آنلاین",
  "monday": "دوشنبه",
  "tuesday": "سه‌شنبه",
  "wednesday": "چهارشنبه",
  "thursday": "پنجشنبه",
  "friday": "جمعه",
  "saturday": "شنبه",
  "sunday": "یکشنبه",
  "min": "حداقل",
  "Experiences shared by members of the Iranian community.": "تجربه‌هایی که اعضای جامعهٔ ایرانی به اشتراک گذاشته‌اند.",
  "What Our Community Says": "نظر اعضای جامعهٔ ما",
  "Loading...": "در حال بارگذاری…",
  "Instagram": "اینستاگرام",
  "Facebook": "فیسبوک",
  "LinkedIn": "لینکدین",
  "Twitter / X": "توییتر / ایکس",
  "Telegram": "تلگرام",
  "WhatsApp": "واتس‌اپ"
};

const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function translator(fa) {
  function wc(english, ...parts) {
    if (typeof english !== "string") return english;
    if (fa && english.startsWith("Business hours are missing for ")) {
      const day = english.slice("Business hours are missing for ".length);
      if (week.has(day)) return wc("Business hours are missing for {0}", wc(day));
    }
    const maximum = fa && /^Maximum of ([0-9]+) images allowed\.$/.exec(english);
    if (maximum) return wc("Maximum of {0} images allowed.", maximum[1]);
    const template = fa && owns(persian, english) ? persian[english] : english;
    if (!parts.length) return template;
    return template.replace(/\{(\d+)\}/g, (_, i) => {
      const token = String(parts[Number(i)]);
      return fa ? "\u2068" + token + "\u2069" : token;
    });
  }
  // Server submit text is a narrower vocabulary than general wizard labels.
  wc.feedback = value => feedbackText(fa, value, wizardFeedback);
  // Local field warnings only. Existing bounded weekday/count templates live in wc.
  wc.validation = value => {
    if (!fa || typeof value !== "string") return value;
    if (owns(wizardFeedback, value)) return wc(value);
    if (value.startsWith("Business hours are missing for ") || /^Maximum of [0-9]+ images allowed\.$/.test(value)) return wc(value);
    return value;
  };
  wc.fa = fa;
  wc.day = label => fa ? wc(label.toLowerCase()) : label;
  wc.range = (start, end) => fa
    ? `\u2066${start} - ${end}\u2069`
    : `${start} - ${end}`;
  wc.select = {
    isRtl: true,
    noOptionsMessage: () => wc("No options"),
    loadingMessage: () => wc("Loading…"),
  };
  return wc;
}

const week = new Set([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
]);
const englishCopy = translator(false);
const persianCopy = translator(true);
const WizardDisplay = createContext(englishCopy);

// Only these two account entry points may opt into the central Persian UI.
// Admin, ticket workflows, unknown routes, SSR and standalone consumers default to English.
export function WizardScope({ mode, children }) {
  const { pathname } = useRouter();
  const { isolated, lang } = useLanguage();
  const ownerPage =
    (mode === "user-new" && pathname === "/account/new-business") ||
    (mode === "user-update" && pathname === "/account/update-business");
  const fa = ownerPage && isolated === false && lang === "fa";
  return (
    <WizardDisplay.Provider value={fa ? persianCopy : englishCopy}>
      <div lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"} style={{ display: "contents" }}>
        {children}
      </div>
    </WizardDisplay.Provider>
  );
}

export function useWizardCopy() {
  return useContext(WizardDisplay);
}
