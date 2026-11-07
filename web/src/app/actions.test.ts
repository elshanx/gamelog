import { likeLogAction, logoutAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockLogout = jest.fn();
jest.mock("@/lib/auth", () => ({ logout: () => mockLogout() }));

const mockSetLike = jest.fn();
jest.mock("@/lib/social", () => ({ setLike: (...args: unknown[]) => mockSetLike(...args) }));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

beforeEach(() => {
  mockLogout.mockReset();
  mockSetLike.mockReset();
  mockRevalidatePath.mockReset();
});

describe("likeLogAction", () => {
  it("sets the like and revalidates", async () => {
    await likeLogAction(4, true);

    expect(mockSetLike).toHaveBeenCalledWith(4, true);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("rejects an invalid log id", async () => {
    await expect(likeLogAction(-1, true)).rejects.toThrow("Invalid log id");
    await expect(likeLogAction("4" as unknown as number, true)).rejects.toThrow("Invalid log id");
    expect(mockSetLike).not.toHaveBeenCalled();
  });

  it("treats a non-boolean flag as an unlike", async () => {
    await likeLogAction(4, "true" as unknown as boolean);

    expect(mockSetLike).toHaveBeenCalledWith(4, false);
  });
});

describe("logoutAction", () => {
  it("logs out and redirects home", async () => {
    await expect(logoutAction()).rejects.toThrow("redirect:/");

    expect(mockLogout).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });
});
