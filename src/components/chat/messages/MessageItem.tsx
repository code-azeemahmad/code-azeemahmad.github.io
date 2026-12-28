import * as React from "react";
import { Copy, Check, ExternalLink } from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";
import type { ChatMessage } from "@/types/chat";

export interface MessageItemProps {
  message: ChatMessage;
}

export function MessageItem({ message }: MessageItemProps) {
  const [copied, setCopied] = React.useState(false);
  const isUser = message.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-surface-cream-strong px-4 py-2.5 text-[15px] leading-relaxed text-ink">
        {message.content}
      </div>
    );
  }

  // The loading line stands in until the first words arrive
  if (!message.content) return null;

  return (
    <div className="min-w-0">
      <MarkdownRenderer content={message.content} />

      {/* Source References & Citations */}
      {message.citations && message.citations.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-[13px] text-muted">Sources</div>
          <div className="flex flex-wrap gap-1.5">
            {message.citations.map((citation) => {
              const isLink = !!citation.url;
              const Component = isLink ? "a" : "span";
              return (
                <Component
                  key={citation.id}
                  {...(isLink
                    ? {
                        href: citation.url,
                        target: "_blank",
                        rel: "noopener noreferrer",
                      }
                    : {})}
                  className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-card px-2.5 py-1 text-xs text-ink hover:bg-surface-cream-strong transition-colors"
                >
                  <span className="truncate max-w-[180px]">{citation.title}</span>
                  {isLink && <ExternalLink className="h-2.5 w-2.5 text-muted" />}
                </Component>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleCopy}
        className="-ml-2 mt-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-cream-strong/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        title={copied ? "Copied" : "Copy"}
        aria-label={copied ? "Copied" : "Copy response"}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </button>
    </div>
  );
}
