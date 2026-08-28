"use client";

import { useState } from "react";
import { resolveTheme, type ThemePreference } from "../../../../packages/visual/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(preference: string, systemDark: boolean, resolved: string) {
  return `import { resolveTheme } from "@carl.fyi/visual";\n\nconst theme = resolveTheme(${json(preference)}, ${systemDark});\n// => ${json(resolved)}`;
}

export function ThemeTool() {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(true);
  const resolved = resolveTheme(preference, systemDark);
  useToolUsage(buildSnippet(preference, systemDark, resolved));
  return (
    <div className="tool-form">
      <div className="split">
        <label className="field">
          <span>Preference</span>
          <select value={preference} onChange={(event) => setPreference(event.target.value as ThemePreference)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="check-field theme-check">
          <input type="checkbox" checked={systemDark} onChange={(event) => setSystemDark(event.target.checked)} />
          <span>System prefers dark</span>
        </label>
      </div>
      <div className={"theme-preview " + resolved}>
        <span>Resolved theme</span>
        <strong>{resolved}</strong>
        <p>Small tools, properly themed.</p>
      </div>
    </div>
  );
}
