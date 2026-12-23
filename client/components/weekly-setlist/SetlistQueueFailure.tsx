import { useState } from "react";
import { Button } from "@/components/ui/button";

const unsupported = new Set([
  "INVALID_SOURCE", "UNSUPPORTED_SOURCE", "VIDEO_PRIVATE", "VIDEO_UNAVAILABLE",
  "VIDEO_RESTRICTED", "LIVE_STREAM_UNSUPPORTED",
]);

export function SetlistQueueFailure({ error, onRetry, onEditLink, disabled }: {
  error: { code: string; message: string }; onRetry: () => void; onEditLink: () => void; disabled: boolean;
}) {
  const [confirm, setConfirm] = useState(false);
  const video = unsupported.has(error.code);
  const uncertain = error.code === "SUBMISSION_UNCERTAIN";
  return <div className="space-y-2">
    <p role="alert" className="text-sm text-destructive">
      {video ? "Unsupported video" : "Analysis failed"} · {error.message}
    </p>
    {video ? <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={onEditLink}>
      Edit link
    </Button> : uncertain ? (confirm ? <div className="space-y-2">
      <p role="alert" className="text-sm">The provider may already have this song. Retrying can create another job.</p>
      <Button type="button" size="sm" disabled={disabled} onClick={() => { setConfirm(false); onRetry(); }}>
        Retry anyway
      </Button>{" "}
      <Button type="button" size="sm" variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
    </div> : <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => setConfirm(true)}>
      Try again
    </Button>) : <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={onRetry}>
      Try again
    </Button>}
  </div>;
}
