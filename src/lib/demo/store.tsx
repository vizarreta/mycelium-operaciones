import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { initialState, type DemoState } from "./logic";

const KEY = "mycelium-ops-demo-v1";

interface Ctx { state: DemoState; ready: boolean; update: (fn: (s: DemoState) => DemoState) => void; reset: () => void }
const DemoCtx = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed.version === 1) setState(parsed);
      }
    } catch { /* ignore corrupt storage */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(state)); }, [state, ready]);
  const update = useCallback((fn: (s: DemoState) => DemoState) => setState(fn), []);
  const reset = useCallback(() => setState(initialState()), []);
  return <DemoCtx.Provider value={{ state, ready, update, reset }}>{children}</DemoCtx.Provider>;
}

export function useDemo() {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo outside DemoProvider");
  return c;
}
