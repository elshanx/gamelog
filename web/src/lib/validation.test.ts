import {
  assertLogId,
  assertText,
  MAX_BIO_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_USERNAME_LENGTH,
  parseLogin,
  parseLogInput,
  parseProfileInput,
  parseSignup,
} from "@/lib/validation";

function form(fields: Record<string, string | Blob>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

describe("parseLogin", () => {
  it("trims the login but keeps the password untouched", () => {
    expect(parseLogin(form({ login: " bob ", password: " pw " }))).toEqual({
      ok: true,
      value: { login: "bob", password: " pw " },
    });
  });

  it("requires both fields and rejects file uploads", () => {
    expect(parseLogin(form({ login: "bob" }))).toEqual({ ok: false, error: "Password is required" });
    expect(parseLogin(form({ login: new Blob(["x"]), password: "pw" }))).toEqual({
      ok: false,
      error: "Login is required",
    });
  });

  it("caps the password length", () => {
    const result = parseLogin(form({ login: "bob", password: "x".repeat(MAX_PASSWORD_LENGTH + 1) }));
    expect(result).toEqual({ ok: false, error: "Password must be at most 128 characters" });
  });
});

describe("parseSignup", () => {
  it("returns trimmed fields", () => {
    expect(parseSignup(form({ username: " bob ", email: " b@x.io ", password: "secret123" }))).toEqual({
      ok: true,
      value: { username: "bob", email: "b@x.io", password: "secret123" },
    });
  });

  it("rejects missing and overlong values", () => {
    expect(parseSignup(form({ username: "", email: "b@x.io", password: "secret123" }))).toEqual({
      ok: false,
      error: "Username is required",
    });
    expect(
      parseSignup(
        form({ username: "u".repeat(MAX_USERNAME_LENGTH + 1), email: "b@x.io", password: "secret123" }),
      ),
    ).toMatchObject({ ok: false });
  });
});

describe("parseLogInput", () => {
  it("parses status, rating and review", () => {
    expect(parseLogInput(form({ status: "played", rating: "7", review: " great " }))).toEqual({
      ok: true,
      value: { status: "played", rating: 7, review: "great" },
    });
  });

  it("maps an empty rating to null and allows an empty review", () => {
    expect(parseLogInput(form({ status: "backlog", rating: "", review: "" }))).toEqual({
      ok: true,
      value: { status: "backlog", rating: null, review: "" },
    });
  });

  it("rejects unknown statuses", () => {
    expect(parseLogInput(form({ status: "dropped", rating: "", review: "" }))).toEqual({
      ok: false,
      error: "Status is invalid",
    });
    expect(parseLogInput(form({ rating: "", review: "" }))).toMatchObject({ ok: false });
  });

  it.each(["0", "11", "-1", "1.5", "abc", "1e1", " 5"])("rejects rating %j", (rating) => {
    expect(parseLogInput(form({ status: "played", rating, review: "" }))).toEqual({
      ok: false,
      error: "Rating is invalid",
    });
  });

  it("caps the review length", () => {
    const review = "x".repeat(MAX_REVIEW_LENGTH + 1);
    expect(parseLogInput(form({ status: "played", rating: "", review }))).toEqual({
      ok: false,
      error: "Review must be at most 10000 characters",
    });
  });
});

describe("parseProfileInput", () => {
  it("counts a submitted CRLF line break as one character", () => {
    const bio = "a\r\n".repeat(MAX_BIO_LENGTH / 2);

    expect(parseProfileInput(form({ displayName: "Bob", bio }))).toMatchObject({
      ok: true,
      value: { bio: "a\n".repeat(MAX_BIO_LENGTH / 2).trim() },
    });
  });

  it("accepts a display name with an empty bio", () => {
    expect(parseProfileInput(form({ displayName: " Bob ", bio: "" }))).toEqual({
      ok: true,
      value: { displayName: "Bob", bio: "" },
    });
  });

  it("requires a display name and caps lengths", () => {
    expect(parseProfileInput(form({ displayName: "  ", bio: "" }))).toEqual({
      ok: false,
      error: "Display name is required",
    });
    expect(
      parseProfileInput(form({ displayName: "x".repeat(MAX_DISPLAY_NAME_LENGTH + 1), bio: "" })),
    ).toMatchObject({ ok: false });
    expect(parseProfileInput(form({ displayName: "Bob", bio: "x".repeat(MAX_BIO_LENGTH + 1) }))).toMatchObject({
      ok: false,
    });
  });

  it("counts characters the way the server does, so an emoji is one", () => {
    const bio = "🎮".repeat(MAX_BIO_LENGTH);

    expect(parseProfileInput(form({ displayName: "Bob", bio }))).toMatchObject({ ok: true });
    expect(parseProfileInput(form({ displayName: "Bob", bio: `${bio}🎮` }))).toMatchObject({ ok: false });
  });
});

describe("assertLogId", () => {
  it("accepts positive integers", () => {
    expect(assertLogId(12)).toBe(12);
  });

  it.each([0, -1, 1.5, NaN, "3", null, Number.MAX_SAFE_INTEGER + 1])("rejects %p", (value) => {
    expect(() => assertLogId(value)).toThrow("Invalid log id");
  });
});

describe("assertText", () => {
  it("accepts non-empty strings within the limit", () => {
    expect(assertText("bob", "username", 3)).toBe("bob");
  });

  it.each(["", "toolong", 5, undefined])("rejects %p", (value) => {
    expect(() => assertText(value, "username", 3)).toThrow("Invalid username");
  });
});
