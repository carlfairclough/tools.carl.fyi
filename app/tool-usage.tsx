"use client";

import { createContext, useContext, useEffect } from "react";

export const ToolUsageContext = createContext<((code: string) => void) | null>(null);

/** Keep a playground's shared usage block aligned with its current controls and result. */
export function useToolUsage(code: string) {
  const update = useContext(ToolUsageContext);
  useEffect(() => update?.(code), [code, update]);
}
