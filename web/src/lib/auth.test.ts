import { login, logout, parseSessionCookie, requireUser, signup } from "@/lib/auth";

jest.mock("server-only", () => ({}));

const mockSet = jest.fn();
const mockDelete = jest.fn();
jest.mock("next/headers", () => ({
  cookies: async () => ({ set: mockSet, delete: mockDelete }),
}));

const mockRedirect = jest.fn((url: string) => {
  throw new Error(`redirect:${url}`);
});
jest.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

const mockApi = jest.fn();
const mockApiWithHeaders = jest.fn();
const mockGetCurrentUser = jest.fn();
jest.mock("@/lib/api", () => ({
  api: (...args: unknown[]) => mockApi(...args),
  apiWithHeaders: (...args: unknown[]) => mockApiWithHeaders(...args),
  getCurrentUser: () => mockGetCurrentUser(),
}));

const user = { id: 1, username: "bob" };

function respondWithCookies(...setCookies: string[]): void {
  const headers = new Headers();
  for (const cookie of setCookies) headers.append("Set-Cookie", cookie);
  mockApiWithHeaders.mockResolvedValue({ data: user, headers });
}

beforeEach(() => {
  mockSet.mockReset();
  mockDelete.mockReset();
  mockApi.mockReset();
  mockApiWithHeaders.mockReset();
  mockGetCurrentUser.mockReset();
  mockRedirect.mockClear();
});

describe("parseSessionCookie", () => {
  it("extracts the value and max-age", () => {
    expect(
      parseSessionCookie([
        "other=1; Path=/",
        "session=tok.en-123; Path=/; Expires=Wed, 21 Oct 2026 07:28:00 GMT; Max-Age=2592000; HttpOnly; SameSite=Lax",
      ]),
    ).toEqual({ value: "tok.en-123", maxAge: 2592000 });
  });

  it("matches the max-age attribute case-insensitively", () => {
    expect(parseSessionCookie(["session=abc; max-age=60"])).toEqual({ value: "abc", maxAge: 60 });
  });

  it("leaves max-age undefined when it is absent or malformed", () => {
    expect(parseSessionCookie(["session=abc; Path=/"])).toEqual({ value: "abc", maxAge: undefined });
    expect(parseSessionCookie(["session=abc; Max-Age=soon"])).toEqual({
      value: "abc",
      maxAge: undefined,
    });
  });

  it("returns null without a usable session cookie", () => {
    expect(parseSessionCookie([])).toBeNull();
    expect(parseSessionCookie(["sessions=abc"])).toBeNull();
    expect(parseSessionCookie(["session=; Max-Age=0"])).toBeNull();
  });
});

describe("signup and login", () => {
  it("posts the credentials and stores the API session cookie", async () => {
    respondWithCookies("session=abc; Path=/; Max-Age=3600; HttpOnly");

    await expect(login({ login: "bob", password: "pw" })).resolves.toEqual(user);

    expect(mockApiWithHeaders).toHaveBeenCalledWith("/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ login: "bob", password: "pw" }),
    });
    expect(mockSet).toHaveBeenCalledWith("session", "abc", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: false,
      maxAge: 3600,
    });
  });

  it("uses the signup endpoint", async () => {
    respondWithCookies("session=abc; Max-Age=60");
    const input = { username: "bob", email: "b@x.io", password: "secret123" };

    await signup(input);

    expect(mockApiWithHeaders).toHaveBeenCalledWith("/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify(input),
    });
  });

  it("fails when the API does not return a session cookie", async () => {
    respondWithCookies();

    await expect(login({ login: "bob", password: "pw" })).rejects.toThrow("session cookie");
    expect(mockSet).not.toHaveBeenCalled();
  });
});

describe("logout", () => {
  it("calls the API then deletes the cookie", async () => {
    await logout();

    expect(mockApi).toHaveBeenCalledWith("/v1/auth/logout", { method: "POST" });
    expect(mockDelete).toHaveBeenCalledWith("session");
  });

  it("keeps the cookie when the API call fails", async () => {
    mockApi.mockRejectedValue(new Error("down"));

    await expect(logout()).rejects.toThrow("down");
    expect(mockDelete).not.toHaveBeenCalled();
  });
});

describe("requireUser", () => {
  it("returns the signed-in user", async () => {
    mockGetCurrentUser.mockResolvedValue(user);

    await expect(requireUser()).resolves.toBe(user);
  });

  it("redirects to /login when signed out", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    await expect(requireUser()).rejects.toThrow("redirect:/login");
  });
});
