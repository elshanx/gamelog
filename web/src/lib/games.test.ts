import { ApiError } from "@/lib/api";
import { getGame, loadGameList, loadSimilarGames, searchGames } from "@/lib/games";

jest.mock("server-only", () => ({}));

const mockApi = jest.fn();
jest.mock("@/lib/api", () => ({
  ...jest.requireActual("@/lib/api"),
  api: (...args: unknown[]) => mockApi(...args),
}));

beforeEach(() => mockApi.mockReset());

describe("searchGames", () => {
  it("encodes the query and unwraps the games array", async () => {
    const games = [{ id: 1, slug: "zelda", name: "Zelda", coverUrl: "", releaseYear: 1986 }];
    mockApi.mockResolvedValue({ games });

    await expect(searchGames("zelda & link/é")).resolves.toEqual(games);
    expect(mockApi).toHaveBeenCalledWith(
      `/v1/games/search?q=${encodeURIComponent("zelda & link/é")}`,
    );
  });

  it("rethrows errors", async () => {
    mockApi.mockRejectedValue(new ApiError(400, "invalid_query", "bad"));

    await expect(searchGames("")).rejects.toMatchObject({ code: "invalid_query" });
  });
});

describe("getGame", () => {
  it("encodes the slug", async () => {
    mockApi.mockResolvedValue({ slug: "a/b" });

    await getGame("a/b?c");
    expect(mockApi).toHaveBeenCalledWith(`/v1/games/${encodeURIComponent("a/b?c")}`);
  });

  it("never treats the search endpoint as a game", async () => {
    await expect(getGame("search")).resolves.toBeNull();
    expect(mockApi).not.toHaveBeenCalled();
  });

  it("returns null on 404", async () => {
    mockApi.mockRejectedValue(new ApiError(404, "not_found", "nope"));

    await expect(getGame("missing")).resolves.toBeNull();
  });

  it("rethrows other errors", async () => {
    mockApi.mockRejectedValue(new ApiError(502, "upstream_unavailable", "down"));

    await expect(getGame("x")).rejects.toMatchObject({ status: 502 });
  });
});

describe("loadGameList", () => {
  it("unwraps the list", async () => {
    mockApi.mockResolvedValue({ games: [] });

    await expect(loadGameList("upcoming")).resolves.toEqual([]);
    expect(mockApi).toHaveBeenCalledWith("/v1/game-lists/upcoming");
  });

  it("returns null instead of throwing when the list fails", async () => {
    mockApi.mockRejectedValue(new ApiError(502, "upstream_unavailable", "down"));

    await expect(loadGameList("popular")).resolves.toBeNull();
  });
});

describe("loadSimilarGames", () => {
  it("encodes the slug and unwraps the list", async () => {
    mockApi.mockResolvedValue({ games: [] });

    await expect(loadSimilarGames("a/b")).resolves.toEqual([]);
    expect(mockApi).toHaveBeenCalledWith(`/v1/games/${encodeURIComponent("a/b")}/similar`);
  });

  it("gives no games instead of throwing when the request fails", async () => {
    mockApi.mockRejectedValue(new ApiError(502, "upstream_unavailable", "down"));

    await expect(loadSimilarGames("x")).resolves.toEqual([]);
  });
});
