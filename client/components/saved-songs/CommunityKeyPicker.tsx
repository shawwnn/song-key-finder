import type { CommunitySummary } from "@/lib/community-types";
import { COMMUNITY_NOTES } from "@/lib/community-types";

import { keyDraft, type KeyDraft } from "@/lib/community-key-draft";
export { keyDraft, type KeyDraft } from "@/lib/community-key-draft";

export function CommunityKeyPicker({ value, onChange, title, suggestions = [] }: {
  value: KeyDraft; onChange: (value: KeyDraft) => void; title: string;
  suggestions?: CommunitySummary["suggestions"];
}) {
  return <div className="flex flex-wrap items-center gap-2">
    <select aria-label={`Key for ${title}`} value={value.key}
      onChange={(event) => {
        const suggestion = suggestions.find((item) => `suggestion:${item.id}` === event.target.value);
        onChange(suggestion ? keyDraft(suggestion.key, suggestion.mode) : { ...value, key: event.target.value });
      }}
      className="min-h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-primary">
      {COMMUNITY_NOTES.map((note) => <option key={note} value={note}>{note}</option>)}
      {suggestions.length > 0 && <optgroup label="Suggested keys">
        {suggestions.map((item) => <option key={item.id} value={`suggestion:${item.id}`}>
          {item.key} {item.mode}
        </option>)}
      </optgroup>}
    </select>
    <select aria-label={`Mode for ${title}`} value={value.minor ? "Minor" : "Major"}
      onChange={(event) => onChange({ ...value, minor: event.target.value === "Minor" })}
      className="min-h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-primary">
      <option value="Major">Major</option>
      <option value="Minor">Minor</option>
    </select>
  </div>;
}
