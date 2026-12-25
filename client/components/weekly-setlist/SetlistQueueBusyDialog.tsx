import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function SetlistQueueBusyDialog({ onClose }: { onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Try again in a little while</DialogTitle>
        <DialogDescription>
          We’re analyzing other songs right now. Your saved song and link are kept.
        </DialogDescription>
      </DialogHeader>
      <Button type="button" onClick={onClose}>Got it</Button>
    </DialogContent>
  </Dialog>;
}
