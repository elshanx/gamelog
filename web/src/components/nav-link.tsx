import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { OnPath } from "@/components/on-path";

type NavLinkProps = { href: string; label: string };

function NavAnchor({ href, label, current }: NavLinkProps & { current?: boolean }) {
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={buttonClass("nav")}>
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
