import { namedFields, readableError } from "@/lib/field-errors";

const SIGNUP = ["username", "email", "password"];

describe("namedFields", () => {
  it("ties a message to the one field it names", () => {
    expect(namedFields("password must be at least 8 characters", SIGNUP)).toEqual(["password"]);
    expect(namedFields("Display name is required", ["displayName", "bio"])).toEqual(["displayName"]);
    expect(namedFields("displayName must be 1-50 characters", ["displayName", "bio"])).toEqual(["displayName"]);
  });

  it("returns every field a shared message names", () => {
    expect(namedFields("username or email is already taken", SIGNUP)).toEqual(["username", "email"]);
    expect(namedFields("invalid login or password", ["login", "password"])).toEqual(["login", "password"]);
  });

  it("ties nothing to a message about the whole form", () => {
    expect(namedFields("too many attempts, try again in 4s", SIGNUP)).toEqual([]);
    expect(namedFields(null, SIGNUP)).toEqual([]);
  });
});

describe("readableError", () => {
  it("spells out the retry delay", () => {
    expect(readableError("too many attempts, try again in 4s")).toBe("Too many attempts, try again in 4 seconds");
    expect(readableError("too many attempts, try again in 1s")).toBe("Too many attempts, try again in 1 second");
  });

  it("starts API messages with a capital letter", () => {
    expect(readableError("invalid login or password")).toBe("Invalid login or password");
  });

  it("renames API field names", () => {
    expect(readableError("displayName must be 1-50 characters")).toBe("Display name must be 1-50 characters");
    expect(readableError(null)).toBeNull();
  });
});
