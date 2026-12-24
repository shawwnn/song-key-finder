import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CommunityAvatar } from "@/lib/community-types";

export function CommunityAvatars({ people, count }: { people: CommunityAvatar[]; count: number }) {
  return <span className="inline-flex items-center gap-2">
    <span aria-hidden="true" className="flex -space-x-2">
      {people.slice(0, 3).map((person, index) => <Avatar key={index} className="size-8 border-2 border-card">
        {person.photo && <AvatarImage src={person.photo} alt="" referrerPolicy="no-referrer" />}
        <AvatarFallback className="text-xs font-semibold">{person.initial ?? "?"}</AvatarFallback>
      </Avatar>)}
    </span>
    {count > 3 && <span className="text-xs text-muted-foreground">+{count - 3}</span>}
  </span>;
}
