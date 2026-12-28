import * as React from "react";
import {
  Menu,
  Plus,
  Download,
  Trash2,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ChatHeaderProps {
  title?: string;
  hasMessages?: boolean;
  onOpenMobileMenu: () => void;
  onNewChat: () => void;
  onExportMarkdown?: () => void;
  onExportJson?: () => void;
  onDeleteCurrentChat?: () => void;
}

export function ChatHeader({
  title = "New Conversation",
  hasMessages = false,
  onOpenMobileMenu,
  onNewChat,
  onExportMarkdown,
  onExportJson,
  onDeleteCurrentChat,
}: ChatHeaderProps) {
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);

  return (
    <header className="flex h-12 w-full shrink-0 select-none items-center justify-between px-2.5 sm:px-4">
      <div className="flex items-center gap-2 sm:gap-3 overflow-hidden min-w-0 mr-2">
        {/* Mobile menu trigger */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          className="md:hidden text-muted hover:text-ink hover:bg-surface-card shrink-0 h-8 w-8"
          aria-label="Open sidebar menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </Button>

        {hasMessages && (
          <span className="truncate text-sm font-medium text-body">{title}</span>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        {hasMessages && (
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              className="h-9 w-9 text-muted hover:text-ink hover:bg-surface-card"
              title="Export conversation"
              aria-label="Export conversation"
            >
              <Download className="h-4 w-4" />
            </Button>

            {exportMenuOpen && (
              <div
                className="absolute right-0 top-10 z-50 w-52 rounded-2xl border border-hairline bg-canvas p-1.5 shadow-xl shadow-black/10 text-[13px]"
                onClick={() => setExportMenuOpen(false)}
              >
                <button
                  onClick={onExportMarkdown}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-body hover:bg-surface-card hover:text-ink text-left cursor-pointer transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-muted" />
                  <span>Export as Markdown</span>
                </button>
                <button
                  onClick={onExportJson}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-body hover:bg-surface-card hover:text-ink text-left cursor-pointer transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5 text-muted" />
                  <span>Export as JSON</span>
                </button>
                {onDeleteCurrentChat && (
                  <button
                    onClick={onDeleteCurrentChat}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-error hover:bg-surface-card text-left cursor-pointer border-t border-hairline mt-1 pt-1.5 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Conversation</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={onNewChat}
          className="md:hidden h-9 w-9 text-muted hover:text-ink hover:bg-surface-card"
          title="New conversation"
          aria-label="New conversation"
        >
          <Plus className="h-4.5 w-4.5" />
        </Button>
      </div>
    </header>
  );
}
