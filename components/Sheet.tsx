"use client";

import { useEffect, useRef } from "react";

/** Full-screen counterfoil overlay used for the case fund and the legal sheet. */
export default function Sheet({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="doc" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
      <button className="close" ref={closeRef} onClick={onClose}>
        Close
      </button>
    </div>
  );
}
