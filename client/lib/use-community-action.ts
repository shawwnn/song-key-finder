import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { runCommunityAction, type CommunityAction } from "./community-actions";

export function useCommunityAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function act(action: CommunityAction) {
    if (busy) return false;
    setBusy(true);
    setMessage("");
    try {
      await runCommunityAction(action);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["community-verification"] }),
        client.invalidateQueries({ queryKey: ["song-view"] }),
        client.invalidateQueries({ queryKey: ["personal-key-reviews"] }),
      ]);
      setMessage("Changes saved.");
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save changes.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { act, busy, message };
}
