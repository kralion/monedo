// Where the app runs: an installed PWA or a browser tab. Shown in auth toasts to trace login problems on a phone.
export function environmentLabel(): string {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standalone ? "PWA instalada" : "navegador";
}

// Readable text for an auth error (better-fetch errors carry message, statusText, status and code).
export function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const e = error as { message?: string; statusText?: string; status?: number; code?: string };
    return [e.message ?? e.statusText ?? "Error desconocido", e.code, e.status && `HTTP ${e.status}`]
      .filter(Boolean)
      .join(" · ");
  }
  return String(error);
}
