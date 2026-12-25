import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CommunityReviewerForm({ onGrant, busy }: {
  onGrant: (email: string) => Promise<boolean>; busy: boolean;
}) {
  const [email, setEmail] = useState("");
  return <form className="flex flex-wrap gap-2" onSubmit={async (event) => {
    event.preventDefault();
    if (await onGrant(email.trim())) setEmail("");
  }}>
    <Input type="email" required maxLength={320} value={email} aria-label="Reviewer Google email"
      placeholder="Google account email" onChange={(event) => setEmail(event.target.value)} />
    <Button disabled={busy || !email.trim()} type="submit">Grant reviewer access</Button>
  </form>;
}
