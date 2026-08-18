/* Re-drawing through a canvas discards EXIF, so GPS coordinates, camera serial
   and timestamps never leave the reporter's device. Server-side stripping is too
   late — by then the original has already crossed the network. */
export function stripAndShrink(file: File, max = 1100, quality = 0.62): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale) || 1;
      canvas.height = Math.round(img.height * scale) || 1;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("no canvas context"));
        return;
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    img.src = url;
  });
}

/** Only ever render an image the page re-encoded itself. */
export const isSafeImageData = (value: unknown): value is string =>
  typeof value === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);

export const MAX_IMAGES = 3;

export function rejectFile(file: File): string | null {
  if (file.type.startsWith("video/"))
    return "Video is too large to store here. Attach a still frame from the video instead.";
  if (!file.type.startsWith("image/")) return "Attach an image — a photo or a scan.";
  return null;
}
