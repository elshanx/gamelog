import { api, ApiError, apiWithHeaders, getCurrentUser, lookUpUser } from "@/lib/api";

jest.mock("server-only", () => ({}));

const mockGet = jest.fn();
jest.mock("next/headers", () => ({
  cookies: async () => ({ get: mockGet }),
}));

const fetchMock = jest.fn();

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  process.env.API_URL = "http://api.test";
  global.fetch = fetchMock;
  fetchMock.mockReset();
  mockGet.mockReset();
});

describe("api", () => {
  it("prefixes API_URL, forwards the session cookie and parses JSON", async () => {
    mockGet.mockReturnValue({ value: "abc123" });
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    const result = await api<{ ok: boolean }>("/v1/thing");

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/v1/thing");
    const headers = new Headers(init.headers);
    expect(headers.get("Cookie")).toBe("session=abc123");
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("omits the cookie when there is no session and sets content type for bodies", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(jsonResponse(200, {}));

    await api("/v1/thing", { method: "POST", body: JSON.stringify({ a: 1 }) });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.has("Cookie")).toBe(false);
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("throws ApiError with status, code and message on non-ok responses", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(
      jsonResponse(404, { error: { code: "not_found", message: "no such game" } }),
    );

    await expect(api("/v1/games/1")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "not_found",
      message: "no such game",
    });
  });

  it("falls back to an unknown code when the error body is not JSON", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(new Response("oops", { status: 502 }));

    await expect(api("/v1/x")).rejects.toMatchObject({ status: 502, code: "unknown" });
  });

  it("falls back to unknown and statusText when the JSON error body has no error key", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ detail: "x" }), { status: 500, statusText: "Server Error" }),
    );

    await expect(api("/v1/x")).rejects.toMatchObject({
      status: 500,
      code: "unknown",
      message: "Server Error",
    });
  });

  it("throws a clear error when API_URL is unset", async () => {
    delete process.env.API_URL;

    await expect(api("/v1/x")).rejects.toThrow("API_URL is not set");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("apiWithHeaders", () => {
  it("returns the parsed body together with the response headers", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 201,
        headers: [
          ["Content-Type", "application/json"],
          ["Set-Cookie", "session=abc; Max-Age=60"],
        ],
      }),
    );

    const { data, headers } = await apiWithHeaders<{ ok: boolean }>("/v1/thing");

    expect(data).toEqual({ ok: true });
    expect(headers.getSetCookie()).toEqual(["session=abc; Max-Age=60"]);
  });

  it("returns undefined data for 204 responses", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiWithHeaders("/v1/thing", { method: "DELETE" })).resolves.toMatchObject({
      data: undefined,
    });
  });
});

describe("getCurrentUser", () => {
  it("returns null on 401", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(
      jsonResponse(401, { error: { code: "unauthorized", message: "no session" } }),
    );

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("rethrows other errors", async () => {
    mockGet.mockReturnValue(undefined);
    fetchMock.mockResolvedValue(
      jsonResponse(500, { error: { code: "internal", message: "boom" } }),
    );

    await expect(getCurrentUser()).rejects.toBeInstanceOf(ApiError);
  });
});

describe("lookUpUser", () => {
  it("answers undefined, not guest, when the API is unreachable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(lookUpUser()).resolves.toBeUndefined();
  });
});
