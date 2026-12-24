import type { User } from "@supabase/supabase-js";

export function posterDisplayName(user: User): string {
  const metadata = user.user_metadata ?? {};
  const name = metadata.full_name ?? metadata.name;
  return typeof name === "string" && name.trim()
    ? name.trim().slice(0, 120)
    : "Community member";
}
