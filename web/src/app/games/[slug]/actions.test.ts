import { ApiError } from "@/lib/api";
import { saveLogAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockSaveLog = jest.fn();
jest.mock("@/lib/social", () => ({
  saveLog: (...args: unknown[]) => mockSaveLog(...args),
}));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const initial = { error: null };

beforeEach(() => {
  mockSaveLog.mockReset();
  mockRevalidatePath.mockReset();
});

describe("saveLogAction", () => {
  it("saves a validated log and revalidates", async () => {
    mockSaveLog.mockResolvedValue({});

    const state = await saveLogAction("zelda", initial, form({ status: "played", rating: "9", review: "" }));

    expect(state).toEqual({ error: null });
    expect(mockSaveLog).toHaveBeenCalledWith("zelda", { status: "played", rating: 9, review: "" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("rejects invalid input without calling the API", async () => {
    const state = await saveLogAction("zelda", initial, form({ status: "bogus", rating: "", review: "" }));

    expect(state).toEqual({
      error: "Status is invalid",
      values: { status: "bogus", rating: "", review: "" },
    });
    expect(mockSaveLog).not.toHaveBeenCalled();
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("rejects an invalid slug", async () => {
    await expect(
      saveLogAction("", initial, form({ status: "played", rating: "", review: "" })),
    ).rejects.toThrow("Invalid slug");
    expect(mockSaveLog).not.toHaveBeenCalled();
  });

  it("surfaces API validation errors", async () => {
    mockSaveLog.mockRejectedValue(new ApiError(400, "invalid_log", "backlog games cannot be rated"));

    const state = await saveLogAction("zelda", initial, form({ status: "backlog", rating: "5", review: "" }));

    expect(state).toEqual({
      error: "backlog games cannot be rated",
      values: { status: "backlog", rating: "5", review: "" },
    });
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it.each([new ApiError(500, "internal", "boom"), new TypeError("fetch failed")])(
    "keeps the typed values when the save fails with %s",
    async (failure) => {
      mockSaveLog.mockRejectedValue(failure);

      const state = await saveLogAction("zelda", initial, form({ status: "played", rating: "", review: "long" }));

      expect(state).toEqual({
        error: "Could not save just now. Your text is still here, so try again.",
        values: { status: "played", rating: "", review: "long" },
      });
    },
  );

  it("sends an expired session to log in and back to the game", async () => {
    mockSaveLog.mockRejectedValue(new ApiError(401, "unauthorized", "expired"));

    await expect(
      saveLogAction("zelda", initial, form({ status: "played", rating: "", review: "" })),
    ).rejects.toMatchObject({ digest: expect.stringContaining("/login?next=%2Fgames%2Fzelda") });
  });
});
