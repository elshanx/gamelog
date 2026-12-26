"use client";

import type { ComponentProps, FocusEvent } from "react";

function reveal({ target }: FocusEvent) {
  if (target.matches(":focus-visible")) target.scrollIntoView({ block: "nearest", inline: "nearest" });
}

export function ScrollRow(props: ComponentProps<"ul">) {
  return <ul {...props} onFocus={reveal} />;
}
