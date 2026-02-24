export async function ensureBase64ImageSrc(
  src?: string,
): Promise<string | undefined> {
  if (!src) return undefined;
  const s = src.trim();
  if (!s) return undefined;

  // If already a base64 PNG data URL, return as-is
  if (s.startsWith("data:") && s.includes(";base64,")) {
    const mime = s.substring(5, s.indexOf(";"));
    if (mime === "image/png") return s;
    // Convert existing base64 image to PNG
    try {
      return await dataUrlToPng(s);
    } catch {
      return s;
    }
  }

  // Any other data: URL -> convert to PNG
  if (s.startsWith("data:") && s.includes(",")) {
    try {
      return await dataUrlToPng(s);
    } catch {
      return s;
    }
  }

  // Otherwise treat as a URL: fetch the resource as a blob and convert to PNG
  try {
    const res = await fetch(s);
    if (!res.ok) return s;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/")) return s;
    try {
      return await blobToPngDataUrl(blob);
    } catch {
      return s;
    }
  } catch {
    return s;
  }
}

function dataUrlToPng(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 1;
        canvas.height = img.naturalHeight || img.height || 1;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas context unavailable"));
        ctx.drawImage(img, 0, 0);
        const png = canvas.toDataURL("image/png");
        resolve(png);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = (e) => reject(e);
    img.src = dataUrl;
  });
}

function blobToPngDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 1;
        canvas.height = img.naturalHeight || img.height || 1;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          return reject(new Error("Canvas context unavailable"));
        }
        ctx.drawImage(img, 0, 0);
        const png = canvas.toDataURL("image/png");
        URL.revokeObjectURL(url);
        resolve(png);
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e);
      }
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
