/**
 * Centralized AsyncStorage keys for OneDF.
 * Prefixing with `@onedf_` prevents collisions with third-party libraries.
 */
export const STORAGE_KEYS = {
  PDF_STORE: '@onedf_pdf_store_v1',
  SETTINGS_STORE: '@onedf_settings_store_v1',
} as const;
