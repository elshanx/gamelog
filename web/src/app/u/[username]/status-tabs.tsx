import { LOG_STATUSES, type LogStatus } from "@/lib/log";
import { diaryHref } from "./profile-info";
import { TabLinks } from "./tab-links";

export function StatusTabs({ username, status }: { username: string; status: LogStatus | undefined }) {
  const tabs = [undefined, ...LOG_STATUSES].map((filter) => {
    const name = filter ?? "all";
    return { href: diaryHref(username, filter), label: name[0].toUpperCase() + name.slice(1), current: filter === status };
  });
  return <TabLinks label="Filter by status" tabs={tabs} />;
}
