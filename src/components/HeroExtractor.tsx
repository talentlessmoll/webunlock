import React, { useState } from 'react';
import {
  ArrowRight,
  Clipboard,
  Code2,
  FileText,
  Sparkles,
  ShieldCheck,
  Zap,
  SlidersHorizontal,
  ExternalLink,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { SAMPLE_ARTICLES, SampleArticle } from '../data/sampleArticles';

export const SUGGESTED_SITES = [
  {
    name: 'Paul Graham Essay',
    domain: 'paulgraham.com',
    url: 'https://paulgraham.com/lesson.html',
    desc: 'The Lesson to Unlearn — classic essay',
  },
  {
    name: 'Wikipedia Voyager 1',
    domain: 'en.wikipedia.org',
    url: 'https://en.wikipedia.org/wiki/Voyager_1',
    desc: 'Space probe history monograph',
  },
  {
    name: 'Ars Technica',
    domain: 'arstechnica.com',
    url: 'https://arstechnica.com/science/2024/05/nasa-finally-has-a-plan-to-bring-its-mars-rocks-home/',
    desc: 'NASA Mars exploration feature',
  },
  {
    name: 'Substack Longform',
    domain: 'astralcodexten.substack.com',
    url: 'https://astralcodexten.substack.com/p/your-book-review-the-origins-of',
    desc: 'Deep intellectual book review',
  },
  {
    name: 'NPR Science',
    domain: 'npr.org',
    url: 'https://www.npr.org/2024/01/18/1225332822/sleep-deprivation-health-risks',
    desc: 'Sleep science research report',
  },
];

interface HeroExtractorProps {
  onExtractUrl: (url: string) => void;
  onExtractHtml: (html: string, originalUrl?: string) => void;
  onLoadSample: (sample: SampleArticle) => void;
  isLoading: boolean;
  statusMessage: string;
  errorMessage: string | null;
  activeTab: 'url' | 'html' | 'samples';
  setActiveTab: (tab: 'url' | 'html' | 'samples') => void;
}

export const HeroExtractor: React.FC<HeroExtractorProps> = ({
  onExtractUrl,
  onExtractHtml,
  onLoadSample,
  isLoading,
  statusMessage,
  errorMessage,
  activeTab,
  setActiveTab,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [rawHtmlInput, setRawHtmlInput] = useState('');
  const [htmlOriginUrl, setHtmlOriginUrl] = useState('');

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        if (text.startsWith('http://') || text.startsWith('https://') || text.includes('.')) {
          setUrlInput(text.trim());
          setActiveTab('url');
        } else if (text.includes('<html') || text.includes('<article') || text.includes('<p>')) {
          setRawHtmlInput(text);
          setActiveTab('html');
        } else {
          setUrlInput(text.trim());
        }
      }
    } catch (err) {
      console.warn('Could not read clipboard:', err);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isLoading) return;
    onExtractUrl(urlInput.trim());
  };

  const handleHtmlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawHtmlInput.trim() || isLoading) return;
    onExtractHtml(rawHtmlInput.trim(), htmlOriginUrl.trim() || 'https://pasted-article.local');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      {/* Editorial Headline */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-3">
          <span>reader.hexaro.name.ng</span>
          <span aria-hidden="true">·</span>
          <span>Open Web Reader</span>
          <span aria-hidden="true">·</span>
          <span>Zero Logs</span>
        </div>
        <h1 className="text-3xl sm:text-5xl lg:text-5xl font-serif font-medium tracking-tight text-stone-900 dark:text-stone-100 text-balance leading-tight">
          Distraction-free reading. Stripped clean.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-stone-600 dark:text-stone-400 max-w-2xl mx-auto text-balance leading-relaxed">
          Extract article text, strip ads, paywall overlays, and cookie modals, and render in clean typography or export directly to Markdown.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center p-1 bg-stone-100 dark:bg-stone-900 rounded-xl border border-stone-200/80 dark:border-stone-800">
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'url'
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Fetch URL</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('html')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'html'
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Manual HTML</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('samples')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'samples'
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Samples</span>
          </button>
        </div>
      </div>

      {/* Main Action Box */}
      <div className="bg-white dark:bg-stone-900/90 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 sm:p-6 shadow-sm">
        {activeTab === 'url' && (
          <form onSubmit={handleUrlSubmit} className="space-y-4">
            <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste article URL (e.g., https://theatlantic.com/...)"
                  className="w-full px-4 py-3.5 pl-4 pr-10 text-stone-900 dark:text-stone-100 bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-stone-600 transition-all text-sm font-mono placeholder:font-sans placeholder:text-stone-400"
                  disabled={isLoading}
                />
                {urlInput && (
                  <button
                    type="button"
                    onClick={() => setUrlInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  disabled={isLoading}
                  className="px-3.5 py-3.5 text-xs font-medium text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                  title="Paste from clipboard"
                >
                  <Clipboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Paste</span>
                </button>

                <button
                  type="submit"
                  disabled={isLoading || !urlInput.trim()}
                  className="flex-1 sm:flex-none px-6 py-3.5 text-sm font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-xl hover:bg-stone-800 dark:hover:bg-white transition-all shadow-xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Stripping...</span>
                    </>
                  ) : (
                    <>
                      <span>Strip & Read</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400 pt-1">
              <div className="flex items-center gap-2">
                <span>Engines: Hexaro Direct · AllOrigins · CodeTabs</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onLoadSample(SAMPLE_ARTICLES[0])}
                  className="hover:underline text-stone-700 dark:text-stone-300 cursor-pointer"
                >
                  Try sample article ↗
                </button>
              </div>
            </div>

            {/* Quick Sites to Try */}
            <div className="pt-3 border-t border-stone-200/60 dark:border-stone-800/80">
              <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                Real Sites to Try (1-Click Test):
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {SUGGESTED_SITES.map((site) => (
                  <button
                    key={site.domain}
                    type="button"
                    onClick={() => {
                      setUrlInput(site.url);
                      onExtractUrl(site.url);
                    }}
                    className="px-2.5 py-1 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer flex items-center gap-1.5"
                    title={`${site.name}: ${site.desc}`}
                  >
                    <span className="font-medium">{site.name}</span>
                    <span className="text-[10px] opacity-60">({site.domain})</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        )}

        {activeTab === 'html' && (
          <form onSubmit={handleHtmlSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Original Article URL (optional, for resolving images and source citations):
              </label>
              <input
                type="text"
                value={htmlOriginUrl}
                onChange={(e) => setHtmlOriginUrl(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full px-3.5 py-2 text-xs font-mono text-stone-900 dark:text-stone-100 bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-stone-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Raw HTML Content:
              </label>
              <textarea
                rows={7}
                value={rawHtmlInput}
                onChange={(e) => setRawHtmlInput(e.target.value)}
                placeholder="Paste webpage source code or article HTML here..."
                className="w-full p-3 font-mono text-xs text-stone-900 dark:text-stone-100 bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-stone-400 resize-y"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 flex items-center gap-1.5 cursor-pointer"
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span>Paste HTML from Clipboard</span>
              </button>

              <button
                type="submit"
                disabled={isLoading || !rawHtmlInput.trim()}
                className="px-5 py-2.5 text-xs sm:text-sm font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-xl hover:bg-stone-800 dark:hover:bg-white transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                <span>Extract From HTML</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'samples' && (
          <div className="space-y-3">
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-2">
              Select any pre-configured editorial article to preview the extraction engine and reader options immediately:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SAMPLE_ARTICLES.map((sample) => (
                <div
                  key={sample.id}
                  onClick={() => onLoadSample(sample)}
                  className="group p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 hover:bg-white dark:hover:bg-stone-800/80 hover:border-stone-300 dark:hover:border-stone-700 transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-1.5">
                      <span>{sample.sourceName}</span>
                      <span>{sample.readingTime}</span>
                    </div>
                    <h3 className="font-serif font-medium text-stone-900 dark:text-stone-100 text-sm leading-snug group-hover:text-stone-950 dark:group-hover:text-white transition-colors mb-1.5">
                      {sample.title}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                      {sample.tagline}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-stone-200/50 dark:border-stone-800 flex items-center justify-between text-xs font-medium text-stone-900 dark:text-stone-200">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Loading Message */}
        {isLoading && (
          <div className="mt-4 p-3 rounded-xl bg-stone-100 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 text-xs flex items-center gap-2.5 animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-stone-900 dark:text-stone-100 shrink-0" />
            <span>{statusMessage || 'Connecting to public gateway...'}</span>
          </div>
        )}

        {/* Error Display with Helpful Fallback */}
        {errorMessage && (
          <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <div>
                <p className="font-semibold">Extraction notice</p>
                <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <div className="pl-6 pt-1 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('html')}
                className="underline hover:no-underline font-medium cursor-pointer"
              >
                Switch to Manual HTML paste tab
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => onLoadSample(SAMPLE_ARTICLES[0])}
                className="underline hover:no-underline font-medium cursor-pointer"
              >
                Load sample article instead
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feature Pillars: Zero-Pill Text Metadata (§1.A) */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 text-stone-600 dark:text-stone-400">
        <div className="p-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-medium text-sm mb-1.5">
            <ShieldCheck className="w-4 h-4 text-stone-700 dark:text-stone-300" />
            <span>Aggressive Stripping</span>
          </div>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Removes inline ad slots, floating video players, paywall backdrops, cookie notices, and tracking scripts before rendering.
          </p>
        </div>

        <div className="p-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-medium text-sm mb-1.5">
            <SlidersHorizontal className="w-4 h-4 text-stone-700 dark:text-stone-300" />
            <span>Curated Typography</span>
          </div>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Read in Obsidian Dark, Paper Sepia, or Crisp White with Merriweather, Lora, Plus Jakarta Sans, or JetBrains Mono.
          </p>
        </div>

        <div className="p-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-medium text-sm mb-1.5">
            <FileText className="w-4 h-4 text-stone-700 dark:text-stone-300" />
            <span>Instant Markdown & PDF</span>
          </div>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Download clean Markdown with frontmatter for Obsidian / Notion, copy plain text for LLMs, or print a clean PDF.
          </p>
        </div>
      </div>
    </div>
  );
};
