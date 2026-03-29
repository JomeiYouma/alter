const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost/alter/alter/backend/public";

// Trailing slash removed once to avoid double // in fetch URLs.
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, "");

const hasHttpScheme = /^https?:\/\//i.test(API_BASE_URL);
const fallbackOrigin = typeof window !== "undefined" ? window.location.origin : "";

export const APP_ORIGIN = hasHttpScheme ? new URL(API_BASE_URL).origin : fallbackOrigin;
