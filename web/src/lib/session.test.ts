import { ApiError } from "@/lib/api";
import { redirectOnExpiredSession } from "@/lib/session";

jest.mock("server-only", () => ({}));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

describe("redirectOnExpiredSession", () => {
  it("returns the request result", async () => {
    await expect(redirectOnExpiredSession(async () => "ok")).resolves.toBe("ok");
  });

  it("redirects to /login on a 401", async () => {
    await expect(
      redirectOnExpiredSession(() => Promise.reject(new ApiError(401, "unauthorized", "expired"))),
    ).rejects.toThrow("redirect:/login");
  });

  it("rethrows other API errors unchanged", async () => {
    const error = new ApiError(500, "internal", "boom");

    await expect(redirectOnExpiredSession(() => Promise.reject(error))).rejects.toBe(error);
  });
});
