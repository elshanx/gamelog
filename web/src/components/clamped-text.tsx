"use client";

import { useCallback, useState } from "react";

type ClampedTextProps = { text: string; clamp: string; openClass?: string; moreLabel?: string };

export function ClampedText({ text, clamp, openClass = "", moreLabel = "Read all" }: ClampedTextProps) {
  const [open, setOpen] = useState(false);
  const [clipped, setClipped] = useState(false);
  const measure = useCallback((paragraph: HTMLParagraphElement) => {
    const observer = new ResizeObserver(() => setClipped(paragraph.scrollHeight > paragraph.clientHeight + 1));
    observer.observe(paragraph);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <p ref={measure} className={`wrap-anywhere whitespace-pre-line ${open ? openClass : clamp}`}>
        {text}
      </p>
      {(clipped || open) && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="link inline-flex min-h-11 cursor-pointer items-center text-base font-semibold"
        >
          {open ? "Show less" : moreLabel}
        </button>
      )}
    </>
  );
}
