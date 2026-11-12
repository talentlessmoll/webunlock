import { ExtractedArticle } from '../types/article';

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
    .slice(0, 60) || 'article';
}

/**
 * Downloads a string as a file in the browser
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Exports article as a GitHub-flavored Markdown file (.md)
 */
export function exportToMarkdown(article: ExtractedArticle) {
  const filename = `${slugify(article.title)}.md`;
  downloadFile(article.contentMarkdown, filename, 'text/markdown;charset=utf-8');
}

/**
 * Copies article Markdown to clipboard
 */
export async function copyMarkdownToClipboard(article: ExtractedArticle): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(article.contentMarkdown);
    return true;
  } catch (err) {
    console.error('Failed to copy Markdown to clipboard:', err);
    return false;
  }
}

/**
 * Copies article plain text to clipboard (ideal for LLM prompts, notes, terminal)
 */
export async function copyPlainTextToClipboard(article: ExtractedArticle): Promise<boolean> {
  try {
    const text = `${article.title}\n\nBy: ${article.byline || 'Unknown'}\nSource: ${article.url}\n\n${article.textContent}`;
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy plaintext to clipboard:', err);
    return false;
  }
}

/**
 * Exports article as a standalone self-contained HTML file
 */
export function exportToCleanHtml(article: ExtractedArticle) {
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.title}</title>
  <style>
    body {
      font-family: 'Lora', Georgia, 'Times New Roman', serif;
      background-color: #fbf0d9;
      color: #2c231a;
      line-height: 1.8;
      max-width: 720px;
      margin: 4rem auto;
      padding: 0 1.5rem;
    }
    header {
      margin-bottom: 3rem;
      border-bottom: 1px solid rgba(44, 35, 26, 0.2);
      padding-bottom: 1.5rem;
    }
    h1 {
      font-size: 2.2rem;
      line-height: 1.25;
      margin-bottom: 0.8rem;
    }
    .meta {
      font-size: 0.9rem;
      color: #6e5d4e;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
    }
    pre {
      background: rgba(0,0,0,0.06);
      padding: 1rem;
      border-radius: 6px;
      overflow-x: auto;
      font-family: monospace;
    }
    blockquote {
      border-left: 3px solid #2c231a;
      margin-left: 0;
      padding-left: 1.2rem;
      font-style: italic;
    }
    a { color: #2c231a; }
    footer {
      margin-top: 4rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(44, 35, 26, 0.2);
      font-size: 0.85rem;
      color: #6e5d4e;
    }
  </style>
</head>
<body>
  <header>
    <h1>${article.title}</h1>
    <div class="meta">
      ${article.byline ? `<span>By ${article.byline}</span> · ` : ''}
      ${article.siteName ? `<span>${article.siteName}</span> · ` : ''}
      ${article.publishedTime ? `<span>${article.publishedTime}</span> · ` : ''}
      <span>${article.readingTimeMinutes} min read</span>
    </div>
  </header>
  <main>
    ${article.contentHtml}
  </main>
  <footer>
    <p>Extracted from <a href="${article.url}">${article.url}</a> via Hexaro Reader.</p>
  </footer>
</body>
</html>`;

  const filename = `${slugify(article.title)}.html`;
  downloadFile(htmlContent, filename, 'text/html;charset=utf-8');
}
