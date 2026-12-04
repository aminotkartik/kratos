/**
 * Sharing helpers. Never throw: callers only need to know what the user saw.
 *
 * - `shareRecap` shares text through the native sheet, falling back to clipboard.
 * - `shareCardFile` attaches the rendered 1080×1920 PNG when the platform
 *   supports file shares (iOS/Android); otherwise it downloads the image and
 *   copies the caption, which is the best a desktop browser can do.
 */
export type ShareResult = "shared" | "copied" | "downloaded" | "unsupported";

export async function shareRecap({ text, url }: { text: string; url?: string }): Promise<ShareResult> {
  const payload = { title: "Kratos Racing Wrapped", text, ...(url ? { url } : {}) };

  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share(payload);
      return "shared";
    } catch (err) {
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

export async function shareCardFile(imageUrl: string, caption: string, filename: string): Promise<ShareResult> {
  // 1. try the native file share first — it is what people expect on a phone
  try {
    const res = await fetch(imageUrl);
    if (res.ok) {
      const blob = await res.blob();
      const file = new File([blob], filename, { type: "image/png" });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], text: caption, title: "Kratos Racing Wrapped" });
        return "shared";
      }

      // 2. otherwise save the image, and copy the caption alongside it
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 4000);
      try {
        await navigator.clipboard.writeText(caption);
      } catch {
        /* caption is optional */
      }
      return "downloaded";
    }
  } catch {
    /* fall through to text sharing */
  }

  return shareRecap({ text: caption });
}
