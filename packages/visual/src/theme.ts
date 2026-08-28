export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = Exclude<ThemePreference, "system">;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function parseThemePreference(value: unknown, fallback: ThemePreference = "system"): ThemePreference {
  return isThemePreference(value) ? value : fallback;
}

/** Resolve a stored theme preference into a concrete light or dark theme.
 * @remarks Explicit preferences ignore the system value; `system` selects dark only when `systemPrefersDark` is true.
 * @param preference - Stored `light`, `dark`, or `system` preference.
 * @param systemPrefersDark - Current result of the system dark-colour media query.
 * @returns The concrete `light` or `dark` theme.
 * @example
 * const theme = resolveTheme("system", true); // "dark"
 */
export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  return preference === "system" ? (systemPrefersDark ? "dark" : "light") : preference;
}
