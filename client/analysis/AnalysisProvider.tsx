import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react";

import { AnalysisManager } from "./analysis-manager";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AnalysisContext = createContext<AnalysisManager | null>(null);
const LeaveAnalysisContext = createContext<(() => Promise<boolean>) | null>(
  null,
);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const manager = useRef<AnalysisManager>();
  const previousIdentity = useRef<string | null | undefined>(undefined);
  const leaveResolver = useRef<((allowed: boolean) => void) | null>(null);
  const [leaveRequested, setLeaveRequested] = useState(false);
  const { status, user } = useAuth();
  if (!manager.current) manager.current = new AnalysisManager();

  const requestLeave = () => {
    if (!manager.current?.hasUnsavedCompletedResult())
      return Promise.resolve(true);
    setLeaveRequested(true);
    return new Promise<boolean>((resolve) => {
      leaveResolver.current = resolve;
    });
  };

  useEffect(() => {
    return () => {
      void manager.current?.stop();
    };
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
      if (
        window.location.pathname !== "/analyze" ||
        !manager.current?.hasUnsavedCompletedResult()
      )
        return;
      event.preventDefault();
      event.returnValue = message;
    };
    const handleClick = (event: MouseEvent) => {
      if (
        window.location.pathname !== "/analyze" ||
        !manager.current?.hasUnsavedCompletedResult()
      )
        return;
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
      event.preventDefault();
      event.stopPropagation();
      void requestLeave().then((allowed) => {
        if (!allowed) return;
        void manager.current?.stop();
        window.history.pushState({}, "", destination.href);
        window.dispatchEvent(new PopStateEvent("popstate"));
      });
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [requestLeave]);

  const resolveLeave = (allowed: boolean) => {
    setLeaveRequested(false);
    leaveResolver.current?.(allowed);
    leaveResolver.current = null;
  };

  return (
    <AnalysisContext.Provider value={manager.current}>
      <LeaveAnalysisContext.Provider value={requestLeave}>
        <AnalysisCompletionToast manager={manager.current} />
        {children}
        <AlertDialog
          open={leaveRequested}
          onOpenChange={(open) => !open && resolveLeave(false)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
              <AlertDialogDescription>
                If you leave this page, you will lose this analysis result. Save
                it first if you want to keep it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => resolveLeave(false)}>
                Stay
              </AlertDialogCancel>
              <AlertDialogAction onClick={() => resolveLeave(true)}>
                Leave page
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </LeaveAnalysisContext.Provider>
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

export function useConfirmAnalysisLeave(): () => Promise<boolean> {
  const requestLeave = useContext(LeaveAnalysisContext);
  if (!requestLeave)
    throw new Error(
      "useConfirmAnalysisLeave must be used inside AnalysisProvider.",
    );
  return requestLeave;
}

export function useActiveAnalysis() {
  const manager = useAnalysisManager();
  return useSyncExternalStore(
    manager.subscribe.bind(manager),
    manager.getSnapshot,
    () => null,
  );
}
