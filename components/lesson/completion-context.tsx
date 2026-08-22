"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

// Tracks "gating" items in a lesson (quizzes/exercises that must be passed).
// A lesson can only be marked complete once every registered requirement passes
// — this enforces the rule that reading a lesson never auto-completes it.

interface CompletionContextValue {
  register: (id: string) => void;
  report: (id: string, passed: boolean) => void;
  hasRequirements: boolean;
  passedAll: boolean;
  passedCount: number;
  totalCount: number;
}

const CompletionContext = createContext<CompletionContextValue | null>(null);

export function CompletionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Record<string, boolean>>({});

  const register = useCallback((id: string) => {
    setState((s) => (id in s ? s : { ...s, [id]: false }));
  }, []);

  const report = useCallback((id: string, passed: boolean) => {
    setState((s) => (s[id] === passed ? s : { ...s, [id]: passed }));
  }, []);

  const value = useMemo<CompletionContextValue>(() => {
    const ids = Object.keys(state);
    const passedCount = ids.filter((id) => state[id]).length;
    return {
      register,
      report,
      hasRequirements: ids.length > 0,
      passedAll: ids.length > 0 && passedCount === ids.length,
      passedCount,
      totalCount: ids.length,
    };
  }, [state, register, report]);

  return <CompletionContext.Provider value={value}>{children}</CompletionContext.Provider>;
}

export function useCompletion(): CompletionContextValue {
  const ctx = useContext(CompletionContext);
  if (!ctx) {
    // Allows gating components to render safely outside a lesson (e.g. previews).
    return {
      register: () => {},
      report: () => {},
      hasRequirements: false,
      passedAll: false,
      passedCount: 0,
      totalCount: 0,
    };
  }
  return ctx;
}
