export interface ExtractedArticle {
  id: string;
  url: string;
  title: string;
  byline: string | null;
  siteName: string | null;
  publishedTime: string | null;
  leadImage: string | null;
  excerpt: string | null;
  contentHtml: string;
  contentMarkdown: string;
  textContent: string;
  wordCount: number;
  readingTimeMinutes: number;
  headings: Array<{
    id: string;
    text: string;
    level: number;
  }>;
  strippedElementsCount: number;
  extractedAt: string;
}

export type ReaderTheme = 'obsidian' | 'sepia' | 'white' | 'slate';
export type ReaderFont = 'serif' | 'lora' | 'sans' | 'mono';
export type ReaderLineHeight = 'compact' | 'comfortable' | 'relaxed';
export type ReaderWidth = 'compact' | 'optimal' | 'wide';

export interface ReaderSettings {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number; // 15 to 26 px
  lineHeight: ReaderLineHeight;
  columnWidth: ReaderWidth;
  bionicReading: boolean;
  autoSaveHistory: boolean;
}

export interface ReadingStats {
  articlesRead: number;
  totalWordsRead: number;
  totalMinutesRead: number;
  adsStrippedEstimate: number;
}
