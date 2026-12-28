import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "coral" | "secondary" | "outline" | "success" | "teal";
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    // Default badge-pill: cream surface-card with hairline border
    default: "bg-surface-card text-ink border-hairline",
    // Signature coral badge: primary coral with white text
    coral: "bg-primary text-on-primary border-transparent uppercase tracking-wider text-[11px]",
    // Soft cream secondary
    secondary: "bg-surface-soft text-body border-hairline",
    // Minimal outline
    outline: "border-hairline bg-transparent text-muted",
    // Semantic success
    success: "bg-olive/15 text-body-strong border-olive/30",
    // Accent teal
    teal: "bg-olive/15 text-body-strong border-olive/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
