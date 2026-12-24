import { ApiError } from "@/lib/api";
import { followAction, saveFavouritesAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockSetFollow = jest.fn();
const mockSaveFavourites = jest.fn();
jest.mock("@/lib/social", () => ({
  setFollow: (...args: unknown[]) => mockSetFollow(...args),
  saveFavourites: (...args: unknown[]) => mockSaveFavourites(...args),
}));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

beforeEach(() => {
  mockSetFollow.mockReset();
  mockSaveFavourites.mockReset();
  mockRevalidatePath.mockReset();
});

describe("followAction", () => {
  it("follows and revalidates", async () => {
    await followAction("bob", true);

    expect(mockSetFollow).toHaveBeenCalledWith("bob", true);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("redirects to /login when the session has expired", async () => {
    mockSetFollow.mockRejectedValue(new ApiError(401, "unauthorized", "expired"));

    await expect(followAction("bob", true)).rejects.toThrow("redirect:/login");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it.each(["", "x".repeat(31)])("rejects username %j", async (username) => {
    await expect(followAction(username, true)).rejects.toThrow("Invalid username");
    expect(mockSetFollow).not.toHaveBeenCalled();
  });
});

describe("saveFavouritesAction", () => {
  it("saves in order and revalidates", async () => {
    await expect(saveFavouritesAction(["b", "a"])).resolves.toBeNull();

    expect(mockSaveFavourites).toHaveBeenCalledWith(["b", "a"]);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("asks for a new login without leaving the page when the session has expired", async () => {
    mockSaveFavourites.mockRejectedValue(new ApiError(401, "unauthorized", "expired"));

    await expect(saveFavouritesAction(["a"])).resolves.toContain("session has ended");
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it.each([new ApiError(502, "upstream_unavailable", "down"), new TypeError("fetch failed")])(
    "returns a message for %s",
    async (error) => {
      mockSaveFavourites.mockRejectedValue(error);

      await expect(saveFavouritesAction(["a"])).resolves.toContain("picks are still here");
    },
  );

  it.each([[["a", "b", "c", "d", "e"]], [["a", "a"]], [[""]], [["x".repeat(201)]], ["a" as unknown as string[]]])(
    "rejects %j",
    async (slugs) => {
      await expect(saveFavouritesAction(slugs)).rejects.toThrow("Invalid");
      expect(mockSaveFavourites).not.toHaveBeenCalled();
    },
  );
});
