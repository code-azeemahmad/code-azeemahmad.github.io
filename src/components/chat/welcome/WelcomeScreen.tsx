import * as React from "react";
import { Briefcase, FolderGit2, GraduationCap, Mail, Wrench } from "lucide-react";
import { profile } from "@/data";

interface TopicShortcut {
  topicId: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOPIC_SHORTCUTS: TopicShortcut[] = [
  { topicId: "projects", label: "Projects", icon: FolderGit2 },
  { topicId: "about-me", label: "Background", icon: GraduationCap },
  { topicId: "experience", label: "Experience", icon: Briefcase },
  { topicId: "skills", label: "Skills", icon: Wrench },
  { topicId: "contact", label: "Contact", icon: Mail },
];

/** Greeting shown above the message box on the home screen */
export function WelcomeGreeting() {
  return (
    <div className="mx-auto mt-auto w-full max-w-3xl shrink-0 px-4 pb-6 pt-4 text-center">
      <img
        src="/azeempic.jpeg"
        alt="Azeem Ahmad"
        width={112}
        height={112}
        className="mx-auto mb-5 size-28 rounded-full object-cover object-[40%_20%]"
        loading="eager"
      />
      <h1 className="font-serif text-[2rem] leading-tight tracking-[-0.02em] text-ink sm:text-[2.5rem]">
        Hi, I'm Azeem Ahmad
      </h1>
      <p className="mt-2 text-balance text-[15px] font-medium text-body sm:text-base">
        {profile.headline}
      </p>
    </div>
  );
}

export interface TopicShortcutsProps {
  onSelectTopic: (topicId: string) => void;
}

/** Topic buttons and tagline shown below the message box on the home screen */
export function TopicShortcuts({ onSelectTopic }: TopicShortcutsProps) {
  return (
    <div className="mx-auto mb-auto w-full max-w-3xl shrink-0 px-4 pb-16 pt-1">
      <nav
        className="flex flex-wrap justify-center gap-2"
        aria-label="Portfolio topics"
      >
        {TOPIC_SHORTCUTS.map(({ topicId, label, icon: Icon }) => (
          <button
            key={topicId}
            type="button"
            onClick={() => onSelectTopic(topicId)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-hairline px-3 text-sm text-body transition-colors hover:bg-surface-cream-strong/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Icon className="size-4 text-muted" />
            {label}
          </button>
        ))}
      </nav>
      <p className="mt-5 text-balance text-center text-sm text-muted sm:text-[15px]">{profile.tagline}</p>
    </div>
  );
}
