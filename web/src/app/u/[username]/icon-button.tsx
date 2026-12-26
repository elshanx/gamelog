import { cn } from "cn";
import { Button } from "@/components/ui/button";

const ICONS = { earlier: "m6 14 6-6 6 6", later: "m6 10 6 6 6-6", close: "M6 6l12 12M18 6 6 18" };

type IconButtonProps = {
  icon: keyof typeof ICONS;
  label: string;
  off?: boolean;
  className?: string;
  onClick: (button: HTMLButtonElement) => void;
};

export function IconButton({ icon, label, off, className = "", onClick }: IconButtonProps) {
  return (
    <Button
      variant="icon"
      size="icon"
      className={cn(className)}
      aria-label={label}
      aria-disabled={off}
      onClick={(event) => !off && onClick(event.currentTarget)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth={2.6}>
        <path d={ICONS[icon]} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Button>
  );
}
