import { useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { queueApi } from "./queue-api";
import type { QueueSourceMetadata } from "@shared/analysis-queue";
import { useQueueActivity } from "./use-queue-activity";
import { useQueueSession } from "./use-queue-session";

export function useQueueController() {
  const { status, user } = useAuth();
  const userId =
    status === "signedIn" ? user?.id : status === "loading" || status === "accessDenied" ? undefined : null;
  const [enabled, setEnabled] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const session = useQueueSession(userId);
  const activity = useQueueActivity(enabled, userId, session.token);

  useEffect(() => {
    let live = true;
    void queueApi.config().then((config) => {
      if (live) setEnabled(config.enabled);
    }).catch(() => {});
    return () => { live = false; };
  }, []);

  async function submit(url: string, metadata?: QueueSourceMetadata | null) {
    const result = await queueApi.submit(url, userId ? undefined : session.getToken(), metadata);
    if (result.guestToken) session.remember(result.guestToken);
    activity.refresh();
    return result.entryId;
  }

  async function transfer() {
    await session.transfer();
    activity.refresh();
  }

  return {
    enabled, ...activity, submit, transfer,
    panelOpen,
    openPanel: () => setPanelOpen(true),
    closePanel: () => setPanelOpen(false),
    offerTransfer: enabled && session.offerTransfer,
    declineTransfer: session.decline,
  };
}
