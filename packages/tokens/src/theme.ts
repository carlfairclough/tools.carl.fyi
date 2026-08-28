export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = Exclude<ThemePreference, "system">;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function parseThemePreference(value: unknown, fallback: ThemePreference = "system"): ThemePreference {
  return isThemePreference(value) ? value : fallback;
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  return preference === "system" ? systemPrefersDark ? "dark" : "light" : preference;
}
