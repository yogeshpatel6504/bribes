"use client";

import { useId } from "react";
import { MAX_IMAGES, rejectFile, stripAndShrink } from "@/lib/images";

export default function ImagePicker({
  label,
  hint,
  images,
  onChange,
  onError,
}: {
  label: string;
  hint: React.ReactNode;
  images: string[];
  onChange: (next: string[]) => void;
  onError: (message: string) => void;
}) {
  const id = useId();

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    onError("");

    const next = [...images];
    for (const file of picked) {
      if (next.length >= MAX_IMAGES) {
        onError("Three images is the limit. Remove one to add another.");
        break;
      }
      const problem = rejectFile(file);
      if (problem) {
        onError(problem);
        continue;
      }
      try {
        next.push(await stripAndShrink(file));
      } catch {
        onError("That file could not be read as an image. Try a JPG or PNG.");
      }
    }
    onChange(next);
  }

  return (
    <div className="field wide">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="file" accept="image/*" multiple onChange={pick} />
      <span className="hint">{hint}</span>
      <div className="thumbs">
        {images.map((src, i) => (
          <figure key={src.slice(-32) + i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Image ${i + 1} you are about to attach`} />
            <button
              type="button"
              aria-label={`Remove image ${i + 1}`}
              onClick={() => onChange(images.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </figure>
        ))}
      </div>
    </div>
  );
}
