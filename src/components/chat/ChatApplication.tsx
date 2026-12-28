import * as React from "react";
import { Sidebar } from "./sidebar/Sidebar";
import { MobileDrawer } from "./sidebar/MobileDrawer";
import { ChatHeader } from "./ChatHeader";
import { TopicShortcuts, WelcomeGreeting } from "./welcome/WelcomeScreen";
import { ChatComposer } from "./input/ChatComposer";
import { SettingsModal } from "./SettingsModal";
import { MessageItem } from "./messages/MessageItem";
import { getFeaturedChatById } from "@/data";
import { useConversationManager } from "@/hooks/useConversationManager";
import { useTheme } from "@/hooks/useTheme";
import { executeChatStream } from "@/lib/ai/chatOrchestrator";
import { SUPPORTED_PROVIDERS, type LLMProviderId } from "@/lib/ai/types";

export function ChatApplication() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  // Theme hook: default is dark, persisted in localStorage
  const { theme, toggleTheme } = useTheme();

  // In-memory BYOK provider credentials
  const [selectedProvider, setSelectedProvider] = React.useState<LLMProviderId>("gemini");
  const [apiKey, setApiKey] = React.useState<string>("");

  const abortControllerRef = React.useRef<AbortController | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  const {
    activeConversation,
    activeConversationId,
    searchQuery,
    setSearchQuery,
    filteredConversations,
    startNewConversation,
    forkFeaturedTemplate,
    selectConversation,
    renameConversation,
    deleteConversation,
    clearAllConversations,
    addMessageToActive,
    updateAssistantMessage,
    exportActiveConversation,
  } = useConversationManager();

  const messages = activeConversation?.messages || [];

  // Preloaded chats open at their question; visitor chats follow the newest message
  const isPreloadedChat = activeConversation?.isPreloaded === true;
  React.useEffect(() => {
    if (isPreloadedChat) {
      scrollAreaRef.current?.scrollTo({ top: 0 });
    } else if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isPreloadedChat, activeConversationId]);

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const handleNewChat = () => {
    if (isLoading) {
      handleStop();
    }
    startNewConversation();
    setInputValue("");
    setIsMobileDrawerOpen(false);
  };

  const handleSelectFeaturedTopic = (topicId: string) => {
    if (isLoading) {
      handleStop();
    }
    setIsMobileDrawerOpen(false);
    const template = getFeaturedChatById(topicId);

    if (template) {
      forkFeaturedTemplate(template);
    } else {
      startNewConversation();
      handleSendMessage(`Tell me about ${topicId}`);
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    // 1. Add user message
    addMessageToActive({
      role: "user",
      content: content.trim(),
    });

    setInputValue("");
    setIsLoading(true);

    // 2. Prepare assistant placeholder message
    const placeholderMsg = addMessageToActive({
      role: "assistant",
      content: "",
    });

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    let accumulatedText = "";

    try {
      const result = await executeChatStream({
        userQuery: content.trim(),
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        providerId: selectedProvider,
        apiKey: apiKey.trim(),
        signal: abortController.signal,
        onToken: (token) => {
          accumulatedText += token;
          updateAssistantMessage(placeholderMsg.id, accumulatedText);
        },
      });

      // Update final content with citations
      updateAssistantMessage(placeholderMsg.id, result.content);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        // User voluntarily stopped generation
        if (!accumulatedText) {
          updateAssistantMessage(
            placeholderMsg.id,
            "*(Generation stopped by user)*"
          );
        }
      } else {
        const errorMsg =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while contacting the AI provider.";

        updateAssistantMessage(
          placeholderMsg.id,
          `**Provider error**: ${errorMsg}\n\n*Check your API key in Settings or clear it to use the built-in verified portfolio responder.*`
        );
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const activeTemplate = activeConversation?.featuredTopicId
    ? getFeaturedChatById(activeConversation.featuredTopicId)
    : null;

  const isHome = messages.length === 0;
  const isLive = apiKey.trim() !== "";
  const currentProviderConfig = SUPPORTED_PROVIDERS[selectedProvider];

  return (
    <div className="flex h-screen h-[100dvh] w-full overflow-hidden bg-canvas text-ink antialiased font-sans transition-colors">
      {/* Desktop Collapsible Sidebar */}
      <div className="hidden md:flex md:shrink-0">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          activeTopicId={activeConversation?.featuredTopicId || null}
          activeConversationId={activeConversationId}
          conversations={filteredConversations}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectTopic={handleSelectFeaturedTopic}
          onSelectConversation={(id) => {
            selectConversation(id);
          }}
          onNewChat={handleNewChat}
          onRenameConversation={renameConversation}
          onDeleteConversation={deleteConversation}
          onClearAll={clearAllConversations}
          onOpenSettings={() => setIsSettingsOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>

      {/* Mobile Slide-over Drawer */}
      <MobileDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
      >
        <Sidebar
          isMobile={true}
          isCollapsed={false}
          onToggleCollapse={() => setIsMobileDrawerOpen(false)}
          activeTopicId={activeConversation?.featuredTopicId || null}
          activeConversationId={activeConversationId}
          conversations={filteredConversations}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectTopic={handleSelectFeaturedTopic}
          onSelectConversation={(id) => {
            selectConversation(id);
            setIsMobileDrawerOpen(false);
          }}
          onNewChat={handleNewChat}
          onRenameConversation={renameConversation}
          onDeleteConversation={deleteConversation}
          onClearAll={clearAllConversations}
          onOpenSettings={() => {
            setIsMobileDrawerOpen(false);
            setIsSettingsOpen(true);
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
          className="w-full border-r-0"
        />
      </MobileDrawer>

      {/* Main Conversation Workspace */}
      <div
        className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas transition-colors"
      >
        <ChatHeader
          title={activeConversation?.title || "New Conversation"}
          hasMessages={messages.length > 0}
          onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
          onNewChat={handleNewChat}
          onExportMarkdown={() => exportActiveConversation("markdown")}
          onExportJson={() => exportActiveConversation("json")}
          onDeleteCurrentChat={
            activeConversation && !activeConversation.isPreloaded
              ? () => {
                  if (activeConversationId) {
                    deleteConversation(activeConversationId);
                  }
                }
              : undefined
          }
        />

        {/* The composer keeps its place in the tree, so it holds focus when a chat starts */}
        <div className={`flex min-h-0 flex-1 flex-col ${isHome ? "overflow-y-auto" : ""}`}>
          {isHome ? (
            <WelcomeGreeting />
          ) : (
            <div ref={scrollAreaRef} className="min-h-0 flex-1 overflow-y-auto fade-bottom">
          <div className="mx-auto max-w-3xl px-4 pt-4 pb-10 space-y-6">
              {messages.map((message) => (
                <MessageItem key={message.id} message={message} />
              ))}
  
              {isLoading && !messages[messages.length - 1]?.content && (
                <p className="animate-pulse font-serif text-[1.05rem] text-muted" role="status">
                  {isLive
                    ? `Waiting for ${currentProviderConfig.name}...`
                    : "Searching the portfolio..."}
                </p>
              )}
  
              {/* Follow-up suggestions from active template */}
              {activeTemplate && activeTemplate.suggestedQuestions && (
                <div className="border-t border-hairline pt-2">
                  {activeTemplate.suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleSendMessage(question)}
                      className="-mx-2.5 block w-[calc(100%+1.25rem)] cursor-pointer rounded-lg px-2.5 py-2 text-left text-[15px] text-muted transition-colors hover:bg-surface-cream-strong/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
  
              <div ref={messagesEndRef} />
            </div>
            </div>
          )}

          <ChatComposer
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSendMessage}
            isLoading={isLoading}
            onStop={handleStop}
            placeholder={isHome ? undefined : "Ask a follow-up"}
            sourceLabel={isLive ? currentProviderConfig.name : "Portfolio answers"}
            onOpenSettings={() => setIsSettingsOpen(true)}
            note={
              isHome
                ? undefined
                : isLive
                  ? "AI answers can be wrong. Please double-check them."
                  : "Answers come from Azeem's portfolio."
            }
          />

          {isHome && <TopicShortcuts onSelectTopic={handleSelectFeaturedTopic} />}
        </div>
      </div>

      {/* Settings & BYOK Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        selectedProvider={selectedProvider}
        apiKey={apiKey}
        onSaveSettings={(prov, key) => {
          setSelectedProvider(prov);
          setApiKey(key);
        }}
        onClearKey={() => setApiKey("")}
        onClearHistory={clearAllConversations}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}

export default ChatApplication;
