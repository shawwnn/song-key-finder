import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  readDuplicateConcerns,
  readDuplicatePreview,
} from "@/lib/song-bulletin-reads";

export function useSongBulletin() {
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const client = useQueryClient();
  const concerns = useQuery({
    queryKey: ["song-bulletin", offset],
    queryFn: () => readDuplicateConcerns(offset),
  });
  const preview = useQuery({
    queryKey: ["song-preview", selected],
    queryFn: () => readDuplicatePreview(selected!),
    enabled: !!selected,
    staleTime: 0,
  });
  const refresh = async () => {
    setSelected(null);
    setOffset(0);
    await client.invalidateQueries({ queryKey: ["song-bulletin"] });
    await client.invalidateQueries({ queryKey: ["song-preview"] });
  };
  const page = (next: number) => {
    setSelected(null);
    setOffset(next);
  };
  return { concerns, preview, selected, setSelected, offset, page, refresh };
}
