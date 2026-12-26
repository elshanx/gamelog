"use client";

import { useLayoutEffect, useState, type ComponentProps } from "react";
import { TextField } from "@/components/field";
import { Button } from "@/components/ui/button";

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth={2.2} strokeLinecap="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
      {crossed && <path d="M4 20 20 4" />}
    </svg>
  );
}

export function PasswordField(props: ComponentProps<typeof TextField>) {
  const [shown, setShown] = useState(false);
  useLayoutEffect(() => () => setShown(false), []);
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      className="pr-13"
      trailing={
        <Button
          variant="icon"
          size="icon"
          className="absolute top-1/2 right-1 -translate-y-1/2 pointer-fine:size-8"
          aria-label="Show password"
          aria-pressed={shown}
          onClick={() => setShown((current) => !current)}
        >
          <EyeIcon crossed={shown} />
        </Button>
      }
    />
  );
}
