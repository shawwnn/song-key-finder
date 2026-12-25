import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

type Grant = { email: string; user_id: string | null; active: boolean; claimed_at: string | null };
const emailSchema = z.string().trim().toLowerCase().email().max(320);

export function AppAccessAdmin() {
  const [grants, setGrants] = useState<Grant[]>([]);
  const [enforced, setEnforced] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!supabase) throw new Error("Unavailable");
    const [list, mode] = await Promise.all([
      supabase.rpc("admin_list_app_access"),
      supabase.rpc("claim_app_access"),
    ]);
    if (list.error || mode.error || typeof mode.data?.enforced !== "boolean") throw new Error("Unavailable");
    setGrants((list.data ?? []) as Grant[]);
    setEnforced(mode.data.enforced);
  }

  useEffect(() => {
    let active = true;
    void refresh().catch(() => { if (active) setMessage("Access registry is unavailable. Check the database migration."); });
    return () => { active = false; };
  }, []);

  async function save(address: string, active: boolean) {
    if (!supabase || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.rpc("admin_set_app_access", { p_email: address, p_active: active });
      if (error) throw new Error("Save failed");
      setEmail("");
      await refresh();
      setMessage(active ? "Access grant saved." : "Access grant revoked.");
    } catch {
      setMessage("Could not update access. Check your permissions and try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) { setMessage("Enter a valid Google account email."); return; }
    void save(parsed.data, true);
  }

  return (
    <section id="app-access" className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="font-display text-xl font-semibold">Application access</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {enforced === null ? "Checking access registry…" : enforced
            ? "Supabase is enforcing these grants. Revoking a grant removes app access."
            : "Staging mode. The Render allowlist still controls sign-in access."}
        </p>
      </div>
      {enforced === true && <>
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <label className="grid flex-1 gap-1 text-sm">Google account email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
          <Button disabled={busy} type="submit">Grant access</Button>
        </form>
        <ul className="divide-y divide-border">
          {grants.map((grant) => <li key={grant.email} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="break-all text-sm font-medium">{grant.email}</p>
              <p className="text-xs text-muted-foreground">{!grant.active ? "Revoked" : grant.user_id ? "Linked account" : grant.claimed_at ? "Deleted account · relink required" : "Awaiting sign-in"}</p>
            </div>
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void save(grant.email, grant.active && !grant.user_id && grant.claimed_at ? true : !grant.active)}>
              {grant.active && !grant.user_id && grant.claimed_at ? "Relink account" : grant.active ? "Revoke access" : "Restore access"}
            </Button>
          </li>)}
        </ul>
      </>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </section>
  );
}
