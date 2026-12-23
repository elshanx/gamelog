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

  it("revalidates and redirects to the profile on success", async () => {
    mockUpdateProfile.mockResolvedValue({ username: "bob" });

    await expect(updateProfileAction(initial, form({ displayName: "Bob", bio: "hi" }))).rejects.toThrow(
      "redirect:/u/bob",
    );
    expect(mockUpdateProfile).toHaveBeenCalledWith({ displayName: "Bob", bio: "hi" });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });
});
