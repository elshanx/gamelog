"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { tidyBreaks } from "@/lib/format";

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
      <p ref={measure} className={`wrap-anywhere whitespace-pre-line [unicode-bidi:plaintext] ${open ? openClass : clamp}`}>
        {tidyBreaks(text)}
      </p>
      {(clipped || open) && (
        <Button
          variant="link"
          size="text"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Show less" : moreLabel}
        </Button>
      )}
    </>
  );
}
