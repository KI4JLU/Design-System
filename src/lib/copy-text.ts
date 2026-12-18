/**
 * Writes `text` to the clipboard and says whether it worked. The async Clipboard API first; where
 * it is missing or refuses (an insecure origin, a denied permission, an older WebView) a hidden
 * `<textarea>` and `execCommand("copy")`. Never throws.
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path.
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- the fallback where the Clipboard API fails
  if (typeof document === "undefined" || typeof document.execCommand !== "function") return false;

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.left = "-9999px";
  document.body.appendChild(field);
  field.select();
  try {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- the fallback where the Clipboard API fails
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(field);
  }
}
