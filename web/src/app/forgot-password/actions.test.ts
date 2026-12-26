import { ApiError } from "@/lib/api";
import { forgotPasswordAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockRequest = jest.fn();
jest.mock("@/lib/account", () => ({ requestPasswordReset: (...args: unknown[]) => mockRequest(...args) }));

function form(email: string): FormData {
  const data = new FormData();
  data.set("email", email);
  return data;
}

beforeEach(() => mockRequest.mockReset());

describe("forgotPasswordAction", () => {
  it("asks for a link", async () => {
    await expect(forgotPasswordAction({ error: null }, form(" a@b.co "))).resolves.toEqual({ error: null, saved: true });
    expect(mockRequest).toHaveBeenCalledWith("a@b.co");
  });

  it("says when reset is switched off", async () => {
    mockRequest.mockRejectedValue(new ApiError(503, "reset_unavailable", "password reset is not available right now"));

    await expect(forgotPasswordAction({ error: null }, form("a@b.co"))).resolves.toEqual({
      error: "password reset is not available right now",
      values: { email: "a@b.co" },
    });
  });
});
