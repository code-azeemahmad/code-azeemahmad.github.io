import * as React from "react";
import { ArrowUp, ChevronDown, Square } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (message: string) => void;
  onStop?: () => void;
  isLoading?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** What answers the question, shown beside the send button */
  sourceLabel: string;
  onOpenSettings: () => void;
  /** Small line under the box */
  note?: string;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isLoading = false,
  placeholder = "Ask about Azeem's work, skills or background",
  disabled = false,
  sourceLabel,
  onOpenSettings,
  note,
}: ChatComposerProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height based on content up to 180px
  React.useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const nextHeight = Math.min(textarea.scrollHeight, 180);
    textarea.style.height = `${nextHeight}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading && !disabled) {
        onSubmit(value.trim());
      }
    }
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (value.trim() && !isLoading && !disabled) {
      onSubmit(value.trim());
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-[1.25rem] border border-hairline bg-surface-card shadow-[0_4px_20px_rgb(0_0_0/0.05)] transition-[border-color,box-shadow] duration-200 focus-within:border-muted-soft/60 focus-within:shadow-[0_4px_24px_rgb(0_0_0/0.09)]"
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="block max-h-[180px] min-h-[52px] w-full resize-none bg-transparent px-4 pb-1 pt-3.5 text-base leading-relaxed text-ink placeholder:text-muted-soft focus:outline-none disabled:opacity-50 max-sm:placeholder:text-[15px]"
          aria-label="Message input"
        />

        <div className="flex items-center justify-end gap-1.5 px-2.5 pb-2.5">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:bg-surface-cream-strong/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Answering with ${sourceLabel}. Change AI provider`}
          >
            {sourceLabel}
            <ChevronDown className="size-3.5" />
          </button>
          {isLoading ? (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={onStop}
              className="size-8 rounded-lg bg-surface-cream-strong text-ink"
              title="Stop generation"
              aria-label="Stop generation"
            >
              <Square className="size-3 fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              variant="default"
              size="icon"
              disabled={!value.trim() || disabled}
              className="size-8 rounded-lg bg-brand text-white hover:bg-brand/90 active:bg-brand/90 disabled:bg-brand/50 disabled:text-white disabled:opacity-100"
              title="Send message"
              aria-label="Send message"
            >
              <ArrowUp className="size-4.5" />
            </Button>
          )}
        </div>
      </form>

      {note && <p className="mt-2 text-center text-xs text-muted">{note}</p>}
    </div>
  );
}
