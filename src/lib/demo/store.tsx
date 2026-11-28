import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { initialState, type DemoState } from "./logic";

const KEY = "mycelium-ops-demo-v1";
type Snapshot = DemoState & { resetVersion?: number };
type Edit = (state: DemoState) => DemoState;
type Mutation = (snapshot: Snapshot) => Snapshot;

interface Ctx {
  state: DemoState;
  ready: boolean;
  resetVersion: number;
  update: (edit: Edit) => void;
  reset: () => void;
}
const DemoCtx = createContext<Ctx | null>(null);

function readSnapshot(raw: string | null): Snapshot | undefined {
  if (!raw) return;
  try {
    const s = JSON.parse(raw) as Snapshot | null;
    if (
      s?.version === 1 &&
      s.profile &&
      s.sources &&
      s.stock &&
      s.p101 &&
      Array.isArray(s.orders) &&
      Array.isArray(s.events) &&
      Array.isArray(s.tasks) &&
      Array.isArray(s.accessRequests) &&
      Array.isArray(s.handoffs) &&
      (s.resetVersion === undefined || Number.isSafeInteger(s.resetVersion))
    )
      return s;
  } catch {
    /* Ignore corrupt storage. */
  }
  return undefined;
}

function storedSnapshot() {
  try {
    return readSnapshot(localStorage.getItem(KEY));
  } catch {
    return undefined;
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Snapshot>(initialState);
  const [ready, setReady] = useState(false);
  const current = useRef(state);
  const committed = useRef(state);
  const unsaved = useRef(false);
  const pending = useRef<Mutation[]>([]);

  const publish = useCallback((snapshot: Snapshot) => {
    current.current = snapshot;
    setState(snapshot);
  }, []);

  useEffect(() => {
    function receive(snapshot: Snapshot) {
      unsaved.current = false;
      committed.current = snapshot;
      publish(pending.current.reduce((next, apply) => apply(next), snapshot));
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== KEY || (event.storageArea && event.storageArea !== localStorage)) return;
      const incoming = readSnapshot(event.newValue);
      // A newer local commit may already have overtaken this queued event.
      if (incoming) receive(storedSnapshot() ?? incoming);
    }
    window.addEventListener("storage", onStorage);
    const saved = storedSnapshot();
    if (saved) receive(saved);
    setReady(true);
    return () => window.removeEventListener("storage", onStorage);
  }, [publish]);

  const mutate = useCallback(
    (edit: Mutation) => {
      const epoch = current.current.resetVersion ?? 0;
      const apply: Mutation = (s) => ((s.resetVersion ?? 0) === epoch ? edit(s) : s);
      pending.current.push(apply);

      function commit() {
        const base = unsaved.current ? committed.current : (storedSnapshot() ?? committed.current);
        const next = pending.current.splice(0).reduce((s, fn) => fn(s), base);
        if (next !== base || unsaved.current) {
          try {
            localStorage.setItem(KEY, JSON.stringify(next));
            unsaved.current = false;
          } catch {
            unsaved.current = true;
          }
        }
        committed.current = next;
        publish(next);
      }

      if (navigator.locks) {
        // Keep controlled inputs responsive while waiting for another tab's write.
        publish(apply(current.current));
        if (pending.current.length === 1) void navigator.locks.request(KEY, commit).catch(commit);
      } else {
        commit();
      }
    },
    [publish],
  );

  const reset = useCallback(
    () =>
      mutate((s) => ({
        ...initialState(),
        resetVersion: (s.resetVersion ?? 0) + 1,
      })),
    [mutate],
  );
  const resetVersion = state.resetVersion ?? 0;
  return (
    <DemoCtx.Provider
      key={resetVersion}
      value={{ state, ready, resetVersion, update: mutate, reset }}
    >
      {children}
    </DemoCtx.Provider>
  );
}

export function useDemo() {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo outside DemoProvider");
  return c;
}
