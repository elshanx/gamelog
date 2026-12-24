import { ApiError } from "@/lib/api";
import { findGames } from "./find-games";

jest.mock("server-only", () => ({}));

jest.mock("next/navigation", () => ({ unstable_rethrow: () => {} }));

const mockSearchGames = jest.fn();
jest.mock("@/lib/games", () => ({ searchGames: (...args: unknown[]) => mockSearchGames(...args) }));

beforeEach(() => mockSearchGames.mockReset());

describe("findGames", () => {
  it("returns the games the API found", async () => {
    mockSearchGames.mockResolvedValue([{ slug: "celeste" }]);

    await expect(findGames("celeste")).resolves.toEqual([{ slug: "celeste" }]);
    expect(mockSearchGames).toHaveBeenCalledWith("celeste");
  });

  it.each([
    [502, "upstream_unavailable", "unavailable"],
    [400, "invalid_query", "invalid"],
  ])("turns a %d %s into the %s state", async (status, code, state) => {
    mockSearchGames.mockRejectedValue(new ApiError(status, code, "nope"));

    await expect(findGames("celeste")).resolves.toBe(state);
  });

  it("lets any other failure reach the error screen", async () => {
    mockSearchGames.mockRejectedValue(new ApiError(500, "internal_error", "boom"));

    await expect(findGames("celeste")).rejects.toThrow("boom");
  });
});
