import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";

export function usePopover() {
  const id = useId();
  const popover = useRef<HTMLDivElement>(null);
  const anchor = `--popover-${id.replace(/[^a-zA-Z0-9]/g, "")}`;

  useLayoutEffect(() => {
    const node = popover.current;
    return () => {
      if (node?.matches(":popover-open")) node.hidePopover();
    };
  }, []);

  return {
    trigger: { type: "button" as const, popoverTarget: id, style: { anchorName: anchor } as CSSProperties },
    menu: {
      id,
      ref: popover,
      popover: "auto" as const,
      className: "popover-menu",
      style: { positionAnchor: anchor } as CSSProperties,
    },
  };
}
