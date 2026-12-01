import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { AnalysisManager } from "./analysis-manager";

const AnalysisContext = createContext<AnalysisManager | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const manager = useRef<AnalysisManager>();
  if (!manager.current) manager.current = new AnalysisManager();

  useEffect(() => {
    manager.current?.restore();
    return () => manager.current?.stop();
  }, []);

  return <AnalysisContext.Provider value={manager.current}>{children}</AnalysisContext.Provider>;
}

export function useAnalysisManager(): AnalysisManager {
  const manager = useContext(AnalysisContext);
  if (!manager) throw new Error("useAnalysisManager must be used inside AnalysisProvider.");
  return manager;
}

export function useActiveAnalysis() {
  const manager = useAnalysisManager();
  return useSyncExternalStore(manager.subscribe.bind(manager), manager.getSnapshot, () => null);
}
