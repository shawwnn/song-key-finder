import { useId } from "react";

import { Input } from "@/components/ui/input";

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string | null;
  helper?: string | null;
  disabled?: boolean;
}

export function UrlInput({
  value,
  onChange,
  onBlur,
  error,
  helper,
  disabled,
}: UrlInputProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? helper;

  return (
    <div className="space-y-2.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        YouTube link
      </label>
      <Input
        id={id}
        type="text"
        inputMode="url"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="https://www.youtube.com/watch?v=xxxxxxxxxxx"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      {message && (
        <p
          id={messageId}
          className={
            error ? "text-sm text-destructive" : "text-sm text-muted-foreground"
          }
        >
          {message}
        </p>
      )}
    </div>
  );
}
