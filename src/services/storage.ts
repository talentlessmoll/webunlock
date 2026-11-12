import { ExtractedArticle, ReaderSettings, ReadingStats } from '../types/article';

const HISTORY_KEY = 'hexaro_reading_history_v1';
const SETTINGS_KEY = 'hexaro_reader_settings_v1';
const STATS_KEY = 'hexaro_reader_stats_v1';

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'sepia',
  font: 'lora',
  fontSize: 18,
  lineHeight: 'comfortable',
  columnWidth: 'optimal',
  bionicReading: false,
  autoSaveHistory: true,
};

export const DEFAULT_STATS: ReadingStats = {
  articlesRead: 0,
  totalWordsRead: 0,
  totalMinutesRead: 0,
  adsStrippedEstimate: 0,
};

export function getArticleHistory(): ExtractedArticle[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load history from localStorage:', err);
    return [];
  }
}

export function saveArticleToHistory(article: ExtractedArticle): void {
  try {
    const current = getArticleHistory();
    // Check if article with same URL or ID already exists
    const filtered = current.filter((item) => item.url !== article.url && item.id !== article.id);
    const updated = [article, ...filtered].slice(0, 50); // Store up to 50 articles
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save article to history:', err);
  }
}

export function deleteArticleFromHistory(id: string): ExtractedArticle[] {
  try {
    const current = getArticleHistory();
    const updated = current.filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to delete history item:', err);
    return [];
  }
}

export function clearArticleHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (err) {
    console.error('Failed to clear history:', err);
  }
}

export function getSavedSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function getReadingStats(): ReadingStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

export function recordArticleRead(article: ExtractedArticle): ReadingStats {
  try {
    const current = getReadingStats();
    const updated: ReadingStats = {
      articlesRead: current.articlesRead + 1,
      totalWordsRead: current.totalWordsRead + article.wordCount,
      totalMinutesRead: current.totalMinutesRead + article.readingTimeMinutes,
      adsStrippedEstimate: current.adsStrippedEstimate + Math.max(article.strippedElementsCount, 7),
    };
    localStorage.setItem(STATS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_STATS;
  }
}
