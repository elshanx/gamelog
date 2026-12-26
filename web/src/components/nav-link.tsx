import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { OnPath } from "@/components/on-path";

type NavLinkProps = { href: string; label: string };

function NavAnchor({ href, label, current }: NavLinkProps & { current?: boolean }) {
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={buttonVariants({ variant: "nav" })}>
      {label}
    </Link>
  );
}

export function NavLink({ href, label }: NavLinkProps) {
  return (
    <OnPath
      path={href}
      match={<NavAnchor href={href} label={label} current />}
      other={<NavAnchor href={href} label={label} />}
    />
  );
}
