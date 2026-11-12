import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  Settings2,
  Download,
  Copy,
  Printer,
  FileCode,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  List,
  ExternalLink,
  Check,
  Eye,
  Type,
  Sun,
  Moon,
  AlignLeft,
  ChevronDown
} from 'lucide-react';
import { ExtractedArticle, ReaderSettings, ReaderTheme, ReaderFont, ReaderLineHeight, ReaderWidth } from '../types/article';
import { exportToMarkdown, copyMarkdownToClipboard, copyPlainTextToClipboard, exportToCleanHtml } from '../utils/exporter';
import { applyBionicReading } from '../utils/bionic';

interface ReaderViewProps {
  article: ExtractedArticle;
  settings: ReaderSettings;
  onUpdateSettings: (settings: ReaderSettings) => void;
  onBackToHome: () => void;
  onShowToast: (message: string) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  article,
  settings,
  onUpdateSettings,
  onBackToHome,
  onShowToast,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [hasCopiedMd, setHasCopiedMd] = useState(false);
  const [hasCopiedPlain, setHasCopiedPlain] = useState(false);

  const articleContentRef = useRef<HTMLDivElement>(null);

  // Calculate scroll progress percentage
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Text-to-Speech support via Web Speech API
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onShowToast('Text-to-speech is not supported by your browser');
      return;
    }

    if (isPlayingSpeech) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(article.textContent);
      utterance.rate = speechRate;
      utterance.onend = () => setIsPlayingSpeech(false);
      utterance.onerror = () => setIsPlayingSpeech(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingSpeech(true);
      onShowToast('Reading aloud with voice synthesizer...');
    }
  };

  const changeSpeechRate = (newRate: number) => {
    setSpeechRate(newRate);
    if (isPlayingSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(article.textContent);
      utterance.rate = newRate;
      utterance.onend = () => setIsPlayingSpeech(false);
      utterance.onerror = () => setIsPlayingSpeech(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Theme styling configurations
  const themeStyles = useMemo(() => {
    switch (settings.theme) {
      case 'obsidian':
        return {
          wrapper: 'bg-[#0a0a0a] text-[#e4e4e7]',
          card: 'bg-[#141414] border-[#27272a] text-[#e4e4e7]',
          mutedText: 'text-[#a1a1aa]',
          border: 'border-[#27272a]',
          toolbar: 'bg-[#121212]/90 border-[#27272a] text-[#f4f4f5]',
          buttonActive: 'bg-[#27272a] text-[#ffffff]',
          buttonHover: 'hover:bg-[#1f1f23]',
        };
      case 'sepia':
        return {
          wrapper: 'bg-[#fbf0d9] text-[#2c231a]',
          card: 'bg-[#f4e6cb] border-[#e2d0b0] text-[#2c231a]',
          mutedText: 'text-[#6e5d4e]',
          border: 'border-[#e5d5b7]',
          toolbar: 'bg-[#f7edd6]/95 border-[#e2d0b0] text-[#2c231a]',
          buttonActive: 'bg-[#ead6b6] text-[#1c1610]',
          buttonHover: 'hover:bg-[#efe0c7]',
        };
      case 'slate':
        return {
          wrapper: 'bg-[#0f172a] text-[#f1f5f9]',
          card: 'bg-[#1e293b] border-[#334155] text-[#f1f5f9]',
          mutedText: 'text-[#94a3b8]',
          border: 'border-[#334155]',
          toolbar: 'bg-[#1e293b]/90 border-[#334155] text-[#f8fafc]',
          buttonActive: 'bg-[#334155] text-[#ffffff]',
          buttonHover: 'hover:bg-[#253347]',
        };
      case 'white':
      default:
        return {
          wrapper: 'bg-[#ffffff] text-[#1e293b]',
          card: 'bg-[#f8fafc] border-[#e2e8f0] text-[#1e293b]',
          mutedText: 'text-[#64748b]',
          border: 'border-[#e2e8f0]',
          toolbar: 'bg-white/95 border-[#e2e8f0] text-[#1e293b]',
          buttonActive: 'bg-[#f1f5f9] text-[#0f172a]',
          buttonHover: 'hover:bg-[#f8fafc]',
        };
    }
  }, [settings.theme]);

  // Typography font class
  const fontClass = useMemo(() => {
    switch (settings.font) {
      case 'lora':
        return 'font-serif-lora';
      case 'serif':
        return 'font-serif-merriweather';
      case 'mono':
        return 'font-mono-reader';
      case 'sans':
      default:
        return 'font-sans-clean';
    }
  }, [settings.font]);

  // Column width class
  const columnWidthClass = useMemo(() => {
    switch (settings.columnWidth) {
      case 'compact':
        return 'max-w-xl'; // ~576px
      case 'wide':
        return 'max-w-4xl'; // ~896px
      case 'optimal':
      default:
        return 'max-w-2xl'; // ~672px - optimal editorial reading measure (65-75ch)
    }
  }, [settings.columnWidth]);

  // Line height style
  const lineHeightValue = useMemo(() => {
    switch (settings.lineHeight) {
      case 'compact':
        return '1.5';
      case 'relaxed':
        return '2.05';
      case 'comfortable':
      default:
        return '1.8';
    }
  }, [settings.lineHeight]);

  // Transform content for bionic reading if enabled
  const renderedContent = useMemo(() => {
    if (settings.bionicReading) {
      return applyBionicReading(article.contentHtml);
    }
    return article.contentHtml;
  }, [article.contentHtml, settings.bionicReading]);

  const handleCopyMarkdown = async () => {
    const success = await copyMarkdownToClipboard(article);
    if (success) {
      setHasCopiedMd(true);
      setTimeout(() => setHasCopiedMd(false), 2000);
      onShowToast('Article Markdown copied to clipboard');
    }
  };

  const handleCopyPlaintext = async () => {
    const success = await copyPlainTextToClipboard(article);
    if (success) {
      setHasCopiedPlain(true);
      setTimeout(() => setHasCopiedPlain(false), 2000);
      onShowToast('Plain text copied to clipboard (ready for LLM/notes)');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToHeading = (id: string) => {
    setIsTocOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${themeStyles.wrapper} reader-container`}>
      {/* Scroll Progress Bar at the very top */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-transparent no-print pointer-events-none">
        <div
          className="h-full bg-stone-500/70 transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Reader Floating Command Dock */}
      {!isZenMode && (
        <aside
          aria-label="Reader Controls"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 no-print flex items-center gap-1.5 p-1.5 rounded-2xl shadow-lg backdrop-blur-md border border-stone-200/50 dark:border-stone-800 transition-all max-w-[94vw] overflow-x-auto"
          style={{ backgroundColor: settings.theme === 'obsidian' ? 'rgba(20,20,20,0.92)' : settings.theme === 'sepia' ? 'rgba(247,237,214,0.95)' : settings.theme === 'slate' ? 'rgba(30,41,59,0.92)' : 'rgba(255,255,255,0.95)' }}
        >
          {/* Back to Home */}
          <button
            onClick={onBackToHome}
            title="Exit Reader / New URL"
            className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="w-[1px] h-5 bg-stone-300/60 dark:bg-stone-700/60 mx-0.5 shrink-0" />

          {/* Table of Contents Button */}
          {article.headings && article.headings.length > 0 && (
            <div className="relative">
              <button
                onClick={() => {
                  setIsTocOpen(!isTocOpen);
                  setIsSettingsOpen(false);
                  setIsExportOpen(false);
                }}
                title="Table of Contents"
                className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                  isTocOpen ? 'bg-black/10 dark:bg-white/20' : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">Contents</span>
              </button>

              {/* TOC Dropdown */}
              {isTocOpen && (
                <div
                  className={`absolute bottom-full mb-3 left-0 w-72 max-h-80 overflow-y-auto p-3 rounded-xl shadow-xl border ${themeStyles.card} text-xs`}
                >
                  <p className="font-semibold uppercase tracking-wider text-[11px] mb-2 opacity-70">
                    Jump to Section
                  </p>
                  <div className="space-y-1">
                    {article.headings.map((h, i) => (
                      <button
                        key={i}
                        onClick={() => scrollToHeading(h.id)}
                        className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10 truncate cursor-pointer ${
                          h.level === 3 ? 'pl-4 opacity-80' : 'font-medium'
                        }`}
                      >
                        {h.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Speech Synthesizer Control */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={toggleSpeech}
              title={isPlayingSpeech ? 'Pause audio reading' : 'Read aloud with Text-to-Speech'}
              className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium ${
                isPlayingSpeech ? 'bg-amber-600/20 text-amber-600 dark:text-amber-400' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {isPlayingSpeech ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="hidden sm:inline">Listen</span>
            </button>
            {isPlayingSpeech && (
              <select
                value={speechRate}
                onChange={(e) => changeSpeechRate(parseFloat(e.target.value))}
                className="text-xs bg-transparent border-0 font-mono py-1 px-1 cursor-pointer focus:outline-none"
              >
                <option value={0.8}>0.8x</option>
                <option value={1}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
            )}
          </div>

          <div className="w-[1px] h-5 bg-stone-300/60 dark:bg-stone-700/60 mx-0.5 shrink-0" />

          {/* Typography & Display Settings Button */}
          <div className="relative">
            <button
              onClick={() => {
                setIsSettingsOpen(!isSettingsOpen);
                setIsTocOpen(false);
                setIsExportOpen(false);
              }}
              title="Typography & Appearance"
              className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                isSettingsOpen ? 'bg-black/10 dark:bg-white/20' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Type className="w-4 h-4" />
              <span className="hidden sm:inline">Typography</span>
            </button>

            {/* Settings Flyout */}
            {isSettingsOpen && (
              <div
                className={`absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-80 sm:w-96 p-4 rounded-2xl shadow-2xl border ${themeStyles.card} text-xs space-y-4`}
              >
                {/* Theme Selector */}
                <div>
                  <p className="font-semibold uppercase tracking-wider text-[11px] mb-2 opacity-70">
                    Theme Canvas
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 p-1 bg-black/5 dark:bg-white/5 rounded-xl">
                    <button
                      onClick={() => onUpdateSettings({ ...settings, theme: 'sepia' })}
                      className={`py-1.5 px-2 rounded-lg text-center cursor-pointer transition-all ${
                        settings.theme === 'sepia' ? 'bg-[#fbf0d9] text-[#2c231a] shadow-xs font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Sepia
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, theme: 'obsidian' })}
                      className={`py-1.5 px-2 rounded-lg text-center cursor-pointer transition-all ${
                        settings.theme === 'obsidian' ? 'bg-[#0a0a0a] text-[#ffffff] shadow-xs font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Obsidian
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, theme: 'white' })}
                      className={`py-1.5 px-2 rounded-lg text-center cursor-pointer transition-all ${
                        settings.theme === 'white' ? 'bg-[#ffffff] text-[#0f172a] shadow-xs font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      White
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, theme: 'slate' })}
                      className={`py-1.5 px-2 rounded-lg text-center cursor-pointer transition-all ${
                        settings.theme === 'slate' ? 'bg-[#1e293b] text-[#ffffff] shadow-xs font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Slate
                    </button>
                  </div>
                </div>

                {/* Font Face */}
                <div>
                  <p className="font-semibold uppercase tracking-wider text-[11px] mb-2 opacity-70">
                    Typeface
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 p-1 bg-black/5 dark:bg-white/5 rounded-xl">
                    <button
                      onClick={() => onUpdateSettings({ ...settings, font: 'lora' })}
                      className={`py-1.5 px-2 rounded-lg text-center font-serif-lora cursor-pointer transition-all ${
                        settings.font === 'lora' ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Lora
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, font: 'serif' })}
                      className={`py-1.5 px-2 rounded-lg text-center font-serif-merriweather cursor-pointer transition-all ${
                        settings.font === 'serif' ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Merriweather
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, font: 'sans' })}
                      className={`py-1.5 px-2 rounded-lg text-center font-sans-clean cursor-pointer transition-all ${
                        settings.font === 'sans' ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Sans
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, font: 'mono' })}
                      className={`py-1.5 px-2 rounded-lg text-center font-mono-reader cursor-pointer transition-all ${
                        settings.font === 'mono' ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Mono
                    </button>
                  </div>
                </div>

                {/* Font Size & Line Height */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold uppercase tracking-wider text-[11px] opacity-70">
                        Font Size
                      </span>
                      <span className="font-mono text-xs">{settings.fontSize}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateSettings({ ...settings, fontSize: Math.max(14, settings.fontSize - 1) })}
                        className="px-2 py-1 rounded bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer font-bold text-sm"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={14}
                        max={26}
                        step={1}
                        value={settings.fontSize}
                        onChange={(e) => onUpdateSettings({ ...settings, fontSize: parseInt(e.target.value, 10) })}
                        className="w-full accent-stone-700 dark:accent-stone-300"
                      />
                      <button
                        onClick={() => onUpdateSettings({ ...settings, fontSize: Math.min(26, settings.fontSize + 1) })}
                        className="px-2 py-1 rounded bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[11px] mb-1.5 opacity-70">
                      Line Height
                    </p>
                    <div className="flex items-center gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-xl">
                      {(['compact', 'comfortable', 'relaxed'] as ReaderLineHeight[]).map((lh) => (
                        <button
                          key={lh}
                          onClick={() => onUpdateSettings({ ...settings, lineHeight: lh })}
                          className={`flex-1 py-1 rounded-lg text-center capitalize cursor-pointer text-[11px] ${
                            settings.lineHeight === lh ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-70'
                          }`}
                        >
                          {lh === 'comfortable' ? 'Normal' : lh}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column Width & Bionic Reading Toggle */}
                <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-semibold opacity-70 mr-1">Width:</span>
                    {(['compact', 'optimal', 'wide'] as ReaderWidth[]).map((w) => (
                      <button
                        key={w}
                        onClick={() => onUpdateSettings({ ...settings, columnWidth: w })}
                        className={`px-2 py-1 rounded-lg capitalize text-[11px] cursor-pointer ${
                          settings.columnWidth === w ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'opacity-60'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => onUpdateSettings({ ...settings, bionicReading: !settings.bionicReading })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                      settings.bionicReading
                        ? 'bg-amber-600/20 text-amber-700 dark:text-amber-300 font-semibold'
                        : 'bg-black/5 dark:bg-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span>Bionic Reading</span>
                    {settings.bionicReading && <Check className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Export Actions Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setIsExportOpen(!isExportOpen);
                setIsSettingsOpen(false);
                setIsTocOpen(false);
              }}
              title="Export & Share"
              className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                isExportOpen ? 'bg-black/10 dark:bg-white/20' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* Export Dropdown */}
            {isExportOpen && (
              <div
                className={`absolute bottom-full mb-3 right-0 w-64 p-3 rounded-2xl shadow-2xl border ${themeStyles.card} text-xs space-y-1.5`}
              >
                <p className="font-semibold uppercase tracking-wider text-[11px] mb-2 opacity-70">
                  Export Options
                </p>

                <button
                  onClick={() => {
                    exportToMarkdown(article);
                    setIsExportOpen(false);
                    onShowToast('Downloaded Markdown file (.md)');
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  <FileCode className="w-4 h-4 opacity-80" />
                  <div>
                    <p className="font-medium">Export to Markdown (.md)</p>
                    <p className="text-[10px] opacity-60">Clean frontmatter + GFM formatting</p>
                  </div>
                </button>

                <button
                  onClick={handleCopyMarkdown}
                  className="w-full flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  {hasCopiedMd ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 opacity-80" />}
                  <div>
                    <p className="font-medium">Copy Markdown</p>
                    <p className="text-[10px] opacity-60">Paste directly into Obsidian or Notion</p>
                  </div>
                </button>

                <button
                  onClick={handleCopyPlaintext}
                  className="w-full flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  {hasCopiedPlain ? <Check className="w-4 h-4 text-emerald-500" /> : <AlignLeft className="w-4 h-4 opacity-80" />}
                  <div>
                    <p className="font-medium">Copy as Plaintext</p>
                    <p className="text-[10px] opacity-60">Optimal for LLM prompts & notes</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    handlePrint();
                    setIsExportOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  <Printer className="w-4 h-4 opacity-80" />
                  <div>
                    <p className="font-medium">Print / Save as PDF</p>
                    <p className="text-[10px] opacity-60">Distraction-free print stylesheet</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    exportToCleanHtml(article);
                    setIsExportOpen(false);
                    onShowToast('Downloaded offline reader HTML');
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  <Download className="w-4 h-4 opacity-80" />
                  <div>
                    <p className="font-medium">Download Clean HTML</p>
                    <p className="text-[10px] opacity-60">Self-contained offline document</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          <div className="w-[1px] h-5 bg-stone-300/60 dark:bg-stone-700/60 mx-0.5 shrink-0" />

          {/* Zen / Fullscreen Mode Toggle */}
          <button
            onClick={() => setIsZenMode(true)}
            title="Zen Mode: Hide all distractions"
            className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </aside>
      )}

      {/* Floating Zen Mode Exit Button */}
      {isZenMode && (
        <button
          onClick={() => setIsZenMode(false)}
          title="Exit Zen Mode (Esc)"
          className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-black/60 dark:bg-white/60 text-white dark:text-black shadow-xl hover:scale-110 transition-all cursor-pointer no-print opacity-40 hover:opacity-100"
        >
          <Minimize2 className="w-5 h-5" />
        </button>
      )}

      {/* Top Header Navigation (in non-zen mode) */}
      {!isZenMode && (
        <div className="w-full border-b border-black/5 dark:border-white/5 py-3 px-4 sm:px-8 no-print">
          <div className="max-w-4xl mx-auto flex items-center justify-between text-xs opacity-75">
            <button
              onClick={onBackToHome}
              className="flex items-center gap-1.5 hover:opacity-100 transition-opacity cursor-pointer font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Extractor</span>
            </button>

            <div className="flex items-center gap-3">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:underline hover:opacity-100 transition-opacity"
              >
                <span>Original Webpage</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Reading Canvas Container */}
      <main className="w-full px-5 sm:px-8 py-10 sm:py-16">
        <article className={`mx-auto ${columnWidthClass}`}>
          {/* Metadata: Clean unboxed metadata with typographic separators (§1.A) */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm mb-4 opacity-70">
              {article.siteName && (
                <>
                  <span className="font-semibold uppercase tracking-wider">{article.siteName}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              {article.byline && (
                <>
                  <span>By {article.byline}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              {article.publishedTime && (
                <>
                  <span>{article.publishedTime}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{article.readingTimeMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-mono text-xs">{article.wordCount.toLocaleString()} words</span>
            </div>

            {/* Dominant Headline */}
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-medium tracking-tight leading-[1.18] text-balance mb-6"
            >
              {article.title}
            </h1>

            {/* Excerpt / Lead deck if present */}
            {article.excerpt && article.excerpt !== article.textContent.slice(0, 180).trim() + '...' && (
              <p className="text-base sm:text-lg italic opacity-85 leading-relaxed border-l-2 border-current pl-4 my-4">
                {article.excerpt}
              </p>
            )}

            {/* Hairline Divider */}
            <hr className="my-8 opacity-20 border-current" />
          </div>

          {/* Lead Image if available */}
          {article.leadImage && (
            <figure className="mb-10 rounded-xl overflow-hidden">
              <img
                src={article.leadImage}
                alt={article.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[500px] object-cover rounded-xl"
                onError={(e) => {
                  // Gracefully hide broken lead image
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </figure>
          )}

          {/* Clean Article Body with Dynamic Typography */}
          <div
            ref={articleContentRef}
            className={`reader-prose ${fontClass}`}
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: lineHeightValue,
            }}
            dangerouslySetInnerHTML={{ __html: renderedContent }}
          />

          {/* Article Footer & Final Actions */}
          <div className="mt-16 pt-8 border-t border-current opacity-25" />

          <footer className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs opacity-70 no-print">
            <div>
              <p>
                Source:{' '}
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:opacity-100"
                >
                  {article.url}
                </a>
              </p>
              <p className="mt-1">
                Extracted with Hexaro Reader · Stripped of ads, trackers & paywall scripts.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyMarkdown}
                className="px-3 py-1.5 rounded-lg border border-current opacity-70 hover:opacity-100 transition-opacity cursor-pointer flex items-center gap-1.5"
              >
                <Copy className="w-3 h-3" />
                <span>Copy MD</span>
              </button>
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg border border-current opacity-70 hover:opacity-100 transition-opacity cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3 h-3" />
                <span>Print PDF</span>
              </button>
            </div>
          </footer>
        </article>
      </main>
    </div>
  );
};
