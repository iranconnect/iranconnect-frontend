// Public launch language policy.
// Preserve all supported languages for future activation.

export const SUPPORTED_LANGUAGES = Object.freeze([
  "en",
  "fr",
  "fa",
]);

export const DEFAULT_LANGUAGE = "en";

export const ACTIVE_LANGUAGES = Object.freeze([
  "en",
]);

export const LANGUAGE_SWITCHING_ENABLED =
  ACTIVE_LANGUAGES.length > 1;

export function resolveLaunchLanguage(value) {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  return ACTIVE_LANGUAGES.includes(normalized)
    ? normalized
    : DEFAULT_LANGUAGE;
}

export function getLaunchLanguageDirection(value) {
  return resolveLaunchLanguage(value) === "fa"
    ? "rtl"
    : "ltr";
}
