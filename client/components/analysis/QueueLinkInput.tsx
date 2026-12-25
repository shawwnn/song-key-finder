import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UrlInput } from "./UrlInput";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export function QueueLinkInput({ value, onChange, disabled }: Props) {
  const [multiple, setMultiple] = useState(false);
  const hasMultipleLinks = value.split(/\r?\n/).filter((line) => line.trim()).length > 1;

  return <div className="space-y-3">
    {multiple ? <div className="space-y-2">
      <label htmlFor="queue-links" className="text-sm font-medium">YouTube video links, one per line</label>
      <Textarea id="queue-links" value={value} onChange={(event) => onChange(event.target.value)}
        disabled={disabled} rows={5} />
    </div> : <UrlInput value={value} onChange={onChange} onBlur={() => {}} disabled={disabled}
      helper="Use the full address of one YouTube video." />}
    <Button type="button" variant="ghost" size="sm" disabled={disabled || (multiple && hasMultipleLinks)}
      onClick={() => setMultiple(!multiple)}>
      {multiple ? "Use a single link" : "Add multiple links"}
    </Button>
  </div>;
}
