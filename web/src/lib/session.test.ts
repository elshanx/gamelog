import { ApiError } from "@/lib/api";
import { redirectOnExpiredSession } from "@/lib/session";

jest.mock("server-only", () => ({}));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

describe("redirectOnExpiredSession", () => {
  it("returns the request result", async () => {
    await expect(redirectOnExpiredSession(async () => "ok")).resolves.toBe("ok");
  });

  it("drops the signed-in layout and redirects to /login on a 401", async () => {
    await expect(
      redirectOnExpiredSession(() => Promise.reject(new ApiError(401, "unauthorized", "expired"))),
    ).rejects.toThrow("redirect:/login");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("rethrows other API errors unchanged", async () => {
    const error = new ApiError(500, "internal", "boom");

    await expect(redirectOnExpiredSession(() => Promise.reject(error))).rejects.toBe(error);
  });
});
