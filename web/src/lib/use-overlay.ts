import { useLayoutEffect, useState } from "react";

export function useOverlay() {
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => () => setOpen(false), []);
  return { open, setOpen };
}
