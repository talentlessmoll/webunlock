import { Readability } from '@mozilla/readability';
import DOMPurify from 'dompurify';
import TurndownService from 'turndown';
import { ExtractedArticle } from '../types/article';

// Initialize Turndown for clean GitHub-flavored Markdown
const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  hr: '---',
});

// Configure Turndown rules
turndownService.addRule('cleanImages', {
  filter: 'img',
  replacement: function (_content, node) {
    const element = node as HTMLImageElement;
    const alt = element.getAttribute('alt') || '';
    const src = element.getAttribute('src') || '';
    const title = element.getAttribute('title');
    if (!src || src.startsWith('data:image/svg')) return '';
    return title ? `![${alt}](${src} "${title}")` : `![${alt}](${src})`;
  },
});

turndownService.addRule('cleanPre', {
  filter: ['pre'],
  replacement: function (content, node) {
    const element = node as HTMLElement;
    const code = element.querySelector('code');
    const lang = code?.className.replace(/language-(\w+)/, '$1') || '';
    return `\n\`\`\`${lang}\n${code ? code.textContent : content}\n\`\`\`\n`;
  },
});

const AD_AND_PAYWALL_SELECTORS = [
  // Ads & sponsored content
  '[class*="ad-container"]',
  '[class*="ads-container"]',
  '[class*="advertisement"]',
  '[class*="ad-banner"]',
  '[class*="ad-wrapper"]',
  '[class*="ad-slot"]',
  '[class*="adunit"]',
  '[class*="sponsored-post"]',
  '[class*="promoted-content"]',
  '[id*="google_ads"]',
  '[id*="taboola"]',
  '[class*="taboola"]',
  '[id*="outbrain"]',
  '[class*="outbrain"]',
  'ins.adsbygoogle',
  'aside.ad',
  '.advert',
  '.ad-box',
  
  // Paywalls and login overlays
  '[class*="paywall"]',
  '[id*="paywall"]',
  '[class*="metered-gate"]',
  '[class*="subscription-modal"]',
  '[class*="subscription-gate"]',
  '[class*="gate-content"]',
  '.tp-backdrop',
  '.tp-modal',
  '.piano-modal',
  '.paywall-overlay',
  '.subscriber-barrier',
  
  // Cookie consent & GDPR popups
  '[id*="cookie"]',
  '[class*="cookie-banner"]',
  '[class*="cookie-notice"]',
  '[class*="cookie-consent"]',
  '[class*="consent-modal"]',
  '[class*="gdpr-banner"]',
  '#onetrust-banner-sdk',
  '#onetrust-consent-sdk',
  '#CybotCookiebotDialog',
  '.qc-cmp2-container',
  '#sp_message_container',
  
  // Popups & modal overlays
  '[class*="newsletter-popup"]',
  '[class*="email-signup-modal"]',
  '[class*="exit-intent"]',
  '[class*="modal-backdrop"]',
  '[class*="sticky-player"]',
  '[class*="floating-video"]',
  
  // Social share ribbons that disrupt text flow
  '[class*="social-share-fixed"]',
  '[class*="sticky-share"]',
  '.share-bar-fixed',
];

/**
 * Strips aggressive paywall classes, ad frames, and cookie walls
 */
function cleanDomBeforeReadability(doc: Document): number {
  let strippedCount = 0;

  // Remove scripts, styles, iframes that aren't content
  const scripts = doc.querySelectorAll('script, style, noscript');
  scripts.forEach((el) => el.remove());

  // Remove known ad and paywall nodes
  AD_AND_PAYWALL_SELECTORS.forEach((selector) => {
    try {
      const elements = doc.querySelectorAll(selector);
      elements.forEach((el) => {
        el.remove();
        strippedCount++;
      });
    } catch {
      // Ignore invalid selector queries
    }
  });

  // Remove elements with inline paywall blur or display:none locks on body/html
  if (doc.body) {
    doc.body.style.overflow = 'auto';
    doc.body.style.position = 'static';
  }
  if (doc.documentElement) {
    doc.documentElement.style.overflow = 'auto';
    doc.documentElement.style.position = 'static';
  }

  // Find and remove elements with fixed z-index overlays that cover the viewport
  const allElements = doc.querySelectorAll('*');
  allElements.forEach((el) => {
    const style = (el as HTMLElement).style;
    if (style) {
      if (style.filter && style.filter.includes('blur')) {
        style.filter = 'none';
      }
      if (style.userSelect === 'none') {
        style.userSelect = 'auto';
      }
    }
  });

  return strippedCount;
}

