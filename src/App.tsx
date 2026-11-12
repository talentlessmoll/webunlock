/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ExtractedArticle, ReaderSettings, ReadingStats } from './types/article';
import {
  getArticleHistory,
  saveArticleToHistory,
  deleteArticleFromHistory,
  clearArticleHistory,
  getSavedSettings,
  saveSettings,
  getReadingStats,
  recordArticleRead,
} from './services/storage';
import { fetchUrlHtml, normalizeUrl } from './services/fetcher';
import { extractArticleFromHtml } from './services/extractor';
import { SampleArticle, SAMPLE_ARTICLES } from './data/sampleArticles';
import { Navbar } from './components/Navbar';
import { HeroExtractor } from './components/HeroExtractor';
import { ReaderView } from './components/ReaderView';
import { HistoryDrawer } from './components/HistoryDrawer';
import { BookmarkletModal } from './components/BookmarkletModal';
import { Toast } from './components/Toast';

export default function App() {
  const [currentArticle, setCurrentArticle] = useState<ExtractedArticle | null>(null);
  const [history, setHistory] = useState<ExtractedArticle[]>([]);
  const [settings, setSettings] = useState<ReaderSettings>(getSavedSettings);
  const [stats, setStats] = useState<ReadingStats>(getReadingStats);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'url' | 'html' | 'samples'>('url');

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isBookmarkletOpen, setIsBookmarkletOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync theme with html root class
  useEffect(() => {
    const isDark = settings.theme === 'obsidian' || settings.theme === 'slate';
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Load history & stats on mount
  useEffect(() => {
    setHistory(getArticleHistory());
    setStats(getReadingStats());
  }, []);

  // Show toast notification with auto-dismiss
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  }, []);

  // Update and save reader settings
  const handleUpdateSettings = useCallback((newSettings: ReaderSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  }, []);

  // Core extraction pipeline from HTML
  const processHtmlExtraction = useCallback(
    async (html: string, sourceUrl: string = 'https://pasted-article.local') => {
      setIsLoading(true);
      setErrorMessage(null);
      setStatusMessage('Stripping ads, cookies & paywalls...');

      try {
        const article = await extractArticleFromHtml(html, sourceUrl);
        setCurrentArticle(article);

        // Record in history & stats
        saveArticleToHistory(article);
        setHistory(getArticleHistory());
        const updatedStats = recordArticleRead(article);
        setStats(updatedStats);

        setIsLoading(false);
        setStatusMessage('');
        showToast('Article extracted & stripped successfully');
      } catch (err: any) {
        console.error('Extraction error:', err);
        setIsLoading(false);
        setStatusMessage('');
        setErrorMessage(
          err.message || 'Failed to extract readability content from this webpage.'
        );
      }
    },
    [showToast]
  );

  // Fetch URL via Zero-Registration CORS Proxies then extract
  const handleExtractUrl = useCallback(
    async (rawUrl: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      setStatusMessage('Connecting to zero-registration gateway...');

      try {
        const result = await fetchUrlHtml(rawUrl, (msg) => setStatusMessage(msg));
        await processHtmlExtraction(result.html, result.effectiveUrl);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setIsLoading(false);
        setStatusMessage('');
        setErrorMessage(err.message || 'Unable to fetch content from the specified URL.');
      }
    },
    [processHtmlExtraction]
  );

  // Check URL query parameters on initial page load (for bookmarklet & direct links: ?url=https://...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const targetUrl = params.get('url');
    if (targetUrl) {
      handleExtractUrl(targetUrl);
    }
  }, [handleExtractUrl]);

  // Load sample article
  const handleLoadSample = useCallback(
    (sample: SampleArticle) => {
      processHtmlExtraction(sample.rawHtml, sample.url);
    },
    [processHtmlExtraction]
  );

  // Quick Paste & Read
  const handleQuickPasteAndRead = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        showToast('Clipboard is empty');
        return;
      }
      const trimmed = text.trim();
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.includes('.')) {
        handleExtractUrl(trimmed);
      } else if (trimmed.includes('<html') || trimmed.includes('<article') || trimmed.includes('<p>')) {
        processHtmlExtraction(trimmed, 'https://clipboard-article.local');
      } else {
        handleExtractUrl(trimmed);
      }
    } catch {
      showToast('Please paste your URL or HTML directly in the input field');
    }
  }, [handleExtractUrl, processHtmlExtraction, showToast]);

  // Delete history item
  const handleDeleteArticle = (id: string) => {
    const updated = deleteArticleFromHistory(id);
    setHistory(updated);
    showToast('Removed from local history');
  };

  // Clear all history
  const handleClearHistory = () => {
    clearArticleHistory();
    setHistory([]);
    showToast('Local reading history cleared');
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors">
      {/* Top Navbar */}
      <Navbar
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenBookmarklet={() => setIsBookmarkletOpen(true)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setCurrentArticle(null);
        }}
        onQuickPasteAndRead={handleQuickPasteAndRead}
        onResetToHome={() => {
          setCurrentArticle(null);
          setErrorMessage(null);
        }}
        activeView={currentArticle ? 'reader' : 'home'}
        historyCount={history.length}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col">
        {currentArticle ? (
          <ReaderView
            article={currentArticle}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onBackToHome={() => setCurrentArticle(null)}
            onShowToast={showToast}
          />
        ) : (
          <HeroExtractor
            onExtractUrl={handleExtractUrl}
            onExtractHtml={processHtmlExtraction}
            onLoadSample={handleLoadSample}
            isLoading={isLoading}
            statusMessage={statusMessage}
            errorMessage={errorMessage}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        )}
      </div>

      {/* Slide-over History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        stats={stats}
        onSelectArticle={(article) => {
          setCurrentArticle(article);
          setIsHistoryOpen(false);
        }}
        onDeleteArticle={handleDeleteArticle}
        onClearHistory={handleClearHistory}
      />

      {/* Bookmarklet Modal */}
      <BookmarkletModal
        isOpen={isBookmarkletOpen}
        onClose={() => setIsBookmarkletOpen(false)}
        onShowToast={showToast}
      />

      {/* Global Toast Notification */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
