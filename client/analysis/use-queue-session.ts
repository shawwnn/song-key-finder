import { useRef, useState } from "react";
import { queueApi } from "./queue-api";
import { clearGuestToken, readGuestToken, storeGuestToken, transferDeclined } from "./queue-session";

export function useQueueSession(userId: string | null | undefined) {
  const [token, setToken] = useState(readGuestToken);
  const tokenRef = useRef(token);
  const [dismissed, setDismissed] = useState<string | null>(null);

  function remember(next: string) {
    tokenRef.current = next;
    storeGuestToken(next);
    setToken(next);
    setDismissed(null);
  }

  async function transfer() {
    if (!token) return;
    await queueApi.transfer(token);
    clearGuestToken();
    tokenRef.current = undefined;
    setToken(undefined);
    setDismissed(null);
  }

  function decline() {
    if (userId) transferDeclined(userId, true);
    setDismissed(userId ?? null);
  }

  return {
    token, getToken: () => tokenRef.current, remember, transfer, decline,
    offerTransfer: Boolean(userId && token && dismissed !== userId && !transferDeclined(userId)),
  };
}
