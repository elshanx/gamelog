import { ApiError } from "@/lib/api";
import { resetPasswordAction } from "./actions";

jest.mock("server-only", () => ({}));
jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

const mockReset = jest.fn();
jest.mock("@/lib/account", () => ({ resetPassword: (...args: unknown[]) => mockReset(...args) }));

function form(): FormData {
  const data = new FormData();
  data.set("token", "abc");
  data.set("password", "new-password");
  return data;
}

beforeEach(() => mockReset.mockReset());

describe("resetPasswordAction", () => {
  it("sends the token with the new password", async () => {
    await expect(resetPasswordAction({ error: null }, form())).resolves.toEqual({ error: null, saved: true });
    expect(mockReset).toHaveBeenCalledWith({ token: "abc", password: "new-password" });
  });

  it("keeps neither token nor password after a failure", async () => {
    mockReset.mockRejectedValue(new ApiError(400, "invalid_token", "this link is invalid or has expired"));

    await expect(resetPasswordAction({ error: null }, form())).resolves.toEqual({
      error: "this link is invalid or has expired",
      values: {},
    });
  });
});
