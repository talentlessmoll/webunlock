import React, { useState } from 'react';
import {
  X,
  Search,
  Trash2,
  BookOpen,
  Clock,
  FileText,
  ShieldCheck,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { ExtractedArticle, ReadingStats } from '../types/article';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ExtractedArticle[];
  stats: ReadingStats;
  onSelectArticle: (article: ExtractedArticle) => void;
  onDeleteArticle: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  stats,
  onSelectArticle,
  onDeleteArticle,
  onClearHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const filteredHistory = history.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.byline && item.byline.toLowerCase().includes(q)) ||
      (item.siteName && item.siteName.toLowerCase().includes(q)) ||
      item.url.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 shadow-2xl h-full flex flex-col z-10 transition-transform">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-stone-800 dark:text-stone-200" />
            <h2 className="font-serif font-semibold text-lg text-stone-900 dark:text-stone-100">
              Reading History
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Private Storage Guarantee & Stats Banner */}
        <div className="px-5 py-3 bg-stone-50 dark:bg-stone-950/50 border-b border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
          <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 font-medium mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>100% Private & Local</span>
          </div>
          <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400 mb-2.5">
            Saved exclusively inside your browser's local storage. Zero logs, analytics, or histories are ever dispatched to any server.
          </p>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-200 dark:border-stone-800 text-center font-mono">
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {stats.articlesRead}
              </p>
              <p className="text-[10px] text-stone-500 font-sans">Articles</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {stats.totalWordsRead > 1000
                  ? `${(stats.totalWordsRead / 1000).toFixed(1)}k`
                  : stats.totalWordsRead}
              </p>
              <p className="text-[10px] text-stone-500 font-sans">Words Read</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {stats.adsStrippedEstimate}
              </p>
              <p className="text-[10px] text-stone-500 font-sans">Ads Stripped</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-stone-200 dark:border-stone-800">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past extractions..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400"
            />
          </div>
        </div>

        {/* Article List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-stone-400 dark:text-stone-500 text-xs">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              {history.length === 0 ? (
                <p>No articles in your history yet.<br />Extract a URL to begin reading.</p>
              ) : (
                <p>No articles matched "{searchQuery}"</p>
              )}
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="group p-3 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 bg-stone-50/40 dark:bg-stone-950/40 hover:bg-white dark:hover:bg-stone-800/60 transition-all flex flex-col justify-between"
              >
                <div
                  onClick={() => {
                    onSelectArticle(item);
                    onClose();
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400 mb-1">
                    {item.siteName && <span className="font-medium">{item.siteName}</span>}
                    {item.siteName && <span>·</span>}
                    <span>{item.readingTimeMinutes} min read</span>
                    <span>·</span>
                    <span className="font-mono">{item.wordCount} words</span>
                  </div>
                  <h4 className="font-serif font-medium text-sm text-stone-900 dark:text-stone-100 group-hover:text-stone-950 dark:group-hover:text-white line-clamp-2 leading-snug mb-1">
                    {item.title}
                  </h4>
                  {item.excerpt && (
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">
                      {item.excerpt}
                    </p>
                  )}
                </div>

                <div className="mt-2.5 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:underline hover:text-stone-700 dark:hover:text-stone-300 text-[11px]"
                  >
                    <span>Original URL</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>

                  <button
                    onClick={() => onDeleteArticle(item.id)}
                    title="Remove from history"
                    className="p-1 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Clear All */}
        {history.length > 0 && (
          <div className="p-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
            <span className="text-xs text-stone-500">
              {history.length} {history.length === 1 ? 'article' : 'articles'} cached
            </span>
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 cursor-pointer"
                >
                  Yes, Clear All
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 text-xs text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
