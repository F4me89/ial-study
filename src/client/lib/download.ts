import { LOCAL } from "./mode";

function anchorDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Hands a file to the user. On iPad this opens the share sheet, which has Save to Files. Where sharing
 * files is not supported, or the browser refuses because the tap was too long ago, it downloads instead.
 */
export async function saveBlob(blob: Blob, name: string, type = blob.type): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], name, { type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      if (!(e instanceof DOMException && e.name === "NotAllowedError")) throw e;
    }
  }
  anchorDownload(file, name);
  return "downloaded";
}

/** Opens a file the API makes, such as a PDF export. In the iPad-only version the API is inside the page, so it is fetched and handed over. */
export async function openApiFile(url: string, fallbackName: string): Promise<void> {
  if (!LOCAL) {
    window.location.href = url;
    return;
  }
  const res = await fetch(url);
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? `The file could not be made (${res.status}).`);
  }
  const disposition = res.headers.get("content-disposition") ?? "";
  const name = decodeURIComponent(/filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackName);
  await saveBlob(await res.blob(), name);
}
