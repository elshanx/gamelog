import { ApiError } from "@/lib/api";
import { failedForm, toFormState } from "@/lib/form-state";

jest.mock("server-only", () => ({}));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

describe("failedForm", () => {
  it("returns the submitted values with the error", () => {
    const data = form({ status: "playing", rating: "", review: " half done " });

    expect(failedForm("nope", data)).toEqual({
      error: "nope",
      values: { status: "playing", rating: "", review: " half done " },
    });
  });

  it("never returns passwords or unknown fields", () => {
    const data = form({ login: "bob", password: "secret", $ACTION_KEY: "k", token: "t" });

    expect(failedForm("nope", data).values).toEqual({ login: "bob" });
  });
});

describe("toFormState", () => {
  it("keeps the values for API client errors", () => {
    const error = new ApiError(409, "taken", "username is taken");

    expect(toFormState(error, form({ username: "bob", password: "secret" }))).toEqual({
      error: "username is taken",
      values: { username: "bob" },
    });
  });

  it.each([new ApiError(500, "internal", "boom"), new TypeError("fetch failed")])(
    "keeps the values when the server cannot be reached",
    (error) => {
      expect(toFormState(error, form({ username: "bob", password: "secret" }))).toEqual({
        error: "Could not reach the server. What you typed is still here, so try again.",
        values: { username: "bob" },
      });
    },
  );

  it("rethrows anything else", () => {
    const error = new Error("redirect");

    expect(() => toFormState(error, form({}))).toThrow(error);
  });
});
