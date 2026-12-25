import { useRef } from "react";
import { Ellipsis, History, Pencil, Trash2, Link, Music, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function SongActionsMenu({ title, onEdit, onRemove, onHistory, onKey, onLink, onLeader, canRemove, labeled = false }: {
  title: string;
  onEdit: () => void;
  onRemove: () => void;
  onHistory?: () => void;
  onKey?: () => void;
  onLink?: () => void;
  onLeader?: () => void;
  canRemove: boolean;
  labeled?: boolean;
}) {
  const editingField = useRef(false);
  function openField(action: () => void) {
    editingField.current = true;
    action();
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant={labeled ? "outline" : "ghost"}
          size={labeled ? "sm" : "icon"} className={labeled ? undefined : "size-11"} aria-label={`Actions for ${title}`}>
          <Ellipsis className="size-5" aria-hidden="true" />
          {labeled && "Actions"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={(event) => {
        if (editingField.current) {
          event.preventDefault();
          editingField.current = false;
        }
      }}>
        <DropdownMenuItem onSelect={onEdit}><Pencil className="mr-2 size-4" /> Edit song</DropdownMenuItem>
        {onKey && <DropdownMenuItem onSelect={() => openField(onKey)}><Music className="mr-2 size-4" /> Edit key</DropdownMenuItem>}
        {onLink && <DropdownMenuItem onSelect={() => openField(onLink)}><Link className="mr-2 size-4" /> Edit YouTube link</DropdownMenuItem>}
        {onLeader && <DropdownMenuItem onSelect={() => openField(onLeader)}><UserRound className="mr-2 size-4" /> Edit song leader</DropdownMenuItem>}
        {onHistory && (
          <DropdownMenuItem onSelect={onHistory}><History className="mr-2 size-4" /> View history</DropdownMenuItem>
        )}
        <DropdownMenuItem disabled={!canRemove} onSelect={onRemove} className="text-destructive">
          <Trash2 className="mr-2 size-4" /> Remove song
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
