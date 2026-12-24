import { ApiError } from "@/lib/api";
import { loginAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockLogin = jest.fn();
jest.mock("@/lib/auth", () => ({ login: (...args: unknown[]) => mockLogin(...args) }));

const mockRevalidatePath = jest.fn();
jest.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args) }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

beforeEach(() => {
  mockLogin.mockReset();
  mockRevalidatePath.mockReset();
});

describe("loginAction", () => {
  const initial = { error: null };

  it("rejects invalid input without calling the API", async () => {
    await expect(loginAction(initial, form({ login: "bob" }))).resolves.toEqual({
      error: "Password is required",
      values: { login: "bob" },
    });
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("returns API client errors as form state", async () => {
    mockLogin.mockRejectedValue(new ApiError(401, "invalid_credentials", "invalid login or password"));

    await expect(loginAction(initial, form({ login: "bob", password: "pw" }))).resolves.toEqual({
      error: "invalid login or password",
      values: { login: "bob" },
    });
  });

  it("keeps the typed login when the server fails", async () => {
    mockLogin.mockRejectedValue(new ApiError(500, "internal", "boom"));

    await expect(loginAction(initial, form({ login: "bob", password: "pw" }))).resolves.toMatchObject({
      values: { login: "bob" },
    });
  });

  it("revalidates and redirects home on success", async () => {
    mockLogin.mockResolvedValue({});

    await expect(loginAction(initial, form({ login: "bob", password: "pw" }))).rejects.toThrow(
      "redirect:/",
    );
    expect(mockLogin).toHaveBeenCalledWith({ login: "bob", password: "pw" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });
});
