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

// Context-controlled UI only. Keep the existing EN-only gate for independent
// legal, consent and claim controls until each is migrated to the shared state.
export const INTERFACE_LANGUAGES = Object.freeze(
  SUPPORTED_LANGUAGES.filter((code) => code === DEFAULT_LANGUAGE || code === "fa")
);

export function resolveLaunchLanguage(value, scope = "launch") {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  const active = scope === "ui" ? INTERFACE_LANGUAGES : ACTIVE_LANGUAGES;
  return active.includes(normalized)
    ? normalized
    : DEFAULT_LANGUAGE;
}

export function getLaunchLanguageDirection(value, scope = "launch") {
  return resolveLaunchLanguage(value, scope) === "fa"
    ? "rtl"
    : "ltr";
}
