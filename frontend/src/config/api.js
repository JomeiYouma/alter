const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || "https://alter-exposition.fr";

// Remove trailing slashes and also remove a trailing "/api" to prevent "/api/api/..." routes
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, "").replace(/\/api$/, "");

const hasHttpScheme = /^https?:\/\//i.test(API_BASE_URL);
const fallbackOrigin = typeof window !== "undefined" ? window.location.origin : "";

export const APP_ORIGIN = hasHttpScheme ? new URL(API_BASE_URL).origin : fallbackOrigin;
