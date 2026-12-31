import type { FeedScope } from "@/lib/social";

export const SCOPE_PATH: Record<FeedScope, string> = {
  everyone: "/activity",
  friends: "/activity?tab=friends",
};

export const SCOPE_LABEL: Record<FeedScope, string> = {
  everyone: "Everyone",
  friends: "Friends",
};
