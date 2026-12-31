import { ApiError } from "@/lib/api";
import {
  getFeed,
  getGameLogs,
  getMyGames,
  getStatuses,
  getProfile,
  getLibraryPage,
  getUserLogs,
  removeLog,
  saveFavourites,
  saveLog,
  setFollow,
  setLike,
  updateProfile,
} from "@/lib/social";

jest.mock("server-only", () => ({}));

const mockApi = jest.fn();
jest.mock("@/lib/api", () => ({
  ...jest.requireActual("@/lib/api"),
  api: (...args: unknown[]) => mockApi(...args),
}));

beforeEach(() => mockApi.mockReset());

describe("page queries", () => {
  it("builds the feed URL with and without a cursor", async () => {
    await getFeed("friends");
    await getFeed("friends", "c 1");

    expect(mockApi).toHaveBeenNthCalledWith(1, "/v1/feed");
    expect(mockApi).toHaveBeenNthCalledWith(2, "/v1/feed?cursor=c+1");
  });

  it("encodes the game slug and cursor for game logs", async () => {
    await getGameLogs("a/b?c", { cursor: "x&y" });

    expect(mockApi).toHaveBeenCalledWith(`/v1/games/${encodeURIComponent("a/b?c")}/logs?cursor=x%26y`);
  });

  it("adds the status filter and cursor for user logs", async () => {
    await getUserLogs("bob/../x", { status: "playing", cursor: "n" });
    await getUserLogs("bob", {});

    expect(mockApi).toHaveBeenNthCalledWith(
      1,
      `/v1/users/${encodeURIComponent("bob/../x")}/logs?status=playing&cursor=n`,
    );
    expect(mockApi).toHaveBeenNthCalledWith(2, "/v1/users/bob/logs");
  });
});

describe("getLibraryPage", () => {
  it("sends only the sort, rating and page that differ from the default", async () => {
    await getLibraryPage("bob", "played", { sort: "recent", rating: null, page: 1 });
    await getLibraryPage("bob", "backlog", { sort: "title", rating: 9, page: 3 });

    expect(mockApi.mock.calls).toEqual([
      ["/v1/users/bob/library/played"],
      ["/v1/users/bob/library/backlog?sort=title&rating=9&page=3"],
    ]);
  });
});

describe("getProfile", () => {
  it("returns null on 404", async () => {
    mockApi.mockRejectedValue(new ApiError(404, "not_found", "nope"));

    await expect(getProfile("ghost")).resolves.toBeNull();
  });

  it("rethrows other errors", async () => {
    mockApi.mockRejectedValue(new ApiError(500, "internal", "boom"));

    await expect(getProfile("bob")).rejects.toMatchObject({ status: 500 });
  });
});

describe("mutations", () => {
  it("puts and deletes the viewer's log for a game", async () => {
    const input = { status: "played" as const, rating: 7, review: "good" };

    await saveLog("zelda", input);
    await removeLog("zelda");

    expect(mockApi).toHaveBeenNthCalledWith(1, "/v1/games/zelda/log", {
      method: "PUT",
      body: JSON.stringify(input),
    });
    expect(mockApi).toHaveBeenNthCalledWith(2, "/v1/games/zelda/log", { method: "DELETE" });
  });

  it("likes with PUT and unlikes with DELETE", async () => {
    await setLike(5, true);
    await setLike(5, false);

    expect(mockApi).toHaveBeenNthCalledWith(1, "/v1/logs/5/like", { method: "PUT" });
    expect(mockApi).toHaveBeenNthCalledWith(2, "/v1/logs/5/like", { method: "DELETE" });
  });

  it("follows with PUT and unfollows with DELETE on an encoded username", async () => {
    await setFollow("a b", true);
    await setFollow("a b", false);

    expect(mockApi).toHaveBeenNthCalledWith(1, "/v1/users/a%20b/follow", { method: "PUT" });
    expect(mockApi).toHaveBeenNthCalledWith(2, "/v1/users/a%20b/follow", { method: "DELETE" });
  });

  it("patches the current user", async () => {
    await updateProfile({ displayName: "Bob", bio: "hi" });

    expect(mockApi).toHaveBeenCalledWith("/v1/me", {
      method: "PATCH",
      body: JSON.stringify({ displayName: "Bob", bio: "hi" }),
    });
  });
});

describe("stale pages", () => {
  it("shows the first page when the cursor is invalid", async () => {
    mockApi.mockRejectedValueOnce(new ApiError(400, "invalid_cursor", "cursor is invalid"));

    await getUserLogs("bob", { status: "playing", cursor: "junk" });

    expect(mockApi).toHaveBeenLastCalledWith("/v1/users/bob/logs?status=playing");
  });

  it("treats removing or liking a log that is gone as done", async () => {
    mockApi.mockRejectedValue(new ApiError(404, "not_found", "log not found"));

    await expect(removeLog("zelda")).resolves.toBeUndefined();
    await expect(setLike(5, true)).resolves.toBeUndefined();
  });

  it("still reports an expired session", async () => {
    mockApi.mockRejectedValue(new ApiError(401, "unauthorized", "log in"));

    await expect(removeLog("zelda")).rejects.toMatchObject({ status: 401 });
  });
});

describe("library", () => {
  it("searches my games by name and page", async () => {
    await getMyGames("zelda & link", 2);

    expect(mockApi).toHaveBeenCalledWith("/v1/me/games?q=zelda+%26+link&page=2");
  });

  it("looks up the status of each listed game", async () => {
    mockApi.mockResolvedValueOnce({ statuses: { "a&b": "played" } });

    await expect(getStatuses(["a&b", "c"])).resolves.toEqual({ "a&b": "played" });
    expect(mockApi).toHaveBeenCalledWith("/v1/me/statuses?slug=a%26b&slug=c");
  });

  it("asks for no statuses without games", async () => {
    await expect(getStatuses([])).resolves.toEqual({});
    expect(mockApi).not.toHaveBeenCalled();
  });

  it("replaces the favourites in order", async () => {
    await saveFavourites(["b", "a"]);

    expect(mockApi).toHaveBeenCalledWith("/v1/me/favourites", { method: "PUT", body: '{"slugs":["b","a"]}' });
  });
});
