/** @jest-environment node */
import { GET } from "./route";

const mockSearchGames = jest.fn();
jest.mock("@/lib/games", () => ({ searchGames: (query: string) => mockSearchGames(query) }));

const suggest = (query: string) => GET(new Request(`http://web/search-suggestions?q=${encodeURIComponent(query)}`));

beforeEach(() => mockSearchGames.mockReset());

it("returns at most six games", async () => {
  mockSearchGames.mockResolvedValue(Array.from({ length: 9 }, (_, id) => ({ id })));

  const response = await suggest(" cartel ");

  expect(mockSearchGames).toHaveBeenCalledWith("cartel");
  expect((await response.json()).games).toHaveLength(6);
});

it("does not search for fewer than two characters", async () => {
  const response = await suggest("a");

  expect(await response.json()).toEqual({ games: [] });
  expect(mockSearchGames).not.toHaveBeenCalled();
});

it("answers with no games when the search fails", async () => {
  mockSearchGames.mockRejectedValue(new Error("down"));

  const response = await suggest("cartel");

  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ games: [] });
});
