import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader } from "@/components/ui/dialog";
import { DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { CommunityAct } from "./CommunityReviewChoices";
import type { KeyDraft } from "./CommunityKeyPicker";

export function CommunitySuggestDialog({ postId, current, draft, act, busy }: {
  postId: string; current: string; draft: KeyDraft; act: CommunityAct; busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const proposed = `${draft.key} ${draft.minor ? "Minor" : "Major"}`;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button size="sm" variant="outline">Suggest correction</Button></DialogTrigger>
    <DialogContent>
      <DialogHeader><DialogTitle>Suggest a correction</DialogTitle>
        <DialogDescription>Current key {current}. Suggested key {proposed}.</DialogDescription></DialogHeader>
      <Button disabled={busy} onClick={async () => {
        if (await act({ name: "suggest_community_key", args: {
          p_post: postId, p_key: draft.key, p_mode: draft.minor ? "Minor" : "Major",
        } })) setOpen(false);
      }}>Save suggestion</Button>
    </DialogContent>
  </Dialog>;
}
