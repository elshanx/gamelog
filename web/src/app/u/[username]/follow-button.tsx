import { SubmitButton } from "@/components/submit-button";
import { followAction } from "./actions";

export function FollowButton({ username, name, following }: { username: string; name: string; following: boolean }) {
  return (
    <form action={followAction.bind(null, username, !following)}>
      <SubmitButton
        variant={following ? "secondary" : "primary"}
        pendingLabel="Saving"
        label={`${following ? "Unfollow" : "Follow"} ${name}`}
      >
        {following ? "Following" : "Follow"}
      </SubmitButton>
    </form>
  );
}
