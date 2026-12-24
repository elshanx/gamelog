import { ApiError } from "@/lib/api";
import { updateProfileAction } from "./actions";

jest.mock("server-only", () => ({}));

const mockUpdateProfile = jest.fn();
jest.mock("@/lib/social", () => ({ updateProfile: (...args: unknown[]) => mockUpdateProfile(...args) }));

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

const initial = { error: null };

beforeEach(() => {
  mockUpdateProfile.mockReset();
  mockRevalidatePath.mockReset();
});

describe("updateProfileAction", () => {
  it("rejects an empty display name without calling the API", async () => {
    await expect(updateProfileAction(initial, form({ displayName: " ", bio: "" }))).resolves.toEqual({
      error: "Display name is required",
      values: { displayName: " ", bio: "" },
    });
    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it("returns API client errors as form state", async () => {
    mockUpdateProfile.mockRejectedValue(new ApiError(400, "validation_error", "bio is too long"));

    await expect(updateProfileAction(initial, form({ displayName: "Bob", bio: "x" }))).resolves.toEqual({
      error: "bio is too long",
      values: { displayName: "Bob", bio: "x" },
    });
  });

  it("revalidates and returns the saved values on success", async () => {
    mockUpdateProfile.mockResolvedValue({ username: "bob" });

    await expect(updateProfileAction(initial, form({ displayName: "Bob", bio: "hi" }))).resolves.toEqual({
      error: null,
      saved: true,
      values: { displayName: "Bob", bio: "hi" },
    });
    expect(mockUpdateProfile).toHaveBeenCalledWith({ displayName: "Bob", bio: "hi" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("keeps the typed values when the session has ended", async () => {
    mockUpdateProfile.mockRejectedValue(new ApiError(401, "unauthorized", "login required"));

    await expect(updateProfileAction(initial, form({ displayName: "Bob", bio: "hi" }))).resolves.toEqual({
      error: "Your session has ended. Log in in another tab, then press Save again.",
      values: { displayName: "Bob", bio: "hi" },
    });
  });
});
