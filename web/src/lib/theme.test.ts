import { DEFAULT_THEME, safeTheme, themeCss, themeVars } from "@/lib/theme";

const red = { deep: "#230200", panel: "#370D06", accent: "#fe6f47", soft: "#feccbd", ink: "#fbf2f0", mute: "#dcc4bf" };

describe("safeTheme", () => {
  it("keeps a theme made of six digit hex colours", () => {
    expect(safeTheme(red)).toBe(red);
  });

  it.each([null, undefined])("falls back to the default for %s", (theme) => {
    expect(safeTheme(theme)).toBe(DEFAULT_THEME);
  });

  it.each(["red", "#fff", "#12345g", "#123456;}body{display:none", "url(x)", ""])(
    "rejects the whole theme when a colour is %j",
    (value) => {
      expect(safeTheme({ ...red, accent: value })).toBe(DEFAULT_THEME);
    },
  );
});

describe("themeVars", () => {
  it("names one custom property per token", () => {
    expect(themeVars(red)).toEqual({
      "--deep": "#230200",
      "--panel": "#370D06",
      "--accent": "#fe6f47",
      "--soft": "#feccbd",
      "--ink": "#fbf2f0",
      "--mute": "#dcc4bf",
    });
  });
});

describe("themeCss", () => {
  it("writes a root rule", () => {
    expect(themeCss(red)).toBe(
      ":root{--deep:#230200;--panel:#370D06;--accent:#fe6f47;--soft:#feccbd;--ink:#fbf2f0;--mute:#dcc4bf}",
    );
  });
});
