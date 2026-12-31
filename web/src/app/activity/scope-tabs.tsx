import { TabBar } from "@/components/tab-bar";
import type { FeedScope } from "@/lib/social";
import { SCOPE_LABEL, SCOPE_PATH } from "./scope";

export function ScopeTabs({ current }: { current: FeedScope }) {
  const tabs = (["everyone", "friends"] as const).map((scope) => ({
    href: SCOPE_PATH[scope],
    label: SCOPE_LABEL[scope],
    current: scope === current,
  }));
  return <TabBar label="Activity from" tabs={tabs} />;
}
