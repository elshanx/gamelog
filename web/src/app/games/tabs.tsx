import { TabBar } from "@/components/tab-bar";
import { BROWSE, type BrowseTab } from "./browse";

export function Tabs({ current }: { current: BrowseTab | null }) {
  const tabs = Object.entries(BROWSE).map(([tab, { label, href }]) => ({ href, label, current: tab === current }));
  return (
    <div className="mt-3">
      <TabBar label="Browse" tabs={tabs} />
    </div>
  );
}