/**
 * Normalizes relative URLs (images, anchors) to absolute URLs based on the source URL
 */
function normalizeRelativeUrls(doc: Document, baseUrl: string) {
  if (!baseUrl || !baseUrl.startsWith('http')) return;

  try {
    const base = new URL(baseUrl);

    const images = doc.querySelectorAll('img');
    images.forEach((img) => {
      const dataSrc = img.getAttribute('data-src') || 
                      img.getAttribute('data-original') || 
                      img.getAttribute('data-lazy-src') ||
                      img.getAttribute('srcset')?.split(',')[0]?.trim().split(' ')[0];

      if (dataSrc && (!img.getAttribute('src') || img.getAttribute('src')?.startsWith('data:'))) {
        try {
          img.setAttribute('src', new URL(dataSrc, base).href);
        } catch {
          // ignore invalid url
        }
      } else {
        const currentSrc = img.getAttribute('src');
        if (currentSrc && !currentSrc.startsWith('http') && !currentSrc.startsWith('data:')) {
          try {
            img.setAttribute('src', new URL(currentSrc, base).href);
          } catch {
            // ignore invalid url
          }
        }
      }
    });

    const links = doc.querySelectorAll('a');
    links.forEach((link) => {
      const currentHref = link.getAttribute('href');
      if (currentHref && !currentHref.startsWith('http') && !currentHref.startsWith('#') && !currentHref.startsWith('mailto:')) {
        try {
          link.setAttribute('href', new URL(currentHref, base).href);
        } catch {
          // ignore
        }
      }
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  } catch (e) {
    console.warn('Could not normalize relative URLs:', e);
  }
}

/**
 * Extracts metadata from standard meta tags and JSON-LD
 */
function extractMetaInformation(doc: Document, fallbackUrl: string) {
  const getMeta = (names: string[]): string | null => {
    for (const name of names) {
      const el = doc.querySelector(`meta[name="${name}" i], meta[property="${name}" i]`);
      const content = el?.getAttribute('content')?.trim();
      if (content) return content;
    }
    return null;
  };

  let siteName = getMeta(['og:site_name', 'application-name', 'twitter:site']);
  if (!siteName && fallbackUrl) {
    try {
      siteName = new URL(fallbackUrl).hostname.replace(/^www\./, '');
    } catch {
      siteName = null;
    }
  }

  const byline = getMeta([
    'author',
    'article:author',
    'twitter:creator',
    'parsely-author',
    'dc.creator',
    'sailthru.author',
  ]);

  const publishedTime = getMeta([
    'article:published_time',
    'datePublished',
    'pubdate',
    'publish_date',
    'dc.date',
    'parsely-pub-date',
    'sailthru.date',
  ]);

  const leadImage = getMeta([
    'og:image',
    'twitter:image',
    'twitter:image:src',
    'image',
  ]);

  return { siteName, byline, publishedTime, leadImage };
}

/**
 * Fallback extractor when Readability threshold rejects minimal/simple HTML structures
 */
function fallbackExtraction(doc: Document, originalUrl: string) {
  const title =
    doc.querySelector('h1')?.textContent?.trim() ||
    doc.querySelector('title')?.textContent?.trim() ||
    'Article';

  // Search candidate containers in priority order
  const candidates = [
    doc.querySelector('article'),
    doc.querySelector('[role="main"]'),
    doc.querySelector('main'),
    doc.querySelector('.article-body, .post-content, .entry-content, #content, .content, .story-body'),
  ].filter(Boolean);

  let bestContainer: Element | null = candidates[0] || null;

  if (!bestContainer) {
    // Collect all paragraphs or body
    const paragraphs = doc.querySelectorAll('p');
    if (paragraphs.length >= 2) {
      const wrapper = doc.createElement('div');
      paragraphs.forEach((p) => wrapper.appendChild(p.cloneNode(true)));
      bestContainer = wrapper;
    } else {
      bestContainer = doc.body;
    }
  }

  const content = bestContainer ? bestContainer.innerHTML : '<p>No text could be extracted.</p>';
  const textContent = bestContainer ? bestContainer.textContent || '' : '';

  return {
    title,
    byline: null,
    dir: 'ltr',
    content,
    textContent,
    length: textContent.length,
    excerpt: textContent.slice(0, 180).trim() + '...',
    siteName: null,
  };
}

/**
 * Main article extraction function
 */
export async function extractArticleFromHtml(
  rawHtml: string,
  originalUrl: string
): Promise<ExtractedArticle> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  // Extract metadata before stripping nodes
  const meta = extractMetaInformation(doc, originalUrl);

  // Strip ads, paywalls, cookies
  const strippedCount = cleanDomBeforeReadability(doc);

  // Normalize relative paths for images & links
  normalizeRelativeUrls(doc, originalUrl);

  // Clone document for Readability (Readability mutates DOM)
  const docClone = doc.cloneNode(true) as Document;

  // Run Readability algorithm
  let parsed: any = null;
  try {
    const reader = new Readability(docClone, {
      charThreshold: 20,
      keepClasses: false,
    });
    parsed = reader.parse();
  } catch (err) {
    console.warn('Readability parse error, running fallback:', err);
  }

  // If Readability didn't find sufficient content, use fallback extraction
  if (!parsed || !parsed.content || parsed.content.length < 50) {
    parsed = fallbackExtraction(doc, originalUrl);
  }

  if (!parsed.textContent || parsed.textContent.trim().length < 20) {
    throw new Error(
      'Could not find readable article text on this page. The page may require JavaScript rendering or is an empty placeholder.'
    );
  }

  // Sanitize the readability content
  const sanitizedContent = DOMPurify.sanitize(parsed.content, {
    ALLOWED_TAGS: [
      'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'blockquote', 'pre', 'code',
      'ul', 'ol', 'li',
      'strong', 'b', 'em', 'i', 'u', 's', 'mark',
      'a', 'img', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'hr', 'br', 'span', 'sub', 'sup'
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel', 'class', 'id', 'width', 'height'],
  });

  // Post-process the sanitized HTML to generate headings with anchor IDs
  const contentDoc = parser.parseFromString(sanitizedContent, 'text/html');
  const headings: Array<{ id: string; text: string; level: number }> = [];

  const headingEls = contentDoc.querySelectorAll('h1, h2, h3, h4');
  headingEls.forEach((el, index) => {
    const text = el.textContent?.trim() || '';
    if (text) {
      const slug = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 50) || `section-${index + 1}`;
      
      const id = `heading-${slug}-${index}`;
      el.setAttribute('id', id);

      const level = parseInt(el.tagName.replace('H', ''), 10) || 2;
      headings.push({ id, text, level });
    }
  });

  const processedHtml = contentDoc.body.innerHTML;

  // Calculate words and read time
  const textContent = parsed.textContent || contentDoc.body.textContent || '';
  const wordTokens = textContent.trim().split(/\s+/).filter(Boolean);
  const wordCount = wordTokens.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 225));

  // Determine final lead image
  let finalLeadImage = meta.leadImage;
  if (!finalLeadImage) {
    const firstImg = contentDoc.querySelector('img');
    if (firstImg) {
      finalLeadImage = firstImg.getAttribute('src');
    }
  }

  // Convert to clean Markdown
  let markdown = '';
  try {
    const frontmatter = [
      '---',
      `title: "${(parsed.title || 'Untitled Article').replace(/"/g, '\\"')}"`,
      `author: "${(parsed.byline || meta.byline || 'Unknown').replace(/"/g, '\\"')}"`,
      `source: "${originalUrl}"`,
      meta.publishedTime ? `date: "${meta.publishedTime}"` : null,
      `reading_time: "${readingTimeMinutes} min"`,
      `word_count: ${wordCount}`,
      `extracted_by: "Hexaro Reader (reader.hexaro.name.ng)"`,
      '---\n\n',
    ].filter(Boolean).join('\n');

    const bodyMd = turndownService.turndown(processedHtml);
    markdown = `${frontmatter}# ${parsed.title || 'Untitled Article'}\n\n${bodyMd}`;
  } catch (err) {
    console.error('Markdown generation fallback:', err);
    markdown = `# ${parsed.title}\n\n${textContent}`;
  }

  // Format date if possible
  let formattedDate: string | null = meta.publishedTime;
  if (formattedDate) {
    try {
      const d = new Date(formattedDate);
      if (!isNaN(d.getTime())) {
        formattedDate = d.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      }
    } catch {
      // Keep original
    }
  }

  const articleId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `art-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  return {
    id: articleId,
    url: originalUrl,
    title: parsed.title || 'Untitled Article',
    byline: parsed.byline || meta.byline || null,
    siteName: parsed.siteName || meta.siteName || null,
    publishedTime: formattedDate,
    leadImage: finalLeadImage,
    excerpt: parsed.excerpt || textContent.slice(0, 180).trim() + '...',
    contentHtml: processedHtml,
    contentMarkdown: markdown,
    textContent,
    wordCount,
    readingTimeMinutes,
    headings,
    strippedElementsCount: strippedCount,
    extractedAt: new Date().toISOString(),
  };
}
