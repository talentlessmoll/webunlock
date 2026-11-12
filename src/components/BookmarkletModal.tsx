import React, { useState } from 'react';
import { X, Bookmark, Copy, Check, ExternalLink, Zap } from 'lucide-react';

interface BookmarkletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (message: string) => void;
}

export const BookmarkletModal: React.FC<BookmarkletModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://reader.hexaro.name.ng';
  const bookmarkletCode = `javascript:(function(){window.open('${currentOrigin}/?url='+encodeURIComponent(window.location.href),'_blank');})();`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onShowToast('Bookmarklet code copied to clipboard!');
    } catch {
      onShowToast('Could not copy automatically');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-2xl z-10 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-stone-900 dark:text-stone-100" />
            <h3 className="font-serif font-semibold text-lg text-stone-900 dark:text-stone-100">
              1-Click Browser Bookmarklet
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          Strip and extract any cluttered article instantly without opening Hexaro Reader first. Drag this button to your browser's Bookmarks Bar:
        </p>

        {/* Draggable Bookmarklet Button */}
        <div className="p-4 bg-stone-50 dark:bg-stone-950/60 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 flex flex-col items-center justify-center text-center gap-2">
          <a
            href={bookmarkletCode}
            onClick={(e) => {
              // Prevent standard navigation if clicked directly
              e.preventDefault();
              onShowToast("Drag this button to your browser's bookmarks bar (Ctrl+Shift+B) to install!");
            }}
            draggable="true"
            className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs sm:text-sm font-semibold shadow-sm hover:scale-105 active:scale-95 transition-all cursor-grab flex items-center gap-2"
          >
            <Zap className="w-4 h-4 text-amber-400 dark:text-amber-500" />
            <span>⚡ Read on Hexaro</span>
          </a>
          <span className="text-[11px] text-stone-500">
            ↑ Drag button to your Bookmarks Bar (or click to inspect)
          </span>
        </div>

        {/* Code Snippet for Manual Bookmark Creation */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>Or create bookmark manually with JavaScript:</span>
            <button
              onClick={handleCopy}
              className="hover:text-stone-900 dark:hover:text-stone-100 flex items-center gap-1 font-medium cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
          <div className="p-2.5 bg-stone-100 dark:bg-stone-950 rounded-lg text-[11px] font-mono break-all text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 max-h-24 overflow-y-auto select-all">
            {bookmarkletCode}
          </div>
        </div>

        <div className="pt-2 border-t border-stone-200 dark:border-stone-800 text-[11px] text-stone-500 space-y-1">
          <p><strong>How to use:</strong> Whenever you are on an article full of ads or paywalls, click "Read on Hexaro" in your bookmarks bar.</p>
        </div>
      </div>
    </div>
  );
};
