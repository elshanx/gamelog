import Link from "next/link";
import { profilePath } from "@/lib/params";
import type { Library } from "@/lib/social";
import { diaryHref } from "./profile-info";
import { TabLinks } from "./tab-links";

type ProfileNavProps = { username: string; view: "shelf" | "diary"; library: Library };

const SECTIONS = [
  { id: "now-playing", label: "Playing", status: "playing" },
  { id: "played", label: "Played", status: "played" },
  { id: "backlog", label: "Backlog", status: "backlog" },
] as const;

export function ProfileNav({ username, view, library }: ProfileNavProps) {
  const base = profilePath(username);
  return (
    <div className="gutter flex flex-wrap items-center justify-between gap-3">
      <TabLinks
        label="Views"
        tabs={[
          { href: base, label: "Shelf", current: view === "shelf" },
          { href: diaryHref(username), label: "Diary", current: view === "diary" },
        ]}
      />
      {view === "shelf" && (
        <nav aria-label="Jump to" className="tab-tray flex flex-wrap gap-1">
          {SECTIONS.filter(({ status }) => library[status].total > 0).map(({ id, label, status }) => (
            <Link key={id} href={`#${id}`} className="tab">
              {label}
              <span className="font-normal tabular-nums opacity-80">{library[status].total}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
