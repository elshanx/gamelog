import { GET } from "./route";

const key = "a".repeat(43);
const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch;
  process.env.API_URL = "http://api";
});

const get = (id: string, headers?: Record<string, string>) =>
  GET(new Request("http://web/avatars/x", { headers }), { params: Promise.resolve({ id }) });

describe("avatar proxy", () => {
  it("passes the image and its caching headers through", async () => {
    mockFetch.mockResolvedValue(
      new Response("jpeg", { headers: { "Content-Type": "image/jpeg", ETag: '"x"', "Set-Cookie": "leak=1" } }),
    );

    const response = await get(key, { "If-None-Match": '"x"' });

    expect(mockFetch).toHaveBeenCalledWith(`http://api/v1/avatars/${key}`, {
      cache: "no-store",
      headers: { "If-None-Match": '"x"' },
    });
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each(["../me", "short", `${key}/..`])("does not forward %s", async (id) => {
    await expect(get(id)).resolves.toMatchObject({ status: 404 });
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
