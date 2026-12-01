import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { AnalysisManager } from "./analysis-manager";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";

const AnalysisContext = createContext<AnalysisManager | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const manager = useRef<AnalysisManager>();
  const previousIdentity = useRef<string | null | undefined>(undefined);
  const { status, user } = useAuth();
  if (!manager.current) manager.current = new AnalysisManager();

  useEffect(() => {
    return () => manager.current?.stop();
  }, []);

  useEffect(() => {
    const identity = status === "signedIn" ? (user?.id ?? null) : null;
    if (
      previousIdentity.current !== undefined &&
      previousIdentity.current !== identity
    ) {
      manager.current?.pause();
    }
    previousIdentity.current = identity;
    manager.current?.restore(identity);
  }, [status, user?.id]);

  useEffect(() => {
    const message =
      "If you leave this page, you will lose this analysis result. Save it first if you want to keep it.";
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!manager.current?.hasUnsavedCompletedResult()) return;
      event.preventDefault();
      event.returnValue = message;
    };
    const handleClick = (event: MouseEvent) => {
      if (!manager.current?.hasUnsavedCompletedResult()) return;
      if (event.defaultPrevented || event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (
        link.target === "_blank" ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname) return;
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      window.history.pushState({}, "", destination.href);
      window.dispatchEvent(new PopStateEvent("popstate"));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  return (
    <AnalysisContext.Provider value={manager.current}>
      <AnalysisCompletionToast manager={manager.current} />
      {children}
    </AnalysisContext.Provider>
  );
}

function AnalysisCompletionToast({ manager }: { manager: AnalysisManager }) {
  const analysis = useSyncExternalStore(
    manager.subscribe.bind(manager),
    manager.getSnapshot,
    () => null,
  );
  const announcedId = useRef<string | null>(null);

  useEffect(() => {
    if (analysis?.status !== "complete" || announcedId.current === analysis.id)
      return;
    announcedId.current = analysis.id;
    toast("Analysis complete", {
      description: "Your result is ready to view on Analyze.",
      action: {
        label: "View result",
        onClick: () => {
          window.history.pushState({}, "", "/analyze");
          window.dispatchEvent(new PopStateEvent("popstate"));
        },
      },
    });
  }, [analysis]);

  return null;
}

export function useAnalysisManager(): AnalysisManager {
  const manager = useContext(AnalysisContext);
  if (!manager)
    throw new Error("useAnalysisManager must be used inside AnalysisProvider.");
  return manager;
}

export function useActiveAnalysis() {
  const manager = useAnalysisManager();
  return useSyncExternalStore(
    manager.subscribe.bind(manager),
    manager.getSnapshot,
    () => null,
  );
}
