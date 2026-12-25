import { Link } from "react-router-dom";

export function SongConflictCorrection({
  id,
}: {
  id: string;
  refresh: () => void;
}) {
  return (
    <Link className="block rounded-md border border-border p-3 text-sm text-primary underline"
      to={`/weekly-setlist/${encodeURIComponent(id)}`}>
      Open service {id} to correct
    </Link>
  );
}
