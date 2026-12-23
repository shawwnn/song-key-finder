import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useQueueController } from "./use-queue-controller";

type QueueController = ReturnType<typeof useQueueController>;
const QueueContext = createContext<QueueController | null>(null);

export function QueueProvider({ children }: { children: ReactNode }) {
  const queue = useQueueController();
  const [busy, setBusy] = useState(false);
  async function transfer() {
    setBusy(true);
    try {
      await queue.transfer();
      toast.success("Analysis activity moved to your account.");
    } catch {
      toast.error("Analysis activity could not be moved. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <QueueContext.Provider value={queue}>
      {children}
      <AlertDialog open={queue.offerTransfer} onOpenChange={(open) => !open && !busy && queue.declineTransfer()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move your analysis activity?</AlertDialogTitle>
            <AlertDialogDescription>
              Add this browser’s analysis activity to your account so you can access it on your other devices.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep in this browser</AlertDialogCancel>
            <Button disabled={busy} onClick={() => void transfer()}>Move to account</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </QueueContext.Provider>
  );
}

export function useQueue(): QueueController | null {
  return useContext(QueueContext);
}
