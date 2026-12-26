import { ApiError } from "@/lib/api";
import { quickLogAction, readQuickLogAction, wantGameAction } from "./quick-log-actions";

jest.mock("server-only", () => ({}));

const mockGetGame = jest.fn();
jest.mock("@/lib/games", () => ({ getGame: (slug: string) => mockGetGame(slug) }));

const mockSaveLog = jest.fn();
jest.mock("@/lib/social", () => ({ saveLog: (...args: unknown[]) => mockSaveLog(...args) }));

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
  unstable_rethrow: (error: Error) => {
    if (error.message.startsWith("redirect:")) throw error;
  },
}));

const viewerLog = { status: "played", rating: 9, review: "Kept" };

beforeEach(() => {
  mockGetGame.mockReset().mockResolvedValue({ viewerLog });
  mockSaveLog.mockReset().mockImplementation((_slug, input) => Promise.resolve(input));
});

describe("quickLogAction", () => {
  it("saves the new status with the current hearts and review", async () => {
    const result = await quickLogAction("hades", { status: "backlog" }, "/");

    expect(mockSaveLog).toHaveBeenCalledWith("hades", { status: "backlog", rating: 9, review: "Kept" });
    expect(result).toMatchObject({ saved: true, error: null, log: { status: "backlog", hasReview: true } });
  });

  it("saves nothing when the current log cannot be read", async () => {
    mockGetGame.mockRejectedValue(new ApiError(503, "upstream_unavailable", "down"));

    const result = await quickLogAction("hades", { rating: 4 }, "/");

    expect(mockSaveLog).not.toHaveBeenCalled();
    expect(result.error).toBe("Could not save. Try again.");
  });

  it("sends an expired session to login with the way back", async () => {
    mockSaveLog.mockRejectedValue(new ApiError(401, "unauthorized", "log in"));

    await expect(quickLogAction("hades", { rating: 4 }, "/games?list=new")).rejects.toThrow(
      "redirect:/login?next=%2Fgames%3Flist%3Dnew",
    );
  });
});

describe("wantGameAction", () => {
  it("leaves an existing log as it is", async () => {
    const result = await wantGameAction("hades", "/");

    expect(mockSaveLog).not.toHaveBeenCalled();
    expect(result.log?.status).toBe("played");
  });

  it("adds an unlogged game to the backlog", async () => {
    mockGetGame.mockResolvedValue({ viewerLog: null });

    await wantGameAction("hades", "/");

    expect(mockSaveLog).toHaveBeenCalledWith("hades", { status: "backlog", rating: null, review: "" });
  });
});

describe("readQuickLogAction", () => {
  it("reports a failed read", async () => {
    mockGetGame.mockResolvedValue(null);

    expect((await readQuickLogAction("missing")).error).toContain("Could not load your log");
  });
});
