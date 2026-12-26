import { ApiError } from "@/lib/api";
import { changePasswordAction, deleteAccountAction, uploadAvatarAction } from "./account-actions";

jest.mock("server-only", () => ({}));

const mockAccount = { changePassword: jest.fn(), deleteAccount: jest.fn(), uploadAvatar: jest.fn() };
jest.mock("@/lib/account", () => ({
  changePassword: (...args: unknown[]) => mockAccount.changePassword(...args),
  deleteAccount: (...args: unknown[]) => mockAccount.deleteAccount(...args),
  uploadAvatar: (...args: unknown[]) => mockAccount.uploadAvatar(...args),
}));

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

function form(fields: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const initial = { error: null };
const passwords = { currentPassword: "old-password", newPassword: "new-password" };

beforeEach(() => jest.resetAllMocks());

describe("changePasswordAction", () => {
  it("saves", async () => {
    await expect(changePasswordAction(initial, form(passwords))).resolves.toEqual({ error: null, saved: true });
    expect(mockAccount.changePassword).toHaveBeenCalledWith(passwords);
  });

  it("never returns the passwords in the form state", async () => {
    mockAccount.changePassword.mockRejectedValue(new ApiError(403, "wrong_password", "current password is wrong"));

    await expect(changePasswordAction(initial, form(passwords))).resolves.toEqual({
      error: "current password is wrong",
      values: {},
    });
  });
});

describe("deleteAccountAction", () => {
  it("goes home once the account is gone", async () => {
    await expect(deleteAccountAction(initial, form({ password: "secret-password" }))).rejects.toThrow("redirect:/");
    expect(mockAccount.deleteAccount).toHaveBeenCalledWith("secret-password");
  });

  it("stays on a wrong password", async () => {
    mockAccount.deleteAccount.mockRejectedValue(new ApiError(403, "wrong_password", "current password is wrong"));

    await expect(deleteAccountAction(initial, form({ password: "nope-nope" }))).resolves.toEqual({
      error: "current password is wrong",
      values: {},
    });
  });

  it("asks for the password without calling the API", async () => {
    await expect(deleteAccountAction(initial, form({ password: "" }))).resolves.toMatchObject({ error: "Password is required" });
    expect(mockAccount.deleteAccount).not.toHaveBeenCalled();
  });
});

describe("uploadAvatarAction", () => {
  it("rejects a missing file", async () => {
    await expect(uploadAvatarAction(initial, form({}))).resolves.toMatchObject({ error: "Choose an image first" });
    expect(mockAccount.uploadAvatar).not.toHaveBeenCalled();
  });

  it("uploads the chosen file", async () => {
    const image = new File(["bytes"], "me.png", { type: "image/png" });

    await expect(uploadAvatarAction(initial, form({ avatar: image }))).resolves.toEqual({ error: null, saved: true });
    expect(mockAccount.uploadAvatar).toHaveBeenCalledTimes(1);
  });
});
