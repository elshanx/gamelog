import type { Log } from "@/lib/social";
import { groupByDay, laneHref, parseLane, seeAllLinks, stageEntries, stageKeyAction, stepIndex, stepLane } from "@/lib/stage";

const now = new Date("2026-12-24T12:00:00Z");

function log(overrides: Partial<Log> & { id: number; gameId?: number }): Log {
  const { gameId = overrides.id, ...rest } = overrides;
  return {
    status: "played",
    rating: null,
    review: "",
    createdAt: "2026-12-01T12:00:00Z",
    updatedAt: "2026-12-24T09:00:00Z",
    playedAt: null,
    likeCount: 0,
    likedByViewer: false,
    user: { id: 1, username: "mara", displayName: "Mara", bio: "", avatarUrl: "", createdAt: "2026-01-01T00:00:00Z" },
    game: { id: gameId, slug: `game-${gameId}`, name: "Game", coverUrl: "", artworkUrl: "", releaseYear: null, theme: null },
    ...rest,
  };
}

describe("parseLane", () => {
  it.each([
    ["playing", "playing"],
    ["backlog", "backlog"],
    ["friends", "friends"],
    ["nope", "friends"],
    [null, "friends"],
  ])("reads %j as %s", (value, expected) => {
    expect(parseLane(value)).toBe(expected);
  });
});

describe("laneHref", () => {
  it("sets the lane and keeps other params", () => {
    expect(laneHref("playing", "cursor=abc")).toBe("/?cursor=abc&lane=playing");
  });

  it("drops the param for the default lane", () => {
    expect(laneHref("friends", "lane=backlog")).toBe("/");
  });
});

describe("stepLane", () => {
  it("wraps in both directions", () => {
    expect(stepLane("friends", -1)).toBe("backlog");
    expect(stepLane("backlog", 1)).toBe("friends");
    expect(stepLane("friends", 1)).toBe("playing");
  });
});

describe("stepIndex", () => {
  it.each([
    [0, -1, 5, 0],
    [0, 1, 5, 1],
    [4, 1, 5, 4],
    [0, 1, 1, 0],
    [0, 1, 0, 0],
  ])("from %d by %d in %d", (index, delta, length, expected) => {
    expect(stepIndex(index, delta, length)).toBe(expected);
  });
});

describe("seeAllLinks", () => {
  it("links only the lists that have more to show", () => {
    expect(seeAllLinks("bob", { playing: null, backlog: "c" })).toEqual({ playing: undefined, backlog: "/u/bob#backlog" });
  });
});

describe("stageEntries", () => {
  it("dates a played log by when it was played", () => {
    const [entry] = stageEntries([log({ id: 1, playedAt: "2026-12-23T09:00:00Z" })], { now, own: false });

    expect(entry.when).toBe("yesterday");
  });

  it("borrows a friend's review for an own log without one", () => {
    const friendLog = log({ id: 9, gameId: 1, review: "Great" });

    const [entry] = stageEntries([log({ id: 1, gameId: 1 })], { now, own: true, friendLogs: [friendLog] });

    expect(entry.voice).toBe(friendLog);
  });

  it("keeps the own review and ignores other games", () => {
    const friendLogs = [log({ id: 9, gameId: 2, review: "Other" })];

    const entries = stageEntries([log({ id: 1, review: "Mine" }), log({ id: 3 })], { now, own: true, friendLogs });

    expect(entries.map((entry) => entry.voice)).toEqual([null, null]);
  });
});

describe("groupByDay", () => {
  it("groups neighbouring logs by the day they were last updated", () => {
    const groups = groupByDay(
      [log({ id: 1 }), log({ id: 2 }), log({ id: 3, updatedAt: "2026-12-23T09:00:00Z" })],
      now,
    );

    expect(groups.map((group) => [group.day, group.logs.length])).toEqual([
      ["Today", 2],
      ["Yesterday", 1],
    ]);
  });
});

describe("stageKeyAction", () => {
  const body = { onDock: false, onBody: true, visible: true, blocked: false };
  const tile = { onDock: true, onBody: false, visible: true, blocked: false };

  it("moves with left and right", () => {
    expect(stageKeyAction("ArrowRight", body)).toBe("next");
    expect(stageKeyAction("ArrowLeft", tile)).toBe("previous");
  });

  it("switches lanes with up and down only from the dock or its tabs", () => {
    expect(stageKeyAction("ArrowDown", tile)).toBe("nextLane");
    expect(stageKeyAction("ArrowUp", tile)).toBe("previousLane");
    expect(stageKeyAction("ArrowDown", body)).toBeNull();
  });

  it("opens with Enter only when nothing else is focused", () => {
    expect(stageKeyAction("Enter", body)).toBe("open");
    expect(stageKeyAction("Enter", tile)).toBeNull();
  });

  it.each([
    ["a control that uses arrows has focus", { ...body, blocked: true }],
    ["the stage is scrolled away", { ...body, visible: false }],
  ])("ignores keys when %s", (_, context) => {
    expect(stageKeyAction("ArrowRight", context)).toBeNull();
  });
});
