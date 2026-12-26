import { resolveAction } from "./admin/reports/actions";
import { blockAction, reportAction } from "./moderation-actions";

jest.mock("server-only", () => ({}));

jest.mock("@/lib/api", () => ({ ApiError: class extends Error {} }));

const mockSendReport = jest.fn();
const mockSetBlock = jest.fn();
const mockResolveReport = jest.fn();
jest.mock("@/lib/moderation", () => ({
  sendReport: (...args: unknown[]) => mockSendReport(...args),
  setBlock: (...args: unknown[]) => mockSetBlock(...args),
  resolveReport: (...args: unknown[]) => mockResolveReport(...args),
}));

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

jest.mock("next/navigation", () => ({ redirect: jest.fn(), unstable_rethrow: jest.fn() }));

function form(entries: [string, string][]): FormData {
  const formData = new FormData();
  for (const [name, value] of entries) formData.append(name, value);
  return formData;
}

beforeEach(() => jest.clearAllMocks());

describe("reportAction", () => {
  const target = { kind: "review", logId: 7 } as const;

  it("sends the reason and trimmed details", async () => {
    const state = await reportAction(target, { error: null }, form([["reason", "spam"], ["details", " ads "]]));

    expect(mockSendReport).toHaveBeenCalledWith(target, { reason: "spam", details: "ads" });
    expect(state).toEqual({ error: null, saved: true });
  });

  it("keeps what was typed when the reason is missing", async () => {
    const state = await reportAction(target, { error: null }, form([["details", "ads"]]));

    expect(state).toEqual({ error: "Choose a reason", values: { details: "ads" } });
    expect(mockSendReport).not.toHaveBeenCalled();
  });

  it("rejects a forged target", async () => {
    await expect(reportAction({ kind: "review", logId: -1 }, { error: null }, form([]))).rejects.toThrow("Invalid log id");
  });
});

describe("blockAction", () => {
  it("treats a non-boolean flag as an unblock", async () => {
    await blockAction("ada", "yes" as unknown as boolean);

    expect(mockSetBlock).toHaveBeenCalledWith("ada", false);
  });
});

describe("resolveAction", () => {
  it("passes only known actions", async () => {
    await resolveAction(3, { error: null }, form([["action", "suspend"], ["action", "make_admin"]]));

    expect(mockResolveReport).toHaveBeenCalledWith(3, ["suspend"]);
  });
});
