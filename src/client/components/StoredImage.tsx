import { useEffect, useState } from "react";

/** An uploaded image, loaded through fetch so it also works in the iPad-only version. */
export function StoredImage({ fileId, alt, className }: { fileId: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let revoked = false;
    let objectUrl: string | null = null;
    fetch(`/api/files/${fileId}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        if (revoked) return;
        objectUrl = URL.createObjectURL(b);
        setUrl(objectUrl);
      })
      .catch(() => !revoked && setFailed(true));
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileId]);
  if (failed) return <div className="p-4 text-sm text-slate-500">This image could not be loaded.</div>;
  if (!url) return <div className="aspect-[3/4] w-full animate-pulse bg-slate-100 dark:bg-slate-800" aria-label="Loading image" />;
  return <img src={url} alt={alt} className={className} />;
}
