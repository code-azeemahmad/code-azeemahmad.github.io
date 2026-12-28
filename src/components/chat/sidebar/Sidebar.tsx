import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import {
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  FolderGit2,
  Briefcase,
  Wrench,
  Mail,
  Settings,
  Search,
  Trash2,
  Pencil,
  X,
  Sun,
  Moon,
} from "lucide-react";
import type { Conversation } from "@/types/chat";

export interface FeaturedTopic {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const FEATURED_TOPICS: FeaturedTopic[] = [
  {
    id: "about-me",
    title: "About Me",
    description: "Background & journey",
    icon: User,
  },
  {
    id: "projects",
    title: "Featured Projects",
    description: "Applications & systems",
    icon: FolderGit2,
  },
  {
    id: "experience",
    title: "Experience",
    description: "Roles & outcomes",
    icon: Briefcase,
  },
  {
    id: "skills",
    title: "Technical Skills",
    description: "Stack & tools",
    icon: Wrench,
  },
  {
    id: "contact",
    title: "Contact & Links",
    description: "Reach out & collaborate",
    icon: Mail,
  },
];

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobile?: boolean;
  activeTopicId?: string | null;
  activeConversationId?: string | null;
  conversations: Conversation[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectTopic: (topicId: string) => void;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
  onOpenSettings: () => void;
  theme?: "dark" | "light";
  onToggleTheme?: () => void;
  className?: string;
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  isMobile = false,
  activeTopicId,
  activeConversationId,
  conversations,
  searchQuery,
  onSearchChange,
  onSelectTopic,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onClearAll,
  onOpenSettings,
  theme = "dark",
  onToggleTheme,
  className,
}: SidebarProps) {
  const [editingConvId, setEditingConvId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [confirmClearOpen, setConfirmClearOpen] = React.useState(false);

  const handleStartRename = (e: React.MouseEvent, conv: Conversation) => {
    e.stopPropagation();
    setEditingConvId(conv.id);
    setEditTitle(conv.title);
  };

  const handleSaveRename = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (editingConvId && editTitle.trim()) {
      onRenameConversation(editingConvId, editTitle.trim());
      setEditingConvId(null);
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onDeleteConversation(id);
  };

  return (
    <>
      <aside
        className={cn(
          "flex h-full flex-col border-r border-hairline bg-surface-soft text-ink transition-all duration-200 select-none",
          isCollapsed ? "w-16" : "w-64",
          className
        )}
        aria-label="Chat sidebar"
      >
        {/* Top Header */}
        <div className="flex h-14 items-center justify-between px-3">
          {!isCollapsed && (
            <span className="truncate px-2 pt-0.5 font-serif text-xl font-medium tracking-tight text-ink">
              Azeem Ahmad
            </span>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8 text-muted hover:text-ink hover:bg-surface-cream-strong/60"
            title={isMobile ? "Close menu" : isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isMobile ? "Close menu" : isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isMobile ? (
              <X className="h-4 w-4" />
            ) : isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* New Chat Action */}
        <div className="space-y-0.5 px-2.5 pb-1 pt-1">
          <button
            type="button"
            onClick={onNewChat}
            className={cn(
              "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-ink transition-colors hover:bg-surface-cream-strong/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isCollapsed && "justify-center px-0"
            )}
            title="New chat"
            aria-label="New chat"
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <Plus className="size-4" />
            </span>
            {!isCollapsed && <span>New chat</span>}
          </button>

          {/* Search Input (visible when not collapsed) */}
          {!isCollapsed && (
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search chats"
                aria-label="Search chats"
                className="h-9 w-full rounded-lg border border-transparent bg-transparent pl-10 pr-7 text-sm text-ink placeholder:text-body hover:bg-surface-cream-strong/60 focus:border-hairline focus:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-2.5 text-muted-soft hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Middle Area */}
        <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-5">
          {/* Featured Topics Section */}
          <div>
            <nav className="space-y-0.5" aria-label="Featured portfolio topics">
              {FEATURED_TOPICS.map((topic) => {
                const Icon = topic.icon;
                const isActive = activeTopicId === topic.id;

                return (
                  <button
                    key={topic.id}
                    onClick={() => onSelectTopic(topic.id)}
                    title={`${topic.title}: ${topic.description}`}
                    aria-label={topic.title}
                    className={cn(
                      "flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      isActive
                        ? "bg-surface-cream-strong text-ink"
                        : "text-body hover:bg-surface-cream-strong/60 hover:text-ink",
                      isCollapsed && "justify-center px-0"
                    )}
                  >
                    <Icon className="size-4 shrink-0 text-muted" />
                    {!isCollapsed && <span className="truncate">{topic.title}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Conversation History Section */}
          {!isCollapsed && (
            <div>
              <div className="flex items-center justify-between px-2 py-1 text-xs font-medium text-muted">
                <span>Recents</span>
                {conversations.some((c) => !c.isPreloaded) && (
                  <button
                    onClick={() => setConfirmClearOpen(true)}
                    className="text-xs text-muted hover:text-error transition-colors cursor-pointer"
                    title="Clear visitor conversations"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mt-1 space-y-0.5">
                {conversations.length === 0 ? (
                  <div className="px-2.5 py-3 text-center text-xs text-muted-soft">
                    {searchQuery ? "No matching chats" : "No saved chats yet"}
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const isActive = activeConversationId === conv.id;
                    const isEditing = editingConvId === conv.id;

                    if (isEditing) {
                      return (
                        <form
                          key={conv.id}
                          onSubmit={handleSaveRename}
                          className="flex items-center gap-1 px-1 py-1"
                        >
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            autoFocus
                            onBlur={() => setEditingConvId(null)}
                            className="w-full rounded border border-primary bg-canvas px-2 py-1 text-xs text-ink focus:outline-none"
                          />
                        </form>
                      );
                    }

                    return (
                      <div
                        key={conv.id}
                        className={cn(
                          "group flex h-9 w-full items-center rounded-lg text-sm transition-colors focus-within:ring-2 focus-within:ring-transparent has-[:focus-visible]:ring-primary",
                          isActive
                            ? "bg-surface-cream-strong text-ink"
                            : "text-body hover:bg-surface-cream-strong/60 hover:text-ink"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectConversation(conv.id)}
                          aria-current={isActive ? "true" : undefined}
                          className="h-full min-w-0 flex-1 cursor-pointer truncate px-2.5 text-left focus-visible:outline-none"
                        >
                          {conv.title}
                        </button>

                        {/* Visitor chats can be renamed and deleted; preloaded ones cannot */}
                        {!conv.isPreloaded && (
                          <div className="flex w-0 shrink-0 items-center overflow-hidden group-focus-within:w-auto group-focus-within:pr-1.5 group-hover:w-auto group-hover:pr-1.5 pointer-coarse:w-auto pointer-coarse:pr-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleStartRename(e, conv)}
                              className="cursor-pointer p-1.5 text-muted transition-colors hover:text-ink"
                              title="Rename"
                              aria-label={`Rename ${conv.title}`}
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDelete(e, conv.id)}
                              className="cursor-pointer p-1.5 text-muted transition-colors hover:text-error"
                              title="Delete"
                              aria-label={`Delete ${conv.title}`}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Profile & Settings Card */}
        <div className="border-t border-hairline p-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-colors">
          {!isCollapsed ? (
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 overflow-hidden">
                <img
                  src="/azeempic.jpeg"
                  alt="Azeem Ahmad"
                  className="h-8 w-8 shrink-0 rounded-full object-cover object-[40%_20%]"
                />
                <div className="truncate">
                  <div className="text-sm font-medium text-ink truncate">
                    Azeem Ahmad
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {onToggleTheme && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggleTheme}
                    className="h-8 w-8 text-muted hover:text-ink hover:bg-surface-cream-strong/60"
                    title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                    aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenSettings}
                  className="h-8 w-8 text-muted hover:text-ink hover:bg-surface-cream-strong/60"
                  title="Settings & AI Provider"
                  aria-label="Settings & AI Provider"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <img
                src="/azeempic.jpeg"
                alt="Azeem Ahmad"
                className="h-7 w-7 shrink-0 rounded-full object-cover object-[40%_20%] mb-0.5"
                title="Azeem Ahmad"
              />
              {onToggleTheme && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggleTheme}
                  className="w-full text-muted hover:text-ink hover:bg-surface-cream-strong/60"
                  title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                >
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onOpenSettings}
                className="w-full text-muted hover:text-ink hover:bg-surface-cream-strong/60"
                title="Settings & AI Provider"
                aria-label="Settings & AI Provider"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Clear All Confirmation Dialog */}
      <Dialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear Visitor Chat History"
        description="Are you sure you want to remove your custom conversation history from your browser? Preloaded portfolio conversations will remain available."
      >
        <div className="mt-4 flex justify-end gap-2.5">
          <Button
            variant="outline"
            onClick={() => setConfirmClearOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onClearAll();
              setConfirmClearOpen(false);
            }}
          >
            Clear Visitor History
          </Button>
        </div>
      </Dialog>
    </>
  );
}
