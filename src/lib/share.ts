/**
 * Share text through the native sheet where it exists, falling back to
 * clipboard + a toast. Never throws: the caller only cares whether the user
 * saw something happen.
 */
export type ShareResult = "shared" | "copied" | "unsupported";

export async function shareRecap({ text, url }: { text: string; url?: string }): Promise<ShareResult> {
  const payload = { title: "Kratos Racing Wrapped", text, ...(url ? { url } : {}) };

  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share(payload);
      return "shared";
    } catch (err) {
      // AbortError = user dismissed the sheet; anything else falls through to copy
      if ((err as DOMException)?.name === "AbortError") return "shared";
    }
  }

  try {
    await navigator.clipboard.writeText(url ? `${text} ${url}` : text);
    return "copied";
  } catch {
    return "unsupported";
  }
}
