import React from 'react';
import { BookOpen, History, Bookmark, Sparkles, Clipboard } from 'lucide-react';

interface NavbarProps {
  onOpenHistory: () => void;
  onOpenBookmarklet: () => void;
  onSelectTab: (tab: 'url' | 'html' | 'samples') => void;
  onQuickPasteAndRead: () => void;
  onResetToHome: () => void;
  activeView: 'home' | 'reader';
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenHistory,
  onOpenBookmarklet,
  onSelectTab,
  onQuickPasteAndRead,
  onResetToHome,
  activeView,
  historyCount,
}) => {
  return (
    <header className="w-full border-b border-stone-200 dark:border-stone-800 bg-white/90 dark:bg-stone-950/90 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={onResetToHome}
          className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-stone-900 dark:bg-stone-100 flex items-center justify-center text-white dark:text-stone-900 transition-transform group-hover:scale-105">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap">
            Hexaro Reader
          </span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-400">
          <button
            onClick={() => {
              onResetToHome();
              onSelectTab('url');
            }}
            className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Extractor
          </button>
          <button
            onClick={() => {
              onResetToHome();
              onSelectTab('samples');
            }}
            className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 opacity-70" />
            <span>Sample Articles</span>
          </button>
          <button
            onClick={onOpenHistory}
            className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <History className="w-3.5 h-3.5 opacity-70" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="text-xs text-stone-400 dark:text-stone-500 font-mono">
                ({historyCount})
              </span>
            )}
          </button>
          <button
            onClick={onOpenBookmarklet}
            className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Bookmark className="w-3.5 h-3.5 opacity-70" />
            <span>Bookmarklet</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onQuickPasteAndRead}
            title="Read URL from your clipboard directly"
            className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-white transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Clipboard className="w-3.5 h-3.5" />
            <span>Paste & Read</span>
          </button>
        </div>
      </div>
    </header>
  );
};
