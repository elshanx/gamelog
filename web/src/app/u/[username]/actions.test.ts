import { ApiError } from "@/lib/api";
import { followAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockSetFollow = jest.fn();
jest.mock("@/lib/social", () => ({ setFollow: (...args: unknown[]) => mockSetFollow(...args) }));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

beforeEach(() => {
  mockSetFollow.mockReset();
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
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it.each(["", "x".repeat(31)])("rejects username %j", async (username) => {
    await expect(followAction(username, true)).rejects.toThrow("Invalid username");
    expect(mockSetFollow).not.toHaveBeenCalled();
  });
});
