import { FeedEmpty } from "@/components/feed-empty";
import { LoadError } from "@/components/load-error";
import { LogRows } from "@/components/log-list";
import { Section } from "@/components/section";
import { loadFeed } from "@/lib/social";
import { SCOPE_PATH } from "@/app/activity/scope";

export async function Friends() {
  const page = await loadFeed("friends");
  return (
    <Section title="Friends activity" href={SCOPE_PATH.friends} linkLabel="All activity">
      {page === null && <LoadError what="friends activity" />}
      {page?.items.length === 0 && <FeedEmpty />}
      {page && <LogRows logs={page.items.slice(0, 5)} showUser canLike returnTo="/" />}
    </Section>
  );
}
