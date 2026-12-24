import { Ellipsis, History, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function SongActionsMenu({ title, onEdit, onRemove, onHistory, canRemove, labeled = false }: {
  title: string;
  onEdit: () => void;
  onRemove: () => void;
  onHistory?: () => void;
  canRemove: boolean;
  labeled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant={labeled ? "outline" : "ghost"}
          size={labeled ? "sm" : "icon"} className={labeled ? undefined : "size-11"} aria-label={`Actions for ${title}`}>
          <Ellipsis className="size-5" aria-hidden="true" />
          {labeled && "Actions"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}><Pencil className="mr-2 size-4" /> Edit song</DropdownMenuItem>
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
